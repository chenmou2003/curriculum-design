/* 可复用「连续人体边界 + 统一衣色」后处理模块（离线提取 + 运行时绘制共用）。
 *
 * 背景：#17 首版掩膜只把源帧色域多边形叠在 figure 上，出现大块拼贴、黑袖/米白风衣混色、
 * 手/脸侧碎片。本模块把同一源帧的多个色区合并成「连续人体 alpha」，衣色统一回 figure 的同色系，
 * 只保留通过面积/连通性门槛的可靠色块，其余回退骨架保底（不抹掉衣领与手臂动作）。
 *
 * 离线：tools/extract/bodyfit.py 用同源 MediaPipe 关键点作 ROI 硬约束，输出每锚帧
 *   { alpha: [[x,y]...], coat, turtle, hands, hair, cols:{coat,shade,turtle,skin,hair} }
 * 运行时：drawBody(ctx, who, k, anchor, w, ox, oy) 按当前骨架相似度变换贴合，不逐帧重算。
 * 纯矢量：多边形 + 实测均色，无图片/位图/视频。 */
(function (global) {
  'use strict';
  var H = global.Heji, U = H.util, PI = Math.PI;
  var OX = 160, SW = 960, SH = 720;

  /* --- 颜色工具：把源实测色拉回 figure 目标色系的亮度/饱和度，避免大块拼贴 --- */
  function hex2rgb(h) {
    h = (h || '#888888').replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  function rgb2hex(r) {
    return '#' + r.map(function (v) { return ('0' + Math.max(0, Math.min(255, Math.round(v))).toString(16)).slice(-2); }).join('');
  }
  function luma(v) { return 0.299 * v[0] + 0.587 * v[1] + 0.114 * v[2]; }
  /* 统一衣色区域：保留源色相偏移(蓝光下米白偏灰粉)，把亮度拉到目标色亮度，
   * 饱和度向目标饱和度收 75%（超过 1.8× 的部分收紧，压掉高饱和碎片色）。 */
  function tone(srcHex, targetHex, mix, chromaK) {
    if (!srcHex || !targetHex) return targetHex || srcHex;
    var s = hex2rgb(srcHex), t = hex2rgb(targetHex);
    mix = mix === undefined ? 0.45 : mix;
    // 亮度以源帧实测为主（同一镜头只用一个镜级中位色 → 无拼贴/跳变），
    // 彩度向 figure 目标色收一点（压掉高饱和碎片色块），不整体提亮（避免比源更白）。
    var ls = luma(s) || 1;
    var k = chromaK === undefined ? 0.75 : chromaK;
    var out = [];
    for (var i = 0; i < 3; i++) {
      var v = ls + (s[i] - ls) * k;
      out.push(v * (1 - mix) + t[i] * mix);
    }
    return rgb2hex(out);
  }

  /* 污染色过滤：蓝砖墙/拱洞暖橙混进来的实测色不能用于人体分区 */
  function okCol(hex, fallback) {
    if (!hex) return fallback;
    var c = hex2rgb(hex);
    if (c[2] > c[0] + 22) return fallback;      // 蓝墙污染
    if (c[0] > c[2] + 120 && c[0] > 150) return fallback; // 拱洞高饱和暖橙
    return hex;
  }

  /* --- 几何 --- */
  function bbox(polys) {
    var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, n = 0;
    for (var i = 0; i < polys.length; i++) for (var j = 0; j < polys[i].length; j++) {
      var p = polys[i][j]; n++;
      if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
    }
    return n ? { x0: x0, y0: y0, x1: x1, y1: y1, w: x1 - x0, h: y1 - y0, n: n } : null;
  }
  function area(poly) {
    var a = 0;
    for (var i = 0, n = poly.length; i < n; i++) {
      var p = poly[i], q = poly[(i + 1) % n];
      a += p[0] * q[1] - q[0] * p[1];
    }
    return Math.abs(a) / 2;
  }
  /* 弱化不可靠小色块：面积低于主体的 minFrac 或包围盒 < minSide px 的碎片丢弃 */
  function prune(polys, minFrac, minSide, refArea) {
    if (!polys || !polys.length) return [];
    var out = [], tot = 0, i;
    for (i = 0; i < polys.length; i++) tot += area(polys[i]);
    var thr = Math.max((refArea || tot) * (minFrac === undefined ? 0.06 : minFrac), 120);
    for (i = 0; i < polys.length; i++) {
      var bb = bbox([polys[i]]);
      if (area(polys[i]) < thr) continue;
      if (bb && (Math.max(bb.w, bb.h) < (minSide === undefined ? 10 : minSide))) continue;
      out.push(polys[i]);
    }
    return out;
  }
  function path(ctx, poly, xf) {
    ctx.beginPath();
    for (var i = 0; i < poly.length; i++) {
      var p = xf ? xf(poly[i]) : poly[i];
      if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]);
    }
    ctx.closePath();
  }
  /* 相似度变换：源锚帧肩中点/肩宽/肩线角 → 当前骨架（与 #17 一致） */
  function fitFromSk(k, src) {
    var cx = (k.shl[0] + k.shr[0]) / 2, cy = (k.shl[1] + k.shr[1]) / 2;
    var sw = Math.hypot(k.shl[0] - k.shr[0], k.shl[1] - k.shr[1]);
    var ang = Math.atan2(k.shl[0] - k.shr[0], k.shl[1] - k.shr[1]);
    var sc = U.clamp(sw / Math.max(src.sw, 1e-3), 0.72, 1.4), da = ang - src.ang;
    var cs = Math.cos(da) * sc, sn = Math.sin(da) * sc;
    return function (p) {
      var x = p[0] - src.cx, y = p[1] - src.cy;
      return [cx + x * cs - y * sn, cy + x * sn + y * cs];
    };
  }
  /* 取锚帧的骨架特征（运行时同源 tracks.sample，避免重复缩放） */
  function anchorSk(k) {
    if (!k) return null;
    return {
      cx: (k.shl[0] + k.shr[0]) / 2, cy: (k.shl[1] + k.shr[1]) / 2,
      sw: Math.hypot(k.shl[0] - k.shr[0], k.shl[1] - k.shr[1]),
      ang: Math.atan2(k.shl[0] - k.shr[0], k.shl[1] - k.shr[1])
    };
  }

  /* 头部保护区椭圆：优先用实测头部（headfit，真实 PTS 锚帧几何），其次耳距几何；
   * 旧版用 k.face（#57 处来自错帧、宽 205px vs 实测 106px），会把整片衣区误当头部放过。 */
  function headEllipse(k, kRef, t) {
    if (!k) return null;
    var hm = (H.headfit && t !== undefined && H.headfit.model) ? H.headfit.model(t, k) : null;
    if (!hm && H.headfit && H.headfit.fallback) hm = H.headfit.fallback(k);
    if (hm) {
      return { cx: hm.cx, cy: hm.cy, rx: hm.hw * 1.06, ry: hm.hh * 1.04,
        rot: Math.atan2(hm.ax0, -hm.ax1) };
    }
    if (k.lear && k.rear && k.nose && Math.min(k.lear[2], k.rear[2]) > 0.25) {
      var ex = (k.lear[0] + k.rear[0]) / 2, ey = (k.lear[1] + k.rear[1]) / 2;
      var earW = Math.hypot(k.lear[0] - k.rear[0], k.lear[1] - k.rear[1]);
      var rx = earW * 0.81, ry = earW * 1.085;
      return { cx: ex, cy: ey - ry * 0.17, rx: rx, ry: ry, rot: 0 };
    }
    return null;
  }

  /* 主绘制：在 figure 层（离屏）上叠加，用 source-atop 收进已画人体 alpha，
   * 因而永远不会把源帧背景（拱洞/砖墙/网)涂到画面里。返回本次覆盖的色块数。 */
  function apply(ctx, who, k, anchor, opt) {
    opt = opt || {};
    var A = anchor && anchor.regions ? anchor.regions : anchor; if (!A || !A.coat) return 0;
    // 镜级统一衣色（同镜全部锚帧中位色）：一个镜头只用一个衣色，避免锚帧间色块跳变/拼贴
    var Cn = (anchor.palette && (anchor.palette.coat || anchor.palette.shade)) ? anchor.palette : (anchor.cols || A.cols || {});
    var L = H.figure.look(who), w = opt.w === undefined ? 1 : opt.w;
    if (w <= 0.02) return 0;
    var xf = fitFromSk(k, anchorSk(opt.kAnchor || k));
    var C = Cn;
    // 衣色：以源帧实测为基准（保留原片蓝调的米白/灰粉），只向 figure 目标色轻微收（mix 0.22），
    // 使同一镜头内所有衣块统一到同一个色（消除大块拼贴）
    var mixC = opt.mix === undefined ? 0.40 : opt.mix;
    var coat = C.coat ? tone(okCol(C.coat, L.jacket), L.jacket, mixC, 0.85) : L.jacket;
    var shade = okCol(C.shade, null) ? tone(C.shade, L.jacketSh, mixC, 0.85) : null;
    var shirt = okCol(C.shirt, null) ? tone(C.shirt, L.shirt, opt.mix, 0.5) : null;
    var pants = okCol(C.pants, null) ? tone(C.pants, L.pants, opt.mix, 0.6) : null;
    var skin = okCol(C.skin, null) ? tone(C.skin, L.skin, opt.mix, 0.7) : (okCol(C.hand, null) ? tone(C.hand, L.skin, opt.mix, 0.7) : L.skin);
    ctx.save();
    // 头部保护区：衣/裤掩膜不得覆盖脸与发（头部几何来自同源检测，非锚帧）
    var hd = headEllipse(k, opt.kAnchor || k, opt.t);
    if (hd) {
      ctx.beginPath();
      ctx.rect(0, 0, 1280, 720);
      ctx.ellipse(hd.cx, hd.cy, hd.rx, hd.ry, hd.rot, 0, Math.PI * 2);
      ctx.clip('evenodd');
    }
    // 收进已画人体 alpha：绝不把源帧背景(拱洞/砖墙/铁丝网)涂到画面里
    if (opt.clipToBody !== false) ctx.globalCompositeOperation = 'source-atop';
    function fill(polys, color, alpha) {
      if (!polys || !polys.length) return;
      ctx.globalAlpha = alpha * w; ctx.fillStyle = color;
      for (var i = 0; i < polys.length; i++) { path(ctx, polys[i], xf); ctx.fill(); }
    }
    var shl = k.shl, shr = k.shr;
    var sw = Math.hypot(shr[0] - shl[0], shr[1] - shl[1]) || 40;
    var shY = Math.min(shl[1], shr[1]);
    var cx = (shl[0] + shr[0]) / 2;
    // 1) 衣区：连续人体边界内的统一衣色；条纹衣不覆盖（会抹掉条纹）
    //    中央内搭带(source 黑高领/白T)不覆盖——保留 figure 自身内搭与衣领，只统一两侧外衣色
    if (!opt.skipCoat) {
      var hipY = Math.max(k.hipl[1], k.hipr[1]);
      if (!(hipY > shY + sw * 0.4)) hipY = shY + sw * 1.55;
      var bandW = sw * (opt.bandW || 0.34);
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, 1280, 720);
      ctx.rect(cx - bandW / 2, shY - sw * 0.10, bandW, (hipY - shY) + sw * 0.25);
      ctx.clip('evenodd');
      fill(A.coat, coat, 0.70);
      fill(A.shade, shade, 0.26);
      ctx.restore();
    }
    // 2) 内搭 / 深色高领：只有源内搭显著且位于中央带内时才叠（保留源衣领）
    if (A.shirt && A.shirt.length && opt.shirt !== false) {
      ctx.save();
      ctx.beginPath(); ctx.rect(cx - sw * 0.30, shY - sw * 0.05, sw * 0.60, sw * 1.75); ctx.clip();
      fill(A.shirt, shirt, 0.55);
      ctx.restore();
    }
    // 3) 手（源腕连通域，弱化小碎片）
    fill(A.hands, skin, 0.7);
    ctx.restore();
    return (A.coat || []).length + (A.shirt || []).length + (A.hands || []).length + (A.pants || []).length;
  }

  H.bodyfit = {
    apply: apply, tone: tone, prune: prune, bbox: bbox, area: area,
    anchorSk: anchorSk, fitFromSk: fitFromSk, hex2rgb: hex2rgb, rgb2hex: rgb2hex
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = H.bodyfit;
})(typeof window !== 'undefined' ? window : globalThis);
