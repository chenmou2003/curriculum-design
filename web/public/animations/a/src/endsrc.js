/* 禾集 A · 17 段真实连续源边（r9 重选，离线来自 src/assets/paths.js 已绘制资产，见 tools/reselect9.py）。
 * 选取口径 = 真实可辨物体本体的结构边，而非最短路/随机 Canny：
 *   4 条麦秆 ← harvest L2/edge 五根前景实穗(h1/h3/h4/h5)整条麦秆(穗基→根部)
 *   6 条叶脉 ← leaf L7/hi 叶脉主干亮线(弧长前 6 条整路径)
 *   4 条葡萄 ← grapes L5/edge 圆形果粒轮廓(弧长前 4 粒, 各取 88% 圆周长长弧)
 *   3 条草莓 ← strawberry L4/iso 滑窗(闭合度≤0.30/填充≥0.70/圆度≥0.85)的整窗果身轮廓
 * 每段是资产折线路径的连续索引区间 [i0..i1]（非单点+虚拟插补）；同帧使用与资产本体
 * 完全相同的 flashCam 变换，故画面上与已画出的真实边严格逐点重合。
 * 字段: asset/layer/pathId/i0/i1/s 均为资产真实标识；tWin 为其完整物体闪回节拍窗。 */
(function (global) {
  'use strict';
  var FLASH_T0 = 21.575, FLASH_T1 = 22.30, GATHER_T0 = 22.30, GATHER_T1 = 22.90;
  /* 21.6–22.3 闪回节拍：逐拍显示完整可辨的真实描线物体 + 其所属选中曲线（同一 camAt 变换） */
  var BEATS = [
    { asset: 'harvest',    t0: 21.575, t1: 21.775, label: '五根前景实穗/麦秆与颖壳' },
    { asset: 'leaf',       t0: 21.775, t1: 21.950, label: '叶脉微距' },
    { asset: 'grapes',     t0: 21.950, t1: 22.125, label: '葡萄藤果串' },
    { asset: 'strawberry', t0: 22.125, t1: 22.300, label: '草莓微距果面' }
  ];
  var EDGES = [
    /*  1 禾·撇 ← grapes L5/edge pid17[0..133] arc=398 span=53 葡萄果粒轮廓(88%圆周长) */
    { role: '禾·撇', asset: 'grapes', layer: 5, pathId: 17, i0: 0, i1: 133, s: 'edge', tWin: [21.950, 22.125], kind: '葡萄果粒轮廓(88%圆周长)' },
    /*  2 禾·横 ← leaf L7/hi pid0[0..127] arc=385 span=68 叶脉主干亮线(整条) */
    { role: '禾·横', asset: 'leaf', layer: 7, pathId: 0, i0: 0, i1: 127, s: 'hi', tWin: [21.775, 21.950], kind: '叶脉主干亮线(整条)' },
    /*  3 禾·竖 ← harvest L2/edge pid0[0..3] arc=255 span=255 麦秆(实穗h1,整条) */
    { role: '禾·竖', asset: 'harvest', layer: 2, pathId: 0, i0: 0, i1: 3, s: 'edge', tWin: [21.600, 21.775], kind: '麦秆(实穗h1,整条)' },
    /*  4 禾·撇2 ← grapes L5/edge pid9[0..96] arc=290 span=23 葡萄果粒轮廓(88%圆周长) */
    { role: '禾·撇2', asset: 'grapes', layer: 5, pathId: 9, i0: 0, i1: 96, s: 'edge', tWin: [21.950, 22.125], kind: '葡萄果粒轮廓(88%圆周长)' },
    /*  5 禾·捺 ← strawberry L4/iso pid1[88..110] arc=438 span=125 草莓果实近闭合轮廓(整窗) */
    { role: '禾·捺', asset: 'strawberry', layer: 4, pathId: 1, i0: 88, i1: 110, s: 'iso', tWin: [22.125, 22.300], kind: '草莓果实近闭合轮廓(整窗)' },
    /*  6 集·撇 ← grapes L5/edge pid37[0..76] arc=228 span=12 葡萄果粒轮廓(88%圆周长) */
    { role: '集·撇', asset: 'grapes', layer: 5, pathId: 37, i0: 0, i1: 76, s: 'edge', tWin: [21.950, 22.125], kind: '葡萄果粒轮廓(88%圆周长)' },
    /*  7 集·竖 ← harvest L2/edge pid1[0..2] arc=231 span=231 麦秆(实穗h3,整条) */
    { role: '集·竖', asset: 'harvest', layer: 2, pathId: 1, i0: 0, i1: 2, s: 'edge', tWin: [21.600, 21.775], kind: '麦秆(实穗h3,整条)' },
    /*  8 集·点 ← strawberry L4/iso pid0[123..148] arc=406 span=119 草莓果实近闭合轮廓(整窗) */
    { role: '集·点', asset: 'strawberry', layer: 4, pathId: 0, i0: 123, i1: 148, s: 'iso', tWin: [22.125, 22.300], kind: '草莓果实近闭合轮廓(整窗)' },
    /*  9 集·横1 ← leaf L7/hi pid1[0..116] arc=349 span=99 叶脉主干亮线(整条) */
    { role: '集·横1', asset: 'leaf', layer: 7, pathId: 1, i0: 0, i1: 116, s: 'hi', tWin: [21.775, 21.950], kind: '叶脉主干亮线(整条)' },
    /* 10 集·横2 ← leaf L7/hi pid2[0..105] arc=315 span=62 叶脉主干亮线(整条) */
    { role: '集·横2', asset: 'leaf', layer: 7, pathId: 2, i0: 0, i1: 105, s: 'hi', tWin: [21.775, 21.950], kind: '叶脉主干亮线(整条)' },
    /* 11 集·横3 ← leaf L7/hi pid3[0..74] arc=222 span=113 叶脉主干亮线(整条) */
    { role: '集·横3', asset: 'leaf', layer: 7, pathId: 3, i0: 0, i1: 74, s: 'hi', tWin: [21.775, 21.950], kind: '叶脉主干亮线(整条)' },
    /* 12 集·竖2 ← harvest L2/edge pid2[0..2] arc=216 span=216 麦秆(实穗h4,整条) */
    { role: '集·竖2', asset: 'harvest', layer: 2, pathId: 2, i0: 0, i1: 2, s: 'edge', tWin: [21.600, 21.775], kind: '麦秆(实穗h4,整条)' },
    /* 13 集·横4 ← leaf L7/hi pid4[0..67] arc=202 span=192 叶脉主干亮线(整条) */
    { role: '集·横4', asset: 'leaf', layer: 7, pathId: 4, i0: 0, i1: 67, s: 'hi', tWin: [21.775, 21.950], kind: '叶脉主干亮线(整条)' },
    /* 14 集·木横 ← leaf L7/hi pid5[0..35] arc=107 span=93 叶脉主干亮线(整条) */
    { role: '集·木横', asset: 'leaf', layer: 7, pathId: 5, i0: 0, i1: 35, s: 'hi', tWin: [21.775, 21.950], kind: '叶脉主干亮线(整条)' },
    /* 15 集·木竖 ← harvest L2/edge pid4[0..2] arc=183 span=183 麦秆(实穗h5,整条) */
    { role: '集·木竖', asset: 'harvest', layer: 2, pathId: 4, i0: 0, i1: 2, s: 'edge', tWin: [21.600, 21.775], kind: '麦秆(实穗h5,整条)' },
    /* 16 集·木撇 ← grapes L5/edge pid26[0..68] arc=207 span=26 葡萄果粒轮廓(88%圆周长) */
    { role: '集·木撇', asset: 'grapes', layer: 5, pathId: 26, i0: 0, i1: 68, s: 'edge', tWin: [21.950, 22.125], kind: '葡萄果粒轮廓(88%圆周长)' },
    /* 17 集·木捺 ← strawberry L4/iso pid0[56..94] arc=656 span=183 草莓果实近闭合轮廓(整窗) */
    { role: '集·木捺', asset: 'strawberry', layer: 4, pathId: 0, i0: 56, i1: 94, s: 'iso', tWin: [22.125, 22.300], kind: '草莓果实近闭合轮廓(整窗)' }
  ];

  /* 从已解码资产的真实路径数组取 [i0..i1] 连续段（资产坐标） */
  function decodeEdge(asset, e) {
    var meta = global.HejiA.assetMeta[e.asset];
    var L = meta.l[e.layer];
    if (!L || L.s !== e.s || !L.p[e.pathId]) throw new Error('bad endsrc ' + e.asset + '/' + e.layer + '/' + e.pathId);
    var off = L.p[e.pathId][0], n = L.p[e.pathId][1];
    if (e.i1 >= n || e.i0 < 0 || e.i1 <= e.i0) throw new Error('bad endsrc index');
    var d = asset.bytes, view = asset.view;
    var x = view.getInt16(off, true), y = view.getInt16(off + 2, true);
    var pts = [];
    for (var i = 0; i <= e.i1; i++) {
      if (i > 0) { x += view.getInt8(off + 2 + i * 2); y += view.getInt8(off + 3 + i * 2); }
      if (i >= e.i0) pts.push([x, y]);
    }
    return pts;
  }

  /* 同一资产的 camAt 变换映射到屏幕（与 assets.draw 的 ctx.transform 完全一致） */
  function edgeScreen(asset, e, t) {
    var raw = decodeEdge(asset, e);
    var cm = asset.camAt(asset.decode(e.asset), t);
    var pts = raw.map(function (p) {
      return [cm[0] * p[0] + cm[2] * p[1] + cm[4], cm[1] * p[0] + cm[3] * p[1] + cm[5]];
    });
    var arc = 0, i;
    for (i = 1; i < pts.length; i++) arc += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    var span = Math.hypot(pts[pts.length - 1][0] - pts[0][0], pts[pts.length - 1][1] - pts[0][1]);
    return { pts: pts, arc: arc, span: span, raw: raw };
  }

  function beatAt(asset, t) {
    for (var i = 0; i < BEATS.length; i++) {
      var b = BEATS[i];
      if (b.asset === asset && t >= b.t0 && t <= b.t1) return b;
    }
    return null;
  }
  /* 节拍内时间：把 t 钳到该资产节拍窗（用于 camAt，保证曲线与物体完全同步） */
  function assetTime(asset, t) {
    for (var i = 0; i < BEATS.length; i++) {
      var b = BEATS[i];
      if (b.asset === asset) return Math.min(Math.max(t, b.t0), b.t1);
    }
    return t;
  }

  /* 闪回节拍的统一镜头变换：资产自身 camAt(节拍内时间) ⊕ 极缓推进(1→1.045)。
   * 物体本体（assets.draw 的 cmOverride）与该资产选中曲线使用同一个函数，
   * 保证“选中原曲线”与物体轮廓逐像素重合。 */
  var CX = 640, CY = 360, PUSH = 0.0;
  function flashCam(assetObj, assetName, t) {
    var b = null;
    for (var i = 0; i < BEATS.length; i++) if (BEATS[i].asset === assetName) b = BEATS[i];
    var tt = b ? Math.min(Math.max(t, b.t0), b.t1) : t;
    var cm = assetObj.camAt(assetObj.decode(assetName), tt);
    var u = b ? (tt - b.t0) / (b.t1 - b.t0) : 0;
    var s = 1 + PUSH * u;
    return [cm[0] * s, cm[1] * s, cm[2] * s, cm[3] * s,
      CX + s * (cm[4] - CX), CY + s * (cm[5] - CY)];
  }

  global.HejiA.endsrc = { EDGES: EDGES, BEATS: BEATS, FLASH_T0: FLASH_T0, FLASH_T1: FLASH_T1,
    GATHER_T0: GATHER_T0, GATHER_T1: GATHER_T1, decodeEdge: decodeEdge, edgeScreen: edgeScreen,
    beatAt: beatAt, assetTime: assetTime, flashCam: flashCam };
})(typeof window !== 'undefined' ? window : globalThis);
