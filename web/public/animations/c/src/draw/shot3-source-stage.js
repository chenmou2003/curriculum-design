/* 禾集 MV #3（0.913–1.946s）· 皮鞋/裤脚/话杆/投影 纯矢量模块 v2
 * v2 有限修正：1.746 按原图重描上翘鞋尖、落地鞋跟块与凹弧鞋底；三帧补鞋跟块、非均匀投影与冷蓝紫背景。
 * 1.379 构图/竖话杆/原相机保持不变。960x540 源 JPEG 坐标 ×4/3 -> 1280x720（两侧 160px 黑边）。
 * 绝对时间插值；无嵌入图片/位图/音频/独立累加时钟。中低置信轮廓见 notes-v2.md，待 Dot 实渲复核。
 */
(function (global) {
  'use strict';
  var W = 1280, H = 720, T0 = 0.913, T1 = 1.946, S = 4 / 3;
  var PTS = [1.046, 1.379, 1.746];

  var F = [
    {
      pts: 1.046,
      mic: { shaftTop: [271,0], shaftBottom: [252,540], half: 11, silverY: 378,
        baseArc: [[120,530],[180,515],[250,506],[330,512],[430,540]],
        baseCenter: [275,555], baseRx: 175, baseRy: 50 },
      trouserLeft: [[360,0],[372,62],[388,132],[404,198],[405,252]],
      trouserHem: [[405,252],[428,263],[470,273],[520,276],[575,271],[618,258],[640,242]],
      trouserRight: [[625,0],[640,95],[648,180],[640,242]],
      trouserFolds: [[[490,105],[525,165],[548,215],[562,245]],[[402,205],[435,235],[475,255]]],
      shoeOutline: [[280,372],[288,348],[312,325],[352,298],[388,275],[408,256],[625,182],[648,194],[668,232],[680,282],[672,312],[612,338],[600,314],[575,340],[545,366],[510,386],[455,400],[380,402],[320,400],[286,396],[278,385]],
      soleWelt: [[284,381],[292,390],[322,393],[380,395],[455,393],[510,379],[545,358],[575,333],[598,309]],
      shadow: [[275,408],[360,418],[470,418],[560,394],[650,350],[620,332],[430,388]],
      shadowCore: { main: [380,410,95,16], secondary: [625,355,45,12] },
      vampSeam: [[335,340],[365,322],[400,300],[428,278]],
      crease: [[310,362],[335,352],[362,345]],
      heelSeam: [[600,314],[612,338]],
      perforations: [[322,358],[338,350],[354,343],[332,372],[350,364]]
    },
    {
      pts: 1.379,
      mic: { shaftTop: [315,0], shaftBottom: [290,540], half: 12, silverY: 370,
        baseArc: [[120,530],[185,515],[270,505],[360,514],[460,540]],
        baseCenter: [290,555], baseRx: 180, baseRy: 50 },
      trouserLeft: [[490,0],[478,70],[456,142],[448,205],[455,265]],
      trouserHem: [[455,265],[482,286],[520,300],[570,306],[615,303],[658,294],[680,282]],
      trouserRight: [[682,0],[686,120],[690,210],[680,282]],
      trouserFolds: [[[500,165],[538,215],[575,260],[605,285]],[[460,225],[500,255],[540,278]]],
      shoeOutline: [[340,395],[348,370],[372,340],[408,305],[442,280],[455,265],[680,235],[692,255],[695,295],[690,330],[665,347],[620,356],[612,332],[588,355],[550,380],[510,400],[450,418],[395,420],[360,418],[340,412],[338,402]],
      soleWelt: [[343,398],[346,406],[362,411],[395,413],[450,411],[510,393],[550,373],[588,348],[610,327]],
      shadow: [[335,420],[420,430],[510,424],[590,392],[690,352],[655,338],[470,398]],
      shadowCore: { main: [430,422,110,16], secondary: [645,360,45,14] },
      vampSeam: [[385,350],[420,325],[455,300],[480,278]],
      crease: [[365,378],[395,365],[425,352]],
      heelSeam: [[612,332],[620,356]],
      perforations: [[372,362],[388,354],[404,346],[380,378],[398,368]]
    },
    {
      pts: 1.746,
      mic: { shaftTop: [315,0], shaftBottom: [295,540], half: 12, silverY: 370,
        baseArc: [[120,530],[185,515],[275,505],[365,514],[460,540]],
        baseCenter: [292,555], baseRx: 180, baseRy: 50 },
      trouserLeft: [[455,0],[450,70],[444,140],[445,185],[448,215]],
      trouserHem: [[448,215],[480,232],[525,245],[575,246],[625,240],[662,228],[680,215]],
      trouserRight: [[675,0],[682,90],[690,160],[680,215]],
      trouserFolds: [[[580,30],[610,100],[635,160],[650,205]],[[460,120],[485,170],[510,210]]],
      shoeOutline: [[355,290],[362,272],[386,252],[424,232],[456,218],[470,215],[675,210],[690,224],[692,270],[690,315],[685,342],[580,344],[576,300],[540,316],[500,332],[460,342],[420,346],[385,340],[362,332],[354,322],[353,306]],
      soleWelt: [[358,304],[359,318],[366,326],[386,333],[420,339],[460,335],[500,325],[540,309],[575,294]],
      shadow: [[303,372],[388,391],[484,399],[555,387],[664,349],[690,338],[420,340]],
      shadowCore: { main: [634,350,70,17], secondary: [451,374,130,28] },
      vampSeam: [[395,275],[430,258],[465,242],[495,228]],
      crease: [[368,302],[398,292],[430,284]],
      heelSeam: [[576,300],[576,342]],
      perforations: [[388,282],[404,274],[420,266],[396,294],[413,286]]
    }
  ];

  function lerp(a, b, u) { return a + (b - a) * u; }
  function mixPts(A, B, u) {
    var out = [], i;
    for (i = 0; i < A.length; i++) out.push([lerp(A[i][0], B[i][0], u), lerp(A[i][1], B[i][1], u)]);
    return out;
  }
  function mixFolds(A, B, u) {
    var out = [], i;
    for (i = 0; i < A.length; i++) out.push(mixPts(A[i], B[i], u));
    return out;
  }
  function mixCore(A, B, u) {
    function m(c) { return [lerp(c[0], B[c === A.main ? 'main' : 'secondary'][0], u), lerp(c[1], B[c === A.main ? 'main' : 'secondary'][1], u), lerp(c[2], B[c === A.main ? 'main' : 'secondary'][2], u), lerp(c[3], B[c === A.main ? 'main' : 'secondary'][3], u)]; }
    return { main: m(A.main), secondary: m(A.secondary) };
  }
  function mixMic(A, B, u) {
    var ba = [], i;
    for (i = 0; i < A.baseArc.length; i++) ba.push([lerp(A.baseArc[i][0], B.baseArc[i][0], u), lerp(A.baseArc[i][1], B.baseArc[i][1], u)]);
    return {
      shaftTop: [lerp(A.shaftTop[0], B.shaftTop[0], u), lerp(A.shaftTop[1], B.shaftTop[1], u)],
      shaftBottom: [lerp(A.shaftBottom[0], B.shaftBottom[0], u), lerp(A.shaftBottom[1], B.shaftBottom[1], u)],
      half: lerp(A.half, B.half, u), silverY: lerp(A.silverY, B.silverY, u), baseArc: ba,
      baseCenter: [lerp(A.baseCenter[0], B.baseCenter[0], u), lerp(A.baseCenter[1], B.baseCenter[1], u)],
      baseRx: lerp(A.baseRx, B.baseRx, u), baseRy: lerp(A.baseRy, B.baseRy, u)
    };
  }
  function mixFrame(A, B, u) {
    return {
      pts: lerp(A.pts, B.pts, u), mic: mixMic(A.mic, B.mic, u),
      trouserLeft: mixPts(A.trouserLeft, B.trouserLeft, u),
      trouserHem: mixPts(A.trouserHem, B.trouserHem, u),
      trouserRight: mixPts(A.trouserRight, B.trouserRight, u),
      trouserFolds: mixFolds(A.trouserFolds, B.trouserFolds, u),
      shoeOutline: mixPts(A.shoeOutline, B.shoeOutline, u),
      soleWelt: mixPts(A.soleWelt, B.soleWelt, u),
      shadow: mixPts(A.shadow, B.shadow, u),
      shadowCore: mixCore(A.shadowCore, B.shadowCore, u),
      vampSeam: mixPts(A.vampSeam, B.vampSeam, u),
      crease: mixPts(A.crease, B.crease, u),
      heelSeam: mixPts(A.heelSeam, B.heelSeam, u),
      perforations: mixPts(A.perforations, B.perforations, u)
    };
  }

  function sampleShoe3(t) {
    if (!Number.isFinite(t) || t < T0 || t >= T1) return null;
    if (t <= PTS[0]) return F[0];
    if (t >= PTS[2]) return F[2];
    var i = t < PTS[1] ? 0 : 1;
    return mixFrame(F[i], F[i + 1], (t - PTS[i]) / (PTS[i + 1] - PTS[i]));
  }

  function smoothPath(ctx, pts, closed) {
    var n = pts.length, i, p0, p1, p2, p3, c1x, c1y, c2x, c2y;
    if (n < 2) return;
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    var lim = closed ? n : n - 1;
    for (i = 0; i < lim; i++) {
      p1 = pts[i]; p2 = pts[(i + 1) % n];
      p0 = closed ? pts[(i - 1 + n) % n] : pts[Math.max(0, i - 1)];
      p3 = closed ? pts[(i + 2) % n] : pts[Math.min(n - 1, i + 2)];
      c1x = p1[0] + (p2[0] - p0[0]) / 6; c1y = p1[1] + (p2[1] - p0[1]) / 6;
      c2x = p2[0] - (p3[0] - p1[0]) / 6; c2y = p2[1] - (p3[1] - p1[1]) / 6;
      ctx.bezierCurveTo(c1x, c1y, c2x, c2y, p2[0], p2[1]);
    }
    if (closed) ctx.closePath();
  }
  function polyPath(ctx, pts, closed) {
    var i; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    if (closed) ctx.closePath();
  }
  function rgba(r, g, b, a) { return 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')'; }

  function drawBackdrop(ctx) {
    var g;
    /* 原片冷蓝紫棚景，非纯白 */
    g = ctx.createLinearGradient(120, 0, 840, 0);
    g.addColorStop(0.00, '#cfd3e8'); g.addColorStop(0.38, '#dfe2f2');
    g.addColorStop(0.72, '#d4d8ec'); g.addColorStop(1.00, '#c7cbe2');
    ctx.fillStyle = g; ctx.fillRect(120, 0, 720, 540);

    g = ctx.createLinearGradient(120, 200, 840, 540);
    g.addColorStop(0.00, 'rgba(226,229,244,0.0)');
    g.addColorStop(0.24, 'rgba(226,230,246,0.72)');
    g.addColorStop(0.70, 'rgba(214,219,238,0.86)');
    g.addColorStop(1.00, 'rgba(198,204,226,0.92)');
    ctx.fillStyle = g; ctx.fillRect(120, 200, 720, 340);

    /* Soft source floor band (independent of shoe shadow). */
    ctx.save();
    if ('filter' in ctx) ctx.filter='blur(7px)';
    polyPath(ctx,[[120,160],[245,194],[430,255],[626,315],[840,347],[840,427],[631,402],[432,350],[249,306],[120,299]],true);
    g=ctx.createLinearGradient(120,180,840,410);
    g.addColorStop(0,'rgba(113,126,117,.25)');
    g.addColorStop(.55,'rgba(120,128,118,.28)');
    g.addColorStop(1,'rgba(127,145,125,.28)');
    ctx.fillStyle=g;ctx.fill();ctx.restore();
    /* 斜向淡蓝窗光带 */
    g = ctx.createLinearGradient(120, 150, 840, 460);
    g.addColorStop(0.00, 'rgba(154,160,194,0.16)');
    g.addColorStop(0.34, 'rgba(238,240,255,0.20)');
    g.addColorStop(0.64, 'rgba(146,153,190,0.14)');
    g.addColorStop(1.00, 'rgba(232,236,255,0.14)');
    ctx.fillStyle = g; ctx.fillRect(120, 130, 720, 410);

    g = ctx.createRadialGradient(480, 270, 120, 480, 270, 560);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(88,94,132,0.16)');
    ctx.fillStyle = g; ctx.fillRect(120, 0, 720, 540);
  }

  function drawShadow(ctx, a) {
    var s = a.shadow, core = a.shadowCore, i, g, c;
    ctx.save();
    if ('filter' in ctx) ctx.filter = 'blur(4px)';
    /* 扩散投影轮廓：低不透明度，不再是均匀整块 */
    smoothPath(ctx, s, true);
    g = ctx.createLinearGradient(s[0][0], s[0][1], s[4][0], s[4][1]);
    g.addColorStop(0, rgba(68, 59, 66, 0.31));
    g.addColorStop(0.55, rgba(76, 70, 79, 0.27));
    g.addColorStop(1, rgba(87, 81, 92, 0.15));
    ctx.fillStyle = g; ctx.fill();
    if ('filter' in ctx) ctx.filter = 'none';

    /* 非均匀接触浓影：主接触点与次级投影分离 */
    for (i = 0; i < 2; i++) {
      c = i === 0 ? core.main : core.secondary;
      ctx.save();
      ctx.translate(c[0], c[1]); ctx.scale(c[2], c[3]);
      g = ctx.createRadialGradient(0, 0, 0.05, 0, 0, 1);
      g.addColorStop(0, i === 0 ? rgba(40, 34, 38, 0.44) : rgba(58, 52, 62, 0.20));
      g.addColorStop(0.55, i === 0 ? rgba(52, 46, 52, 0.20) : rgba(72, 68, 80, 0.08));
      g.addColorStop(1, 'rgba(80,76,90,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0, 0, 1, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawMic(ctx, a) {
    var m = a.mic, top = m.shaftTop, bot = m.shaftBottom, hw = m.half;
    var dx = bot[0] - top[0], dy = bot[1] - top[1], len = Math.hypot(dx, dy);
    var nx = -dy / len, ny = dx / len, g, u;
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(m.baseCenter[0], m.baseCenter[1], m.baseRx, m.baseRy, 0, 0, Math.PI * 2);
    g = ctx.createLinearGradient(m.baseCenter[0] - m.baseRx, m.baseCenter[1] - m.baseRy, m.baseCenter[0] + m.baseRx, m.baseCenter[1] + m.baseRy);
    g.addColorStop(0, '#8d836e'); g.addColorStop(0.36, '#b4a78a');
    g.addColorStop(0.70, '#7d735e'); g.addColorStop(1, '#5d5545');
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = rgba(60, 54, 46, 0.55); ctx.lineWidth = 1; ctx.stroke();
    ctx.restore();

    function shaft(y0, y1, stops) {
      u = (y0 - top[1]) / dy;
      var x0 = top[0] + dx * u, x1 = top[0] + dx * ((y1 - top[1]) / dy);
      var p = [[x0 - nx * hw, y0 - ny * hw], [x0 + nx * hw, y0 + ny * hw],
               [x1 + nx * hw, y1 + ny * hw], [x1 - nx * hw, y1 - ny * hw]];
      polyPath(ctx, p, true);
      g = ctx.createLinearGradient(p[0][0], 0, p[1][0], 0);
      for (var k = 0; k < stops.length; k++) g.addColorStop(stops[k][0], stops[k][1]);
      ctx.fillStyle = g; ctx.fill();
    }
    shaft(top[1], m.silverY, [[0,'#563317'],[0.28,'#ae7438'],[0.52,'#d8a665'],[0.78,'#855126'],[1,'#442813']]);
    shaft(m.silverY, bot[1], [[0,'#666c78'],[0.26,'#c6ccd8'],[0.50,'#e8ecf5'],[0.76,'#9097a6'],[1,'#545b68']]);
    ctx.strokeStyle = rgba(255, 232, 190, 0.30); ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(top[0] - nx * hw * 0.30, top[1]);
    ctx.lineTo(top[0] + dx * ((m.silverY - top[1]) / dy) - nx * hw * 0.30, m.silverY);
    ctx.stroke();
    ctx.strokeStyle = rgba(60, 54, 46, 0.45); ctx.lineWidth = 1.2;
    var jx = top[0] + dx * ((m.silverY - top[1]) / dy);
    ctx.beginPath(); ctx.moveTo(jx - nx * hw, m.silverY); ctx.lineTo(jx + nx * hw, m.silverY); ctx.stroke();
  }

  function drawShoe(ctx, a) {
    var o = a.shoeOutline, w = a.soleWelt, i, g, n = o.length;
    /* 鞋底夹层：沿条 w 与鞋底缘 o[12..20] 组成，随凹弧与鞋跟块起伏 */
    var sole = w.slice();
    for (i = 12; i <= 20; i++) sole.push(o[i]);
    polyPath(ctx, sole, true);
    g = ctx.createLinearGradient(300, 290, 690, 420);
    g.addColorStop(0, '#221d15'); g.addColorStop(0.55, '#3b3224'); g.addColorStop(1, '#17130e');
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = rgba(18, 14, 10, 0.65); ctx.lineWidth = 0.8; ctx.stroke();

    /* 鞋面主形 */
    smoothPath(ctx, o, true);
    g = ctx.createLinearGradient(o[0][0] - 16, o[0][1] - 56, o[10][0] + 10, o[10][1] + 50);
    g.addColorStop(0.00, '#353529');
    g.addColorStop(0.20, '#202018');
    g.addColorStop(0.48, '#12120d');
    g.addColorStop(0.78, '#0a0a07');
    g.addColorStop(1.00, '#050504');
    ctx.fillStyle = g; ctx.fill();
    ctx.save(); ctx.clip();

    /* 明确鞋跟块：o[10..12] 底+跟前竖壁，顶部连至后跟 */
    var heelTop = [o[9][0] - 2, o[12][1] - 8];
    var heel = [o[9], o[10], o[11], o[12], heelTop];
    smoothPath(ctx, heel, true);
    g = ctx.createLinearGradient(o[12][0], o[12][1], o[10][0], o[10][1]);
    g.addColorStop(0, '#14130e'); g.addColorStop(0.55, '#242218'); g.addColorStop(1, '#0b0a07');
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = rgba(4, 4, 3, 0.42); ctx.lineWidth = 0.7; ctx.stroke();
    /* 鞋跟块上沿细亮线 */
    ctx.beginPath(); ctx.moveTo(o[12][0], o[12][1]); ctx.lineTo(heelTop[0], heelTop[1]);
    ctx.strokeStyle = rgba(150, 146, 116, 0.20); ctx.lineWidth = 0.8; ctx.stroke();

    /* 黑亮鞋头/鞋面锐利高光（小范围、随鞋尖倾角） */
    g = ctx.createRadialGradient(o[1][0] + 8, o[1][1] + 22, 1, o[1][0] + 12, o[1][1] + 26, 74);
    g.addColorStop(0.00, rgba(226, 224, 198, 0.62));
    g.addColorStop(0.24, rgba(168, 166, 140, 0.30));
    g.addColorStop(0.62, rgba(96, 95, 78, 0.09));
    g.addColorStop(1.00, 'rgba(12,12,9,0)');
    ctx.fillStyle = g; ctx.fillRect(o[0][0] - 20, o[0][1] - 30, 240, 170);

    /* 鞋面脊线柔亮 */
    g = ctx.createLinearGradient(o[2][0], o[2][1], o[4][0] + 30, o[4][1] + 40);
    g.addColorStop(0, rgba(188, 186, 162, 0.16));
    g.addColorStop(1, rgba(20, 20, 15, 0));
    ctx.fillStyle = g; ctx.fillRect(280, 180, 360, 220);

    /* 后跟外侧窄反光 */
    g = ctx.createRadialGradient(o[7][0] - 26, o[7][1] + 14, 1, o[7][0] - 24, o[7][1] + 16, 56);
    g.addColorStop(0, rgba(166, 162, 134, 0.26));
    g.addColorStop(1, 'rgba(12,12,9,0)');
    ctx.fillStyle = g; ctx.fillRect(560, 180, 160, 190);

    /* 鞋底上方压暗 */
    g = ctx.createLinearGradient(0, o[16][1] - 30, 0, o[16][1] + 12);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, rgba(4, 4, 3, 0.55));
    ctx.fillStyle = g; ctx.fillRect(240, 190, 500, 280);

    /* 乐福鞋面横缝与弯折褶 */
    ctx.lineCap = 'round';
    smoothPath(ctx, a.vampSeam, false);
    ctx.strokeStyle = rgba(4, 4, 3, 0.68); ctx.lineWidth = 2.0; ctx.stroke();
    ctx.save(); ctx.translate(0, -1.4);
    smoothPath(ctx, a.vampSeam, false);
    ctx.strokeStyle = rgba(174, 170, 140, 0.28); ctx.lineWidth = 0.85; ctx.stroke();
    ctx.restore();

    smoothPath(ctx, a.crease, false);
    ctx.strokeStyle = rgba(4, 4, 3, 0.50); ctx.lineWidth = 1.6; ctx.stroke();
    ctx.save(); ctx.translate(0, -1.2);
    smoothPath(ctx, a.crease, false);
    ctx.strokeStyle = rgba(180, 176, 146, 0.24); ctx.lineWidth = 0.75; ctx.stroke();
    ctx.restore();

    /* 鞋跟前壁竖缝 */
    polyPath(ctx, a.heelSeam, false);
    ctx.strokeStyle = rgba(4, 4, 3, 0.80); ctx.lineWidth = 1.4; ctx.stroke();

    /* 细小气孔 */
    var p = a.perforations;
    for (i = 0; i < p.length; i++) {
      ctx.beginPath(); ctx.arc(p[i][0], p[i][1], 1.2, 0, Math.PI * 2);
      ctx.fillStyle = rgba(6, 6, 4, 0.62); ctx.fill();
      ctx.beginPath(); ctx.arc(p[i][0] - 0.4, p[i][1] - 0.5, 0.5, 0, Math.PI * 2);
      ctx.fillStyle = rgba(210, 206, 178, 0.32); ctx.fill();
    }
    ctx.restore();

    /* 沿条细线（随凹弧） */
    smoothPath(ctx, w, false);
    ctx.strokeStyle = rgba(164, 150, 116, 0.44); ctx.lineWidth = 1.1; ctx.stroke();
    /* 鞋面外轮廓收边 */
    smoothPath(ctx, o, true);
    ctx.strokeStyle = rgba(6, 6, 4, 0.72); ctx.lineWidth = 0.9; ctx.stroke();
  }

  function drawTrouser(ctx, a) {
    var L = a.trouserLeft, H = a.trouserHem, R = a.trouserRight, i, g;
    var shape = L.concat(H);
    for (i = R.length - 1; i >= 0; i--) shape.push(R[i]);
    polyPath(ctx, shape, true);
    g = ctx.createLinearGradient(L[0][0], 0, R[0][0], 0);
    g.addColorStop(0.00, '#abadb0'); g.addColorStop(0.22, '#c5c8c8');
    g.addColorStop(0.62, '#aeb3b3'); g.addColorStop(0.86, '#c1c6c6');
    g.addColorStop(1.00, '#a5aaaf');
    ctx.fillStyle = g; ctx.fill();
    ctx.save(); ctx.clip();
    for (i = 0; i < a.trouserFolds.length; i++) {
      var f = a.trouserFolds[i];
      ctx.save(); ctx.translate(2.2, 2.0);
      smoothPath(ctx, f, false);
      ctx.strokeStyle = rgba(118, 124, 150, 0.26); ctx.lineWidth = 4.2; ctx.stroke();
      ctx.restore();
      smoothPath(ctx, f, false);
      ctx.strokeStyle = rgba(255, 255, 255, 0.40); ctx.lineWidth = 2.0; ctx.stroke();
    }
    g = ctx.createLinearGradient(0, H[0][1] - 22, 0, H[3][1] + 4);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, rgba(126, 132, 158, 0.24));
    ctx.fillStyle = g; ctx.fillRect(L[0][0] - 20, H[0][1] - 30, 360, 70);
    ctx.restore();
    smoothPath(ctx, H, false);
    ctx.strokeStyle = rgba(110, 116, 142, 0.50); ctx.lineWidth = 1.2; ctx.stroke();
    ctx.save(); ctx.translate(0, 2.2);
    smoothPath(ctx, H, false);
    ctx.strokeStyle = rgba(16, 15, 12, 0.36); ctx.lineWidth = 2.6; ctx.stroke();
    ctx.restore();
  }

  function drawShoe3(ctx, t) {
    var a = sampleShoe3(t);
    if (!a) return false;
    ctx.save();
    ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, W, H);
    ctx.scale(S, S);
    ctx.beginPath(); ctx.rect(120, 0, 720, 540); ctx.clip();
    drawBackdrop(ctx);
    drawShadow(ctx, a);
    drawMic(ctx, a);
    drawShoe(ctx, a);
    drawTrouser(ctx, a);
    ctx.restore();
    return true;
  }

  var G=global.Heji;
  if(!G||!G.cropCloseup)return;
  var old=G.cropCloseup.draw,layer=null,fault=null;
  function renderLayer(ctx,n,t){
    if(n!==3||G.shot3SourceOff||fault||!sampleShoe3(t))return old.apply(this,arguments);
    try{
      if(!layer){layer=typeof OffscreenCanvas==='function'?new OffscreenCanvas(W,H):global.document.createElement('canvas');layer.width=W;layer.height=H;}
      var lc=layer.getContext('2d');
      if(!lc)throw Error('shot3 layer unavailable');
      lc.setTransform(1,0,0,1,0,0);lc.globalAlpha=1;lc.globalCompositeOperation='source-over';
      lc.clearRect(0,0,W,H);
      if(!drawShoe3(lc,t))return old.apply(this,arguments);
      ctx.drawImage(layer,0,0);return true;
    }catch(e){fault=e&&e.message?e.message:String(e);return old.apply(this,arguments);}
  }
  G.cropCloseup.draw=renderLayer;
  G.shot3SourceStage={sample:sampleShoe3,status:function(){return {active:!G.shot3SourceOff&&!fault,fault:fault}},restore:function(){if(G.cropCloseup.draw===renderLayer)G.cropCloseup.draw=old;}};
})(typeof window !== 'undefined' ? window : globalThis);
