/* 禾集 A · Canvas 写实矢量库：金色细线重绘真实农业摄影构图。
 * 全部路径由代码实时生成，无任何位图/视频素材。
 * 光向统一：左上香槟金 #F4D9A0 最亮锐利 → 中 #C49A52 → 右下古铜 #50331E 最深稍柔。
 * 每个场景为多物体、前/中/远景的自然构图；轮廓锚点(anchors)供结尾 17 笔溯源形变。 */
(function (global) {
  'use strict';
  var C = global.HejiA.core;
  var HI = '#F4D9A0', MID = '#C49A52', DARK = '#50331E', EMBER = '#E08A3C', SOFT = '#8A6A3C';
  var TAU = Math.PI * 2;

  function goldTone(u, v) {
    var d = C.clamp(u * 0.55 + v * 0.45, 0, 1);
    var a = [244, 217, 160], b = [196, 154, 82], c = [80, 51, 30];
    var col = d < 0.5
      ? [C.lerp(a[0], b[0], d * 2), C.lerp(a[1], b[1], d * 2), C.lerp(a[2], b[2], d * 2)]
      : [C.lerp(b[0], c[0], (d - 0.5) * 2), C.lerp(b[1], c[1], (d - 0.5) * 2), C.lerp(b[2], c[2], (d - 0.5) * 2)];
    return 'rgb(' + Math.round(col[0]) + ',' + Math.round(col[1]) + ',' + Math.round(col[2]) + ')';
  }
  /* 光向色调：画面坐标 → 左上亮/右下暗 */
  function litTone(x, y) { return goldTone(x / 1280, y / 720); }

  function stroke(ctx, color, w, alpha) {
    ctx.strokeStyle = color; ctx.lineWidth = w; ctx.globalAlpha = C.clamp(alpha, 0, 1);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
  }
  function fill(ctx, color, alpha) {
    ctx.fillStyle = color; ctx.globalAlpha = C.clamp(alpha, 0, 1); ctx.fill();
  }
  function line(ctx, x0, y0, x1, y1, color, w, alpha) {
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); stroke(ctx, color, w, alpha);
  }
  function poly(ctx, pts, close, color, w, alpha) {
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    if (close) ctx.closePath();
    stroke(ctx, color, w, alpha);
  }
  /* 平滑折线（中点二次曲线） */
  function smoothPoly(ctx, pts, color, w, alpha) {
    if (pts.length < 3) { poly(ctx, pts, false, color, w, alpha); return; }
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length - 1; i++) {
      var mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2;
      ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
    }
    ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
    stroke(ctx, color, w, alpha);
  }
  function ellipse(ctx, cx, cy, rx, ry, rot, color, w, alpha) {
    ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, rot || 0, 0, TAU); stroke(ctx, color, w, alpha);
  }
  function dot(ctx, x, y, r, color, alpha) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); fill(ctx, color, alpha);
  }
  /* 种子随机（确定性，逐帧一致） */
  function rng(seed) {
    var s = seed >>> 0;
    return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }
  /* 二次贝塞尔采样 */
  function qpts(p0, p1, p2, n) {
    var out = [];
    for (var i = 0; i <= n; i++) {
      var u = i / n, v = 1 - u;
      out.push([v * v * p0[0] + 2 * v * u * p1[0] + u * u * p2[0],
                v * v * p0[1] + 2 * v * u * p1[1] + u * u * p2[1]]);
    }
    return out;
  }
  /* 折线等距重采样为 n 点（形变用） */
  function resample(pts, n) {
    var L = [0], total = 0;
    for (var i = 1; i < pts.length; i++) {
      total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      L.push(total);
    }
    if (total < 1e-6) { var o = []; for (var k = 0; k < n; k++) o.push([pts[0][0], pts[0][1]]); return o; }
    var out = [], j = 0;
    for (var s = 0; s < n; s++) {
      var d = total * s / (n - 1);
      while (j < L.length - 2 && L[j + 1] < d) j++;
      var seg = L[j + 1] - L[j] || 1, f = (d - L[j]) / seg;
      out.push([C.lerp(pts[j][0], pts[j + 1][0], f), C.lerp(pts[j][1], pts[j + 1][1], f)]);
    }
    return out;
  }

  /* ============ 通用自然部件 ============ */

  /* 单株麦/稻：茎(带节)+叶+穗(成对籽粒+芒)。返回轮廓锚点。
   * x,y 基部；h 总高；lean 倾角(rad, 正=右倾)；sc 细节等级 1=近景全细节 0.5=中景 0=远景剪影 */
  function wheatStalk(ctx, x, y, h, lean, tone, alpha, t, seed, detail) {
    var r = rng(seed);
    var sway = Math.sin(t * 0.9 + seed * 0.7) * (2 + h * 0.008);
    var headH = h * 0.30, stemH = h - headH;
    var topX = x + Math.sin(lean) * stemH + sway, topY = y - Math.cos(lean) * stemH;
    var midX = x + Math.sin(lean) * stemH * 0.5 + sway * 0.4, midY = y - stemH * 0.52;
    // 茎（双节曲线，近景加节环）
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + Math.sin(lean) * stemH * 0.25, y - stemH * 0.55, topX, topY);
    stroke(ctx, tone, detail > 0.7 ? 1.6 : 1.1, alpha * 0.95);
    if (detail > 0.7) {
      line(ctx, midX - 3, midY, midX + 3, midY - 1, tone, 1.2, alpha * 0.8);
      line(ctx, x + Math.sin(lean) * stemH * 0.22 - 2.5, y - stemH * 0.24, x + Math.sin(lean) * stemH * 0.22 + 2.5, y - stemH * 0.25, tone, 1.0, alpha * 0.7);
    }
    // 叶（1-2 片，从节处甩出的长弧叶，带中脉）
    var leaves = detail > 0.7 ? 2 : 1;
    for (var lf = 0; lf < leaves; lf++) {
      var side = lf % 2 ? 1 : -1;
      var by = y - stemH * (0.3 + lf * 0.25), bx = x + Math.sin(lean) * stemH * (0.3 + lf * 0.25);
      var ll = h * (0.32 + r() * 0.12);
      var tipX = bx + side * ll * 0.9 + sway, tipY = by - ll * 0.25 + ll * 0.28;
      var ctlX = bx + side * ll * 0.55, ctlY = by - ll * 0.55;
      ctx.beginPath(); ctx.moveTo(bx, by);
      ctx.quadraticCurveTo(ctlX, ctlY, tipX, tipY);
      ctx.quadraticCurveTo(ctlX + side * 4, ctlY + ll * 0.22, bx + side * 2, by + 3);
      stroke(ctx, tone, detail > 0.7 ? 1.2 : 0.8, alpha * 0.85);
      if (detail > 0.7) {
        ctx.beginPath(); ctx.moveTo(bx, by);
        ctx.quadraticCurveTo(ctlX + side * 2, ctlY + ll * 0.1, tipX, tipY);
        stroke(ctx, tone, 0.5, alpha * 0.5);
      }
    }
    // 穗轴（继续茎方向，微垂）
    var droop = lean * 0.6 + 0.12;
    var hx = topX + Math.sin(droop) * headH, hy = topY - Math.cos(droop) * headH;
    ctx.beginPath(); ctx.moveTo(topX, topY);
    ctx.quadraticCurveTo(topX + Math.sin(droop) * headH * 0.5, topY - headH * 0.55, hx, hy);
    stroke(ctx, tone, detail > 0.7 ? 1.4 : 1.0, alpha);
    // 籽粒：沿穗轴成对排列，粒形=尖椭圆，近景带腹沟
    var pairs = detail > 0.7 ? 8 : detail > 0.3 ? 6 : 4;
    var gw = h * 0.045, gl = h * 0.085;
    for (var p = 0; p < pairs; p++) {
      var f = (p + 0.5) / pairs;
      var px = C.lerp(topX, hx, f), py = C.lerp(topY, hy, f) - Math.sin(f * Math.PI) * headH * 0.06;
      for (var sd = -1; sd <= 1; sd += 2) {
        var ga = droop + sd * 0.55;
        var gx = px + Math.sin(ga) * gw * 1.4, gy = py - Math.cos(ga) * gw * 0.6;
        ctx.save(); ctx.translate(gx, gy); ctx.rotate(ga);
        ctx.beginPath(); ctx.moveTo(0, gl * 0.5);
        ctx.quadraticCurveTo(-gw, 0, 0, -gl * 0.5);
        ctx.quadraticCurveTo(gw, 0, 0, gl * 0.5);
        stroke(ctx, tone, detail > 0.7 ? 1.1 : 0.8, alpha * 0.95);
        if (detail > 0.7) line(ctx, 0, gl * 0.32, 0, -gl * 0.3, tone, 0.5, alpha * 0.55);
        ctx.restore();
        // 芒（细长直芒，向穗顶收拢）
        if (detail > 0.3) {
          var awnL = headH * (0.55 + r() * 0.3);
          var aa = droop + sd * 0.16;
          line(ctx, gx, gy - gl * 0.4, gx + Math.sin(aa) * awnL, gy - gl * 0.4 - Math.cos(aa) * awnL,
            tone, 0.5, alpha * 0.55);
        }
      }
    }
    // 顶粒
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(droop);
    ctx.beginPath(); ctx.moveTo(0, gl * 0.4);
    ctx.quadraticCurveTo(-gw * 0.8, 0, 0, -gl * 0.6);
    ctx.quadraticCurveTo(gw * 0.8, 0, 0, gl * 0.4);
    stroke(ctx, tone, 1.0, alpha); ctx.restore();
    return {
      stem: qpts([x, y], [x + Math.sin(lean) * stemH * 0.25, y - stemH * 0.55], [topX, topY], 12),
      head: qpts([topX, topY], [topX + Math.sin(droop) * headH * 0.5, topY - headH * 0.55], [hx, hy], 10),
      tip: [hx, hy], base: [x, y]
    };
  }

  /* 远景作物带：起伏地平线 + 密植短茎剪影 */
  function cropBand(ctx, y0, amp, seed, tone, alpha, t, density) {
    var r = rng(seed);
    ctx.beginPath(); ctx.moveTo(-10, y0 + Math.sin(seed) * amp);
    for (var s = 1; s <= 26; s++) {
      var u = s / 26;
      ctx.lineTo(-10 + u * 1300, y0 + Math.sin(u * 4.4 + seed) * amp + Math.sin(u * 9 + seed * 2) * amp * 0.4);
    }
    stroke(ctx, tone, 0.8, alpha * 0.7);
    var n = density || 60;
    for (var i = 0; i < n; i++) {
      var x = r() * 1280, hh = 10 + r() * 16;
      var yy = y0 + Math.sin((x / 1280) * 4.4 + seed) * amp;
      var ln = (r() - 0.5) * 0.3 + Math.sin(t * 0.8 + i) * 0.03;
      line(ctx, x, yy + 2, x + Math.sin(ln) * hh, yy - hh, tone, 0.6, alpha * (0.35 + r() * 0.3));
    }
  }

  /* 叶片（双子叶，带主脉/侧脉/缘齿），x,y 叶柄点，len 长，ang 朝向 */
  function leaf(ctx, x, y, len, ang, tone, alpha, detail) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    var w = len * 0.38;
    ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-w, -len * 0.3, -w * 0.8, -len * 0.75, 0, -len);
    ctx.bezierCurveTo(w * 0.8, -len * 0.75, w, -len * 0.3, 0, 0);
    stroke(ctx, tone, detail ? 1.3 : 0.9, alpha);
    line(ctx, 0, -len * 0.04, 0, -len * 0.94, tone, detail ? 0.8 : 0.5, alpha * 0.8);
    if (detail) {
      for (var i = 1; i <= 5; i++) {
        var f = i / 6, vy = -len * f, vw = w * Math.sin(Math.PI * f) * 0.8;
        ctx.beginPath(); ctx.moveTo(0, vy);
        ctx.quadraticCurveTo(-vw * 0.5, vy - len * 0.06, -vw, vy - len * 0.1);
        stroke(ctx, tone, 0.5, alpha * 0.6);
        ctx.beginPath(); ctx.moveTo(0, vy);
        ctx.quadraticCurveTo(vw * 0.5, vy - len * 0.06, vw, vy - len * 0.1);
        stroke(ctx, tone, 0.5, alpha * 0.6);
      }
    }
    ctx.restore();
  }

  /* 柑橘（圆果+油胞点+蒂环） */
  function citrus(ctx, x, y, r0, tone, hiTone, alpha, detail, seed) {
    var r = rng(seed || 9);
    ellipse(ctx, x, y, r0, r0 * 0.96, 0, tone, 1.5, alpha);
    if (detail) {
      ctx.beginPath(); ctx.ellipse(x - r0 * 0.3, y - r0 * 0.32, r0 * 0.34, r0 * 0.2, -0.7, Math.PI * 0.9, Math.PI * 1.95);
      stroke(ctx, hiTone, 1.0, alpha * 0.8);
      for (var i = 0; i < 26; i++) {
        var a = r() * TAU, rr = Math.sqrt(r()) * r0 * 0.85;
        dot(ctx, x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.95, 0.7, tone, alpha * 0.4);
      }
      ellipse(ctx, x + r0 * 0.1, y - r0 * 0.9, r0 * 0.1, r0 * 0.05, 0.2, tone, 0.8, alpha * 0.8);
    }
    var pts = [];
    for (var k = 0; k <= 16; k++) { var a2 = k / 16 * TAU; pts.push([x + Math.cos(a2) * r0, y + Math.sin(a2) * r0 * 0.96]); }
    return pts;
  }

  /* 枝条（带分叉与皮孔纹理） */
  function branch(ctx, p0, p1, p2, w, tone, alpha, detail) {
    ctx.beginPath(); ctx.moveTo(p0[0], p0[1]);
    ctx.quadraticCurveTo(p1[0], p1[1], p2[0], p2[1]);
    stroke(ctx, tone, w, alpha);
    if (detail) {
      ctx.beginPath(); ctx.moveTo(p0[0] + 2, p0[1] + 2);
      ctx.quadraticCurveTo(p1[0] + 2, p1[1] + 3, p2[0] + 1, p2[1] + 2);
      stroke(ctx, tone, w * 0.4, alpha * 0.5);
    }
  }

  /* 土垄/地面纹理（透视横线+土块颗粒） */
  function soilRows(ctx, yTop, yBot, seed, tone, alpha, rows) {
    var r = rng(seed);
    for (var i = 0; i < rows; i++) {
      var f = i / (rows - 1), y = C.lerp(yTop, yBot, f * f);
      ctx.beginPath(); ctx.moveTo(-10, y);
      for (var s = 1; s <= 20; s++) {
        var u = s / 20;
        ctx.lineTo(-10 + u * 1300, y + Math.sin(u * 7 + seed + i) * (2 + f * 5));
      }
      stroke(ctx, tone, 0.6 + f * 0.7, alpha * (0.3 + f * 0.45));
    }
    for (var k = 0; k < 40; k++) {
      var fx = r() * 1280, ff = r();
      var fy = C.lerp(yTop, yBot, ff * ff);
      ellipse(ctx, fx, fy, 2 + ff * 5, 1 + ff * 2.5, r(), tone, 0.5, alpha * (0.2 + ff * 0.35));
    }
  }

  global.HejiA = global.HejiA || {};
  global.HejiA.vec = {
    HI: HI, MID: MID, DARK: DARK, EMBER: EMBER, SOFT: SOFT, TAU: TAU,
    goldTone: goldTone, litTone: litTone, stroke: stroke, fill: fill, line: line,
    poly: poly, smoothPoly: smoothPoly, ellipse: ellipse, dot: dot, rng: rng,
    qpts: qpts, resample: resample,
    wheatStalk: wheatStalk, cropBand: cropBand, leaf: leaf,
    citrus: citrus, branch: branch, soilRows: soilRows
  };
})(typeof window !== 'undefined' ? window : globalThis);
