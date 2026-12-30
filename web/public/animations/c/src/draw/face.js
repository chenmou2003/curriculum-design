/* #1 面部特写（0–0.646s）：真源 PTS 锚帧驱动的分区矢量重绘。
 * 数据源 face1c（tools/extract/face1c.py）：10 个实际源 PTS 锚帧(0.046–0.613)，
 * 发/肤/外套/领/话筒为源帧掩膜轮廓，五官为逐帧网格目测锚点，颜色为源帧分区实测均色。
 * 运行时只做锚点线性插值 + Catmull-Rom→Bezier 连续曲线，无位图/视频。
 * 头部姿态（俯头+向右斜转）、窄下颌、贴耳侧发、发际、眉眼鼻嘴位置均来自实测锚点。 */
(function (global) {
  'use strict';
  var H = global.Heji, U = H.util, C = U.clamp, L = U.lerp, PI = Math.PI;
  var OX = 160; // 960 有效画面 → 1280 画布

  function frames() { return H.poseOverrides && H.poseOverrides.face1c; }

  /* 锚帧区间与插值系数（轮廓最近帧，锚点/颜色线性插值） */
  function sample(t) {
    var F = frames(); if (!F || !F.length) return null;
    var lo = 0, hi = F.length - 1;
    if (t <= F[0].t) return { a: F[0], b: F[0], u: 0, near: F[0] };
    if (t >= F[hi].t) return { a: F[hi], b: F[hi], u: 0, near: F[hi] };
    while (hi - lo > 1) { var m = (lo + hi) >> 1; if (F[m].t <= t) lo = m; else hi = m; }
    var u = (t - F[lo].t) / (F[hi].t - F[lo].t);
    return { a: F[lo], b: F[hi], u: u, near: u < 0.5 ? F[lo] : F[hi] };
  }
  function lerpPt(p, q, u) { return [L(p[0], q[0], u), L(p[1], q[1], u)]; }
  function lerpArr(p, q, u) { return p.map(function (v, i) { return Array.isArray(v) ? lerpArr(v, q[i], u) : L(v, q[i], u); }); }
  function kp(s, key) { return lerpArr(s.a.kp[key], s.b.kp[key], s.u); }
  function col(s, key, i) {
    var A = s.a.cols[key], B = s.b.cols[key];
    if (Array.isArray(A)) return U.mix(A[i] || A[A.length - 1], (B[i] || B[B.length - 1]), s.u);
    return U.mix(A, B, s.u);
  }

  /* 闭合 Catmull-Rom → 三次 Bezier（连续曲线，无锯齿） */
  function smoothClosed(ctx, pts) {
    var n = pts.length; if (n < 3) return;
    ctx.beginPath();
    ctx.moveTo((pts[0][0] + pts[n - 1][0]) / 2 + OX, (pts[0][1] + pts[n - 1][1]) / 2);
    for (var i = 0; i < n; i++) {
      var p0 = pts[i], p1 = pts[(i + 1) % n], pm = pts[(i - 1 + n) % n], pp = pts[(i + 2) % n];
      ctx.bezierCurveTo(p0[0] + (p1[0] - pm[0]) / 6 + OX, p0[1] + (p1[1] - pm[1]) / 6,
                        p1[0] - (pp[0] - p0[0]) / 6 + OX, p1[1] - (pp[1] - p0[1]) / 6,
                        p1[0] + OX, p1[1]);
    }
    ctx.closePath();
  }
  function openCurve(ctx, pts) {
    var n = pts.length;
    ctx.beginPath(); ctx.moveTo(pts[0][0] + OX, pts[0][1]);
    if (n === 2) { ctx.lineTo(pts[1][0] + OX, pts[1][1]); return; }
    for (var i = 0; i < n - 1; i++) {
      var p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n - 1, i + 2)];
      ctx.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6 + OX, p1[1] + (p2[1] - p0[1]) / 6,
                        p2[0] - (p3[0] - p1[0]) / 6 + OX, p2[1] - (p3[1] - p1[1]) / 6,
                        p2[0] + OX, p2[1]);
    }
  }
  function thin(pts, step) { var o = []; for (var i = 0; i < pts.length; i += step) o.push(pts[i]); if (o[o.length-1] !== pts[pts.length-1]) o.push(pts[pts.length-1]); return o; }

  /* 背景：教堂铅条玻璃窗（源透视实测：斜向棂条 + 粗石梃 + 右上花饰） */
  function drawWindow(ctx, s) {
    var u = s.u, a = s.a, b = s.b;
    // 整体随镜头轻微下移（源帧背景实测位移 ≈ 头部两位移的 1/3）
    var dy = (kp(s, 'hairline')[1][1] - a.kp.hairline[1][1]) * 0.33;
    var g = ctx.createLinearGradient(OX, 0, OX + 960, 720);
    g.addColorStop(0, '#dfe3fb'); g.addColorStop(0.45, '#ccd2f2'); g.addColorStop(1, '#b4bad9');
    ctx.fillStyle = g; ctx.fillRect(OX, 0, 960, 720);
    ctx.save();
    ctx.translate(0, dy);
    // 细格铅条：竖棂右倾斜率 ~0.09（源实测），横档下倾斜率 ~0.05
    ctx.strokeStyle = 'rgba(140,150,196,0.55)'; ctx.lineWidth = 2.4;
    ctx.beginPath();
    var x, y;
    for (x = 130; x < 1180; x += 34) { ctx.moveTo(x, -40); ctx.lineTo(x + 70, 760); }
    for (y = -40; y < 780; y += 27) { ctx.moveTo(OX - 20, y); ctx.lineTo(1140, y + 52); }
    ctx.stroke();
    // 粗石梃（左 x≈250 与右 x≈1030，透视微斜）
    ctx.strokeStyle = 'rgba(150,158,200,0.85)'; ctx.lineWidth = 26; ctx.lineCap = 'butt';
    ctx.beginPath();
    ctx.moveTo(258, -30); ctx.lineTo(238, 750);
    ctx.moveTo(1042, -30); ctx.lineTo(1064, 750);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(120,128,172,0.5)'; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(272, -30); ctx.lineTo(252, 750);
    ctx.moveTo(1028, -30); ctx.lineTo(1050, 750);
    ctx.stroke();
    // 横石档（源 y≈300/560 处）
    ctx.strokeStyle = 'rgba(150,158,200,0.6)'; ctx.lineWidth = 12;
    ctx.beginPath(); ctx.moveTo(OX, 296); ctx.lineTo(1120, 340); ctx.moveTo(OX, 556); ctx.lineTo(1120, 600); ctx.stroke();
    // 右上四叶花饰（源 x≈1000,y≈150 与左侧 x≈345,y≈120 隐约可见）
    function quat(cx, cy, r, al) {
      ctx.strokeStyle = 'rgba(128,136,180,' + al + ')'; ctx.lineWidth = 5;
      ctx.beginPath();
      for (var k = 0; k < 4; k++) {
        var an = k * PI / 2 + PI / 4;
        ctx.moveTo(cx + Math.cos(an) * (r * 0.35) + r * 0.42, cy + Math.sin(an) * (r * 0.35));
        ctx.arc(cx + Math.cos(an) * r * 0.35, cy + Math.sin(an) * r * 0.35, r * 0.42, 0, PI * 2);
      }
      ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, r * 0.95, 0, PI * 2); ctx.stroke();
    }
    quat(345, 118, 46, 0.5); quat(1002, 152, 52, 0.55); quat(1010, 420, 40, 0.35);
    // 玻璃亮斑（左上柔光）
    var bl = ctx.createRadialGradient(300, 120, 30, 300, 120, 620);
    bl.addColorStop(0, 'rgba(255,255,255,0.5)'); bl.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = bl; ctx.fillRect(OX, -40, 960, 800);
    ctx.restore();
  }

  function drawJacketShirt(ctx, s) {
    var rec = s.near;
    if (rec.jacket && rec.jacket.length) {
      ctx.fillStyle = col(s, 'jacket');
      rec.jacket.forEach(function (p) { smoothClosed(ctx, thin(p, 2)); ctx.fill(); });
    }
    if (rec.shirt && rec.shirt.length) {
      ctx.fillStyle = col(s, 'shirt');
      rec.shirt.forEach(function (p) { smoothClosed(ctx, thin(p, 2)); ctx.fill(); });
      // 领口暗缘
      ctx.strokeStyle = 'rgba(90,88,110,0.4)'; ctx.lineWidth = 2;
      rec.shirt.forEach(function (p) { smoothClosed(ctx, thin(p, 2)); ctx.stroke(); });
    }
  }

  /* 脸：实测锚点贝塞尔头面轮廓（额宽→颊→窄下颌），掩膜仅作色彩采样域。
   * 俯头+右斜转由锚点逐帧位移体现；发际由头发层压住，无悬浮。 */
  function drawFace(ctx, s) {
    var hair = kp(s, 'hairline'), chin = kp(s, 'chin'), jl = kp(s, 'jawL'), jr = kp(s, 'jawR');
    var e = kp(s, 'ear');
    var cy = chin[1], yTop = hair[1][1];
    var midX = (jl[0] + jr[0]) / 2, fw = jr[0] - jl[0];
    var cheekY = yTop + (cy - yTop) * 0.52;
    // 左缘从耳前起（耳后侧发由发层盖），右缘颊线略外鼓后收向窄下颌
    var pts = [
      [hair[0][0] + fw * 0.05, yTop + 14],
      [e[0] + e[2] * 0.8, yTop + (cheekY - yTop) * 0.45],
      [jl[0] - fw * 0.02, cheekY],
      [jl[0] + fw * 0.06, cy - (cy - cheekY) * 0.35],
      [chin[0] - fw * 0.13, cy - 4],
      [chin[0], cy + 3],
      [chin[0] + fw * 0.15, cy - 6],
      [jr[0] - fw * 0.03, cy - (cy - cheekY) * 0.42],
      [jr[0] + fw * 0.03, cheekY - (cheekY - yTop) * 0.12],
      [hair[2][0] + fw * 0.02, yTop + (cheekY - yTop) * 0.3],
      [hair[2][0] - fw * 0.04, yTop + 12],
      [hair[1][0], yTop - 4]
    ];
    var g = ctx.createLinearGradient(jl[0] + OX, yTop, jr[0] + OX, cy);
    g.addColorStop(0, col(s, 'skinLR', 0)); g.addColorStop(0.42, col(s, 'skinLR', 1));
    g.addColorStop(0.58, col(s, 'skinLR', 3)); g.addColorStop(1, col(s, 'skinLR', 4));
    ctx.fillStyle = g;
    smoothClosed(ctx, pts); ctx.fill();
    ctx.save(); smoothClosed(ctx, pts); ctx.clip();
    // 上额偏暖暗（俯头背光）、下颌过渡暗部
    var v = ctx.createLinearGradient(0, yTop, 0, cy);
    v.addColorStop(0, U.rgba(col(s, 'skinLR', 0), 0.5));
    v.addColorStop(0.35, 'rgba(0,0,0,0)');
    v.addColorStop(0.85, 'rgba(60,25,15,0.12)');
    v.addColorStop(1, 'rgba(50,20,12,0.3)');
    ctx.fillStyle = v; ctx.fillRect(OX, 0, 960, 720);
    // 右颊受光斑（源右侧亮）
    var hl = ctx.createRadialGradient(jr[0] - fw * 0.18 + OX, (yTop + cy) / 2, 10, jr[0] - fw * 0.18 + OX, (yTop + cy) / 2, fw * 0.55);
    hl.addColorStop(0, U.rgba(col(s, 'skinLR', 3), 0.55)); hl.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = hl; ctx.fillRect(OX, 0, 960, 720);
    ctx.restore();
  }

  /* 耳：实测 bbox，贴脸侧、被侧发上半遮盖 */
  function drawEar(ctx, s) {
    var e = kp(s, 'ear'), x = e[0] + OX, y = e[1], w = e[2], h = e[3];
    ctx.fillStyle = U.mix(col(s, 'skinLR', 0), '#a03a2e', 0.45);
    ctx.beginPath();
    ctx.moveTo(x + w * 0.7, y + h * 0.06);
    ctx.bezierCurveTo(x - w * 0.25, y - h * 0.08, x - w * 0.3, y + h * 0.8, x + w * 0.55, y + h);
    ctx.bezierCurveTo(x + w * 0.95, y + h * 0.9, x + w * 0.95, y + h * 0.2, x + w * 0.7, y + h * 0.06);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(110,40,28,0.6)'; ctx.lineWidth = Math.max(1.6, w * 0.06);
    ctx.beginPath();
    ctx.moveTo(x + w * 0.55, y + h * 0.2);
    ctx.bezierCurveTo(x + w * 0.05, y + h * 0.18, x + w * 0.05, y + h * 0.68, x + w * 0.5, y + h * 0.78);
    ctx.stroke();
    ctx.fillStyle = 'rgba(120,42,30,0.4)';
    ctx.beginPath(); ctx.ellipse(x + w * 0.42, y + h * 0.55, w * 0.2, h * 0.18, 0.2, 0, PI * 2); ctx.fill();
  }

  /* 五官：实测锚点连续 Bezier。闭眼垂睫、眉峰、鼻梁侧影、闭口微笑。 */
  function drawFeatures(ctx, s) {
    var bl = kp(s, 'browL'), br = kp(s, 'browR'), el = kp(s, 'eyeL'), er = kp(s, 'eyeR');
    var no = kp(s, 'nose'), mo = kp(s, 'mouth');
    var fw = el[2][0] - el[0][0];
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // 眉（浓棕，内低外扬随俯头斜转）
    function brow(b) {
      ctx.strokeStyle = 'rgba(74,32,16,0.85)'; ctx.lineWidth = Math.max(3, fw * 0.10);
      openCurve(ctx, b); ctx.stroke();
      ctx.strokeStyle = 'rgba(150,70,34,0.4)'; ctx.lineWidth = Math.max(1.4, fw * 0.045);
      openCurve(ctx, b.map(function (p) { return [p[0], p[1] - fw * 0.06]; })); ctx.stroke();
    }
    brow(bl); brow(br);
    // 闭眼：上睑垂弧（实测内/底/外三点）+ 睫线 + 下睑细纹
    function eye(e) {
      var w = e[2][0] - e[0][0];
      ctx.strokeStyle = 'rgba(120,60,40,0.30)'; ctx.lineWidth = Math.max(2, w * 0.09);
      openCurve(ctx, [[e[0][0], e[0][1] - w * 0.14], [e[1][0], e[1][1] - w * 0.2], [e[2][0], e[2][1] - w * 0.12]]); ctx.stroke();
      ctx.strokeStyle = '#3c2014'; ctx.lineWidth = Math.max(2.2, w * 0.075);
      openCurve(ctx, e); ctx.stroke();
      ctx.strokeStyle = 'rgba(60,30,20,0.55)'; ctx.lineWidth = Math.max(1.1, w * 0.035);
      openCurve(ctx, [[e[0][0] + w * 0.08, e[0][1] + w * 0.10], [e[1][0], e[1][1] + w * 0.12], [e[2][0] - w * 0.06, e[2][1] + w * 0.09]]); ctx.stroke();
    }
    eye(el); eye(er);
    // 鼻：根→尖亮线 + 右侧影 + 鼻翼底影（俯头时鼻尖低于脸中线）
    ctx.strokeStyle = 'rgba(255,214,180,0.4)'; ctx.lineWidth = Math.max(2.5, fw * 0.10);
    openCurve(ctx, [[no[0][0] - fw * 0.03, no[0][1]], [L(no[0][0], no[1][0], 0.6) - fw * 0.05, L(no[0][1], no[1][1], 0.6)], [no[1][0] - fw * 0.02, no[1][1] - fw * 0.05]]); ctx.stroke();
    ctx.strokeStyle = 'rgba(120,56,38,0.5)'; ctx.lineWidth = Math.max(2, fw * 0.07);
    openCurve(ctx, [[no[0][0] + fw * 0.10, no[0][1] + fw * 0.1], [L(no[0][0], no[1][0], 0.7) + fw * 0.13, L(no[0][1], no[1][1], 0.7)], [no[2][0] + fw * 0.04, no[2][1]]]); ctx.stroke();
    ctx.fillStyle = 'rgba(110,48,34,0.42)';
    ctx.beginPath(); ctx.ellipse(no[1][0] + fw * 0.06 + OX, no[2][1] + fw * 0.02, fw * 0.17, fw * 0.07, 0.12, 0, PI * 2); ctx.fill();
    // 鼻底人中浅影
    ctx.strokeStyle = 'rgba(120,56,40,0.25)'; ctx.lineWidth = Math.max(1.5, fw * 0.05);
    openCurve(ctx, [[no[1][0], no[2][1] + fw * 0.08], [L(no[1][0], mo[1][0], 0.5), L(no[2][1], mo[1][1], 0.5)]]); ctx.stroke();
    // 嘴：闭口微笑（左角低右角扬，随头转），唇线 + 下唇高光
    ctx.strokeStyle = '#7c3a2c'; ctx.lineWidth = Math.max(2.4, fw * 0.085);
    openCurve(ctx, mo); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,205,175,0.35)'; ctx.lineWidth = Math.max(1.6, fw * 0.055);
    openCurve(ctx, [[mo[0][0] + fw * 0.1, mo[0][1] + fw * 0.14], [mo[1][0], mo[1][1] + fw * 0.17], [mo[2][0] - fw * 0.08, mo[2][1] + fw * 0.12]]); ctx.stroke();
    // 嘴角压暗点
    ctx.fillStyle = 'rgba(90,38,28,0.5)';
    ctx.beginPath(); ctx.arc(mo[0][0] + OX, mo[0][1], Math.max(1.6, fw * 0.045), 0, PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(mo[2][0] + OX, mo[2][1], Math.max(1.6, fw * 0.045), 0, PI * 2); ctx.fill();
  }

  /* 发：源掩膜整体轮廓（含贴耳侧发与后颈发脚），分区色 + 发流亮线，发际压额 */
  function drawHair(ctx, s) {
    var rec = s.near;
    if (!rec.hair || !rec.hair.length) return;
    // 主发块=点数最多的多边形(顶发), 其余为贴耳侧发条, 全部绘制
    var groups = rec.hair.map(function (p) { return thin(p, 2); });
    groups.sort(function (a, b) { return b.length - a.length; });
    var pts = groups[0];
    var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    pts.forEach(function (p) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); });
    var g = ctx.createLinearGradient(x0 + OX, y0, x1 + OX, y1);
    g.addColorStop(0, U.mix(col(s, 'hair', 0), '#e07828', 0.62));
    g.addColorStop(0.35, col(s, 'hair', 0));
    g.addColorStop(0.7, col(s, 'hair', 1));
    g.addColorStop(1, col(s, 'hair', 2));
    ctx.fillStyle = g;
    groups.forEach(function (gp) { smoothClosed(ctx, gp); ctx.fill(); });
    // 发际桥接带: 沿实测发际锚点上侧 55px 补发, 保证发-额无缝连接
    var hb = kp(s, 'hairline');
    var band = [hb[0], hb[1], hb[2],
      [hb[2][0] - 6, hb[2][1] - 52], [hb[1][0], hb[1][1] - 62], [hb[0][0] + 6, hb[0][1] - 50]];
    smoothClosed(ctx, band); ctx.fill();
    ctx.save(); smoothClosed(ctx, pts); ctx.clip();
    // 顶部受光带（源顶亮橙）
    var hl = ctx.createLinearGradient(0, y0, 0, y0 + (y1 - y0) * 0.4);
    hl.addColorStop(0, 'rgba(250,150,60,0.6)'); hl.addColorStop(1, 'rgba(240,140,60,0)');
    ctx.fillStyle = hl; ctx.fillRect(x0 + OX, y0, x1 - x0, (y1 - y0) * 0.4);
    // 发流：从发际向后上扫的连续 Bezier 亮/暗线（ pompadour 走向）
    var hln = kp(s, 'hairline');
    ctx.lineCap = 'round';
    var i, u;
    for (i = 0; i < 7; i++) {
      u = i / 6;
      var sx = L(hln[0][0], hln[2][0], 0.15 + u * 0.7), sy = L(hln[0][1], hln[2][1], 0.15 + u * 0.7);
      ctx.strokeStyle = i % 2 ? 'rgba(255,160,80,0.22)' : 'rgba(70,28,8,0.28)';
      ctx.lineWidth = Math.max(2.5, (x1 - x0) * 0.012);
      openCurve(ctx, [[sx, sy - 6], [L(sx, x1, 0.25), L(sy, y0, 0.55)], [L(sx, x1, 0.55), y0 + (y1 - y0) * 0.10]]);
      ctx.stroke();
    }
    // 侧发贴耳暗部（左缘）
    var sd = ctx.createLinearGradient(x0 + OX, 0, x0 + (x1 - x0) * 0.22 + OX, 0);
    sd.addColorStop(0, 'rgba(40,16,4,0.5)'); sd.addColorStop(1, 'rgba(40,16,4,0)');
    ctx.fillStyle = sd; ctx.fillRect(x0 + OX, y0, (x1 - x0) * 0.22, y1 - y0);
    ctx.restore();
    // 发际线柔边（压住额头，消除悬浮感）
    ctx.strokeStyle = 'rgba(70,28,10,0.35)'; ctx.lineWidth = 9;
    openCurve(ctx, hln); ctx.stroke();
  }

  /* 话筒：实测 bbox + 网格节距（micGrid 自相关实测），金属渐变 + 顶环 */
  function drawMic(ctx, s) {
    var A = s.a.mic, B = s.b.mic; if (!A || !B) return;
    var m = lerpArr(A, B, s.u);
    // 源实测话筒头宽 ≈130–150px(960 坐标), 掩膜 bbox 含投影偏宽, 以中心收正
    var mw = Math.min(m[2], 148), mx = m[0] + (m[2] - mw) / 2 + OX, my = m[1], mh = m[3];
    // 网孔节距: 源实测约 10–11 孔/宽, 菱形斜网
    var gx = mw / 10.5, gy = gx * 1.15;
    var bodyH = Math.max(mh, 720 - my + 20);
    var gr = ctx.createLinearGradient(mx, 0, mx + mw, 0);
    gr.addColorStop(0, '#3c3d44'); gr.addColorStop(0.22, '#c9cad2'); gr.addColorStop(0.5, '#8e8f99');
    gr.addColorStop(0.78, '#b9bac2'); gr.addColorStop(1, '#35363e');
    ctx.fillStyle = gr; U.rrect(ctx, mx, my, mw, bodyH, 9); ctx.fill();
    ctx.save(); U.rrect(ctx, mx, my, mw, bodyH, 9); ctx.clip();
    // 网孔：斜交叉铅条网格，节距按源实测
    ctx.strokeStyle = 'rgba(28,28,34,0.7)'; ctx.lineWidth = Math.max(1.4, gx * 0.18);
    ctx.beginPath();
    var i;
    for (i = -Math.ceil(bodyH / gx); i < mw / gx + bodyH / gx + 2; i++) {
      ctx.moveTo(mx + i * gx, my + 10); ctx.lineTo(mx + i * gx - bodyH * (gx / gy) * 0.5, my + bodyH);
      ctx.moveTo(mx + i * gx, my + 10); ctx.lineTo(mx + i * gx + bodyH * (gx / gy) * 0.5, my + bodyH);
    }
    ctx.stroke();
    // 网孔亮点（金属反光结点）
    ctx.fillStyle = 'rgba(235,236,242,0.5)';
    var r = Math.max(0.8, gx * 0.10);
    for (var yy = my + 12 + gy / 2; yy < my + bodyH; yy += gy) {
      for (var xx = mx + gx / 2 + ((yy / gy) % 2) * gx / 2; xx < mx + mw; xx += gx) {
        ctx.beginPath(); ctx.arc(xx, yy, r, 0, PI * 2); ctx.fill();
      }
    }
    // 顶环：暗底 + 亮铬带
    ctx.fillStyle = '#26262e'; ctx.fillRect(mx, my, mw, 9);
    ctx.fillStyle = '#e6e7ee'; ctx.fillRect(mx, my + 9, mw, 4);
    ctx.fillStyle = 'rgba(40,40,48,0.6)'; ctx.fillRect(mx, my + 13, mw, 2);
    ctx.restore();
    ctx.strokeStyle = '#20202a'; ctx.lineWidth = 2.5; U.rrect(ctx, mx, my, mw, bodyH, 9); ctx.stroke();
  }

  function draw(ctx, t) {
    var s = sample(t); if (!s) return false;
    drawWindow(ctx, s);
    drawJacketShirt(ctx, s);
    drawFace(ctx, s);
    drawEar(ctx, s);
    drawFeatures(ctx, s);
    drawHair(ctx, s);
    drawMic(ctx, s);
    return true;
  }
  H.shot1Face = { draw: draw, sample: sample };
})(typeof window !== 'undefined' ? window : globalThis);
