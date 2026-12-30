/* 禾集 A · HIFI-A 金属雕刻矢量播放层（仅 S05 葡萄 12s / S03 麦穗 6.5s）。
 * 资产 hifi-grapes.js / hifi-wheat.js 由 tools/hifi_engrave.py 从 tools/refs 授权 CC0 照片离线提取：
 * base64 仅为 int16 首点 + int8 增量折线坐标打包，运行时解码为 Path2D 描边，无位图/视频/帧序列。
 * 分层：T0..T5 = 明暗档刻线（高光细密→暗部稀疏），X1 = 暗部交叉，
 *       B0..B3 = 真实边界闭合光滑样条，A0/A1 = 颖壳受光边/芒/茎。
 * 每个资产按（档位）预构建 Path2D → 离屏 1.5x 超采样烘焙一次，之后每帧仅仿射 + drawImage。 */
(function (global) {
  'use strict';
  var C = global.HejiA.core;
  var W = 1280, H = 720, SS = 1.5;

  /* 绘制顺序：暗→亮，先刻线/交叉，再轮廓，再亮边 */
  var ORDER = ['T5', 'T4', 'T3', 'T2', 'T1', 'T0', 'X1', 'X0', 'A1', 'A0', 'B3', 'B2', 'B1', 'B0'];
  var ST = {
    T0: { c: '#FFF2D2', w: 1.05, a: 0.98, t: 0 }, T1: { c: '#F4D9A0', w: 1.0, a: 0.92, t: 1 },
    T2: { c: '#E2BF80', w: 0.95, a: 0.82, t: 2 }, T3: { c: '#BE9557', w: 0.9, a: 0.72, t: 3 },
    T4: { c: '#91693A', w: 0.85, a: 0.62, t: 4 }, T5: { c: '#6B4A2A', w: 0.8, a: 0.5, t: 5 },
    X0: { c: '#A07B45', w: 0.8, a: 0.5, t: 3 }, X1: { c: '#6B4A2A', w: 0.75, a: 0.44, t: 5 },
    A0: { c: '#FFF3D8', w: 0.95, a: 0.92, t: 0 }, A1: { c: '#E4C07E', w: 0.85, a: 0.78, t: 2 },
    B0: { c: '#FFF1CC', w: 1.35, a: 0.95, t: 0 }, B1: { c: '#F0D49B', w: 1.2, a: 0.86, t: 1 },
    B2: { c: '#C9A160', w: 1.05, a: 0.74, t: 2 }, B3: { c: '#94703C', w: 0.95, a: 0.6, t: 3 }
  };

  function b64ToBytes(b64) {
    var bin = atob(b64), n = bin.length, out = new Uint8Array(n);
    for (var i = 0; i < n; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function interp(cam, t) {
    if (t <= cam[0][0]) return cam[0].slice(1);
    var last = cam[cam.length - 1];
    if (t >= last[0]) return last.slice(1);
    for (var i = 1; i < cam.length; i++) {
      if (t <= cam[i][0]) {
        var A = cam[i - 1], B = cam[i], u = C.smoothstep(A[0], B[0], t), o = [];
        for (var k = 1; k < 7; k++) o.push(C.lerp(A[k], B[k], u));
        return o;
      }
    }
    return last.slice(1);
  }

  var CACHE = {};
  function decode(name) {
    if (CACHE[name]) return CACHE[name];
    var rec = global.HejiA.hifi && global.HejiA.hifi[name];
    if (!rec) return null;
    var meta = rec.meta, bytes = b64ToBytes(rec.bin);
    var dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    var byStyle = {}, hot = { p: new Path2D(), n: 0 };
    for (var li = 0; li < meta.l.length; li++) {
      var L = meta.l[li], st = ST[L.s];
      if (!st) continue;
      var p2 = byStyle[L.s] || (byStyle[L.s] = new Path2D());
      for (var k = 0; k < L.p.length; k++) {
        var off = L.p[k][0], n = L.p[k][1];
        var x = dv.getInt16(off, true), y = dv.getInt16(off + 2, true);
        var path = new Path2D();
        path.moveTo(x, y);
        for (var i = 1; i < n; i++) {
          x += dv.getInt8(off + 2 + i * 2);
          y += dv.getInt8(off + 3 + i * 2);
          path.lineTo(x, y);
        }
        p2.addPath(path);
        /* onset 高亮子集：真实边界/颖壳受光边里每 5 条取 1 */
        if ((L.s === 'B0' || L.s === 'B1' || L.s === 'A0') && (L.p.length > 24) && (k % 5 === 0)) {
          hot.p.addPath(path); hot.n++;
        }
      }
    }
    var cv = document.createElement('canvas');
    cv.width = Math.round(W * SS); cv.height = Math.round(H * SS);
    var cx = cv.getContext('2d');
    cx.scale(SS, SS); cx.lineCap = 'round'; cx.lineJoin = 'round';
    for (var q = 0; q < ORDER.length; q++) {
      var s = ORDER[q], pp = byStyle[s];
      if (!pp) continue;
      cx.strokeStyle = ST[s].c; cx.lineWidth = ST[s].w; cx.globalAlpha = ST[s].a;
      cx.stroke(pp);
    }
    var hv = document.createElement('canvas');
    hv.width = cv.width; hv.height = cv.height;
    var hx = hv.getContext('2d');
    hx.scale(SS, SS); hx.lineCap = 'round'; hx.lineJoin = 'round';
    hx.strokeStyle = '#FFEBC4'; hx.lineWidth = 1.5; hx.globalAlpha = 0.6;
    if (hot.n) hx.stroke(hot.p);
    var a = { name: name, w: W, h: H, cam: meta.cam, base: cv, hot: hv, n: meta.l.reduce(function (s2, L) { return s2 + L.p.length; }, 0) };
    CACHE[name] = a;
    return a;
  }

  function draw(ctx, name, t, alpha, boost) {
    if (alpha <= 0.004) return;
    if (grouped(name)) { drawGrouped(ctx, name, t, alpha, boost); return; }
    var a = decode(name);
    if (!a) return;
    var cm = interp(a.cam, t);
    ctx.save();
    ctx.transform(cm[0], cm[1], cm[2], cm[3], cm[4], cm[5]);
    ctx.globalAlpha = C.clamp(alpha, 0, 1);
    ctx.drawImage(a.base, 0, 0, W, H);
    if (boost > 0.02) {
      ctx.globalAlpha = C.clamp(alpha * boost, 0, 1);
      ctx.drawImage(a.hot, 0, 0, W, H);
    }
    ctx.restore();
    ctx.globalAlpha = 1;
  }


  /* ---- LIVEFIELD 分组资产(meta.groups): S07 蒲公英/麦田 ----
   * 每组自带实测深度与独立相机关键帧(源片真实 PTS 仿射 + 微风摆动/种子脱落/自转)。
   * 大组(>200 条路径)烘焙成离屏矢量描边缓存; 小组(脱落种子)逐帧矢量描边(真实旋转)。 */
  var SSG = 1.25, GCACHE = {};
  function bakeGroup(g) {
    var cv = document.createElement('canvas');
    cv.width = Math.round(W * SSG); cv.height = Math.round(H * SSG);
    var cx = cv.getContext('2d');
    cx.scale(SSG, SSG); cx.lineCap = 'round'; cx.lineJoin = 'round';
    for (var q = 0; q < ORDER.length; q++) {
      var s = ORDER[q], pp = g.byS[s];
      if (!pp) continue;
      cx.strokeStyle = ST[s].c; cx.lineWidth = ST[s].w; cx.globalAlpha = ST[s].a;
      cx.stroke(pp);
    }
    return cv;
  }
  function decodeGrouped(name) {
    if (GCACHE[name]) return GCACHE[name];
    var rec = global.HejiA.hifi && global.HejiA.hifi[name];
    if (!rec || !rec.meta.groups) return null;
    var meta = rec.meta, bytes = b64ToBytes(rec.bin);
    var dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    var groups = [];
    for (var gi = 0; gi < meta.groups.length; gi++) {
      var G = meta.groups[gi], byS = {}, n = 0, hot = { p: new Path2D(), n: 0 };
      var cleanH = !!(meta.borderClean && G.id === 'hands_main');
      var cleanP = !!(meta.borderClean && G.id === 'petal_main');
      for (var li = 0; li < G.l.length; li++) {
        var L = G.l[li], st = ST[L.s];
        if (!st) continue;
        var p2 = byS[L.s] || (byS[L.s] = new Path2D());
        for (var k = 0; k < L.p.length; k++) {
          var off = L.p[k][0], np = L.p[k][1];
          var x = dv.getInt16(off, true), y = dv.getInt16(off + 2, true);
          var x0 = x, y0 = y, x1 = x, y1 = y, minx = x, maxx = x, miny = y, maxy = y;
          var path = new Path2D();
          path.moveTo(x, y);
          for (var i = 1; i < np; i++) {
            x += dv.getInt8(off + 2 + i * 2);
            y += dv.getInt8(off + 3 + i * 2);
            path.lineTo(x, y);
            x1 = x; y1 = y;
            if (x < minx) minx = x; if (x > maxx) maxx = x;
            if (y < miny) miny = y; if (y > maxy) maxy = y;
          }
          /* 避开真实片中无用边框、水印遮罩锐边与源片边界，保留真实主体 */
          if (cleanH || cleanP) {
            var dx = x1 - x0, dy = y1 - y0, ln = Math.hypot(dx, dy);
            var wmSharp = minx < 300 && miny < 95 && np >= 4 &&
                          (Math.abs(dy) < 14 || (Math.abs(dx) > 45 && Math.abs(dy) < 0.28 * Math.abs(dx)));
            if (cleanH && miny < 62 && minx < 420) continue;
            var topSmall = cleanP && minx < 450 && miny < 95 && (maxx - minx) < 40 && (maxy - miny) < 14 && (L.s === 'T4' || L.s === 'T5' || L.s === 'T3' || L.s === 'T2' || L.s === 'T1' || L.s === 'T0');
            var wmRect = cleanP && minx > 180 && minx < 420 && miny > 35 && miny < 95 && (maxx - minx) < 40 && (maxy - miny) < 30;
            if (cleanP && ( (minx < 450 && miny < 95 && !topSmall) || (wmRect && L.s !== 'T4' && L.s !== 'T5') ||
                           (minx > W - 120 && miny < 130) ||
                           (miny < 45 && maxy < 140 && maxx > W - 24 && (maxy - miny) > 40) ||
                           (ln > 16 && (Math.abs(dx) < 4 || Math.abs(dy) < 4)) )) continue;
            if (Math.max(x0, x1) > W - 24 || Math.max(y0, y1) > H - 28 || Math.min(x0, x1) < 24) continue;
          }
          p2.addPath(path); n++;
          if ((L.s === 'A0' || L.s === 'A1' || L.s === 'B0') && (k % 6 === 0)) { hot.p.addPath(path); hot.n++; }
        }
      }
      var g0 = { id: G.id, depth: G.depth, cam: G.cam, byS: byS, n: n, hot: hot };
      if (n >= 200) g0.base = bakeGroup(g0);
      groups.push(g0);
    }
    var A = { name: name, groups: groups, meta: meta };
    GCACHE[name] = A;
    return A;
  }
  function drawGrouped(ctx, name, t, alpha, boost) {
    var a = decodeGrouped(name);
    if (!a) return false;
    ctx.save();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (var gi = 0; gi < a.groups.length; gi++) {
      var g = a.groups[gi];
      if (!g.n) continue;
      var cm = interp(g.cam, t);
      ctx.save();
      ctx.transform(cm[0], cm[1], cm[2], cm[3], cm[4], cm[5]);
      if (g.base) {
        ctx.globalAlpha = C.clamp(alpha, 0, 1);
        ctx.drawImage(g.base, 0, 0, W, H);
      } else {
        for (var q = 0; q < ORDER.length; q++) {
          var s = ORDER[q], pp = g.byS[s];
          if (!pp) continue;
          ctx.strokeStyle = ST[s].c; ctx.lineWidth = ST[s].w;
          ctx.globalAlpha = C.clamp(alpha * ST[s].a, 0, 1);
          ctx.stroke(pp);
        }
      }
      if (boost > 0.02 && g.hot.n) {
        ctx.strokeStyle = '#FFEBC4'; ctx.lineWidth = 1.6;
        ctx.globalAlpha = C.clamp(alpha * boost * 0.7, 0, 1);
        ctx.stroke(g.hot.p);
      }
      ctx.restore();
    }
    ctx.restore();
    ctx.globalAlpha = 1;
    return true;
  }
  function grouped(name) {
    var rec = global.HejiA.hifi && global.HejiA.hifi[name];
    return !!(rec && rec.meta && rec.meta.groups);
  }
  function ready(name) {
    if (global.HejiA.hifiOff) return false;
    if (name === 'hands' || name === 'petalSpiral') {
      var G = global.HejiA.hifi;
      return !!(G && G[name] && G[name].meta && G[name].meta.borderClean);
    }
    return !!(global.HejiA.hifi && global.HejiA.hifi[name || 'grapes']);
  }
  global.HejiA.hifi.grouped = grouped;
  global.HejiA.hifi.drawGrouped = drawGrouped;
  global.HejiA.hifi.decodeGrouped = decodeGrouped;
  global.HejiA.hifi = global.HejiA.hifi || {};
  global.HejiA.hifi.draw = draw;
  global.HejiA.hifi.ready = ready;
  global.HejiA.hifi.decode = decode;
})(typeof window !== 'undefined' ? window : globalThis);
