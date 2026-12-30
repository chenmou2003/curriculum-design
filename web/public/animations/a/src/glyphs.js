/* 禾集 A · 定制手绘字标：17 笔中心线 + 变化宽度（非宋/楷字体填充）。
 * 笔形语言与同仓库 PR#9 原创字标同源（Catmull-Rom 中心线 → 法向偏移双轮廓，
 * 宽 0 处收锋），但中心线/宽度节奏为 A 独立设计：禾短撇融 3 粒禾穗+芒，
 * 集结构清晰、两字重心对齐、字距紧凑。每笔 medians 供 17 笔溯源形变目标。
 * 坐标：各字 300px box 本地坐标（morph.js 平移 HE_OX/JI_OX/OY）。 */
(function (global) {
  'use strict';

  /* Catmull-Rom 采样 [x,y,宽] → 法向偏移闭合双轮廓（宽0收尖） */
  function brush(pts, seg) {
    seg = seg || 10;
    var samples = [];
    function cr(p0, p1, p2, p3, u) {
      var u2 = u * u, u3 = u2 * u;
      return 0.5 * ((2 * p1) + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u2 + (-p0 + 3 * p1 - 3 * p2 + p3) * u3);
    }
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      for (var j = 0; j < seg; j++) {
        var u = j / seg;
        samples.push([cr(p0[0], p1[0], p2[0], p3[0], u), cr(p0[1], p1[1], p2[1], p3[1], u), Math.max(0, cr(p0[2], p1[2], p2[2], p3[2], u))]);
      }
    }
    samples.push(pts[pts.length - 1].slice());
    var left = [], right = [];
    for (var k = 0; k < samples.length; k++) {
      var a = samples[Math.max(0, k - 1)], b = samples[Math.min(samples.length - 1, k + 1)];
      var dx = b[0] - a[0], dy = b[1] - a[1];
      var dl = Math.sqrt(dx * dx + dy * dy) || 1;
      var nx = -dy / dl, ny = dx / dl, hw = samples[k][2] / 2;
      left.push([samples[k][0] + nx * hw, samples[k][1] + ny * hw]);
      right.push([samples[k][0] - nx * hw, samples[k][1] - ny * hw]);
    }
    var d = 'M' + left[0][0].toFixed(1) + ' ' + left[0][1].toFixed(1);
    for (var l = 1; l < left.length; l++) d += 'L' + left[l][0].toFixed(1) + ' ' + left[l][1].toFixed(1);
    for (var r = right.length - 1; r >= 0; r--) d += 'L' + right[r][0].toFixed(1) + ' ' + right[r][1].toFixed(1);
    return d + ' Z';
  }

  /* 谷粒（两端收尖+腹沟），禾短撇上缘 3 粒+芒 */
  function grainD(bx, by, len, wid, deg) {
    var r = deg * Math.PI / 180, ux = Math.cos(r), uy = Math.sin(r);
    var px = -uy, py = ux;
    var tx = bx + ux * len, ty = by + uy * len;
    var mx = bx + ux * len * 0.45, my = by + uy * len * 0.45;
    function P(x, y) { return x.toFixed(1) + ' ' + y.toFixed(1); }
    return 'M' + P(bx, by) +
      ' Q' + P(mx + px * wid, my + py * wid) + ' ' + P(tx, ty) +
      ' Q' + P(mx - px * wid * 0.55, my - py * wid * 0.55) + ' ' + P(bx, by) + ' Z';
  }

  /* 禾（5笔）：短穗撇 / 横 / 竖 / 撇 / 捺。重心 x≈150 */
  var HE_PTS = [
    [[212, 40, 0], [188, 46, 13], [160, 53, 14.5], [134, 60, 7.5], [122, 63, 0]],
    [[32, 101, 10], [54, 96, 16], [120, 91, 19], [186, 95, 16], [208, 100, 0]],
    [[119, 68, 10], [120, 120, 20], [121, 190, 20], [119, 254, 13], [118, 266, 0]],
    [[122, 128, 16], [98, 164, 20], [64, 198, 14.5], [26, 222, 0]],
    [[126, 128, 14.5], [150, 164, 21.5], [182, 196, 20], [206, 214, 13], [222, 212, 0]]
  ];
  /* 集（12笔）：隹 撇/左竖/点/横1/横2/横3/右竖/横4 + 木 横/竖/撇/捺。重心 x≈146。
   * 第四轮微调：隹撇收细上移(与横1净距≥6px)，四横等距20px、中段宽13(间隙7px)，
   * 左/右竖收细至16，横4与木横净距≥15px——上部结构一眼可辨。 */
  var JI_PTS = [
    [[140, 24, 0], [126, 32, 11], [114, 39, 7.5], [106, 43, 0]],
    [[112, 45, 9], [110, 80, 16], [110, 108, 16], [111, 118, 10.5], [112, 121, 0]],
    [[174, 30, 0], [184, 40, 13], [192, 49, 7.3], [195, 53, 0]],
    [[108, 56, 0], [116, 54, 11.5], [156, 52, 13], [202, 53, 11.5], [212, 56, 0]],
    [[108, 76, 0], [116, 74, 11.5], [156, 72, 13], [196, 73, 11.5], [206, 76, 0]],
    [[108, 96, 0], [116, 94, 11.5], [156, 92, 13], [196, 93, 11.5], [206, 96, 0]],
    [[170, 49, 9], [169, 82, 16], [169, 108, 16], [170, 118, 10.5], [171, 121, 0]],
    [[102, 117, 0], [112, 114, 13], [160, 111, 16], [212, 112, 13], [224, 116, 0]],
    [[40, 150, 0], [52, 146, 14.5], [106, 142, 19], [192, 142, 19], [240, 147, 14.5], [252, 151, 0]],
    [[146, 122, 10], [145, 170, 21.5], [145, 218, 20], [147, 240, 13], [148, 250, 0]],
    [[142, 162, 14.5], [118, 192, 19], [90, 216, 13], [54, 234, 0]],
    [[150, 162, 13], [176, 192, 20], [208, 216, 17.5], [236, 230, 10], [250, 228, 0]]
  ];

  function build(pts) {
    return {
      raw: pts,
      medians: pts.map(function (p) { return p.map(function (q) { return [q[0], q[1]]; }); }),
      outlines: pts.map(function (p) { return brush(p, 10); })
    };
  }
  var HE = build(HE_PTS), JI = build(JI_PTS);

  /* 禾穗融入短撇：3 粒沿撇上缘生长 + 3 芒，与撇同层同渐变（一笔的一部分） */
  var GRAIN_INLAY = [
    grainD(198, 40, 19, 6.0, -148),
    grainD(176, 46, 19, 6.0, -154),
    grainD(154, 52, 18, 5.6, -160)
  ].join(' ');
  /* 芒：细长三角闭合形（可填充，与粒同渐变） */
  function awnD(x0, y0, x1, y1, w) {
    var dx = x1 - x0, dy = y1 - y0, L = Math.sqrt(dx * dx + dy * dy) || 1;
    var nx = -dy / L * w, ny = dx / L * w;
    function P(x, y) { return x.toFixed(1) + ' ' + y.toFixed(1); }
    return 'M' + P(x0 + nx, y0 + ny) + ' L' + P(x1, y1) + ' L' + P(x0 - nx, y0 - ny) + ' Z';
  }
  var AWN = [awnD(188, 34, 176, 22, 1.1), awnD(168, 39, 155, 27, 1.1), awnD(148, 44, 134, 33, 1.0)].join(' ');

  global.HejiA.glyphs = { HE: HE, JI: JI, GRAIN_INLAY: GRAIN_INLAY, AWN: AWN };
})(typeof window !== 'undefined' ? window : globalThis);
