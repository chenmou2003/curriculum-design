/* B 九格真实金属植物浮雕（第四次视觉精修）
 * 每格为可辨认的真实蔬果/植物微型场景：柑橘剖面（果肉囊/隔膜/皮层油胞）、
 * 稻/麦穗（交叠颖壳/腹沟/芒）、石榴（籽室/籽粒）、带锯齿与三级分叉叶脉的叶片、
 * 嫩芽（子叶/胚轴/种皮）、无花果纵切（花序丝/籽）、番茄（萼叶/籽房/果棱）、
 * 开裂豆荚（荚厚/缝线/种子/卷须）。
 * 分层：base=浮雕暗铜底影 fill / shadow=偏移厚边 / engrave=暗铜阴刻排线 /
 *       mid=古铜结构层 / main=香槟金主浮雕轮廓 / hi=左上方向光高光。
 * 局部坐标 [-50,50]，纯矢量，确定性伪随机，运行时零位图/外链。
 */
(function (root) {
  'use strict';
  function P(x, y) { return x.toFixed(1) + ' ' + y.toFixed(1); }
  function f1(v) { return v.toFixed(1); }
  function lerp(a, b, x) { return a + (b - a) * x; }
  function rng(seed) {
    var s = seed >>> 0;
    return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }
  function dotD(x, y, r) {
    return 'M' + P(x - r, y) + ' a' + f1(r) + ' ' + f1(r) + ' 0 1 0 ' + f1(2 * r) + ' 0 a' + f1(r) + ' ' + f1(r) + ' 0 1 0 ' + f1(-2 * r) + ' 0 ';
  }
  function arcD(cx, cy, rx, ry, a0, a1) {
    var r0 = a0 * Math.PI / 180, r1 = a1 * Math.PI / 180;
    return 'M' + P(cx + rx * Math.cos(r0), cy + ry * Math.sin(r0)) +
      ' A' + f1(rx) + ' ' + f1(ry) + ' 0 ' + (Math.abs(a1 - a0) > 180 ? 1 : 0) + ' 1 ' +
      P(cx + rx * Math.cos(r1), cy + ry * Math.sin(r1));
  }
  function ellipseD(cx, cy, rx, ry, rot) {
    var c = Math.cos((rot || 0) * Math.PI / 180), s = Math.sin((rot || 0) * Math.PI / 180);
    function T(x, y) { return [cx + x * c - y * s, cy + x * s + y * c]; }
    var a = T(-rx, 0), b = T(0, -ry), d = T(rx, 0), e = T(0, ry);
    return 'M' + P(a[0], a[1]) + ' C' + P(a[0] - c * rx * 0.05 - s * ry * 0.55, a[1] - s * rx * 0.05 + c * ry * 0.55) +
      ' ' + P(b[0] - c * rx * 0.55 + s * ry * 0.05, b[1] - s * rx * 0.55 - c * ry * 0.05) + ' ' + P(b[0], b[1]) +
      ' C' + P(b[0] + c * rx * 0.55 + s * ry * 0.05, b[1] + s * rx * 0.55 - c * ry * 0.05) +
      ' ' + P(d[0] + c * rx * 0.05 + s * ry * 0.55, d[1] + s * rx * 0.05 - c * ry * 0.55) + ' ' + P(d[0], d[1]) +
      ' C' + P(d[0] + c * rx * 0.05 - s * ry * 0.55, d[1] + s * rx * 0.05 + c * ry * 0.55) +
      ' ' + P(e[0] + c * rx * 0.55 - s * ry * 0.05, e[1] + s * rx * 0.55 + c * ry * 0.05) + ' ' + P(e[0], e[1]) +
      ' C' + P(e[0] - c * rx * 0.55 - s * ry * 0.05, e[1] - s * rx * 0.55 + c * ry * 0.05) +
      ' ' + P(a[0] - c * rx * 0.05 + s * ry * 0.55, a[1] - s * rx * 0.05 - c * ry * 0.55) + ' ' + P(a[0], a[1]) + ' Z';
  }
  // 真实披针叶（不对称+叶尖收锋+中脉）
  function leafD(bx, by, len, wid, deg, curl) {
    curl = curl || 0;
    var r = deg * Math.PI / 180, ux = Math.cos(r), uy = Math.sin(r), px = -uy, py = ux;
    function T(u, v) { return [bx + ux * u + px * v, by + uy * u + py * v]; }
    var m = T(len * 0.5, curl), t = T(len, curl * 0.5);
    var c1 = T(len * 0.22, wid), c2 = T(len * 0.76, wid * 0.65 + curl);
    var c3 = T(len * 0.76, -wid * 0.62 + curl), c4 = T(len * 0.22, -wid * 0.85);
    var b1 = T(len * 0.13, 0), b2 = T(len * 0.86, curl * 0.7);
    return 'M' + P(bx, by) + ' C' + P(c1[0], c1[1]) + ' ' + P(c2[0], c2[1]) + ' ' + P(t[0], t[1]) +
      ' C' + P(c3[0], c3[1]) + ' ' + P(c4[0], c4[1]) + ' ' + P(bx, by) + ' Z' +
      ' M' + P(b1[0], b1[1]) + ' Q' + P(m[0], m[1]) + ' ' + P(b2[0], b2[1]);
  }
  // 颖壳/谷粒（带外稃弧度、腹沟与基部小穗柄）
  function glumeD(bx, by, len, wid, deg, awn) {
    var r = deg * Math.PI / 180, ux = Math.cos(r), uy = Math.sin(r), px = -uy, py = ux;
    function T(u, v) { return [bx + ux * u + px * v, by + uy * u + py * v]; }
    var t = T(len, 0), c1 = T(len * 0.28, wid), c2 = T(len * 0.80, wid * 0.55);
    var c3 = T(len * 0.78, -wid * 0.52), c4 = T(len * 0.25, -wid * 0.9);
    var g0 = T(len * 0.16, wid * 0.08), gm = T(len * 0.52, wid * 0.22), g1 = T(len * 0.84, -wid * 0.06);
    var d = 'M' + P(bx, by) + ' C' + P(c1[0], c1[1]) + ' ' + P(c2[0], c2[1]) + ' ' + P(t[0], t[1]) +
      ' C' + P(c3[0], c3[1]) + ' ' + P(c4[0], c4[1]) + ' ' + P(bx, by) + ' Z ' +
      'M' + P(g0[0], g0[1]) + ' Q' + P(gm[0], gm[1]) + ' ' + P(g1[0], g1[1]);
    if (awn) {
      var a1 = T(len + awn * 0.55, -2), a2 = T(len + awn, -4);
      d += ' M' + P(t[0], t[1]) + ' Q' + P(a1[0], a1[1]) + ' ' + P(a2[0], a2[1]);
    }
    return d;
  }
  // 泪滴籽粒
  function seedD(x, y, r, rot) {
    var c = Math.cos(rot * Math.PI / 180), s = Math.sin(rot * Math.PI / 180);
    function T(px, py) { return [x + px * c - py * s, y + px * s + py * c]; }
    var a = T(-r, 0), b = T(0, -r * 1.32), m1 = T(-r * 0.9, -r * 0.9), m2 = T(r * 0.95, -r * 0.75), m3 = T(r, r * 0.55), m4 = T(-r * 0.6, r * 0.95);
    return 'M' + P(a[0], a[1]) + ' Q' + P(m1[0], m1[1]) + ' ' + P(b[0], b[1]) +
      ' Q' + P(m2[0], m2[1]) + ' ' + P(m3[0], m3[1]) + ' Q' + P(m4[0], m4[1]) + ' ' + P(a[0], a[1]) + ' Z';
  }
  function seedCluster(cx, cy, rx, ry, step, r, seed) {
    var rnd = rng(seed), d = '', row = 0;
    for (var y = -ry; y <= ry; y += step * 0.82, row++) {
      for (var x = -rx + (row % 2 ? step / 2 : 0); x <= rx; x += step) {
        var jx = x + (rnd() - 0.5) * step * 0.42, jy = y + (rnd() - 0.5) * step * 0.42;
        if ((jx * jx) / (rx * rx) + (jy * jy) / (ry * ry) > 1) continue;
        d += seedD(cx + jx, cy + jy, r * (0.82 + rnd() * 0.38), rnd() * 360);
      }
    }
    return d;
  }
  function peelDots(cx, cy, r0, r1, n, r, seed) {
    var rnd = rng(seed), d = '';
    for (var i = 0; i < n; i++) {
      var a = i * 2.399963 + (rnd() - 0.5) * 0.12, rr = r0 + (r1 - r0) * ((i * 0.618034 + rnd() * 0.08) % 1);
      d += dotD(cx + rr * Math.cos(a), cy + rr * Math.sin(a), r * (0.7 + rnd() * 0.6));
    }
    return d;
  }

  // 铜版排线：沿曲面法向/切向的短刻线，局部有体积与明暗
  function hatchD(x0, y0, x1, y1, n, amp, bend, seed) {
    var rnd = rng(seed), d = '';
    for (var i = 0; i < n; i++) {
      var f = (i + 0.35 + rnd() * 0.3) / n;
      var x = lerp(x0, x1, f), y = lerp(y0, y1, f);
      var l = amp * (0.55 + rnd() * 0.75);
      var dx = x1 - x0, dy = y1 - y0, dl = Math.hypot(dx, dy) || 1;
      var nx = -dy / dl, ny = dx / dl;
      d += 'M' + P(x - nx * l * 0.5, y - ny * l * 0.5) +
        ' Q' + P(x + dx / dl * bend + nx * l * 0.1, y + dy / dl * bend + ny * l * 0.1) +
        ' ' + P(x + nx * l * 0.5, y + ny * l * 0.5);
    }
    return d;
  }
  // 不规则有机闭合轮廓（真实轮廓采样点 → 平滑 Catmull-Rom 闭合曲线）
  function organicD(pts, tension) {
    var n = pts.length, t = tension == null ? 0.18 : tension, d = 'M' + P(pts[0][0], pts[0][1]);
    for (var i = 0; i < n; i++) {
      var p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      d += ' C' + P(p1[0] + (p2[0] - p0[0]) * t, p1[1] + (p2[1] - p0[1]) * t) +
        ' ' + P(p2[0] - (p3[0] - p1[0]) * t, p2[1] - (p3[1] - p1[1]) * t) +
        ' ' + P(p2[0], p2[1]);
    }
    return d + ' Z';
  }

  var PLANTS = {};

  // 1 柑橘横切·铜版精雕：源照片不规则果皮/油胞/白瓤 + 10 瓣不对称果肉囊/汁胞/果蒂
  PLANTS.citrus = (function () {
    var sr = rng(1109), base = [], mid = [], engrave = [], hi = [], main = [];
    // 主轮廓取 31fde6f6 可读不规则果形（源 citrus_517 实果偏梨形、果肩起伏）
    var outer = organicD([[-3,-42],[11,-41],[24,-36],[34,-27],[41,-14],[43,0],[40,15],[33,28],[21,37],[6,42],[-10,41],[-24,36],[-34,27],[-41,13],[-43,-2],[-39,-18],[-31,-30],[-18,-39]],0.17);
    main.push(outer);
    base.push(organicD([[-2,-37],[12,-36],[24,-31],[33,-22],[37,-10],[38,3],[35,16],[28,26],[17,33],[4,36],[-10,35],[-22,30],[-31,21],[-36,9],[-37,-5],[-33,-18],[-25,-27],[-15,-34]],0.17));
    mid.push(organicD([[-2,-34],[11,-33],[22,-28],[30,-20],[34,-9],[34,3],[31,15],[24,24],[14,30],[3,33],[-9,32],[-20,27],[-28,19],[-32,8],[-33,-4],[-29,-16],[-22,-24],[-13,-31]],0.17));
    // 油胞按果皮环带语义裁切（不越入果肉），白瓤厚度短排线
    engrave.push(peelDots(0, 0, 35.5, 40.5, 92, 0.58, 23));
    engrave.push(hatchD(-37, -9, -30, 24, 10, 3.8, 1.0, 27));
    engrave.push(hatchD(37, -12, 30, 21, 10, 3.8, -1.0, 29));
    // 10 瓣大小/角度不等的楔形果肉囊 + 双膜 + 放射汁胞细纹
    var N = 10;
    for (var i = 0; i < N; i++) {
      var a = -1.78 + i * 0.6283 + (sr() - 0.5) * 0.06;
      var da = 0.628 + (sr() - 0.5) * 0.035;
      var aL = a - da * 0.5, aR = a + da * 0.5;
      var outR = 31.8 + (sr() - 0.5) * 2.6, inR = 4.2 + sr() * 1.4;
      var tip = [Math.cos(a) * outR, Math.sin(a) * outR];
      var bL = [Math.cos(aL) * inR, Math.sin(aL) * inR];
      var bR = [Math.cos(aR) * inR, Math.sin(aR) * inR];
      var mL = [Math.cos(aL - 0.03) * outR * 0.60, Math.sin(aL - 0.03) * outR * 0.60];
      var mR = [Math.cos(aR + 0.03) * outR * 0.60, Math.sin(aR + 0.03) * outR * 0.60];
      var cL = [Math.cos(aL - 0.02) * outR * 0.86, Math.sin(aL - 0.02) * outR * 0.86];
      var cR = [Math.cos(aR + 0.02) * outR * 0.86, Math.sin(aR + 0.02) * outR * 0.86];
      mid.push('M' + P(bL[0], bL[1]) + ' Q' + P(mL[0], mL[1]) + ' ' + P(cL[0], cL[1]) +
        ' Q' + P(tip[0] + Math.cos(a) * 1.5, tip[1] + Math.sin(a) * 1.5) + ' ' + P(cR[0], cR[1]) +
        ' Q' + P(mR[0], mR[1]) + ' ' + P(bR[0], bR[1]) +
        ' Q' + P(Math.cos(a) * 3.2, Math.sin(a) * 3.2) + ' ' + P(bL[0], bL[1]) + ' Z');
      for (var j = -3; j <= 3; j++) {
        var aj = a + j * (da * 0.115) + (sr() - 0.5) * 0.025;
        var r0 = inR + 3.2 + sr() * 2.8, r1 = outR - 2.2 - Math.abs(j) * 1.9 - sr() * 2.6;
        if (r1 <= r0 + 2) continue;
        var bow = (sr() - 0.5) * 2.4;
        engrave.push('M' + P(Math.cos(aj) * r0, Math.sin(aj) * r0) +
          ' Q' + P(Math.cos(aj) * (r0 + r1) / 2 - Math.sin(aj) * bow, Math.sin(aj) * (r0 + r1) / 2 + Math.cos(aj) * bow) +
          ' ' + P(Math.cos(aj) * r1, Math.sin(aj) * r1));
      }
    }
    mid.push(organicD([[-2,-5.5],[3,-4.5],[5,0],[3,5],[-3,5.5],[-5,0]],0.2));
    // 果蒂与枝梗（右上蒂痕）
    engrave.push('M9 -40 C 15 -46 23 -47 28 -43 C 24 -40 17 -39 9 -40 Z');
    mid.push('M11 -40 C 15 -45 21 -47 26 -44');
    hi.push(arcD(0, 0, 40.8, -166, -98));
    hi.push(arcD(0, 0, 34.0, -154, -112));
    return { base: base, shadow: base, engrave: engrave, mid: mid, main: main, hi: hi };
  })();

  // 2 稻穗·铜版精雕：下垂弯茎 + 18 粒互生错落颖壳(腹沟/长芒/小穗柄) + 基部叶脉（非对称重复）
  PLANTS.rice = (function () {
    var rnd = rng(311), base = [], mid = [], engrave = [], hi = [], main = [];
    main.push('M-6 49 C -1 28 4 6 8 -14 C 11 -28 16 -39 22 -48');
    // 分枝小穗梗（不规则分叉）
    mid.push('M7 -8 C -2 -12 -9 -18 -15 -27 M9 -18 C 18 -22 25 -29 30 -38 M4 2 C -6 -1 -13 -7 -18 -14');
    for (var i = 0; i < 18; i++) {
      var f = i / 17;
      var side = i % 2 ? 1 : -1;
      var bx = lerp(1, 19, f) + Math.sin(f * 3.1) * 3.0 + side * (1.5 + rnd() * 2.0);
      var by = lerp(-4, -48, f) + (rnd() - 0.5) * 3.2;
      var deg = side > 0 ? -22 - f * 26 - rnd() * 12 : -158 + f * 22 + rnd() * 12;
      var len = 18.0 - f * 5.2 + (rnd() - 0.5) * 3.2, wid = 4.8 - f * 1.1 + (rnd() - 0.5) * 0.6;
      var awn = 6.0 - f * 2.0 + rnd() * 3.0;
      var g = glumeD(bx, by, len, wid, deg, awn);
      (i % 3 === 0 ? base : mid).push(g);
      var rr = deg * Math.PI / 180, ux = Math.cos(rr), uy = Math.sin(rr);
      var px = -uy, py = ux;
      // 腹沟 + 壳面斜排线（有体积的局部细纹）
      engrave.push('M' + P(bx + ux * len * 0.22 + px * wid * 0.42, by + uy * len * 0.22 + py * wid * 0.42) +
        ' Q' + P(bx + ux * len * 0.55 + px * wid * 0.62, by + uy * len * 0.55 + py * wid * 0.62) +
        ' ' + P(bx + ux * len * 0.84 + px * wid * 0.16, by + uy * len * 0.84 + py * wid * 0.16));
      engrave.push('M' + P(bx + ux * len * 0.28 - px * wid * 0.35, by + uy * len * 0.28 - py * wid * 0.35) +
        ' Q' + P(bx + ux * len * 0.55 - px * wid * 0.12, by + uy * len * 0.55 - py * wid * 0.12) +
        ' ' + P(bx + ux * len * 0.78 - px * wid * 0.4, by + uy * len * 0.78 - py * wid * 0.4));
      if (i % 3 !== 1) hi.push('M' + P(bx + ux * len * 0.18 - px * wid * 0.55, by + uy * len * 0.18 - py * wid * 0.55) +
        ' Q' + P(bx + ux * len * 0.55 - px * wid * 0.72, by + uy * len * 0.55 - py * wid * 0.72) +
        ' ' + P(bx + ux * len * 0.92, by + uy * len * 0.92));
    }
    mid.push(leafD(-5, 39, 39, 6.4, -116, 1.8));
    mid.push(leafD(-4, 44, 34, 5.6, -58, -1.4));
    engrave.push('M-5 39 C -12 32 -18 24 -25 13 M-4 44 C 4 39 12 31 21 21');
    engrave.push('M-12 32 C -14 28 -16 24 -18 20 M4 39 C 7 35 10 31 13 27');
    hi.push('M-4.8 48 C 0 26 4 4 7 -13');
    return { base: base, shadow: base, engrave: engrave, mid: mid, main: main, hi: hi };
  })();

  // 3 石榴剖面：冠萼 + 厚果皮 + 隔膜三室 + 不规则籽粒 + 果皮排线
  PLANTS.pomegranate = (function () {
    var mid = [], engrave = [], hi = [], base = [], main = [];
    main.push('M0 -30 C 18 -30 33 -18 34 1 C 35 21 20 37 0 38 C -20 37 -35 21 -34 1 C -33 -18 -18 -30 0 -30 Z');
    mid.push('M-8 -29 L-10 -41 L-4 -34 L0 -44 L4 -34 L10 -41 L8 -29');
    mid.push('M-27 -13 C -18 -21 -8 -24 0 -24 C 10 -24 20 -20 27 -12 C 31 2 28 18 17 28 C 8 33 -10 33 -19 27 C -29 18 -31 2 -27 -13 Z');
    mid.push('M-2 -22 C -3 -8 -2 9 1 30 M-25 0 C -12 3 -1 2 28 -2 M-17 20 C -8 16 8 16 21 20');
    engrave.push(seedCluster(-11, -9, 7.5, 6, 3.4, 1.32, 41));
    engrave.push(seedCluster(10, -9, 7.2, 6, 3.4, 1.32, 43));
    engrave.push(seedCluster(-10, 12, 8, 6.2, 3.4, 1.32, 47));
    engrave.push(seedCluster(10, 12, 7.5, 6.2, 3.4, 1.32, 53));
    hi.push(dotD(-12, -10, 0.75) + dotD(8, -10.5, 0.75) + dotD(-11, 11, 0.75) + dotD(9, 11.5, 0.7) + dotD(12, 14, 0.6));
    for (var k = 0; k < 4; k++) {
      engrave.push('M' + (-29 + k * 2.2).toFixed(1) + ' -14 C ' + (-33 + k * 2).toFixed(1) + ' 2 ' + (-31 + k * 2).toFixed(1) + ' 18 ' + (-23 + k * 1.8).toFixed(1) + ' 29');
      engrave.push('M' + (29 - k * 2.2).toFixed(1) + ' -12 C ' + (33 - k * 2).toFixed(1) + ' 4 ' + (31 - k * 2).toFixed(1) + ' 20 ' + (23 - k * 1.8).toFixed(1) + ' 29');
    }
    hi.push('M-27 -19 C -19 -27 -9 -30 1 -30');
    return { base: base, shadow: base, engrave: engrave, mid: mid, main: main, hi: hi };
  })();

  // 4 锯齿单叶·铜版精雕：弯曲叶轴 + 不对称锯齿缘 + 互生羽状三级分叉网脉
  PLANTS.leaf = (function () {
    var mid = [], engrave = [], hi = [], base = [], main = [], rnd = rng(407);
    var L = [], R = [], axis = [];
    for (var i = 0; i <= 12; i++) {
      var f = i / 12, y = lerp(42, -44, f);
      var ax = Math.sin(f * 2.1) * 5.5 - f * 2.0;   // 弯曲主脉，非直线
      axis.push([ax, y]);
      var w = 25.5 * Math.sin(Math.PI * (0.08 + f * 0.88));
      var tooth = (i % 2 ? 3.2 : -1.2);
      L.push([ax - w * (0.92 + rnd() * 0.16) - tooth, y + (rnd() - 0.5) * 2.4]);
      R.push([ax + w * (0.88 + rnd() * 0.18) + tooth * 0.8, y + (rnd() - 0.5) * 2.4]);
    }
    var d = 'M0 47 C -4 41 ' + P(axis[0][0] - 3, axis[0][1] + 3) + ' ' + P(L[0][0], L[0][1]);
    for (var l = 1; l < L.length; l++) d += ' L' + P(L[l][0], L[l][1]);
    d += ' Q' + P(axis[12][0] - 4, -49) + ' ' + P(axis[12][0] + 1, -50);
    for (var r = R.length - 1; r >= 0; r--) d += ' L' + P(R[r][0], R[r][1]);
    d += ' C ' + P(axis[0][0] + 5, axis[0][1] + 5) + ' 3 42 0 47 Z';
    main.push(d);
    // 弯曲主脉（中脉下粗上细，双缘）
    var spine = 'M' + P(axis[0][0], axis[0][1]);
    for (var k = 1; k < axis.length; k++) spine += ' L' + P(axis[k][0], axis[k][1]);
    mid.push(spine);
    hi.push('M' + P(axis[0][0] - 1.1, axis[0][1]) + ' L' + P(axis[4][0] - 1.0, axis[4][1]) +
      ' L' + P(axis[9][0] - 0.7, axis[9][1]) + ' L' + P(axis[12][0] - 0.4, axis[12][1]));
    // 8 对互生侧脉：从主脉出发，弧向叶缘齿尖，并带二级分叉与三级网脉
    for (var s = 0; s < 8; s++) {
      var idx = 2 + s, a = axis[idx], span = 24 * Math.sin(Math.PI * (0.15 + (s / 8) * 0.78));
      for (var side = -1; side <= 1; side += 2) {
        var off = side < 0 ? 0 : 0.6;
        var y0 = a[1] - off * 7;
        var ex = a[0] + side * span * (0.88 + rnd() * 0.16);
        var ey = y0 - 9 - rnd() * 3;
        var mx = a[0] + side * span * 0.48, my = y0 - 2.5;
        mid.push('M' + P(a[0], y0) + ' Q' + P(mx, my) + ' ' + P(ex, ey));
        // 二级侧脉从侧脉中段分叉至齿缘
        engrave.push('M' + P(mx, my) + ' Q' + P(mx + side * span * 0.22, my - 5.5) + ' ' + P(a[0] + side * span * 0.80, ey - 3));
        engrave.push('M' + P(a[0] + side * span * 0.28, y0 - 1.2) + ' Q' + P(a[0] + side * span * 0.36, y0 - 6.5) + ' ' + P(a[0] + side * span * 0.52, y0 - 10));
        // 三级网脉闭合小眼
        if (s < 7) {
          var a2 = axis[idx + 1], span2 = 24 * Math.sin(Math.PI * (0.15 + ((s + 1) / 8) * 0.78));
          engrave.push('M' + P(mx, my) + ' Q' + P(a2[0] + side * span2 * 0.38, (y0 + a2[1]) / 2 - 7) +
            ' ' + P(a2[0] + side * span2 * 0.52, a2[1] - 5));
        }
      }
    }
    // 叶肉局部明暗排线（沿叶面起伏，右下更密）
    engrave.push(hatchD(8, 26, 14, -24, 13, 5.5, 2.0, 409));
    engrave.push(hatchD(-14, 20, -16, -26, 10, 4.2, -1.8, 411));
    hi.push('M-21 19 Q-26 3 -21 -16');
    return { base: base, shadow: base, engrave: engrave, mid: mid, main: main, hi: hi };
  })();

  // 5 嫩芽：种皮+胚根+不对称子叶（多级分叉脉）+ 顶芽卷须
  PLANTS.sprout = (function () {
    var mid = [], engrave = [], hi = [], base = [], main = [];
    main.push('M0 48 C 1 30 2 8 0 -14');
    base.push(leafD(-1, -14, 32, 10, -152, -1.5));
    base.push(leafD(1, -12, 36, 11, -38, 1.6));
    mid.push('M0 -16 C -1 -24 1 -30 5 -34 C 9 -37 13 -35 12 -31 C 11 -28 8 -28 7 -30');
    engrave.push('M-8 -22 C -13 -26 -17 -30 -22 -36 M-6 -19 C -10 -21 -14 -24 -17 -28 M-11 -25 C -14 -26 -17 -28 -20 -32');
    engrave.push('M10 -22 C 15 -27 20 -32 24 -38 M8 -19 C 12 -22 16 -26 19 -30 M13 -26 C 17 -28 20 -31 22 -35');
    mid.push('M-2 34 C -9 32 -13 26 -12 20 C -6 22 -3 27 -2 34 Z');
    mid.push('M2 36 C 9 35 13 30 13 24 C 7 25 3 30 2 36 Z');
    engrave.push('M-1 44 C -1 38 -1 32 -2 26');
    hi.push('M-1.2 44 C 0 28 1 8 -0.6 -12');
    hi.push('M4 -18 C 9 -23 15 -29 20 -34');
    return { base: base, shadow: base, engrave: engrave, mid: mid, main: main, hi: hi };
  })();

  // 6 无花果纵切：梨形厚壁 + 顶孔 + 花序丝 + 籽 + 果肉厚度排线
  PLANTS.fig = (function () {
    var mid = [], engrave = [], hi = [], base = [], main = [], rnd = rng(611);
    main.push('M0 -34 C 16 -33 28 -20 31 -3 C 34 16 20 36 0 38 C -20 36 -34 16 -31 -3 C -28 -20 -16 -33 0 -34 Z');
    base.push('M0 -26 C 9 -25 16 -16 19 -4 C 21 9 13 22 0 24 C -13 22 -21 9 -19 -4 C -16 -16 -9 -25 0 -26 Z');
    mid.push('M-4 -40 C -2 -43 2 -43 4 -40 M-6 -37 C -2 -40 2 -40 6 -37');
    mid.push('M0 -34 C 0 -30 0 -27 0 -24');
    mid.push('M0 -26 C 9 -25 16 -16 19 -4 C 21 9 13 22 0 24 C -13 22 -21 9 -19 -4 C -16 -16 -9 -25 0 -26 Z');
    for (var i = 0; i < 22; i++) {
      var a = i * Math.PI * 2 / 22 + 0.2;
      var x0 = Math.cos(a) * 15.5, y0 = -1 + Math.sin(a) * 19.5;
      var x1 = Math.cos(a) * (4.5 + rnd() * 2), y1 = -1 + Math.sin(a) * (6 + rnd() * 2);
      engrave.push('M' + P(x0, y0) + ' Q' + P((x0 + x1) / 2 + 1.5, (y0 + y1) / 2) + ' ' + P(x1, y1));
    }
    engrave.push(seedCluster(0, -1, 5.5, 7, 3.0, 1.0, 67));
    for (var k = 0; k < 12; k++) {
      var aa = -Math.PI * 0.85 + k * Math.PI * 1.7 / 11;
      engrave.push('M' + P(Math.cos(aa) * 25, -1 + Math.sin(aa) * 29) + ' L' + P(Math.cos(aa) * 19.5, -1 + Math.sin(aa) * 23));
    }
    mid.push('M0 -34 C -1 -40 -1 -44 1 -48');
    engrave.push('M1 -44 C 6 -46 10 -46 14 -43 C 10 -41 5 -41 1 -44 Z');
    hi.push('M-27 -10 C -24 -22 -14 -31 -3 -33');
    hi.push('M-17.5 -8 C -15.5 -17 -9 -23.5 -2 -25');
    return { base: base, shadow: base, engrave: engrave, mid: mid, main: main, hi: hi };
  })();

  // 7 麦穗·铜版精雕：微弯茎 + 11 对互生错落颖壳(脊线/腹沟/长芒) + 基部卷叶脉
  PLANTS.wheat = (function () {
    var mid = [], engrave = [], hi = [], base = [], main = [], rnd = rng(711);
    main.push('M-1 48 C -2 30 -1 12 1 -6');
    for (var i = 0; i < 11; i++) {
      var y = -5 - i * 4.7 + (rnd() - 0.5) * 1.2;
      var len = 14.2 - i * 0.5 + (rnd() - 0.5) * 1.8, w = 5.6 - i * 0.24 + (rnd() - 0.5) * 0.6;
      var aL = -132 + (rnd() - 0.5) * 12 - i * 0.4, aR = -48 + (rnd() - 0.5) * 12 + i * 0.4;
      var gL = glumeD(-1.5, y, len, w, aL, 12 + i * 0.5 + rnd() * 3);
      var gR = glumeD(1.5, y - 2.4, len * (0.94 + rnd() * 0.12), w, aR, 11 + i * 0.5 + rnd() * 3);
      (i % 2 ? mid : base).push(gL);
      (i % 2 ? base : mid).push(gR);
      var lx = -1.5 + Math.cos(aL * Math.PI / 180) * len, ly = y + Math.sin(aL * Math.PI / 180) * len;
      var rx = 1.5 + Math.cos(aR * Math.PI / 180) * len, ry = y - 2.4 + Math.sin(aR * Math.PI / 180) * len;
      engrave.push('M' + P(-2.5, y - 1.5) + ' Q' + P(-6, y - 5) + ' ' + P(-9 + i * 0.3, y - 9));
      engrave.push('M' + P(2.5, y - 3.5) + ' Q' + P(6, y - 7) + ' ' + P(9 - i * 0.3, y - 11));
      engrave.push(hatchD(-3, y - 1, -8, y - 8, 3, 2.2, 0.4, 720 + i));
      if (i % 2 === 0) {
        hi.push('M' + P(lx - 1, ly + 2) + ' Q' + P(lx - 5 - i * 0.2, ly - 8) + ' ' + P(lx - 6 - i * 0.4, ly - 15));
        hi.push('M' + P(rx + 1, ry + 2) + ' Q' + P(rx + 4, ry - 7) + ' ' + P(rx + 5, ry - 13));
      }
    }
    mid.push(glumeD(0, -50, 10, 3.4, -90, 13));
    engrave.push('M-1 20 C -6 16 -10 11 -11 5 M-1 22 C 5 18 9 13 11 7');
    mid.push(leafD(0, 26, 30, 5.2, -122, 1.6));
    mid.push(leafD(0, 32, 25, 4.4, -55, -1.2));
    engrave.push('M-2 26 C -8 19 -13 11 -17 3 M1 32 C 7 26 12 19 16 11');
    hi.push('M-1.2 44 C -1.2 28 -1.2 10 -0.6 -5');
    hi.push('M-9 -14 C -12 -23 -13 -32 -12 -40');
    return { base: base, shadow: base, engrave: engrave, mid: mid, main: main, hi: hi };
  })();

  // 8 番茄横切·铜版精雕：顶部 5 裂反卷萼叶 + 双籽房隔膜/泪滴籽 + 果棱明暗排线
  PLANTS.tomato = (function () {
    var mid = [], engrave = [], hi = [], base = [], main = [];
    main.push('M0 -24 C 12 -25 22 -23 29 -16 C 36 -7 38 5 34 18 C 29 31 16 40 0 40 C -16 40 -29 31 -34 18 C -38 5 -36 -7 -29 -16 C -22 -23 -12 -25 0 -24 Z');
    // 5 裂星形萼叶：由果蒂向外反卷，各具中脉与二级细脉
    var calyx = [];
    for (var i = 0; i < 5; i++) {
      var a = -90 + i * 72, ar = a * Math.PI / 180;
      var ux = Math.cos(ar), uy = Math.sin(ar), px = -uy, py = ux;
      var len = 21 + (i % 2) * 4, w = 4.6;
      var bx = ux * 2, by = -25 + uy * 2;
      var tx = ux * len, ty = -25 + uy * len - 2;
      var c1 = [bx + ux * len * 0.35 + px * w, by + uy * len * 0.35 + py * w];
      var c2 = [bx + ux * len * 0.78 + px * w * 0.55, by + uy * len * 0.78 + py * w * 0.55];
      var c3 = [bx + ux * len * 0.78 - px * w * 0.55, by + uy * len * 0.78 - py * w * 0.55];
      var c4 = [bx + ux * len * 0.35 - px * w * 0.85, by + uy * len * 0.35 - py * w * 0.85];
      var lf = 'M' + P(bx, by) + ' C' + P(c1[0], c1[1]) + ' ' + P(c2[0], c2[1]) + ' ' + P(tx, ty) +
        ' C' + P(c3[0], c3[1]) + ' ' + P(c4[0], c4[1]) + ' ' + P(bx, by) + ' Z';
      (i % 2 ? main : mid).push(lf);
      calyx.push(lf);
      mid.push('M' + P(bx, by) + ' Q' + P(bx + ux * len * 0.55, by + uy * len * 0.55) + ' ' + P(tx, ty));
      engrave.push('M' + P(bx + ux * len * 0.35, by + uy * len * 0.35) + ' Q' + P(bx + ux * len * 0.42 + px * w * 0.6, by + uy * len * 0.42 + py * w * 0.6) + ' ' + P(bx + ux * len * 0.72 + px * w * 0.4, by + uy * len * 0.72 + py * w * 0.4));
      engrave.push('M' + P(bx + ux * len * 0.40, by + uy * len * 0.40) + ' Q' + P(bx + ux * len * 0.48 - px * w * 0.5, by + uy * len * 0.48 - py * w * 0.5) + ' ' + P(bx + ux * len * 0.75 - px * w * 0.35, by + uy * len * 0.75 - py * w * 0.35));
    }
    base.push(calyx.join(' '));
    mid.push('M0 -25 C -1 -32 0 -37 3 -42');
    mid.push('M-17 -14 C -7 -18 -2 -16 -1 -12 C -2 2 -3 18 -1 30 C -9 28 -17 20 -19 8 C -20 -2 -19 -10 -17 -14 Z');
    mid.push('M16 -14 C 6 -18 2 -16 1 -12 C 2 2 3 18 1 30 C 9 28 17 20 19 8 C 20 -2 19 -10 16 -14 Z');
    engrave.push(seedCluster(-10, 6, 5.5, 11, 3.2, 1.25, 821));
    engrave.push(seedCluster(10, 6, 5.5, 11, 3.2, 1.25, 823));
    engrave.push('M-26 -12 C -31 2 -31 18 -25 28 M26 -12 C 31 2 31 18 25 28');
    engrave.push('M-29.5 -8 C -33.5 4 -33.5 16 -28.5 25 M29.5 -8 C 33.5 4 33.5 16 28.5 25');
    hi.push('M-22 -13 C -15 -19 -7 -21.5 1 -21.5');
    hi.push('M-26 -5 C -24 -10 -20 -14 -15 -16.5');
    return { base: base, shadow: base, engrave: engrave, mid: mid, main: main, hi: hi };
  })();

  // 9 开裂豆荚·铜版精雕：双荚壳纵深遮挡 + 缝线 + 7 粒不规则种子(种脐/荚室凹窝) + 卷须与叶脉
  PLANTS.pod = (function () {
    var mid = [], engrave = [], hi = [], base = [], main = [], rnd = rng(911);
    // 前壳外缘（不对称弯弧，尖端收钩）
    var front = organicD([[-32,36],[-36,20],[-31,2],[-22,-16],[-8,-32],[8,-42],[22,-45],[30,-40],[27,-28],[15,-10],[1,9],[-14,28],[-27,40]],0.16);
    main.push(front);
    // 后壳（被前壳遮挡，沿左上边缘露出一条厚壁纵深）
    var back = 'M-32 36 C -34 13 -21 -18 4 -39 C 14 -47 25 -48 30 -40 C 18 -32 2 -10 -14 14 C -22 26 -27 34 -32 36 Z';
    base.push(back);
    mid.push('M-29 33 C -30 11 -17 -18 6 -38 C 15 -45 24 -45 28 -40');
    // 荚壁纵排线（表现厚度与卷曲）
    engrave.push('M-31 30 C -32 11 -20 -14 -2 -31');
    engrave.push('M-27 34 C -27 14 -15 -10 4 -28');
    engrave.push('M-23 36 C -22 17 -10 -5 9 -24');
    engrave.push(hatchD(-30, 23, 19, -36, 24, 3.6, 1.1, 913));
    // 开裂缝线（双沿：暗铜阴影 + 香槟金亮边）
    var seam = 'M-24 32 C -22 11 -10 -14 11 -35';
    mid.push(seam);
    engrave.push('M-26 32 C -24 10 -12 -15 9 -36');
    hi.push('M-23 30 C -21 11 -9 -13 11 -34');
    // 7 粒种子：大小、间距、旋转皆不规则，带种脐、荚室凹窝与局部遮挡
    var seeds = [];
    for (var i = 0; i < 7; i++) {
      var f = i / 6;
      var x = lerp(-18, 16, f) + (rnd() - 0.5) * 2.8;
      var y = lerp(25, -31, f) + (rnd() - 0.5) * 2.8;
      var r = 5.8 - Math.abs(f - 0.45) * 2.4 + (rnd() - 0.5) * 1.1;
      var rot = -34 + f * 18 + (rnd() - 0.5) * 10;
      seeds.push([x, y, r, rot]);
      // 荚室内凹暗影（种子后方，包住下半圈）
      base.push(arcD(x + 0.6, y + 1.0, r + 1.5, 22, 205));
      // 种子实体（暗铜底 + 金轮廓）
      base.push(ellipseD(x, y, r * 0.92, r * 1.06, rot));
      mid.push(ellipseD(x, y, r * 0.92, r * 1.06, rot));
      // 种脐小缺口 + 表面细纹排线
      var hr = rot * Math.PI / 180;
      var hx = x + Math.cos(hr) * r * 0.82, hy = y + Math.sin(hr) * r * 0.82;
      engrave.push(arcD(x, y, r * 0.64, -20, 70));
      engrave.push('M' + P(hx - 1.0, hy - 0.6) + ' Q' + P(hx, hy + 1.3) + ' ' + P(hx + 1.2, hy - 0.2));
      engrave.push(hatchD(x - r * 0.45, y - r * 0.2, x + r * 0.35, y + r * 0.45, 3, 2.0, 0.5, 920 + i));
      hi.push(arcD(x, y, r * 0.78, -155, -75));
    }
    // 前壳局部卷起遮挡种子下缘（一条连贯壳沿，非独立重影）
    main.push('M-29 35 C -23 30 -15 17 -4 3 C 7 -11 18 -26 26 -39');
    hi.push('M-29 33 C -23 27 -15 15 -4 2 C 7 -12 17 -26 25 -38');
    // 果梗、托叶与卷须（带羽状脉）
    mid.push('M-30 36 C -36 40 -38 45 -34 48');
    mid.push(leafD(-19, 24, 26, 7.0, -150, -1.2));
    engrave.push('M-19 24 C -25 18 -31 12 -36 4 M-22 20 C -27 16 -31 10 -34 3 M-25 16 C -29 12 -32 7 -34 1');
    mid.push('M20 -38 C 27 -44 34 -46 37 -42 C 39 -38 35 -35 32 -37 C 29 -39 31 -42 34 -41');
    hi.push('M-31 32 C -34 10 -20 -20 6 -40');
    return { base: base, shadow: base, engrave: engrave, mid: mid, main: main, hi: hi };
  })();

  root.HejiB = root.HejiB || {};
  root.HejiB.plants = PLANTS;
})(typeof globalThis !== 'undefined' ? globalThis : this);
