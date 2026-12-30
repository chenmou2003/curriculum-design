/* #17 拱廊镜头（18.213–22.913s，仅 sh.n===17 生效）。
 * 人物 = 50cdf06 完整 figure 骨架绘制保底（双臂/风衣/黑高领/头手，逐帧 tracks.sample 真实姿态）
 *      + 源帧人体前景连通掩膜分区（person17：左右衣襟袖/黑领/发/手，骨架种子 ROI，拱洞已排除）。
 * 掩膜锚帧用相似度变换(源肩中点/肩宽→当前骨架)贴合后以 alpha 融合覆盖对应分区；
 * 非锚帧/低置信区域自然回退 figure 结构，人物永不残缺。背景保持 a10a805 实测透视双拱。
 * 运行时纯数值矢量：无视频/图片/位图/Base64。 */
(function (global) {
  'use strict';
  var H = global.Heji, U = H.util, L = U.lerp, PI = Math.PI, OX = 160, SW = 960, SH = 720;

  function data() { return H.poseOverrides && H.poseOverrides.shot17; }
  function pdata() { return H.poseOverrides && H.poseOverrides.person17; }
  function sample(t) {
    var D = data(); if (!D || !D.anchors || !D.anchors.length) return null;
    var A = D.anchors, lo = 0, hi = A.length - 1;
    if (t <= A[0].t) return { a: A[0], b: A[0], u: 0, i: 0 };
    if (t >= A[hi].t) return { a: A[hi], b: A[hi], u: 0, i: hi };
    while (hi - lo > 1) { var m = (lo + hi) >> 1; if (A[m].t <= t) lo = m; else hi = m; }
    return { a: A[lo], b: A[hi], u: (t - A[lo].t) / (A[hi].t - A[lo].t), i: lo };
  }
  /* 静态透视背景：斜向双拱 + 左侧蓝砖实墙 + 地面（a10a805 实测，保持不变） */
  function drawBackground(ctx, D, s) {
    var B = D.bg, dx = L(s.a.cam[0], s.b.cam[0], s.u), dy = L(s.a.cam[1], s.b.cam[1], s.u);
    ctx.save(); ctx.translate(dx, dy);
    var g = ctx.createLinearGradient(OX, 0, OX + SW, SH);
    g.addColorStop(0, B.wall_top); g.addColorStop(0.62, '#3e50a0'); g.addColorStop(1, B.wall_bot);
    ctx.fillStyle = g; ctx.fillRect(OX, 0, SW, SH);
    ctx.strokeStyle = 'rgba(12,18,52,0.42)'; ctx.lineWidth = 1.6;
    ctx.beginPath();
    var row = B.brick_row;
    for (var y = -40; y < SH + 60; y += row) {
      ctx.moveTo(OX, y + 14); ctx.lineTo(OX + SW, y + row * B.slope * SW / row);
    }
    ctx.stroke();
    ctx.strokeStyle = 'rgba(130,155,225,0.16)'; ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (var x = OX - 50; x < OX + SW + 50; x += 74) {
      ctx.moveTo(x, 0); ctx.lineTo(x + (B.vpx - x) * 0.05, SH);
    }
    ctx.stroke();
    var fg = ctx.createLinearGradient(0, 520, 0, SH);
    fg.addColorStop(0, '#3d3f52'); fg.addColorStop(1, '#1a1b28');
    ctx.fillStyle = fg;
    ctx.beginPath(); ctx.moveTo(OX, 718); ctx.lineTo(OX + SW, 520);
    ctx.lineTo(OX + SW, SH); ctx.lineTo(OX, SH); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(160,185,240,0.35)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(OX, 718); ctx.lineTo(OX + SW, 520); ctx.stroke();
    [B.arch1, B.arch2].forEach(function (a) {
      var cx = a.cx + OX, hw = a.hw, spring = a.top + hw, bot = a.bot;
      ctx.save();
      ctx.beginPath(); ctx.moveTo(cx - hw, bot); ctx.lineTo(cx - hw, spring);
      ctx.arc(cx, spring, hw, PI, 0); ctx.lineTo(cx + hw, bot); ctx.closePath(); ctx.clip();
      var rg = ctx.createLinearGradient(0, a.top, 0, bot);
      rg.addColorStop(0, B.arch_dark); rg.addColorStop(0.42, '#35261f');
      rg.addColorStop(0.72, B.arch_warm); rg.addColorStop(1, '#8a5238');
      ctx.fillStyle = rg; ctx.fillRect(cx - hw, a.top, hw * 2, bot - a.top);
      ctx.strokeStyle = 'rgba(255,175,95,0.20)'; ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (var yy = a.top + 80; yy < bot; yy += 14) { ctx.moveTo(cx - hw, yy); ctx.lineTo(cx + hw, yy); }
      ctx.stroke();
      ctx.restore();
      ctx.strokeStyle = B.arch_rim; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(cx - hw, bot); ctx.lineTo(cx - hw, spring);
      ctx.arc(cx, spring, hw, PI, 0); ctx.lineTo(cx + hw, bot); ctx.stroke();
    });
    ctx.restore();
  }
  /* ---- 掩膜分区贴合 ---- */
  function psample(t) {
    var P = pdata(); if (!P || !P.anchors || !P.anchors.length) return null;
    var A = P.anchors, best = null, bd = 1e9;
    for (var i = 0; i < A.length; i++) { var d = Math.abs(A[i].t - t); if (d < bd) { bd = d; best = A[i]; } }
    return { a: best, w: U.clamp(1 - bd / 0.45, 0, 1) };  // 距锚>0.45s 完全回退骨架保底
  }
  /* 源锚肩位：与运行时同一 tracks.sample 在锚时刻取值（同源坐标，无重复缩放） */
  var anchorSk = {};
  function anchorFrame(a) {
    if (anchorSk[a.t]) return anchorSk[a.t];
    var sk = H.tracks.sample(a.t), k = sk && sk.actors && sk.actors[0];
    if (!k) return null;
    var cx = (k.shl[0] + k.shr[0]) / 2, cy = (k.shl[1] + k.shr[1]) / 2;
    var sw = Math.hypot(k.shl[0] - k.shr[0], k.shl[1] - k.shr[1]);
    var ang = Math.atan2(k.shl[1] - k.shr[1], k.shl[0] - k.shr[0]);
    anchorSk[a.t] = { cx: cx, cy: cy, sw: sw, ang: ang };
    return anchorSk[a.t];
  }
  function fillOne(ctx, pts, xf, col, alpha) {
    if (!pts || pts.length < 3 || !col) return;
    ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = col;
    ctx.beginPath();
    for (var i = 0; i < pts.length; i++) {
      var p = xf(pts[i]);
      if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]);
    }
    ctx.closePath(); ctx.fill(); ctx.restore();
  }
  /* polys = 多连通域列表（左右襟/双袖/手各自独立轮廓） */
  function fillXf(ctx, polys, xf, col, alpha) {
    if (!polys || !polys.length) return;
    for (var j = 0; j < polys.length; j++) fillOne(ctx, polys[j], xf, col, alpha);
  }
  function drawPerson(ctx, t) {
    var sk = H.tracks.sample(t), k = sk && sk.actors && sk.actors[0];
    if (!k) return;
    /* 保底：完整双臂/风衣/躯干/头/手（50cdf06 figure，逐帧真实骨架），画入离屏层 */
    var fc = figureCanvas(), f2 = fc.getContext('2d');
    f2.setTransform(1, 0, 0, 1, 0, 0); f2.clearRect(0, 0, 1280, 720);
    H.figure.draw(f2, 'trench', k, { t: t });
    /* 腕保底：源检测腕可见(v>=0.35)但手部通道缺失/NaN 时，在腕处画掌形（真实检测位置） */
    var look = H.figure.look('trench');
    [['wrl', 'ell', 0], ['wrr', 'elr', 1]].forEach(function (nm) {
      var wr = k[nm[0]], el = k[nm[1]];
      if (wr[2] < 0.35) return;
      var hasH = false;
      for (var i = 0; i < (k.hands || []).length; i++) {
        var h = k.hands[i];
        if (h.side === nm[2] && isFinite(h.x)) hasH = true;
      }
      if (hasH) return;
      var dx = wr[0] - el[0], dy = wr[1] - el[1], dl = Math.hypot(dx, dy) || 1;
      dx /= dl; dy /= dl;
      var sw0 = Math.hypot(k.shl[0] - k.shr[0], k.shl[1] - k.shr[1]);
      var r = sw0 * 0.085, px = wr[0] + dx * r * 1.1, py = wr[1] + dy * r * 1.1;
      f2.fillStyle = look.skin;
      f2.beginPath(); f2.ellipse((wr[0] + px) / 2, (wr[1] + py) / 2, r * 1.25, r * 0.8, Math.atan2(dy, dx), 0, PI * 2); f2.fill();
      /* 指扇：沿前臂方向小幅展开（不夸大细节） */
      f2.strokeStyle = look.skin; f2.lineCap = 'round'; f2.lineWidth = r * 0.34;
      var base = Math.atan2(dy, dx);
      for (var j = -1.5; j <= 1.5; j++) {
        var a = base + j * 0.14;
        f2.beginPath(); f2.moveTo(px, py);
        f2.lineTo(px + Math.cos(a) * r * 1.1, py + Math.sin(a) * r * 1.1); f2.stroke();
      }
    });
    /* 连续人体边界 + 统一衣色（bodyfit）：替代旧的大块拼贴分区(f55c29f 问题)。
     * figure 骨架保底已画入离屏层，bodyfit 以 source-atop 收进人体 alpha，直接以统一衣色覆盖，
     * 头部/脸由保护区排除，条纹衣不覆盖。锚距 >0.45s 回退纯骨架保底（人物永不残缺）。 */
    var bf = H.poseOverrides && H.poseOverrides.bodyfit && H.poseOverrides.bodyfit['17'];
    var bfa = bf ? bodyfitAnchor(bf, t) : null;
    if (bfa) H.bodyfit.apply(f2, 'trench', k, bfa.a, { w: bfa.w, kAnchor: bfa.kA, t: t });
    ctx.drawImage(fc, 0, 0);
  }
  /* bodyfit 锚帧权重 + 源锚骨架（与运行时同一 tracks.sample 取，无重复缩放） */
  function bodyfitAnchor(bf, t) {
    var A = bf.anchors || [], best = null, bd = 1e9;
    for (var i = 0; i < A.length; i++) { var d = Math.abs(A[i].t - t); if (d < bd) { bd = d; best = A[i]; } }
    if (!best) return null;
    var smp = H.tracks.sample(best.pts), kA = smp && smp.actors && smp.actors[0];
    if (!kA) return null;
    return { a: best, w: U.clamp(1 - bd / 0.45, 0, 1), kA: kA };
  }
  var _fc = null;
  function figureCanvas() {
    if (!_fc) { _fc = document.createElement('canvas'); _fc.width = 1280; _fc.height = 720; }
    return _fc;
  }
  function draw(ctx, t) {
    var D = data(), s = sample(t); if (!D || !s) return false;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, 1280, 720);
    ctx.save(); ctx.beginPath(); ctx.rect(OX, 0, SW, SH); ctx.clip();
    drawBackground(ctx, D, s);
    drawPerson(ctx, t);
    ctx.restore();
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, OX, 720); ctx.fillRect(OX + SW, 0, OX, 720);
    return true;
  }
  H.shot17 = { draw: draw, sample: sample };
})(typeof window !== 'undefined' ? window : globalThis);
