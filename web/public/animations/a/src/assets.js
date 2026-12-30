/* 禾集 A · 矢量资产解码与渲染。
 * paths.js 为离线管线(tools/extract.py)从授权源片/CC0摄影提取的真实图像几何:
 * base64 仅是折线坐标的二进制打包, 解码后为纯矢量 Path2D, 运行时无位图/视频。
 * 渲染: 按(层风格×光向分桶×onset高亮档)预构建 Path2D, 每帧少量 stroke 调用;
 * 镜头运动 = 离线 ECC 仿射关键帧插值, 以 ctx.transform 作用于路径。 */
(function (global) {
  'use strict';
  var C = global.HejiA.core;
  var W = 1280, H = 720;

  function b64ToBytes(b64) {
    var bin = atob(b64), n = bin.length, out = new Uint8Array(n);
    for (var i = 0; i < n; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  var BYTES = null, META = null, CACHE = {};
  function dv() { return new DataView(BYTES.buffer, BYTES.byteOffset, BYTES.byteLength); }

  /* 光向分桶: 左上香槟金 → 中古铜金 → 右下古铜(保持可见, 避免近全黑) */
  var BUCKETS = 5;
  var TONE = ['#F4D9A0', '#E3C286', '#C49A52', '#9A7440', '#6E4E2C'];
  var STYLE = {
    edge:  { w: [1.59, 1.43, 1.27, 1.11, 1.01], a: [0.95, 0.88, 0.78, 0.68, 0.6] },
    iso:   { w: [1.0, 0.95, 0.9, 0.85, 0.8], a: [0.5, 0.45, 0.4, 0.35, 0.3] },
    bg:    { w: [0.85, 0.8, 0.75, 0.7, 0.65], a: [0.4, 0.36, 0.32, 0.28, 0.24] },
    hatch: { w: [0.8, 0.75, 0.7, 0.68, 0.65], a: [0.34, 0.3, 0.27, 0.24, 0.22] },
    /* 第四轮: 照片明暗→方向性刻线分层(hi关键高光 / eng0亮稀 / eng1中 / eng2暗密 / cross交叉) */
    hi:    { w: [2.16, 2.05, 1.89, 1.73, 1.62], a: [0.95, 0.9, 0.85, 0.78, 0.7],
             col: ['#FFF3D6', '#FFEBC4', '#F8DFAE', '#EAC98F', '#D9B377'] },
    eng0:  { w: [1.05, 1.0, 0.95, 0.9, 0.85], a: [0.72, 0.66, 0.6, 0.54, 0.48] },
    eng1:  { w: [1.0, 0.95, 0.9, 0.85, 0.8], a: [0.6, 0.55, 0.5, 0.45, 0.4] },
    eng2:  { w: [0.95, 0.9, 0.85, 0.8, 0.75], a: [0.55, 0.5, 0.46, 0.42, 0.38] },
    cross: { w: [0.9, 0.85, 0.8, 0.78, 0.75], a: [0.5, 0.46, 0.42, 0.38, 0.34] }
  };

  function decode(name) {
    init();
    if (CACHE[name]) return CACHE[name];
    var m = META[name], d = dv();
    var layers = [];
    for (var li = 0; li < m.l.length; li++) {
      var L = m.l[li], st = STYLE[L.s] || STYLE.edge;
      var buckets = [];
      for (var b = 0; b < BUCKETS; b++) buckets.push({ p: new Path2D(), n: 0 });
      var hot = { p: new Path2D(), n: 0 };   // onset 高亮子集(每7条取1)
      var pi = 0;
      for (var k = 0; k < L.p.length; k++) {
        var off = L.p[k][0], n = L.p[k][1];
        var x = d.getInt16(off, true), y = d.getInt16(off + 2, true);
        var sx = x, sy = y, cx = x, cy = y;
        var bminx = x, bmaxx = x, bminy = y, bmaxy = y, nearB = 0;
        var path = new Path2D();
        path.moveTo(x, y);
        for (var i = 1; i < n; i++) {
          x += d.getInt8(off + 2 + i * 2);
          y += d.getInt8(off + 3 + i * 2);
          path.lineTo(x, y);
          cx += x; cy += y;
          if (x < bminx) bminx = x; if (x > bmaxx) bmaxx = x;
          if (y < bminy) bminy = y; if (y > bmaxy) bmaxy = y;
          if (x < 14 || y < 14 || x > W - 14 || y > H - 14) nearB++;
        }
        cx /= n; cy /= n;
        /* M01 水焦散: 源片画框/贴边直边会在整幅画面形成矩形框, 只保留画面内真实水纹 */
        if (name === 'caustics') {
          var spanX = bmaxx - bminx, spanY = bmaxy - bminy;
          var straight = (spanX > W * 0.72 && spanY < H * 0.06) || (spanY > H * 0.72 && spanX < W * 0.06);
          if (straight || nearB > n * 0.35 ||
              bminx < 18 || bminy < 18 || bmaxx > W - 18 || bmaxy > H - 18) continue;
        }
        /* 9 长镜局部层级：压 <12px 非主体噪碎片，不动 17 条引用路径编号 */
        if (L.s !== 'edge' && L.s !== 'hi' && n < 6 && Math.hypot(cx - sx, cy - sy) < 12) continue;
        var u = C.clamp((cx / W) * 0.55 + (cy / H) * 0.45, 0, 1);
        var b2 = Math.min(BUCKETS - 1, Math.floor(u * BUCKETS));
        buckets[b2].p.addPath(path); buckets[b2].n++;
        if ((L.s === 'edge' || L.s === 'hi') && (pi++ % 7 === 0)) { hot.p.addPath(path); hot.n++; }
      }
      layers.push({ s: L.s, st: st, buckets: buckets, hot: hot });
    }
    var dots = new Path2D(), dn = m.d[1], doff = m.d[0];
    var cnt = d.getUint16(doff, true);
    for (var j = 0; j < cnt; j++) {
      var dx = d.getUint16(doff + 2 + j * 4, true) / 4;
      var dy = d.getUint16(doff + 4 + j * 4, true) / 4;
      dots.moveTo(dx + 1.1, dy);
      dots.arc(dx, dy, 1.1, 0, 6.2832);
    }
    var asset = { name: name, w: m.w, h: m.h, layers: layers, dots: dots, dn: dn, m: m.m };
    CACHE[name] = asset;
    return asset;
  }

  /* 镜头运动: 关键帧仿射插值 → [a,b,c,d,e,f] */
  function camAt(asset, t) {
    var cam = asset.m && asset.m.cam;
    if (!cam || !cam.length) return [1, 0, 0, 1, 0, 0];
    if (t <= cam[0][0]) return cam[0].slice(1);
    var last = cam[cam.length - 1];
    if (t >= last[0]) return last.slice(1);
    for (var i = 1; i < cam.length; i++) {
      if (t <= cam[i][0]) {
        var A = cam[i - 1], B = cam[i];
        var u = C.smoothstep(A[0], B[0], t), out = [];
        for (var k = 1; k < 7; k++) out.push(C.lerp(A[k], B[k], u));
        return out;
      }
    }
    return last.slice(1);
  }

  /* 离屏矢量渲染缓存: 每资产一次性把 Path2D 描边到透明离屏画布(1.5x超采样),
   * 之后每帧仅 drawImage + 仿射变换。缓存是矢量路径的渲染结果, 非外部位图素材。 */
  var SS = 1.5;
  function bake(a) {
    if (a._bake) return a._bake;
    var cv = document.createElement('canvas');
    cv.width = Math.round(a.w * SS); cv.height = Math.round(a.h * SS);
    var cx = cv.getContext('2d');
    cx.scale(SS, SS);
    cx.lineCap = 'round'; cx.lineJoin = 'round';
    for (var li = 0; li < a.layers.length; li++) {
      var L = a.layers[li];
      for (var b = 0; b < BUCKETS; b++) {
        var bk = L.buckets[b];
        if (!bk.n) continue;
        cx.strokeStyle = (L.st.col || TONE)[b];
        cx.lineWidth = L.st.w[b];
        cx.globalAlpha = L.st.a[b];
        cx.stroke(bk.p);
      }
    }
    if (a.dn) {
      cx.fillStyle = '#D4AF6E';
      cx.globalAlpha = 0.7;
      cx.fill(a.dots);
    }
    /* onset 高亮层(每7条edge取1, 亮香槟金) */
    var hv = document.createElement('canvas');
    hv.width = cv.width; hv.height = cv.height;
    var hx = hv.getContext('2d');
    hx.scale(SS, SS);
    hx.lineCap = 'round'; hx.lineJoin = 'round';
    hx.strokeStyle = '#FFEBC4';
    for (var lj = 0; lj < a.layers.length; lj++) {
      var Lj = a.layers[lj];
      if (!Lj.hot.n) continue;
      hx.lineWidth = Lj.st.w[0] + 0.4;
      hx.globalAlpha = 0.55;
      hx.stroke(Lj.hot.p);
    }
    a._bake = { base: cv, hot: hv };
    return a._bake;
  }

  function init() {
    if (BYTES) return;
    META = global.HejiA.assetMeta;
    BYTES = b64ToBytes(global.HejiA.assetBin);
    API.bytes = BYTES; API.view = new DataView(BYTES.buffer, BYTES.byteOffset, BYTES.byteLength);
  }
  function draw(ctx, name, t, alpha, boost, cmOverride) {
    if (alpha <= 0.004) return;
    var a = decode(name);
    var bk = bake(a);
    var cm = cmOverride || camAt(a, t);
    ctx.save();
    ctx.transform(cm[0], cm[1], cm[2], cm[3], cm[4], cm[5]);
    ctx.globalAlpha = C.clamp(alpha, 0, 1);
    ctx.drawImage(bk.base, 0, 0, a.w, a.h);
    if (boost > 0.02) {
      ctx.globalAlpha = C.clamp(alpha * boost, 0, 1);
      ctx.drawImage(bk.hot, 0, 0, a.w, a.h);
    }
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  /* 绘制资产: alpha 整体透明度, boost onset 高光(0..1), t 用于镜头运动 */
  /* 锚点(资产坐标) → 屏幕坐标(经镜头运动) */
  function anchor(name, key, t) {
    var a = decode(name);
    var pts = a.m.anchors && a.m.anchors[key];
    if (!pts) throw new Error('missing anchor ' + name + '.' + key);
    var cm = camAt(a, t == null ? (a.m.cam ? a.m.cam[a.m.cam.length - 1][0] : 0) : t);
    return pts.map(function (p) {
      return [cm[0] * p[0] + cm[2] * p[1] + cm[4], cm[1] * p[0] + cm[3] * p[1] + cm[5]];
    });
  }

  function names() { init(); return Object.keys(META); }

  var API = { init: init, draw: draw, decode: decode, anchor: anchor, camAt: camAt, names: names, TONE: TONE };
  global.HejiA.assets = API;
})(typeof window !== 'undefined' ? window : globalThis);
