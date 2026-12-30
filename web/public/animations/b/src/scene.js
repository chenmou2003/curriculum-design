/* B 正式参考版 · SVG 场景：植物金属细镌 + 源片同拓扑轮廓变形 + 禾集统一字标
 * 外轮廓关键形态（盾/翼/拱/尖V/浅V/宽幅）由 tools/extract/frames.py 从授权原片量测，
 * 96 点同拓扑逐点插值——变形是轮廓本身在动，不是整格缩放/淡出。
 * 九格植物为 src/icons.js 语义结构细雕矢量（第 8 轮）：柑橘瓣膜油胞 / 番茄种室 / 稻麦颖壳错列 /
 * 叶片三级脉 / 豆荚缝线种子 / 石榴籽团 / 无花果隐头花序 / 嫩芽种皮，
 * 亮金主轮廓 / 金结构线 / 深铜暗刻排线 / 左上曲线高光，见 docs/references.md。
 * build(stage) 一次性建 DOM；update(s) 只改属性。统一香槟金方向光：左上亮→右下深铜。
 */
(function (root) {
  'use strict';
  var TL = root.HejiB.timeline;
  var G = TL.GEO;
  var FD = root.HejiB.frameData;
  var IC = root.HejiB.iconDetail;
  var KT = root.HejiB.k6Trace;
  var NS = 'http://www.w3.org/2000/svg';
  var N = G.N;

  function el(name, attrs, parent) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function lerp(a, b, x) { return a + (b - a) * x; }
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function P(x, y) { return x.toFixed(1) + ' ' + y.toFixed(1); }

  function arcPt(cx, cy, rx, ry, deg) {
    var r = deg * Math.PI / 180;
    return [cx + rx * Math.cos(r), cy + ry * Math.sin(r)];
  }
  function arcPath(cx, cy, rx, ry, a0, a1, n) {
    var d = '';
    for (var i = 0; i <= n; i++) {
      var p = arcPt(cx, cy, rx, ry, lerp(a0, a1, i / n));
      d += (i ? 'L' : 'M') + P(p[0], p[1]);
    }
    return d;
  }
  // 谷粒（两端收尖+腹沟），用于麦穗过渡与字标禾穗
  function grainD(bx, by, len, wid, deg) {
    var r = deg * Math.PI / 180, ux = Math.cos(r), uy = Math.sin(r);
    var px = -uy, py = ux;
    var tx = bx + ux * len, ty = by + uy * len;
    var mx = bx + ux * len * 0.45, my = by + uy * len * 0.45;
    return 'M' + P(bx, by) +
      ' Q' + P(mx + px * wid, my + py * wid) + ' ' + P(tx, ty) +
      ' Q' + P(mx - px * wid * 0.55, my - py * wid * 0.55) + ' ' + P(bx, by) + ' Z' +
      ' M' + P(bx + ux * len * 0.2, by + uy * len * 0.2) + ' Q' + P(mx + px * wid * 0.2, my + py * wid * 0.2) + ' ' + P(bx + ux * len * 0.8, by + uy * len * 0.8);
  }
  // 桂枝叶（披针形+中脉+侧脉）
  var LEAF_D = 'M0 0 C 8 -6 20 -7 30 -1 C 21 6 9 6 0 0 Z M3 -0.5 L26 -1 M8 -2.5 C 13 -4 18 -4.5 23 -3 M9 2 C 14 3.5 19 3.5 24 2';

  function dotD(x, y, r) {
    return 'M' + P(x - r, y) + ' a' + f1(r) + ' ' + f1(r) + ' 0 1 0 ' + f1(2 * r) + ' 0 a' + f1(r) + ' ' + f1(r) + ' 0 1 0 ' + f1(-2 * r) + ' 0 ';
  }
  function f1(v) { return v.toFixed(1); }
  function leafD(bx, by, len, wid, deg, curl) {
    curl = curl || 0;
    var r = deg * Math.PI / 180, ux = Math.cos(r), uy = Math.sin(r), px = -uy, py = ux;
    function T(u, v) { return [bx + ux * u + px * v, by + uy * u + py * v]; }
    var t = T(len, curl * 0.5), c1 = T(len * 0.22, wid), c2 = T(len * 0.76, wid * 0.65 + curl);
    var c3 = T(len * 0.76, -wid * 0.62 + curl), c4 = T(len * 0.22, -wid * 0.85);
    return 'M' + P(bx, by) + ' C' + P(c1[0], c1[1]) + ' ' + P(c2[0], c2[1]) + ' ' + P(t[0], t[1]) +
      ' C' + P(c3[0], c3[1]) + ' ' + P(c4[0], c4[1]) + ' ' + P(bx, by) + ' Z';
  }

  // Source visual sweep: the light is on the upper rim from left to right
  // (17.267..19.300 source PTS); the wide shape itself is the original B
  // authorized 96-point geometry. Do not guess a second revolution.
  var SWEEP_TOP=FD.wide.slice(85).concat(FD.wide.slice(0,30));
  var SWEEP_CUM=[0];for(var sw=1;sw<SWEEP_TOP.length;sw++)SWEEP_CUM.push(SWEEP_CUM[sw-1]+Math.hypot(SWEEP_TOP[sw][0]-SWEEP_TOP[sw-1][0],SWEEP_TOP[sw][1]-SWEEP_TOP[sw-1][1]));
  var SWEEP_LEN=SWEEP_CUM[SWEEP_CUM.length-1];
  // Keep the first six source positions and both original highlight times. The
  // user rejects the source's previous backward settle: spend the final 4%
  // of this same original rim moving forward through both flashes, then hold.
  var SWEEP_REAL=[[6.25,0],[6.267,.015],[6.5,.48],[6.767,.65],[7.0,.76],[7.267,.96],[7.5,.972],[7.767,.985],[8.033,1],[8.10,1],[8.30,1],[8.55,1]];
  function smooth01(v){v=clamp01(v);return v*v*(3-2*v);}
  // Shape-preserving cubic Hermite (PCHIP). One tangent per shared knot,
  // so same-direction segments no longer stop/re-accelerate at source samples.
  // Only arrival at the terminal rim and the final hold deliberately v=0.
  var SWEEP_SLOPES=(function(){var h=[],d=[],m=[0],n=SWEEP_REAL.length;for(var k=0;k<n-1;k++){h[k]=SWEEP_REAL[k+1][0]-SWEEP_REAL[k][0];d[k]=(SWEEP_REAL[k+1][1]-SWEEP_REAL[k][1])/h[k];}for(var k=1;k<n-1;k++){if(d[k-1]*d[k]<=0)m[k]=0;else{var w1=2*h[k]+h[k-1],w2=h[k]+2*h[k-1];m[k]=(w1+w2)/(w1/d[k-1]+w2/d[k]);}}m[n-1]=0;return m;})();
  function sweepDistance(t){var i=0;while(i<SWEEP_REAL.length-2&&t>SWEEP_REAL[i+1][0])i++;var a=SWEEP_REAL[i],b=SWEEP_REAL[i+1],h=b[0]-a[0],u=clamp01((t-a[0])/h),u2=u*u,u3=u2*u;
    return SWEEP_LEN*((2*u3-3*u2+1)*a[1]+(u3-2*u2+u)*h*SWEEP_SLOPES[i]+(-2*u3+3*u2)*b[1]+(u3-u2)*h*SWEEP_SLOPES[i+1]);}
  // Original beat/event values in timeline.js stay untouched. Only the visible
  // reflector intensity gets a short continuous photographic rise and
  // soft decay. Exact source peaks 7.76=1 and 8.03=.9 remain fixed.
  function visualPulse(t,peak,amp,release){var dt=t-peak,attack=.032;if(dt<=-attack||t>=release)return 0;if(dt<0)return amp*smooth01((dt+attack)/attack);var soft=.018,tail=release-.065;var easing=dt-soft*(1-Math.exp(-dt/soft));return amp*Math.exp(-9*easing)*(1-smooth01((t-tail)/(release-tail)));}
  function sweepFlare(t){return visualPulse(t,7.76,1,7.998)+visualPulse(t,8.03,.9,8.35);}
  // Avoid invalidating identical static SVG attributes on each active frame.
  function sweepAttr(e,k,v){v=String(v);if(typeof e.getAttribute!=='function'||e.getAttribute(k)!==v)e.setAttribute(k,v);}
  function sweepPoint(d){d=Math.max(0,Math.min(SWEEP_LEN,d));var i=0;while(i<SWEEP_TOP.length-2&&d>SWEEP_CUM[i+1])i++;var a=SWEEP_TOP[i],b=SWEEP_TOP[i+1],u=(d-SWEEP_CUM[i])/(SWEEP_CUM[i+1]-SWEEP_CUM[i]||1);return[lerp(a[0],b[0],u),lerp(a[1],b[1],u)];}
  function sweepSlice(d0,d1){d0=Math.max(0,Math.min(SWEEP_LEN,d0));d1=Math.max(d0,Math.min(SWEEP_LEN,d1));var a=sweepPoint(d0),b=sweepPoint(d1),d='M'+P(a[0],a[1]);for(var i=1;i<SWEEP_CUM.length-1;i++)if(SWEEP_CUM[i]>d0&&SWEEP_CUM[i]<d1)d+='L'+P(SWEEP_TOP[i][0],SWEEP_TOP[i][1]);return d+'L'+P(b[0],b[1]);}
  // ── 禾集统一字标：17 笔定制笔刷轮廓（保留 ed0a101f 原创方案，字距微收紧）──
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
    var d = 'M' + P(left[0][0], left[0][1]);
    for (var l = 1; l < left.length; l++) d += 'L' + P(left[l][0], left[l][1]);
    for (var r = right.length - 1; r >= 0; r--) d += 'L' + P(right[r][0], right[r][1]);
    return d + ' Z';
  }
  var KX = 0.94; // 集部横向微收紧（禾不动，字距 20→约 14）
  var STROKE_PTS = [
    [[-68, -106, 0], [-92, -100, 8], [-120, -93, 9], [-146, -86, 4], [-158, -83, 0]],
    [[-218, -59, 6], [-196, -64, 10], [-130, -69, 12], [-64, -65, 10], [-42, -60, 0]],
    [[-131, -92, 6], [-130, -40, 13], [-129, 30, 13], [-131, 94, 8], [-132, 106, 0]],
    [[-128, -32, 10], [-152, 4, 13], [-186, 38, 9], [-224, 62, 0]],
    [[-124, -32, 9], [-100, 4, 14], [-68, 36, 13], [-44, 54, 8], [-28, 52, 0]],
    [[142, -112, 0], [124, -103, 8], [106, -95, 5], [98, -91, 0]],
    [[116, -95, 6], [114, -60, 11], [114, -32, 11], [115, -22, 7], [116, -19, 0]],
    [[178, -110, 0], [188, -100, 8], [196, -91, 4], [199, -87, 0]],
    [[112, -86, 0], [120, -88, 8], [160, -90, 9], [206, -89, 8], [216, -86, 0]],
    [[112, -66, 0], [120, -68, 8], [160, -70, 9], [200, -69, 8], [210, -66, 0]],
    [[112, -46, 0], [120, -48, 8], [160, -50, 9], [200, -49, 8], [210, -46, 0]],
    [[106, -25, 0], [116, -28, 9], [164, -31, 11], [216, -30, 9], [228, -26, 0]],
    [[174, -91, 6], [173, -58, 11], [173, -32, 11], [174, -22, 7], [175, -19, 0]],
    [[44, 10, 0], [56, 6, 9], [110, 2, 12], [196, 2, 12], [244, 7, 9], [256, 11, 0]],
    [[150, -18, 6], [149, 30, 14], [149, 78, 13], [151, 100, 8], [152, 110, 0]],
    [[146, 22, 9], [122, 52, 12], [94, 76, 8], [58, 94, 0]],
    [[154, 22, 8], [180, 52, 13], [212, 76, 11], [240, 90, 6], [254, 88, 0]]
  ].map(function (pts, i) {
    if (i < 5) return pts;
    return pts.map(function (p) { return [44 + (p[0] - 44) * KX, p[1], p[2]]; });
  });
  var STROKES = STROKE_PTS.map(function (pts) { return { d: brush(pts) }; });
  var GRAIN_INLAY = [
    grainD(-88, -104, 15, 4.6, -148),
    grainD(-108, -99, 15, 4.6, -154),
    grainD(-128, -94, 14, 4.2, -160),
    'M-100 -114 L-112 -124 M-120 -109 L-133 -119 M-140 -104 L-154 -113'
  ];

  // ── 轮廓关键帧混合：shield→wing→arch→v→chevron→(compact/wide) ──
  function mixWeights(s) {
    var w = [1, 0, 0, 0, 0]; // shield wing arch v chevron
    function to(i, p) { if (p <= 0) return; var keep = 1 - p; for (var k = 0; k < 5; k++) w[k] *= keep; w[i] += p; }
    to(1, s.wingP); to(2, s.mArch); to(3, s.mV); to(4, s.mChev);
    return w;
  }
  var KEYS = ['shield', 'wing', 'arch', 'v', 'chevron'];
  function outlinePts(s) {
    var w = mixWeights(s);
    var r = s.reshield || 0, wm = s.wideMorph || 0;
    var pts = new Array(N);
    var compactScale = lerp(1, 0.98, r);
    var cyShift = lerp(0, -12, r);
    for (var i = 0; i < N; i++) {
      var x = 0, y = 0;
      for (var k = 0; k < 5; k++) {
        if (w[k] === 0) continue;
        x += FD[KEYS[k]][i][0] * w[k];
        y += FD[KEYS[k]][i][1] * w[k];
      }
      // 环抱期：收束为紧凑盾徽
      x = lerp(x, G.cx + (FD.shield[i][0] - G.cx) * compactScale, r);
      y = lerp(y, G.cy + cyShift + (FD.shield[i][1] - 470) * compactScale, r);
      // 宽幅期：→宽徽
      x = lerp(x, FD.wide[i][0], wm);
      y = lerp(y, FD.wide[i][1], wm);
      pts[i] = [x, y];
    }
    return pts;
  }
  function ptsD(pts) {
    var d = 'M' + P(pts[0][0], pts[0][1]);
    for (var i = 1; i < N; i++) d += 'L' + P(pts[i][0], pts[i][1]);
    return d + 'Z';
  }
  // 语义精雕图标（第 8 轮）：九种蔬果/作物结构细雕矢量（src/icons.js），
  // 九格与拱/V/宽幅/桂冠各阶段共用同一套路径，形变绑定同一细节。
  function iconPaths(item, key) { return (item[key] || []).join(' '); }
  // 图标适配（独立视觉修正）：按各图标真实包围盒收至格内留白（fit）+ 光学中心偏移（off，局部坐标）
  // 依据手机尺寸实测：柑橘/麦穗/叶片原半径 ~81×1.625 几乎顶满格距并压十字线；fit 后半高 ≤~66、半宽 ≤~63
  var ICON_FIT = { citrus: 0.92, rice: 0.76, pomegranate: 0.70, leaf: 0.80, sprout: 0.92, strawberry: 0.80, wheat: 0.72, tomato: 0.95, pod: 0.95, tomatoSlice: 0.95 };
  var ICON_OFF = { pomegranate: [0, 5], sprout: [0, -5], tomato: [0, 4], pod: [6, -4], rice: [1, -2] };
  function iconFit(key) { return ICON_FIT[key] || 1; }
  function iconOff(key) { var o = ICON_OFF[key]; return o ? 'translate(' + o[0] + ' ' + o[1] + ') ' : ''; }
  function semanticCluster(parent, items) {
    var gs = [];
    for (var c = 0; c < items.length; c++) {
      var item = IC[items[c]], g = el('g', {}, parent);
      var g2 = el('g', { transform: iconOff(items[c]) + 'scale(' + iconFit(items[c]) + ')' }, g);
      el('path', { d: iconPaths(item, 'base'), fill: '#3E2812', 'fill-rule': 'nonzero', opacity: 0.5, transform: 'translate(1.2 1.5)' }, g2);
      el('path', { d: iconPaths(item, 'engrave'), fill: 'none', stroke: 'url(#iconEngrave)', 'stroke-width': 0.72, 'stroke-linecap': 'round', opacity: 0.95 }, g2);
      el('path', { d: iconPaths(item, 'mid'), fill: 'none', stroke: 'url(#iconMid)', 'stroke-width': 0.90, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g2);
      el('path', { d: iconPaths(item, 'main'), fill: 'none', stroke: 'url(#iconBright)', 'stroke-width': 1.18, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g2);
      el('path', { d: iconPaths(item, 'hi'), fill: 'none', stroke: 'url(#iconHi)', 'stroke-width': 0.62, 'stroke-linecap': 'round', opacity: 0.92 }, g2);
      gs.push({ g: g });
    }
    return gs;
  }

  function scalePts(pts, cx, cy, k, dy) {
    var out = new Array(N);
    for (var i = 0; i < N; i++) out[i] = [cx + (pts[i][0] - cx) * k, cy + (dy || 0) + (pts[i][1] - cy) * k];
    return out;
  }

  // ── 九格中心随轮廓变形：以轮廓质心为锚、按当前轮廓真实行宽排布 ──
  // 单格实体占位 = 134 * scale（局部 [-50,50] × 1.34），列距 1.24*body（含留白），
  // 逐行按可用行宽决定 3/2/1 格，放不下的格真实隐藏（互斥，不靠降透明度）。
  var BODY0 = 168, PITCHF = 1.12;
  function rowSpan(pts, yy) {
    var l = 1e9, rr = -1e9;
    for (var k = 0; k < N; k++) {
      var a = pts[k], b = pts[(k + 1) % N];
      if ((a[1] <= yy && b[1] > yy) || (b[1] <= yy && a[1] > yy)) {
        var x = a[0] + (b[0] - a[0]) * (yy - a[1]) / (b[1] - a[1]);
        if (x < l) l = x; if (x > rr) rr = x;
      }
    }
    return rr > l ? [l, rr] : null;
  }
  function rowLayout(pts, rowsY, marginX) {
    // 目标：先把 9 格尽量排满（逐行 3/2/1），再在其中取最大尺度；尺度下限 0.34 保可读
    var span = rowsY[2] - rowsY[0];
    var best = null;
    for (var s = 1.0; s >= 0.34; s -= 0.02) {
      var body = BODY0 * s, pitch = PITCHF * body;
      if (2 * pitch > span + 1e-9) continue;
      var centers = [], used = [], tot = 0, ok = true;
      for (var r = 0; r < 3; r++) {
        var sp = rowSpan(pts, rowsY[r]);
        var w = sp ? (sp[1] - sp[0]) - 2 * marginX : 0;
        var n = w >= body * (PITCHF * 2 + 1) ? 3 : w >= body * (PITCHF + 1) ? 2 : w >= body ? 1 : 0;
        if (!n) { ok = false; break; }
        var pick = n === 3 ? [0, 1, 2] : n === 2 ? [0, 2] : [1];
        var mid = (sp[0] + sp[1]) / 2;
        for (var q = 0; q < pick.length; q++) {
          var idx = r * 3 + pick[q];
          centers[idx] = [mid + (q - (pick.length - 1) / 2) * pitch, rowsY[r]];
          used[idx] = 1; tot++;
        }
      }
      if (!ok || tot < 2) continue;
      for (var c = 0; c < 9; c++) if (!centers[c]) { centers[c] = [0, 0]; used[c] = 0; }
      // 先保证数量 ≥6，再取最大尺度（避免为多放一格把整屏缩成小点）
      var sc = s * (tot >= 5 ? 1 : 0.72);
      // 拱/V 互斥排布尺度下限 0.52（手机可辨优先于多放一格；0.34 时图标过小糊团）
      var dispScale = Math.max(s, 0.52);
      if (!best || sc > best.key) best = { centers: centers, used: used, scale: dispScale, tot: tot, key: sc };
    }
    return best;
  }
  function cellLayout(pts, s) {
    var cx = 0, cy = 0, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (var i = 0; i < N; i++) {
      cx += pts[i][0]; cy += pts[i][1];
      if (pts[i][0] < x0) x0 = pts[i][0]; if (pts[i][0] > x1) x1 = pts[i][0];
      if (pts[i][1] < y0) y0 = pts[i][1]; if (pts[i][1] > y1) y1 = pts[i][1];
    }
    // 锚点用包围盒中心：96 点顶点均布使质心偏左上（盾形约 -22/-9），旧网格整体漂移压左上框
    cx = (x0 + x1) / 2; cy = (y0 + y1) / 2;
    var bw = x1 - x0, bh = y1 - y0;
    // 盾形基准 3×3：格距须让 fit 后图标（高 ≤130）与十字分隔线各留白：横 170 / 纵 152（十字线落在格间隙中点）
    var pitchX = 170, pitchY = 152;
    var kx = clamp01(bw / 577) * 0.72 + 0.28, ky = clamp01(bh / 500) * 0.72 + 0.28;
    var ks = Math.min(kx, ky);
    var centers = [], used = [1, 1, 1, 1, 1, 1, 1, 1, 1];
    for (var c = 0; c < 9; c++) {
      var col = c % 3, row = (c / 3) | 0;
      centers.push([cx + (col - 1) * pitchX * kx, cy + (row - 1) * pitchY * ky]);
    }
    var cellScale = ks;

    var r = s.reshield || 0;
    // ── 拱门段（1.35–1.85）：内拱上部按真实行宽重排（3/2/1 逐行收窄）──
    var archT = s.mArch * (1 - s.mV) * (1 - r);
    // ── V / 浅V：按当前轮廓真实行宽重新排布（互斥裁剪）──
    var vtri = Math.max(s.mV * (1 - s.mChev), s.mChev * 0.85) * (1 - r);
    var targets = [];
    if (archT > 0.001) {
      var ay0 = y0 + bh * 0.15, ay1 = y0 + bh * 0.74, ah = ay1 - ay0;
      targets.push({ w: archT, lay: rowLayout(pts, [ay0 + ah * 0.16, ay0 + ah * 0.50, ay0 + ah * 0.84], Math.max(26, bw * 0.075)) });
    }
    if (vtri > 0.001) {
      targets.push({ w: vtri, lay: rowLayout(pts, [y0 + bh * 0.24, y0 + bh * 0.52, y0 + bh * 0.80], 14) });
    }
    if (r > 0.001) {
      targets.push({ w: r, lay: rowLayout(pts, [y0 + bh * 0.24, y0 + bh * 0.52, y0 + bh * 0.80], Math.max(16, bw * 0.055)) });
    }
    for (var ti = 0; ti < targets.length; ti++) {
      var tg = targets[ti], lay = tg.lay;
      if (!lay) continue;
      for (var c2 = 0; c2 < 9; c2++) {
        centers[c2] = [lerp(centers[c2][0], lay.centers[c2][0], tg.w), lerp(centers[c2][1], lay.centers[c2][1], tg.w)];
        if (tg.w > 0.5) used[c2] = lay.used[c2];
      }
      cellScale = lerp(cellScale, lay.scale, tg.w);
    }
    return { centers: centers, scale: cellScale, cx: cx, cy: cy, bw: bw, bh: bh, used: used, pitchX: pitchX * kx, pitchY: pitchY * ky };
  }

  function build(stage) {
    stage.innerHTML = '';
    var svg = el('svg', { viewBox: '0 0 ' + G.W + ' ' + G.H, width: '100%', height: '100%', preserveAspectRatio: 'xMidYMid meet' }, stage);
    var defs = el('defs', {}, svg);

    var mg = el('linearGradient', { id: 'metal', gradientUnits: 'userSpaceOnUse', x1: 260, y1: 60, x2: 1340, y2: 860 }, defs);
    [['0', '#FFF7E2'], ['0.25', '#F2D79C'], ['0.52', '#D4AC62'], ['0.78', '#9A6E3C'], ['1', '#6B4726']].forEach(function (s) {
      el('stop', { offset: s[0], 'stop-color': s[1] }, mg);
    });
    var mgBright = el('linearGradient', { id: 'metalBright', gradientUnits: 'userSpaceOnUse', x1: 300, y1: 100, x2: 1300, y2: 820 }, defs);
    [['0', '#FFF8E6'], ['0.32', '#FBE6B8'], ['0.68', '#E7C282'], ['1', '#9B6E3B']].forEach(function (s) {
      el('stop', { offset: s[0], 'stop-color': s[1] }, mgBright);
    });
    var mgMid = el('linearGradient', { id: 'metalMid', gradientUnits: 'userSpaceOnUse', x1: 350, y1: 120, x2: 1250, y2: 800 }, defs);
    [['0', '#FBEBBF'], ['0.42', '#DFBA74'], ['0.78', '#B28249'], ['1', '#6E4927']].forEach(function (s) {
      el('stop', { offset: s[0], 'stop-color': s[1] }, mgMid);
    });
    var mgDark = el('linearGradient', { id: 'metalDark', gradientUnits: 'userSpaceOnUse', x1: 300, y1: 100, x2: 1300, y2: 820 }, defs);
    [['0', '#8A6134'], ['0.5', '#5C3D20'], ['1', '#38240F']].forEach(function (s) {
      el('stop', { offset: s[0], 'stop-color': s[1] }, mgDark);
    });
    // Local icon paths are [-50,50]. Global canvas coordinates clamp every
    // nested icon to the same 0% stop. These four gradients restore direction.
    function iconGradient(id,colors){
      var g=el('linearGradient',{id:id,gradientUnits:'userSpaceOnUse',x1:-54,y1:-52,x2:52,y2:54},defs);
      colors.forEach(function(c,j){el('stop',{offset:j/(colors.length-1), 'stop-color':c},g);});return g;
    }
    iconGradient('iconBright',['#FFF8E9','#EBCB86','#AF7B44']);
    iconGradient('iconMid',['#F1D297','#D4A663','#8F5A31']);
    iconGradient('iconDark',['#9B6D3D','#704722','#3A2514']);
    iconGradient('iconEngrave',['#E5B877','#B47D41','#72502C']);
    iconGradient('iconHi',['#FFFAEB','#F1D298','#A9753E']);
    var lgLogo = el('linearGradient', { id: 'metalLogo', gradientUnits: 'userSpaceOnUse', x1: -240, y1: -120, x2: 260, y2: 130 }, defs);
    [['0', '#FFF6DE'], ['0.3', '#F6DC9E'], ['0.62', '#DDB26A'], ['1', '#A5763F']].forEach(function (s) {
      el('stop', { offset: s[0], 'stop-color': s[1] }, lgLogo);
    });
    var lgLogoDark = el('linearGradient', { id: 'metalLogoDark', gradientUnits: 'userSpaceOnUse', x1: -240, y1: -120, x2: 260, y2: 130 }, defs);
    [['0', '#7A5230'], ['1', '#3A2412']].forEach(function (s) {
      el('stop', { offset: s[0], 'stop-color': s[1] }, lgLogoDark);
    });
    var lgSweep = el('linearGradient', { id: 'logoSweepG', gradientUnits: 'userSpaceOnUse', x1: -320, y1: 0, x2: -120, y2: 0 }, defs);
    [['0', '#FFFDF2', '0'], ['0.42', '#FFFBEC', '1'], ['0.58', '#FFF6DA', '1'], ['1', '#FFFDF2', '0']].forEach(function (s) {
      el('stop', { offset: s[0], 'stop-color': s[1], 'stop-opacity': s[2] }, lgSweep);
    });
    var glow = el('radialGradient', { id: 'glow' }, defs);
    el('stop', { offset: '0', 'stop-color': '#FFEFC9', 'stop-opacity': '0.9' }, glow);
    el('stop', { offset: '0.5', 'stop-color': '#D9A85E', 'stop-opacity': '0.28' }, glow);
    el('stop', { offset: '1', 'stop-color': '#000', 'stop-opacity': '0' }, glow);
    // 暗场微光（源片暗红氛围）
    var glowDark = el('radialGradient', { id: 'glowDark' }, defs);
    el('stop', { offset: '0', 'stop-color': '#8A2A18', 'stop-opacity': '0.5' }, glowDark);
    el('stop', { offset: '0.6', 'stop-color': '#4A140C', 'stop-opacity': '0.2' }, glowDark);
    el('stop', { offset: '1', 'stop-color': '#000', 'stop-opacity': '0' }, glowDark);

    el('rect', { x: 0, y: 0, width: G.W, height: G.H, fill: '#000000' }, svg);
    var world = el('g', {}, svg);
    var halo = el('ellipse', { cx: G.cx, cy: G.cy, rx: 560, ry: 420, fill: 'url(#glow)', opacity: 0 }, world);
    var darkHalo = el('ellipse', { cx: G.cx - 120, cy: G.cy - 60, rx: 420, ry: 260, fill: 'url(#glowDark)', opacity: 0 }, world);

    // ── 桂枝外弧（grid 段）──
    var laurelOuter = el('g', { stroke: 'url(#metal)', fill: 'none', 'stroke-linecap': 'round' }, world);
    var loL = el('path', { 'stroke-width': 2.6 }, laurelOuter);
    var loR = el('path', { 'stroke-width': 2.6 }, laurelOuter);
    var loLeaves = [];
    for (var q = 0; q < 16; q++) loLeaves.push(el('path', { d: LEAF_D, 'stroke-width': 1.6, stroke: 'url(#metalBright)' }, laurelOuter));

    // ── 徽标主组 ──
    var emblem = el('g', {}, world);
    var frameShadow = el('path', { fill: 'none', stroke: 'url(#metalDark)', 'stroke-width': 3.6, 'stroke-linejoin': 'round', transform: 'translate(2.2 2.6)' }, emblem);
    var frameOuter = el('path', { fill: 'none', stroke: 'url(#metalBright)', 'stroke-width': 2.6, 'stroke-linejoin': 'round' }, emblem);
    var frameInner = el('path', { fill: 'none', stroke: 'url(#metal)', 'stroke-width': 1.5 }, emblem);
    var crossV = el('path', { fill: 'none', stroke: 'url(#metal)', 'stroke-width': 1.8 }, emblem);
    var crossH = el('path', { fill: 'none', stroke: 'url(#metal)', 'stroke-width': 1.8 }, emblem);

    // 拱门内饰：茎柱+交叠颖壳肋+植物浮雕簇（arch 段，保持真实细节）
    var archInner = el('g', { opacity: 0, fill: 'none' }, emblem);
    var archPillarL = el('path', { stroke: 'url(#metalBright)', 'stroke-width': 2.4 }, archInner);
    var archPillarR = el('path', { stroke: 'url(#metalBright)', 'stroke-width': 2.4 }, archInner);
    var archRibs = [];
    for (var ar = 0; ar < 14; ar++) archRibs.push(el('path', { stroke: 'url(#metalMid)', 'stroke-width': 1.3 }, archInner));
    var archBase = el('path', { stroke: 'url(#metal)', 'stroke-width': 1.6 }, archInner);
    var archPlants = semanticCluster(archInner, ['rice', 'wheat', 'leaf', 'citrus', 'pod', 'tomatoSlice']);

    // 尖V内饰：层叠横肋（v 段，源片 V 内横纹）
    var vInner = el('g', { opacity: 0, fill: 'none', stroke: 'url(#metalMid)', 'stroke-width': 1.4 }, emblem);
    var vRibs = [];
    for (var vr = 0; vr < 12; vr++) vRibs.push(el('path', {}, vInner));
    var vSpine = el('path', { stroke: 'url(#metalBright)', 'stroke-width': 2.0 }, vInner);
    var vPlants = semanticCluster(vInner, ['wheat', 'rice', 'pod', 'strawberry']);

    // 九格植物：四层金属细镌（深铜阴影偏移 / 暗刻排线 / 金结构线 / 亮金主轮廓+曲线高光）
    // 语义结构细雕（src/icons.js）：真实解剖结构 + 主体轮廓 + 细密刻线与高光
    var cells = [];
    for (var i = 0; i < 9; i++) {
      var key = TL.CELL_ITEMS[i], item = IC[key];
      var g = el('g', {}, emblem);
      // fit/off 内层：外层 g 仍由 update 定位（形变绑定不变），内层只收包围盒至格内留白
      var g2 = el('g', { transform: iconOff(key) + 'scale(' + iconFit(key) + ')' }, g);
      var base = el('path', { d: item.base.join(' '), fill: '#3E2812', 'fill-rule': 'nonzero', opacity: 0.5, transform: 'translate(1.2 1.5)' }, g2);
      var shadow = el('path', { d: item.main.concat(item.mid).join(' '), fill: 'none', stroke: 'url(#iconDark)', 'stroke-width': 1.35, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', transform: 'translate(1.4 1.7)', opacity: 0.9 }, g2);
      var engrave = el('path', { d: item.engrave.join(' '), fill: 'none', stroke: 'url(#iconEngrave)', 'stroke-width': 0.72, 'stroke-linecap': 'round', opacity: 0.98 }, g2);
      var mid = el('path', { d: item.mid.join(' '), fill: 'none', stroke: 'url(#iconMid)', 'stroke-width': 0.88, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g2);
      var main = el('path', { d: item.main.join(' '), fill: 'none', stroke: 'url(#iconBright)', 'stroke-width': 1.24, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g2);
      var hi = el('path', { d: item.hi.join(' '), fill: 'none', stroke: 'url(#iconHi)', 'stroke-width': 0.62, 'stroke-linecap': 'round', opacity: 0.92 }, g2);
      cells.push({ g: g, base: base, shadow: shadow, main: main, mid: mid, engrave: engrave, hi: hi, idx: i });
    }

    // 冠冕珠饰（arch 顶）
    var crown = el('g', { stroke: 'url(#metalBright)', fill: 'none' }, emblem);
    var crownArc = el('path', { 'stroke-width': 2.4 }, crown);
    var pearls = [];
    for (var p = 0; p < 7; p++) pearls.push(el('circle', { r: 4.6, 'stroke-width': 1.7 }, crown));

    // K6 双穗编织：直接按授权 B 源片七个真实 PTS 帧描摹的中轴曲线渲染
    // （src/assets/k6trace.js，tools/extract/k6_trace.py：外边界+中央负空间分左右穗）
    // 底部锚点小芽从底爬升：3.167小→3.250大；分支弯曲为椭圆；3.333 尖端互交+大椭圆负空间；3.400 完整编织外环
    var wheatCross = el('g', { opacity: 0, fill: 'none' }, emblem);
    var k6Paths = {
      shadowL: el('path', { stroke: 'url(#metalDark)', 'stroke-width': 2.0, opacity: 0.85, transform: 'translate(1.1 1.3)' }, wheatCross),
      shadowR: el('path', { stroke: 'url(#metalDark)', 'stroke-width': 2.0, opacity: 0.85, transform: 'translate(1.1 1.3)' }, wheatCross),
      axisL: el('path', { stroke: 'url(#metalBright)', 'stroke-width': 1.9, 'stroke-linecap': 'round' }, wheatCross),
      axisR: el('path', { stroke: 'url(#metalBright)', 'stroke-width': 1.9, 'stroke-linecap': 'round' }, wheatCross),
      braidL: el('path', { stroke: 'url(#metalMid)', 'stroke-width': 1.2, 'stroke-linecap': 'round', opacity: 0.95 }, wheatCross),
      braidR: el('path', { stroke: 'url(#metalMid)', 'stroke-width': 1.2, 'stroke-linecap': 'round', opacity: 0.95 }, wheatCross),
      edgeL: el('path', { stroke: 'url(#metalMid)', 'stroke-width': 1.0, 'stroke-linecap': 'round' }, wheatCross),
      edgeR: el('path', { stroke: 'url(#metalMid)', 'stroke-width': 1.0, 'stroke-linecap': 'round' }, wheatCross),
      grainSh: el('path', { stroke: 'url(#metalDark)', 'stroke-width': 1.0, opacity: 0.85, transform: 'translate(0.9 1.1)' }, wheatCross),
      grain: el('path', { stroke: 'url(#metalBright)', 'stroke-width': 1.35, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, wheatCross),
      eng: el('path', { stroke: '#B98448', 'stroke-width': 0.72, 'stroke-linecap': 'round', opacity: 0.98 }, wheatCross),
      hi: el('path', { stroke: '#FFF3D6', 'stroke-width': 0.72, 'stroke-linecap': 'round', opacity: 0.9 }, wheatCross),
      bridge: el('path', { stroke: 'url(#metalBright)', 'stroke-width': 1.5, 'stroke-linecap': 'round', opacity: 0 }, wheatCross)
    };
    // 源描摹关键帧插值（同 14 点拓扑，逐点线性混合；t<3.1 黑场）
    var K6_TS = [3.1, 3.167, 3.233, 3.25, 3.3, 3.333, 3.4];
    function k6Key(t, side) {
      var name = side ? 'axisR' : 'axisL';
      if (t <= K6_TS[0]) return KT.keys['3.1'][name];
      if (t >= 3.4) return KT.keys['3.4'][name];
      var i = 0;
      while (i < K6_TS.length - 2 && t > K6_TS[i + 1]) i++;
      var a = KT.keys[String(K6_TS[i])], b = KT.keys[String(K6_TS[i + 1])];
      var f = (t - K6_TS[i]) / (K6_TS[i + 1] - K6_TS[i]);
      f = f * f * (3 - 2 * f); // smoothstep：帧间平滑弯曲，非刚性旋转
      var pa = a[name], pb = b[name], out = [];
      for (var j = 0; j < pa.length; j++) {
        out.push([pa[j][0] + (pb[j][0] - pa[j][0]) * f, pa[j][1] + (pb[j][1] - pa[j][1]) * f,
                  pa[j][2] + (pb[j][2] - pa[j][2]) * f, pa[j][3] + (pb[j][3] - pa[j][3]) * f]);
      }
      // 3点滑动平滑：去逐行提取噪声，保持源弯曲形状
      var sm = [];
      for (var j2 = 0; j2 < out.length; j2++) {
        var a2 = out[Math.max(0, j2 - 1)], b2 = out[j2], c2 = out[Math.min(out.length - 1, j2 + 1)];
        sm.push([b2[0], (a2[1] + 2 * b2[1] + c2[1]) / 4, Math.min(a2[2], b2[2], c2[2]), Math.max(a2[3], b2[3], c2[3])]);
      }
      return sm;
    }
    function k6CurveD(pts) { // Catmull-Rom → 三次贝塞尔，连续中轴曲线
      var d = 'M' + P(pts[0][1], pts[0][0]);
      for (var i = 0; i < pts.length - 1; i++) {
        var p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
        d += ' C' + P(p1[1] + (p2[1] - p0[1]) / 6, p1[0] + (p2[0] - p0[0]) / 6) +
          ' ' + P(p2[1] - (p3[1] - p1[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6) + ' ' + P(p2[1], p2[0]);
      }
      return d;
    }
    // 沿中轴等弧长布粒：颖壳随曲线切向平滑变形（弯曲为椭圆，非旋转刚性直穗）
    // 双股交织：主股 + 法向半周期偏移的第二股，在顶/底交接处明显交错
    function k6Grains(pts, side, s) {
      var lens = [0], total = 0;
      for (var i = 1; i < pts.length; i++) {
        total += Math.hypot(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0]);
        lens.push(total);
      }
      if (total < 30) return { grain: '', eng: '', hi: '' };
      function at(f) {
        var target = total * f, i = 1;
        while (i < lens.length - 1 && lens[i] < target) i++;
        var f2 = (target - lens[i - 1]) / Math.max(1e-6, lens[i] - lens[i - 1]);
        var x = pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f2;
        var y = pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f2;
        var tx = pts[i][1] - pts[i - 1][1], ty = pts[i][0] - pts[i - 1][0];
        var m = Math.hypot(tx, ty) || 1;
        return [x, y, tx / m, ty / m];
      }
      var grain = [], eng = [], hi = [];
      var scale = Math.min(1, total / 380);
      var n = Math.max(10, Math.min(30, Math.round(total / 21)));
      // 双股：strand 0 外缘主股，strand 1 内缘交织股（沿法反向正弦偏移，半周期交替）
      for (var st = 0; st < 2; st++) {
        for (var k = 0; k < n; k++) {
          var f = 0.03 + 0.945 * k / (n - 1);
          var q = at(f), x = q[0], y = q[1], tx = q[2], ty = q[3];
          var px = -ty, py = tx; // 法向
          var out = side ? 1 : -1;
          // 交织股交替跨到另一侧，顶/底交接处交错更明显
          var weave = st ? -Math.cos(f * Math.PI * 8) * 6.5 : Math.sin(f * Math.PI * 8) * 3.0;
          x += px * weave; y += py * weave;
          var sgn = st ? -out * Math.cos(f * Math.PI * 8) : out;
          var body = (0.82 + 0.36 * (k % 3 === 0 ? 1 : 0)) * (st ? 0.76 : 1);
          var len = (50 - 18 * f) * scale * body * (1 - 0.16 * Math.pow(clamp01((s.t - 3.36) / 0.04), 2));
          var w = (20 - 6 * f) * scale * body;
          // 切向向上分量 + 外法向 → 尖端沿曲线向外上方，叶片连续交叠
          var ux = tx * -0.68 + px * sgn * 0.73, uy = ty * -0.68 + py * sgn * 0.73;
          var um = Math.hypot(ux, uy) || 1; ux /= um; uy /= um;
          var qx = -uy, qy = ux;
          var tipx = x + ux * len, tipy = y + uy * len;
          grain.push('M' + P(x, y) + ' C' + P(x + ux * len * 0.28 + qx * w, y + uy * len * 0.28 + qy * w) +
            ' ' + P(x + ux * len * 0.78 + qx * w * 0.55, y + uy * len * 0.78 + qy * w * 0.55) + ' ' + P(tipx, tipy) +
            ' C' + P(x + ux * len * 0.78 - qx * w * 0.55, y + uy * len * 0.78 - qy * w * 0.55) +
            ' ' + P(x + ux * len * 0.28 - qx * w * 0.85, y + uy * len * 0.28 - qy * w * 0.85) + ' ' + P(x, y) + ' Z');
          // 真实内层叶脉：主脉 + 两侧各 2 条斜向细脉（随曲线同向变形）
          eng.push('M' + P(x + ux * len * 0.1, y + uy * len * 0.1) +
            ' Q' + P(x + ux * len * 0.55 + qx * w * 0.12, y + uy * len * 0.55 + qy * w * 0.12) + ' ' + P(x + ux * len * 0.92, y + uy * len * 0.92));
          for (var v = 0; v < 2; v++) {
            var vf = 0.30 + v * 0.26;
            eng.push('M' + P(x + ux * len * vf, y + uy * len * vf) +
              ' Q' + P(x + ux * len * (vf + 0.14) + qx * w * 0.52, y + uy * len * (vf + 0.14) + qy * w * 0.52) +
              ' ' + P(x + ux * len * (vf + 0.24) + qx * w * 0.42, y + uy * len * (vf + 0.24) + qy * w * 0.42));
            eng.push('M' + P(x + ux * len * vf, y + uy * len * vf) +
              ' Q' + P(x + ux * len * (vf + 0.14) - qx * w * 0.48, y + uy * len * (vf + 0.14) - qy * w * 0.48) +
              ' ' + P(x + ux * len * (vf + 0.24) - qx * w * 0.38, y + uy * len * (vf + 0.24) - qy * w * 0.38));
          }
          // 芒（上部更长）+ 左上受光缘高光
          var awn = 7 + f * 7;
          hi.push('M' + P(tipx, tipy) + ' Q' + P(tipx + ux * awn * 0.6 - qx * 1.6, tipy + uy * awn * 0.6 - qy * 1.6) + ' ' + P(tipx + ux * awn, tipy + uy * awn));
          if (st === 0) hi.push('M' + P(x + ux * len * 0.22 + qx * w * 0.65, y + uy * len * 0.22 + qy * w * 0.65) +
            ' Q' + P(x + ux * len * 0.6 + qx * w * 0.72, y + uy * len * 0.6 + qy * w * 0.72) + ' ' + P(tipx, tipy));
        }
      }
      // 顶/底交织短弧：双股在两端明显互扣（不改中轴与外框）
      var top = at(0.015), bot = at(0.985);
      [top, bot].forEach(function (q, ei) {
        var px = -q[3], py = q[2], dir = ei ? -1 : 1;
        for (var c = 0; c < 2; c++) {
          var sgn = c ? -1 : 1, off = (c ? 14 : -14) * dir;
          eng.push('M' + P(q[0] + px * off, q[1] + py * off) +
            ' Q' + P(q[0] + q[2] * 26 * dir + px * sgn * 4, q[1] + q[3] * 26 * dir + py * sgn * 4) +
            ' ' + P(q[0] + q[2] * 44 * dir - px * off * 0.5, q[1] + q[3] * 44 * dir - py * off * 0.5));
        }
      });
      return { grain: grain.join(' '), eng: eng.join(' '), hi: hi.join(' ') };
    }
    // 宽幅内饰：横肋+中央新芽（wide 段）
    var wideInner = el('g', { opacity: 0 }, emblem);
    var ribs = [];
    for (var rb = 0; rb < 8; rb++) ribs.push(el('path', { fill: 'none', stroke: 'url(#metalMid)', 'stroke-width': 1.5 }, wideInner));
    var wideSprout = el('g', { stroke: 'url(#metalBright)', fill: 'none', 'stroke-width': 2.2, 'stroke-linecap': 'round' }, wideInner);
    el('path', { d: 'M0 78 C 2 40 2 0 0 -40 M0 -40 C -6 -48 -6 -58 0 -66 C 6 -58 6 -48 0 -40 M0 -22 C -14 -26 -24 -36 -27 -50 M0 -22 C 14 -26 24 -36 27 -50 M0 0 C -14 -4 -24 -14 -27 -28 M0 0 C 14 -4 24 -14 27 -28 M0 24 C -13 20 -22 11 -25 -2 M0 24 C 13 20 22 11 25 -2' }, wideSprout);
    var dividerL = el('path', { fill: 'none', stroke: 'url(#metal)', 'stroke-width': 1.8 }, wideInner);
    var dividerR = el('path', { fill: 'none', stroke: 'url(#metal)', 'stroke-width': 1.8 }, wideInner);
    var widePlants = semanticCluster(wideInner, ['citrus', 'tomato', 'pod', 'strawberry', 'rice', 'wheat']);

    // ── 环抱桂枝 ──
    var wreath = el('g', { stroke: 'url(#metal)', fill: 'none', 'stroke-linecap': 'round' }, world);
    var wrL = el('path', { 'stroke-width': 2.8 }, wreath);
    var wrR = el('path', { 'stroke-width': 2.8 }, wreath);
    var wrLeaves = [];
    for (var w = 0; w < 22; w++) {
      wrLeaves.push(el('path', { 'stroke-width': 1.7, stroke: 'url(#metalBright)', d: LEAF_D }, wreath));
    }
    var wreathPlants = semanticCluster(wreath, ['leaf', 'sprout', 'wheat', 'tomatoSlice']);

    // ── 暗场/扫光：沿真实轮廓边缘依次显影 ──
    var edgeGlow = el('g', { fill: 'none', 'stroke-linecap': 'round' }, svg);
    var darkDetailG = el('g', { opacity: 0, fill: 'none', stroke: '#C99B5F', 'stroke-width': 1.3 }, svg);
    var ddRibs = [];
    for (var dd = 0; dd < 8; dd++) ddRibs.push(el('path', {}, darkDetailG));
    var ddSprout = el('path', { stroke: '#E8C088', 'stroke-width': 1.8, 'stroke-linecap': 'round' }, darkDetailG);
    var ddDivL = el('path', {}, darkDetailG);
    var ddDivR = el('path', {}, darkDetailG);
    var edgeBase = el('path', { stroke: '#5C3D20', 'stroke-width': 1.6, opacity: 0 }, edgeGlow);
    var edgeTrail = el('path', { stroke: 'url(#metal)', 'stroke-width': 2.6, opacity: 0 }, edgeGlow);
    var edgeHead = el('path', { stroke: '#FFF6DC', 'stroke-width': 3.4, opacity: 0 }, edgeGlow);
    // V3 bright, hard specular reflection inside the existing wide badge only.
    // Clip is the original wide geometry; no full-screen bloom, filter or halo.
    var specClip=el('clipPath',{id:'bSpecBadgeClip',clipPathUnits:'userSpaceOnUse'},defs);
    el('path',{d:ptsD(FD.wide)},specClip);
    var specRimG=el('linearGradient',{id:'bSpecRimG',gradientUnits:'userSpaceOnUse',x1:0,y1:0,x2:1,y2:1},defs);
    [['0','#BF8545',0],['.28','#F4CC77',.26],['.68','#FFF1C5',.85],['.88','#FFFAEC',1],['1','#FFF7DC',.86]].forEach(function(q){el('stop',{offset:q[0],'stop-color':q[1],'stop-opacity':q[2]},specRimG);});
    var specSpotG=el('radialGradient',{id:'bSpecSpotG',cx:'.56',cy:'.26',r:'.69'},defs);
    [['0','#FFFEF3',1],['.24','#FFF5D7',1],['.52','#F7D792',.69],['.77','#B77C36',.20],['1','#A87439',0]].forEach(function(q){el('stop',{offset:q[0],'stop-color':q[1],'stop-opacity':q[2]},specSpotG);});
    var specGroup=el('g',{id:'bSpecLocal',opacity:0,'clip-path':'url(#bSpecBadgeClip)'},edgeGlow);
    var specRim=el('path',{fill:'none',stroke:'url(#bSpecRimG)','stroke-linecap':'round','stroke-linejoin':'round','stroke-width':1},specGroup);
    var specSliver=el('path',{fill:'none',stroke:'url(#bSpecRimG)','stroke-width':1,'stroke-linecap':'round'},specGroup);
    var specRib=el('path',{fill:'none',stroke:'url(#bSpecRimG)','stroke-width':1,'stroke-linecap':'round'},specGroup);
    var specSpot=el('ellipse',{fill:'url(#bSpecSpotG)',rx:1,ry:1,cx:0,cy:0},specGroup);
    var specCore=el('path',{fill:'#FFFCED',opacity:0},specGroup);
    var edgeSpark = el('circle', { r: 7, fill: 'url(#glow)', opacity: 0, 'clip-path':'url(#bSpecBadgeClip)' }, edgeGlow);
    var flashEl = el('ellipse', { cx: G.cx, cy: G.cy - 40, rx: 700, ry: 460, fill: 'url(#glow)', opacity: 0 }, svg);

    // ── 禾集统一字标 ──
    var logo = el('g', { transform: 'translate(' + G.cx + ' ' + G.logoCy + ') scale(1.22)' }, world);
    var allD = STROKES.map(function (st) { return st.d; }).join(' ') + ' ' + GRAIN_INLAY.join(' ');
    var clip = el('clipPath', { id: 'logoClip' }, defs);
    el('path', { d: allD }, clip);
    var logoShadowG = el('g', { transform: 'translate(2.2 2.6)' }, logo);
    var logoMainG = el('g', {}, logo);
    var logoHiG = el('g', { transform: 'translate(-0.9 -1.1)', opacity: 0 }, logo);
    var strokeEls = STROKES.map(function (st) {
      var sh = el('path', { d: st.d, fill: 'url(#metalLogoDark)', 'fill-rule': 'nonzero', opacity: 0 }, logoShadowG);
      var p = el('path', { d: st.d, fill: 'url(#metalLogo)', 'fill-rule': 'nonzero', opacity: 0 }, logoMainG);
      var hi = el('path', { d: st.d, fill: 'none', stroke: '#FFF9E8', 'stroke-width': 0.8, opacity: 0 }, logoHiG);
      return { p: p, sh: sh, hi: hi, st: st };
    });
    var grainEls = GRAIN_INLAY.map(function (d) {
      el('path', { d: d, fill: 'none', stroke: 'url(#metalLogoDark)', 'stroke-width': 1.6, opacity: 0, 'class': 'grainSh', transform: 'translate(1.6 2.0)' }, logoShadowG);
      return el('path', { d: d, fill: 'url(#metalLogo)', stroke: 'url(#metalLogo)', 'stroke-width': 0.9, 'stroke-linejoin': 'round', opacity: 0 }, logoMainG);
    });
    var grainShs = logoShadowG.querySelectorAll('.grainSh');
    var logoSweepRect = el('rect', { x: -380, y: -150, width: 300, height: 310, fill: 'url(#logoSweepG)', 'clip-path': 'url(#logoClip)', opacity: 0 }, logo);

    // 轮廓周长（dasharray 用）
    var PER = 4000;

    function update(s) {
      var t = s.t;
      world.setAttribute('opacity', s.bright.toFixed(3));
      halo.setAttribute('opacity', '0');

      // ── 外轮廓：同拓扑插值 ──
      var pts = outlinePts(s);
      var d = ptsD(pts);
      frameOuter.setAttribute('d', d);
      frameShadow.setAttribute('d', d);
      var innerPts = scalePts(pts, G.cx, G.cy, 0.94);
      frameInner.setAttribute('d', ptsD(innerPts));
      frameOuter.setAttribute('stroke-dasharray', PER + ' ' + PER);
      frameOuter.setAttribute('stroke-dashoffset', (PER * (1 - s.frameP)).toFixed(1));
      frameShadow.setAttribute('stroke-dasharray', PER + ' ' + PER);
      frameShadow.setAttribute('stroke-dashoffset', (PER * (1 - s.frameP)).toFixed(1));
      frameInner.setAttribute('stroke-dasharray', PER + ' ' + PER);
      frameInner.setAttribute('stroke-dashoffset', (PER * (1 - s.frameP)).toFixed(1));
      var k6Hide = clamp01((t - 3.05) / 0.05) * (1 - clamp01((t - 3.40) / 0.06));
      var fo = (t < 3.10 ? (1 - s.plantP) : 0) + s.reshield * (1 - s.wideMorph) + s.wideMorph;
      fo *= (1 - k6Hide);
      fo = clamp01(fo) * s.emblemFade;
      frameOuter.setAttribute('opacity', fo.toFixed(3));
      frameShadow.setAttribute('opacity', (fo * 0.8).toFixed(3));
      frameInner.setAttribute('opacity', (fo * 0.8).toFixed(3));

      // ── 九格布局随轮廓 ──
      var lay = cellLayout(pts, s);
      var cw = s.crossP * (1 - s.wingP) * (1 - s.mArch) * (1 - s.mV) * (1 - s.mChev) * (1 - s.wideMorph) * (1 - s.plantP) * (1 - k6Hide);
      var cxx = lay.cx, cyy = lay.cy;
      // 十字分隔线与格中心距严格对齐（pitch/2），落在相邻图标间隙中点，不再穿图标
      var px2 = lay.pitchX || 170, py2 = lay.pitchY || 152;
      var ex2 = px2 * 1.5, ey2 = py2 * 1.5;
      crossV.setAttribute('d', 'M' + P(cxx - px2 / 2, cyy - ey2) + ' L' + P(cxx - px2 / 2, cyy + ey2) +
        ' M' + P(cxx + px2 / 2, cyy - ey2) + ' L' + P(cxx + px2 / 2, cyy + ey2));
      crossH.setAttribute('d', 'M' + P(cxx - ex2, cyy - py2 / 2) + ' L' + P(cxx + ex2, cyy - py2 / 2) +
        ' M' + P(cxx - ex2, cyy + py2 / 2) + ' L' + P(cxx + ex2, cyy + py2 / 2));
      crossV.setAttribute('opacity', (cw * 0.85).toFixed(3));
      crossH.setAttribute('opacity', (cw * 0.85).toFixed(3));

      // V 内饰已由九格主形按真实行宽互斥排布填充，不再叠加独立四株（消除重影）
      var vop = 0;
      // V/浅V 期：九格主形按轮廓行宽重排后继续在场（原 gridFade 渐隐由 vKeep/vRefresh 接管）
      var vx = clamp01((t - 1.90) / 0.20);
      var vSmooth = function (x) { return x * x * (3 - 2 * x); };
      var vAlive = vSmooth(vx) * (1 - vSmooth(clamp01((t - 2.98) / 0.14)));
      var gridAlive = Math.max(s.gridFade, s.gridReturn * (1 - Math.min(1, s.wideMorph * 1.8)), vAlive);
      for (var i = 0; i < 9; i++) {
        var c = cells[i];
        var pos = lay.centers[i];
        var sc = (182 / 112) * lay.scale;
        // V/浅V：放不下的格子真实隐藏（互斥裁剪），不靠降透明度
        var vKeep = lay.used[i];
        var op = s.cellP[i] * gridAlive * (1 - Math.min(1, s.wideMorph * 1.8)) * (1 - s.plantP) * (1 - k6Hide) * s.emblemFade * vKeep;
        c.g.setAttribute('transform', 'translate(' + pos[0].toFixed(1) + ' ' + pos[1].toFixed(1) + ') scale(' + sc.toFixed(3) + ')');
        c.g.setAttribute('opacity', clamp01(op).toFixed(3));
        var directional=clamp01(.5+(.65*(pos[0]-G.cx)+.75*(pos[1]-G.cy))/760);
        var shade=1-.23*directional; c.main.setAttribute('opacity', shade.toFixed(3));
        // 局部明暗下限（手机实测）：结构/刻线/高光在 gridDetail 低段也不沉底，仅保留渐入层次
        var midOp = 0.75 + 0.25 * s.gridDetail;
        var engOp = 0.45 + 0.55 * s.gridDetail;   // 暗刻排线随纹理加密逐层刻深
        c.mid.setAttribute('opacity', (midOp*shade).toFixed(3));
        c.engrave.setAttribute('opacity', (engOp * 0.95*shade).toFixed(3));
        c.hi.setAttribute('opacity', ((0.55 + 0.45 * s.gridDetail)*shade).toFixed(3));
        c.shadow.setAttribute('opacity', (0.85 * midOp).toFixed(3));
        c.base.setAttribute('opacity', (0.55 * midOp).toFixed(3));
      }

      function placeCluster(list, ptsList, scale, op) {
        for (var ci = 0; ci < list.length; ci++) {
          var cc = list[ci], pp = ptsList[ci];
          cc.g.setAttribute('transform', 'translate(' + pp[0].toFixed(1) + ' ' + pp[1].toFixed(1) + ') scale(' + (scale * (pp[2] || 1)).toFixed(3) + ') rotate(' + (pp[3] || 0).toFixed(1) + ')');
          cc.g.setAttribute('opacity', clamp01(op).toFixed(3));
        var directional=clamp01(.5+(.65*(pos[0]-G.cx)+.75*(pos[1]-G.cy))/760);
        var shade=1-.23*directional; c.main.setAttribute('opacity', shade.toFixed(3));
        }
      }

      // ── 拱门内饰（双柱+肋）──
      var aop = s.mArch * (1 - s.mV) * (1 - s.reshield) * (1 - k6Hide) * s.emblemFade;
      archInner.setAttribute("opacity", clamp01(aop * 0.55).toFixed(3));
      if (aop > 0.001) {
        var ax0 = G.cx - 120, ax1 = G.cx + 120, ay0 = G.cy - 330, ay1 = G.cy + 120;
        archPillarL.setAttribute('d', 'M' + P(ax0, ay1) + ' L' + P(ax0, ay0 + 90) + ' Q' + P(ax0, ay0) + ' ' + P(G.cx - 30, ay0));
        archPillarR.setAttribute('d', 'M' + P(ax1, ay1) + ' L' + P(ax1, ay0 + 90) + ' Q' + P(ax1, ay0) + ' ' + P(G.cx + 30, ay0));
        for (var ai = 0; ai < 14; ai++) {
          var side = ai < 7 ? -1 : 1;
          var k = ai % 7;
          var ry0 = ay0 + 40 + k * 52;
          var rx0 = G.cx + side * 150, rx1 = G.cx + side * 196;
          archRibs[ai].setAttribute('d', 'M' + P(rx0, ry0) + ' L' + P(rx1, ry0 - 14));
        }
        archBase.setAttribute('d', 'M' + P(G.cx - 190, G.cy + 140) + ' L' + P(G.cx + 190, G.cy + 140) +
          ' M' + P(G.cx - 190, G.cy + 162) + ' L' + P(G.cx + 190, G.cy + 162));
        placeCluster(archPlants, [
          [G.cx - 132, G.cy - 150, 0.92, -12], [G.cx + 132, G.cy - 150, 0.92, 12],
          [G.cx - 132, G.cy + 10, 0.88, -18], [G.cx, G.cy - 250, 0.95, 0],
          [G.cx + 132, G.cy + 10, 0.88, 18], [G.cx, G.cy + 70, 0.92, 0]
        ], 1.0, 0);   // 第 8 轮：拱门内饰改由九格本体按行宽变形填充，独立六株不再叠加
      }
      // 冠冕珠饰
      var cp = s.mArch * (1 - s.mV) * (1 - s.reshield) * (1 - k6Hide) * s.emblemFade;
      crown.setAttribute('opacity', clamp01(cp).toFixed(3));
      if (cp > 0.001) {
        var ay = G.cy - 330;
        crownArc.setAttribute('d', arcPath(G.cx, ay + 40, 92, 44, 180, 360, 24));
        for (var pp = 0; pp < 7; pp++) {
          var pt = arcPt(G.cx, ay + 40, 92, 44, 180 + pp * 30);
          pearls[pp].setAttribute('cx', pt[0].toFixed(1));
          pearls[pp].setAttribute('cy', (pt[1] - 7).toFixed(1));
        }
      }

      // ── 尖V内饰：横肋+中脊 ──
      vInner.setAttribute('opacity', clamp01(vop).toFixed(3));
      if (vop > 0.001) {
        // 只留 V 框与四株沿相邻弧分布：去中心纵线与梯形横肋，逐物体有节奏淡显、株间留白
        vSpine.setAttribute('d', '');
        for (var vi = 0; vi < vRibs.length; vi++) vRibs[vi].setAttribute('d', '');
        var vHalf = function (yy) {
          var f = clamp01((yy - (G.cy - 330)) / 690);
          return lerp(240, 12, Math.pow(f, 0.92));
        };
        var vy0 = G.cy - 200, vy1 = G.cy - 90, vy2 = G.cy + 10, vy3 = G.cy + 100;
        var vp = [
          [G.cx - vHalf(vy0) * 0.66, vy0, 0.50, -16],
          [G.cx + vHalf(vy1) * 0.64, vy1, 0.48, 16],
          [G.cx - vHalf(vy2) * 0.58, vy2, 0.44, -18],
          [G.cx + vHalf(vy3) * 0.52, vy3, 0.38, 18]
        ];
        var rhythm = [0.96, 0.88, 0.74, 0.45]; // 上→下逐物体淡显，不与框/彼此重影
        for (var vci = 0; vci < vPlants.length; vci++) {
          var pc = vp[vci];
          vPlants[vci].g.setAttribute('transform', 'translate(' + pc[0].toFixed(1) + ' ' + pc[1].toFixed(1) +
            ') scale(' + pc[2].toFixed(3) + ') rotate(' + pc[3].toFixed(1) + ')');
          vPlants[vci].g.setAttribute('opacity', clamp01(vop * rhythm[vci]).toFixed(3));
        }
      }

      // ── K6 双穗：按源七帧描摹中轴逐帧弯曲生长（3.1黑场→3.167底部小芽→3.250并肩大穗→3.333尖交椭圆→3.400闭合编织环）──
      var k6Live = t >= 3.08 && t < 3.47;
      var wcp = k6Live ? clamp01((t - 3.08) / 0.04) * (1 - clamp01((t - 3.40) / 0.06)) * s.emblemFade : 0;
      wheatCross.setAttribute('opacity', wcp.toFixed(3));
      if (wcp > 0.001) {
        var pL = k6Key(Math.min(t, 3.4), 0), pR = k6Key(Math.min(t, 3.4), 1);
        // 3.36→3.400 闭合期：中轴向源包围盒椭圆拟合渐混，环体平滑闭合（叶粒/编织纹理保留）
        var cf = clamp01((t - 3.36) / 0.04);
        if (cf > 0) {
          var bb = KT.keys['3.4'].bbox;
          var ecx = (bb[0] + bb[2]) / 2, ecy = (bb[1] + bb[3]) / 2;
          var erx = (bb[2] - bb[0]) / 2 - 14, ery = (bb[3] - bb[1]) / 2;
          [pL, pR].forEach(function (pp, si) {
            for (var j3 = 0; j3 < pp.length; j3++) {
              var fy = (pp[j3][0] - ecy) / ery;
              var half = erx * Math.sqrt(Math.max(0, 1 - fy * fy));
              var ex = ecx + (si ? half : -half);
              pp[j3][1] += (ex - pp[j3][1]) * cf;
              pp[j3][2] = Math.min(pp[j3][2], pp[j3][1] - 8);
              pp[j3][3] = Math.max(pp[j3][3], pp[j3][1] + 8);
            }
          });
        }
        // 上部尖端互交：3.30 起穗尖向对侧延伸，3.333 达最大（源 14.333），3.400 收回至交接点
        var xc = clamp01((t - 3.30) / 0.033) * (1 - clamp01((t - 3.36) / 0.04));
        if (xc > 0) {
          var reach = 34 * xc;
          pL[0][1] += reach; pL[1][1] += reach * 0.55;
          pR[0][1] -= reach; pR[1][1] -= reach * 0.55;
        }
        var dL = k6CurveD(pL), dR = k6CurveD(pR);
        k6Paths.shadowL.setAttribute('d', dL); k6Paths.shadowR.setAttribute('d', dR);
        k6Paths.axisL.setAttribute('d', dL); k6Paths.axisR.setAttribute('d', dR);
        // 编织第二股：沿中轴法向正弦偏移，与主股周期交织（源片双股编织纹理）
        function braidD(pts) {
          var bp = [];
          for (var bi = 0; bi < pts.length; bi++) {
            var p0 = pts[Math.max(0, bi - 1)], p1 = pts[bi], p2 = pts[Math.min(pts.length - 1, bi + 1)];
            var tx = p2[1] - p0[1], ty = p2[0] - p0[0], m = Math.hypot(tx, ty) || 1;
            var off = Math.sin(bi * 1.9) * 9;
            bp.push([p1[0] + tx / m * off, p1[1] - ty / m * off]);
          }
          return k6CurveD(bp);
        }
        k6Paths.braidL.setAttribute('d', braidD(pL)); k6Paths.braidR.setAttribute('d', braidD(pR));
        // 可见边界（源穗外缘/内缘随中轴弯曲）
        function edgeD(pts, idx) { return k6CurveD(pts.map(function (p) { return [p[0], p[idx]]; })); }
        // 闭合期只保留外缘边界（内缘噪声线随环体闭合淡出，负空间干净）
        k6Paths.edgeL.setAttribute('d', cf > 0.5 ? edgeD(pL, 2) : edgeD(pL, 2) + ' ' + edgeD(pL, 3));
        k6Paths.edgeR.setAttribute('d', cf > 0.5 ? edgeD(pR, 3) : edgeD(pR, 3) + ' ' + edgeD(pR, 2));
        k6Paths.edgeL.setAttribute('opacity', (1 - 0.45 * cf).toFixed(2));
        k6Paths.edgeR.setAttribute('opacity', (1 - 0.45 * cf).toFixed(2));
        var gL = k6Grains(pL, 0, s), gR = k6Grains(pR, 1, s);
        k6Paths.grain.setAttribute('d', gL.grain + ' ' + gR.grain);
        k6Paths.grainSh.setAttribute('d', gL.grain + ' ' + gR.grain);
        k6Paths.eng.setAttribute('d', gL.eng + ' ' + gR.eng);
        k6Paths.hi.setAttribute('d', gL.hi + ' ' + gR.hi);
        // 3.250 音 onset 高光 crest（原节拍）：高光层随脉冲呼吸
        k6Paths.hi.setAttribute('opacity', (0.55 + 0.45 * Math.max(s.pulse, s.plantP * 0.6)).toFixed(3));
        k6Paths.grain.setAttribute('stroke-width', (1.1 + 0.5 * s.pulse).toFixed(2));
        // 3.400 完整编织外环：顶/底实际交接桥线（3.36 起渐显，3.400 全闭合，不提前出现）
        var br = clamp01((t - 3.36) / 0.04);
        k6Paths.bridge.setAttribute('opacity', br.toFixed(3));
        if (br > 0) {
          var tl = pL[0], tr2 = pR[0], bl = pL[pL.length - 1], br2 = pR[pR.length - 1];
          k6Paths.bridge.setAttribute('d',
            'M' + P(tl[1], tl[0]) + ' Q' + P(G.cx, tl[0] - 14) + ' ' + P(tr2[1], tr2[0]) +
            ' M' + P(bl[1], bl[0]) + ' Q' + P(G.cx, bl[0] + 10) + ' ' + P(br2[1], br2[0]));
        }
      }

      // ── 宽幅内饰 ──
      var wi = s.wideMorph;
      wideInner.setAttribute('opacity', (wi * s.emblemFade).toFixed(3));
      if (wi > 0.001) {
        var hw = G.wideHalfW, hh = G.wideHalfH;
        for (var ri = 0; ri < 8; ri++) {
          var side2 = ri < 4 ? -1 : 1;
          var yy = G.cy - hh + 30 + (ri % 4) * 34;
          var x0 = G.cx + side2 * 54, x1 = G.cx + side2 * (hw - 48 - (ri % 4) * 12);
          ribs[ri].setAttribute('d', 'M' + P(x0, yy) + ' L' + P(x1, yy));
        }
        dividerL.setAttribute('d', 'M' + P(G.cx - 48, G.cy - hh + 8) + ' L' + P(G.cx - 48, G.cy + hh - 8));
        dividerR.setAttribute('d', 'M' + P(G.cx + 48, G.cy - hh + 8) + ' L' + P(G.cx + 48, G.cy + hh - 8));
        wideSprout.setAttribute('transform', 'translate(' + G.cx + ' ' + (G.cy + 6) + ') scale(0.86)');
        placeCluster(widePlants, [
          [G.cx - 285, G.cy, 0.92, -15], [G.cx - 195, G.cy, 0.92, 12],
          [G.cx - 105, G.cy, 0.85, -8], [G.cx + 105, G.cy, 0.85, 8],
          [G.cx + 195, G.cy, 0.92, -12], [G.cx + 285, G.cy, 0.92, 15]
        ], 1.0, wi * s.emblemFade);
      }

      // ── 桂枝外弧（grid）──
      var lp = s.laurelP * (1 - s.mArch) * (1 - s.wingP) * (1 - k6Hide);
      loL.setAttribute('d', arcPath(G.cx, G.cy, 380, 356, 100, 100 + 150 * s.laurelP, 40));
      loR.setAttribute('d', arcPath(G.cx, G.cy, 380, 356, 80, 80 - 150 * s.laurelP, 40));
      laurelOuter.setAttribute('opacity', clamp01(lp).toFixed(3));
      for (var ql = 0; ql < 16; ql++) {
        var qside = ql < 8 ? 1 : -1;
        var qk = ql % 8;
        var qfrac = (qk + 1) / 9;
        var qang = qside > 0 ? 100 + 150 * s.laurelP * qfrac : 80 - 150 * s.laurelP * qfrac;
        var qpos = arcPt(G.cx, G.cy, 380, 356, qang);
        var qappear = clamp01((s.laurelP - qfrac * 0.8) * 5);
        loLeaves[ql].setAttribute('transform', 'translate(' + qpos[0].toFixed(1) + ' ' + qpos[1].toFixed(1) + ') rotate(' + (qang + (qside > 0 ? 100 : -100)).toFixed(1) + ') scale(1.15)');
        loLeaves[ql].setAttribute('opacity', qappear.toFixed(3));
      }

      // ── 环抱桂枝 ──
      var wg = s.wreathGrow, wc = s.wreathClose;
      var rx = lerp(G.wreathRx * 0.7, G.wreathRx, wc), ry = lerp(G.wreathRy * 0.7, G.wreathRy, wc);
      var span = 150 * wg;
      wrL.setAttribute('d', arcPath(G.cx, G.cy, rx, ry, 95, 95 + span, 44));
      wrR.setAttribute('d', arcPath(G.cx, G.cy, rx, ry, 85, 85 - span, 44));
      var wop = clamp01(wg * s.wreathFade) * (1 - k6Hide) * s.emblemFade;
      wreath.setAttribute('opacity', wop.toFixed(3));
      for (var wl = 0; wl < 22; wl++) {
        var side = wl < 11 ? 1 : -1;
        var k = wl % 11;
        var frac = (k + 1) / 12;
        var appear = clamp01((wg - frac * 0.85) * 6);
        var ang = side > 0 ? 95 + span * frac : 85 - span * frac;
        var pos = arcPt(G.cx, G.cy, rx, ry, ang);
        var rot = ang + (side > 0 ? 100 : -100);
        wrLeaves[wl].setAttribute('transform', 'translate(' + pos[0].toFixed(1) + ' ' + pos[1].toFixed(1) + ') rotate(' + rot.toFixed(1) + ') scale(' + (0.95 + 0.45 * wc).toFixed(2) + ')');
        wrLeaves[wl].setAttribute('opacity', appear.toFixed(3));
      }
      placeCluster(wreathPlants, [
        [G.cx - 360, G.cy - 110, 0.72, -48], [G.cx + 360, G.cy - 110, 0.72, 48],
        [G.cx - 300, G.cy + 190, 0.68, -110], [G.cx + 300, G.cy + 190, 0.68, 110]
      ], 1.0, wop * 0.95);

      // ── 暗场/扫光：沿宽徽真实边缘依次显影（无整格缩放/无关斜光带）──
      var widePts = FD.wide;
      var fadeEdge=1-smooth01((t-8.20)/.40), darkOn=s.dim>0.01&&t<8.60, flare=sweepFlare(t);
      // 暗场内部细节：横肋/新芽/分隔线沿扫光进度依次显影（独立亮层，局部精细，非空黑）
      var darkDetail = s.dim * clamp01(0.3 + s.sweepP * 2.4) * (1 - s.emblemUp);
      sweepAttr(darkDetailG,'opacity', (darkDetail*fadeEdge).toFixed(3));
      if (darkDetail > 0.001) {
        var dhw = G.wideHalfW, dhh = G.wideHalfH;
        for (var dri = 0; dri < 8; dri++) {
          var dside = dri < 4 ? -1 : 1;
          var dyy = G.cy - dhh + 30 + (dri % 4) * 34;
          sweepAttr(ddRibs[dri],'d', 'M' + P(G.cx + dside * 54, dyy) + ' L' + P(G.cx + dside * (dhw - 48 - (dri % 4) * 12), dyy));
        }
        sweepAttr(ddDivL,'d', 'M' + P(G.cx - 48, G.cy - dhh + 8) + ' L' + P(G.cx - 48, G.cy + dhh - 8));
        sweepAttr(ddDivR,'d', 'M' + P(G.cx + 48, G.cy - dhh + 8) + ' L' + P(G.cx + 48, G.cy + dhh - 8));
        sweepAttr(ddSprout,'d', 'M0 78 C 2 40 2 0 0 -40 M0 -40 C -6 -48 -6 -58 0 -66 C 6 -58 6 -48 0 -40 M0 -22 C -14 -26 -24 -36 -27 -50 M0 -22 C 14 -26 24 -36 27 -50 M0 0 C -14 -4 -24 -14 -27 -28 M0 0 C 14 -4 24 -14 27 -28 M0 24 C -13 20 -22 11 -25 -2 M0 24 C 13 20 22 11 25 -2');
        sweepAttr(ddSprout,'transform', 'translate(' + G.cx + ' ' + (G.cy + 6) + ') scale(0.86)');
      }
      sweepAttr(darkHalo,'opacity', '0');
      if (darkOn) {
        var wd = ptsD(widePts);
        sweepAttr(edgeBase,'d', wd);
        sweepAttr(edgeBase,'opacity', (0.25 + s.dim * 0.45).toFixed(3));
        // Draw actual continuous polyline segments. Dash length may not exceed
        // the true geometry perimeter; no modulo or sampled-point teleport.
        // Bright reflections must be dark before the emblem begins shrinking/upward at 8.30.
        // Otherwise its world-space transform drags the supposedly forward spot left.
        var head=sweepDistance(t),reveal=smooth01((t-6.25)/.075),live=reveal*(1-smooth01((t-8.10)/.20));
        // A flash changes intensity only, never creates fresh light behind the head.
        var trailLength=Math.min(head,385),headLength=Math.min(head,80);
        sweepAttr(edgeBase,'opacity',((.25+s.dim*.45)*fadeEdge).toFixed(3));
        sweepAttr(edgeTrail,'d',sweepSlice(head-trailLength,head));
        sweepAttr(edgeTrail,'stroke-dasharray','none');sweepAttr(edgeTrail,'stroke-dashoffset','0');
        sweepAttr(edgeTrail,'opacity',(.86*live).toFixed(3));
        sweepAttr(edgeHead,'d',sweepSlice(head-headLength,head));
        sweepAttr(edgeHead,'stroke-dasharray','none');sweepAttr(edgeHead,'stroke-dashoffset','0');
        sweepAttr(edgeHead,'opacity',(.95*live*(.88+.12*flare)).toFixed(3));
        var spot=sweepPoint(head);
        sweepAttr(edgeSpark,'cx',spot[0].toFixed(1));sweepAttr(edgeSpark,'cy',spot[1].toFixed(1));
        sweepAttr(edgeSpark,'opacity',(.88*live*(.55+.45*flare)).toFixed(3));
        // All bright geometry has fixed length/size, follows one moving rim position.
        // Both flashes modulate intensity without lighting a newly extended tail.
        var intensity=live*smooth01((t-7.0)/.36)*(.28+.72*flare);
        var span=72,thick=11,sx=spot[0],sy=spot[1],tail=sweepPoint(head-span),near=sweepPoint(head-18);
        sweepAttr(specGroup,'opacity',intensity.toFixed(3));
        sweepAttr(specRim,'d',sweepSlice(head-Math.min(head,span),head));sweepAttr(specRim,'stroke-width',thick.toFixed(2));
        sweepAttr(specRimG,'x1',tail[0].toFixed(1));sweepAttr(specRimG,'y1',(tail[1]-3).toFixed(1));sweepAttr(specRimG,'x2',(sx+2).toFixed(1));sweepAttr(specRimG,'y2',(sy+5).toFixed(1));
        // Narrow double bevel highlights follow the actual edge curve, shifted
        // just inward; bounded by the same badge clip and reflection strip.
        sweepAttr(specSliver,'d',sweepSlice(head-Math.min(head,span*.88),head));
        sweepAttr(specSliver,'transform','translate(-3 3)');
        sweepAttr(specSliver,'stroke-width','2.8');
        var rib0=sweepPoint(head-65),rib1=sweepPoint(head-43),rib2=sweepPoint(head-16);
        sweepAttr(specRib,'d','M'+P(rib0[0],rib0[1]+12)+'Q'+P(rib1[0],rib1[1]+9)+' '+P(rib2[0],rib2[1]+7));
        sweepAttr(specRib,'stroke-width','1.8');
        var rx=24,ry=8;
        sweepAttr(specSpot,'cx',near[0].toFixed(1));sweepAttr(specSpot,'cy',(near[1]+7).toFixed(1));sweepAttr(specSpot,'rx',rx.toFixed(1));sweepAttr(specSpot,'ry',ry.toFixed(1));
        var c0=sweepPoint(head-30),c1=sweepPoint(head-17),c2=sweepPoint(head-4);
        sweepAttr(specCore,'d','M'+P(c0[0],c0[1]+3)+'Q'+P(c1[0],c1[1]+.5)+' '+P(c2[0],c2[1]+3)+'Q'+P(c1[0],c1[1]+6)+' '+P(c0[0],c0[1]+3)+'Z');
        sweepAttr(specCore,'opacity',(.52+.48*flare).toFixed(3));

      } else {
        sweepAttr(darkDetailG,'opacity', '0');
        sweepAttr(edgeBase,'opacity', '0');
        sweepAttr(edgeTrail,'opacity', '0');
        sweepAttr(edgeHead,'opacity', '0');
        sweepAttr(edgeSpark,'opacity', '0');
        sweepAttr(specGroup,'opacity','0');
      }
      sweepAttr(flashEl,'opacity', '0');
      sweepAttr(edgeHead,'stroke-width', '3.4');
      sweepAttr(edgeTrail,'stroke-width', '2.6');

      // ── 徽标让位字标 ──
      var up = s.emblemUp;
      var esc = lerp(1, 0.40, up), ey = lerp(0, -300, up);
      var transfer='translate(' + G.cx + ' ' + (G.cy + ey) + ') scale(' + esc.toFixed(3) + ') translate(' + (-G.cx) + ' ' + (-G.cy) + ')';
      emblem.setAttribute('transform',transfer);edgeGlow.setAttribute('transform',transfer);darkDetailG.setAttribute('transform',transfer);
      wreath.setAttribute('transform', 'translate(0 ' + ey.toFixed(1) + ')');

      // ── 字标逐笔 ──
      for (var si = 0; si < strokeEls.length; si++) {
        var o = strokeEls[si];
        var pr = s.strokeP[si];
        var op = pr > 0 ? (pr * (0.92 + 0.08 * s.logoGlow)).toFixed(3) : '0';
        var tr = pr < 1 ? 'translate(0 ' + ((1 - pr) * 6).toFixed(2) + ')' : '';
        o.p.setAttribute('opacity', op);
        o.p.setAttribute('transform', tr);
        o.sh.setAttribute('opacity', pr > 0 ? (pr * 0.9).toFixed(3) : '0');
        o.sh.setAttribute('transform', tr);
        o.hi.setAttribute('opacity', (pr * s.logoGlow * 0.5).toFixed(3));
        o.hi.setAttribute('transform', tr);
      }
      var gp = clamp01((s.strokeP[0] - 0.6) * 2.5);
      for (var gi = 0; gi < grainEls.length; gi++) {
        grainEls[gi].setAttribute('opacity', gp.toFixed(3));
        grainShs[gi].setAttribute('opacity', (gp * 0.8).toFixed(3));
      }
      var lsp = s.logoSweep;
      if (lsp > 0 && lsp < 1) {
        var lx = lerp(-420, 330, lsp);
        logoSweepRect.setAttribute('x', lx.toFixed(1));
        logoSweepRect.setAttribute('opacity', (Math.sin(Math.PI * lsp) * 0.95).toFixed(3));
        lgSweep.setAttribute('x1', lx.toFixed(1));
        lgSweep.setAttribute('x2', (lx + 300).toFixed(1));
      } else logoSweepRect.setAttribute('opacity', '0');
      logo.setAttribute('opacity', t >= 8.35 ? '1' : '0');
    }

    return { svg: svg, update: update };
  }

  root.HejiB = root.HejiB || {};
  root.HejiB.scene = { build: build };
})(typeof globalThis !== 'undefined' ? globalThis : this);
