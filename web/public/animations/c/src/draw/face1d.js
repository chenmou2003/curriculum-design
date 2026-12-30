/* #1 首镜连续人像几何重绘（0–0.646s）：真源 PTS 帧 face1d 多分区矢量。
 * silhouette 为实测整个人像外轮廓（发/耳/颈/领/肩连通），以肤色渐变填充保证无背景空洞；
 * 发/外套/衬衫领为实测掩膜分区；面部明暗、眉眼鼻嘴按逐帧实测锚点形变（源几何优先，非模板）。
 * 话筒保留实测 bbox 与菱形斜网格栅。运行时纯数值插值 + Catmull-Rom→Bezier，无位图。 */
(function (global) {
  'use strict';
  var H = global.Heji, U = H.util, L = U.lerp, PI = Math.PI, OX = 160;

  function frames() { return H.poseOverrides && H.poseOverrides.face1d; }
  function sample(t) {
    var F = frames(); if (!F || !F.length) return null;
    if (t <= F[0].t) return { a: F[0], b: F[0], u: 0, near: F[0] };
    var hi = F.length - 1;
    if (t >= F[hi].t) return { a: F[hi], b: F[hi], u: 0, near: F[hi] };
    var lo = 0;
    while (hi - lo > 1) { var m = (lo + hi) >> 1; if (F[m].t <= t) lo = m; else hi = m; }
    var u = (t - F[lo].t) / (F[hi].t - F[lo].t);
    return { a: F[lo], b: F[hi], u: u, near: u < 0.5 ? F[lo] : F[hi] };
  }
  function lerpArr(p, q, u) {
    return p.map(function (v, i) { return Array.isArray(v) ? lerpArr(v, q[i], u) : L(v, q[i], u); });
  }
  function kp(s, key) { return lerpArr(s.a.kp[key], s.b.kp[key], s.u); }
  function col(s, key) {
    var A = s.a.cols[key], B = s.b.cols[key];
    return A && B ? U.mix(A, B, s.u) : (A || '#7a453d');
  }
  function thin(pts, step) {
    var o = [];
    for (var i = 0; i < pts.length; i += step) o.push(pts[i]);
    if (o[o.length - 1] !== pts[pts.length - 1]) o.push(pts[pts.length - 1]);
    return o;
  }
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
  function shiftPoly(poly, a, b, u) {
    /* 轮廓取近帧，叠加锚点位移避免跳变；仅平移，不缩放，保证坐标来自实测掩膜 */
    var dx = 0, dy = 0;
    if (a && b) {
      var hl = a.kp.hairline[1], h2 = b.kp.hairline[1];
      dx = L(0, h2[0] - hl[0], u); dy = L(0, h2[1] - hl[1], u);
    }
    return poly.map(function (p) { return [p[0] + dx, p[1] + dy]; });
  }
  var lastSil = null;
  function silhouetteFor(s) {
    var A = s.a, B = s.b, u = s.u;
    if (A.silhouette.length === B.silhouette.length) {
      var mixed = A.silhouette.map(function (p, i) { return lerpArr(p, B.silhouette[i], u); });
      return thin(mixed, 1);
    }
    return thin(shiftPoly(s.near.silhouette, A, B, u), 1);
  }

  /* 背景：教堂铅条玻璃窗（源透视实测斜棂、粗石梃、四叶花饰） */
  function drawWindow(ctx, s) {
    var dy = (kp(s, 'hairline')[1][1] - s.a.kp.hairline[1][1]) * 0.33;
    var g = ctx.createLinearGradient(OX, 0, OX + 960, 720);
    g.addColorStop(0, '#dfe3fb'); g.addColorStop(0.45, '#ccd2f2'); g.addColorStop(1, '#b4bad9');
    ctx.fillStyle = g; ctx.fillRect(OX, 0, 960, 720);
    ctx.save(); ctx.translate(0, dy);
    ctx.strokeStyle = 'rgba(140,150,196,0.55)'; ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (var x = 130; x < 1180; x += 34) { ctx.moveTo(x, -40); ctx.lineTo(x + 70, 760); }
    for (var y = -40; y < 780; y += 27) { ctx.moveTo(OX - 20, y); ctx.lineTo(1140, y + 52); }
    ctx.stroke();
    ctx.strokeStyle = 'rgba(150,158,200,0.85)'; ctx.lineWidth = 26;
    ctx.beginPath(); ctx.moveTo(258, -30); ctx.lineTo(238, 750); ctx.moveTo(1042, -30); ctx.lineTo(1064, 750); ctx.stroke();
    ctx.strokeStyle = 'rgba(120,128,172,0.5)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(272, -30); ctx.lineTo(252, 750); ctx.moveTo(1028, -30); ctx.lineTo(1050, 750); ctx.stroke();
    ctx.strokeStyle = 'rgba(150,158,200,0.6)'; ctx.lineWidth = 12;
    ctx.beginPath(); ctx.moveTo(OX, 296); ctx.lineTo(1120, 340); ctx.moveTo(OX, 556); ctx.lineTo(1120, 600); ctx.stroke();
    function quat(cx, cy, r, al) {
      ctx.strokeStyle = 'rgba(128,136,180,' + al + ')'; ctx.lineWidth = 5;
      ctx.beginPath();
      for (var k = 0; k < 4; k++) {
        var an = k * PI / 2 + PI / 4;
        ctx.moveTo(cx + Math.cos(an) * (r * 0.35) + r * 0.42, cy + Math.sin(an) * (r * 0.35));
        ctx.arc(cx + Math.cos(an) * r * 0.35, cy + Math.sin(an) * r * 0.35, r * 0.42, 0, PI * 2);
      }
      ctx.stroke(); ctx.beginPath(); ctx.arc(cx, cy, r * 0.95, 0, PI * 2); ctx.stroke();
    }
    quat(345, 118, 46, 0.5); quat(1002, 152, 52, 0.55); quat(1010, 420, 40, 0.35);
    var bl = ctx.createRadialGradient(300, 120, 30, 300, 120, 620);
    bl.addColorStop(0, 'rgba(255,255,255,0.5)'); bl.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = bl; ctx.fillRect(OX, -40, 960, 800);
    ctx.restore();
  }

  /* 整个人像：实测连续外轮廓填肤色基底，保证发/耳/颈/领/肩无背景漏出 */
  function drawSilhouette(ctx, s, sil) {
    var skinL = col(s, 'skinL'), skinR = col(s, 'skinR');
    var skin = U.mix(skinL, skinR, 0.5);
    var e = kp(s, 'ear'), hl = kp(s, 'hairline');
    var g = ctx.createLinearGradient(e[0] + OX, 0, hl[2][0] + OX, 0);
    g.addColorStop(0, skinL); g.addColorStop(0.45, U.mix(skinL, skinR, 0.35));
    g.addColorStop(0.78, skinR); g.addColorStop(1, U.mix(skinR, '#5c2c22', 0.22));
    ctx.fillStyle = g;
    smoothClosed(ctx, sil); ctx.fill();
    ctx.save(); smoothClosed(ctx, sil); ctx.clip();
    // 分区约束：仅允许外套/衬衫领/发区到达画面底边，避免肤色基底在下缘露出尖肉块
    var jacket = (s.near.jacket || []);
    if (jacket.length) {
      ctx.fillStyle = col(s, 'jacket');
      jacket.forEach(function (g) { smoothClosed(ctx, shiftPoly(g, s.a, s.b, s.u)); ctx.fill(); });
    }
    // 左暗右亮实测光影（源左颊/左颈暗，右颊/鼻梁受光）
    var no = kp(s, 'nose'), mo = kp(s, 'mouth');
    var vg = ctx.createLinearGradient(e[0] + OX, 0, no[1][0] + OX + 180, 0);
    vg.addColorStop(0, 'rgba(45,18,12,0.42)');
    vg.addColorStop(0.42, 'rgba(45,18,12,0.10)');
    vg.addColorStop(0.72, 'rgba(255,205,185,0.10)');
    vg.addColorStop(1, 'rgba(40,16,10,0.16)');
    ctx.fillStyle = vg; ctx.fillRect(OX, 0, 960, 720);
    // 右颊暖亮区
    var hl2 = ctx.createRadialGradient(no[1][0] + 85 + OX, mo[1][1] - 95, 10, no[1][0] + 85 + OX, mo[1][1] - 95, 200);
    hl2.addColorStop(0, 'rgba(255,210,190,0.22)'); hl2.addColorStop(1, 'rgba(255,210,190,0)');
    ctx.fillStyle = hl2; ctx.fillRect(OX, 0, 960, 720);
    ctx.restore();
  }

  function drawRegions(ctx, s) {
    var rec = s.near, dx = 0, dy = 0;
    if (s.a && s.b) {
      var h1 = s.a.kp.hairline[1], h2 = s.b.kp.hairline[1];
      dx = L(0, h2[0] - h1[0], s.u); dy = L(0, h2[1] - h1[1], s.u);
    }
    var jc = col(s, 'jacket'), shc = col(s, 'shirt'), hc = col(s, 'hair');
    // 翻领与肩：沿实测连体轮廓下缘分层（外套→衬衫领），保证无背景空洞
    var chin = kp(s, 'chin'), jl = kp(s, 'jawL'), jr = kp(s, 'jawR'), e0 = kp(s, 'ear');
    var sh = shiftPoly(s.near.silhouette, s.a, s.b, s.u);
    var m = lerpArr(s.a.mic, s.b.mic, s.u);
    var mw = Math.min(m[2], 148), mxL = m[0] + (m[2] - mw) / 2 + OX, mxR = mxL + mw, my = m[1];
    var xs = sh.map(function (p) { return p[0]; });
    var xMin = Math.min.apply(null, xs), xMax = Math.max.apply(null, xs);
    var neckY = Math.min(my - 2, chin[1] + 10);
    // 1) 外套：从颈侧斜线下延，裁到轮廓下缘（保留下颌完整）
    ctx.fillStyle = jc;
    ctx.beginPath();
    ctx.moveTo(xMin, 720); ctx.lineTo(xMin, neckY + 70);
    ctx.quadraticCurveTo(jl[0] - 10 + OX, neckY + 20, jl[0] + 30 + OX, neckY + 46);
    // 下颌右侧：领口从实测下颌角平滑过渡，不生成越过下颌的悬浮领片
    ctx.quadraticCurveTo(chin[0] + OX, neckY + 70, Math.min(xMax, jr[0] - 10 + OX), L(neckY + 46, 720, 0.6));
    ctx.lineTo(Math.min(xMax, jr[0] + 14 + OX), 720); ctx.lineTo(xMin, 720); ctx.closePath(); ctx.fill();
    // 2) 衬衫领：左右翻领贴颈侧→麦克风两侧→底边，压在外套与颈肤之间
    ctx.fillStyle = shc;
    ctx.beginPath();
    ctx.moveTo(Math.max(e0[0] + e0[2] * 0.55 + OX, mxL - 68), neckY - 2);
    ctx.quadraticCurveTo(mxL - 28, neckY + 24, mxL + 2, my - 2);
    ctx.lineTo(mxL + 2, 720); ctx.lineTo(mxL - 30, 720);
    ctx.quadraticCurveTo(mxL - 80, neckY + 75, Math.max(e0[0] + e0[2] * 0.55 + OX, mxL - 68), neckY - 2);
    ctx.closePath(); ctx.fill();
    // 衬衫右领：限制在实测下颌右侧内，避免伸出悬浮领片
    ctx.beginPath();
    ctx.moveTo(mxR + 36, neckY + 14);
    ctx.quadraticCurveTo(mxR + 12, neckY + 26, mxR - 2, my - 2);
    ctx.lineTo(mxR - 2, 720); ctx.lineTo(mxR + 30, 720);
    ctx.quadraticCurveTo(mxR + 46, neckY + 52, mxR + 36, neckY + 14);
    ctx.closePath(); ctx.fill();
    // 发：实测掩膜分区 + 暖橙高光渐变 + 发流线
    (rec.hair || []).forEach(function (p) {
      var gp = shiftPoly(thin(p, 2), s.a, s.b, s.u);
      var xs = gp.map(function (q) { return q[0]; }), ys = gp.map(function (q) { return q[1]; });
      var x0 = Math.min.apply(null, xs) + OX, x1 = Math.max.apply(null, xs) + OX;
      var y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
      var g = ctx.createLinearGradient(x0, y0, x1, y1);
      // 发区渐变限于实测深棕发域，避免上缘亮橙 Skin 色溢出
      g.addColorStop(0, U.mix(hc, '#8a4218', 0.28));
      g.addColorStop(0.45, U.mix(hc, '#9c4d1a', 0.18));
      g.addColorStop(1, U.mix(hc, '#2b1206', 0.4));
      ctx.fillStyle = g; smoothClosed(ctx, gp); ctx.fill();
      ctx.save(); smoothClosed(ctx, gp); ctx.clip();
      var hln = kp(s, 'hairline');
      ctx.lineCap = 'round';
      for (var i = 0; i < 7; i++) {
        var u = i / 6;
        var sx = L(Math.min.apply(null, xs) + OX, Math.max.apply(null, xs) + OX, 0.1 + u * 0.8);
        var sy = L(y0 + (y1 - y0) * 0.62, y0 + (y1 - y0) * 0.40, u);
        ctx.strokeStyle = i % 2 ? 'rgba(255,165,85,0.25)' : 'rgba(70,28,8,0.28)';
        ctx.lineWidth = Math.max(2.2, (x1 - x0) * 0.011);
        openCurve(ctx, [[sx, sy - 4], [L(sx, x1 - OX, 0.25), L(sy, y0, 0.52)], [L(sx, x1 - OX, 0.55), y0 + (y1 - y0) * 0.08]]);
        ctx.stroke();
      }
      ctx.restore();
    });
  }

  /* 耳：实测 bbox，贴脸侧，被侧发自然覆盖 */
  function drawEar(ctx, s) {
    var e = kp(s, 'ear'), x = e[0] + OX, y = e[1], w = e[2], h = e[3];
    var skin = col(s, 'skin');
    ctx.fillStyle = U.mix(skin, '#b04734', 0.32);
    ctx.beginPath();
    ctx.moveTo(x + w * 0.78, y + h * 0.06);
    ctx.bezierCurveTo(x - w * 0.22, y - h * 0.06, x - w * 0.26, y + h * 0.78, x + w * 0.62, y + h);
    ctx.bezierCurveTo(x + w * 1.02, y + h * 0.86, x + w * 0.96, y + h * 0.18, x + w * 0.78, y + h * 0.06);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(105,36,26,0.55)'; ctx.lineWidth = Math.max(1.6, w * 0.06);
    ctx.beginPath();
    ctx.moveTo(x + w * 0.58, y + h * 0.18);
    ctx.bezierCurveTo(x + w * 0.08, y + h * 0.16, x + w * 0.08, y + h * 0.66, x + w * 0.54, y + h * 0.78);
    ctx.stroke();
  }

  /* 五官：全部锚点取自同帧实测，随转头侧向形变（包括鼻梁方向、单侧压缩） */
  function drawFeatures(ctx, s) {
    var bl = kp(s, 'browL'), br = kp(s, 'browR'), el = kp(s, 'eyeL'), er = kp(s, 'eyeR');
    var no = kp(s, 'nose'), mo = kp(s, 'mouth');
    var fw = Math.max(80, er[2][0] - el[0][0]);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    function brow(b) {
      ctx.strokeStyle = 'rgba(74,32,16,0.72)'; ctx.lineWidth = Math.max(3.5, fw * 0.055);
      openCurve(ctx, b); ctx.stroke();
    }
    brow(bl); brow(br);
    function eye(e) {
      var w = Math.max(24, e[2][0] - e[0][0]);
      // 闭眼上睑暗弧 + 垂睫 + 下睑浅影
      ctx.strokeStyle = 'rgba(110,52,36,0.34)'; ctx.lineWidth = Math.max(2.5, w * 0.12);
      openCurve(ctx, [[e[0][0], e[0][1] - w * 0.14], [e[1][0], e[1][1] - w * 0.20], [e[2][0], e[2][1] - w * 0.12]]); ctx.stroke();
      ctx.strokeStyle = '#3a2014'; ctx.lineWidth = Math.max(2.4, w * 0.085);
      openCurve(ctx, e); ctx.stroke();
      ctx.strokeStyle = 'rgba(70,32,22,0.45)'; ctx.lineWidth = Math.max(1.2, w * 0.04);
      openCurve(ctx, [[e[0][0] + w * 0.06, e[0][1] + w * 0.09], [e[1][0], e[1][1] + w * 0.11], [e[2][0] - w * 0.06, e[2][1] + w * 0.08]]); ctx.stroke();
    }
    eye(el); eye(er);
    // 鼻梁：根→尖沿帧内实测斜向，鼻侧影与鼻翼底影
    var nx = no[0][0], ny = no[0][1], tx = no[1][0], ty = no[1][1], wx = no[2][0], wy = no[2][1];
    ctx.strokeStyle = 'rgba(255,205,180,0.20)'; ctx.lineWidth = Math.max(2.2, fw * 0.035);
    openCurve(ctx, [[nx - fw * 0.03, ny], [L(nx, tx, 0.55) - fw * 0.02, L(ny, ty, 0.55)], [tx - fw * 0.02, ty - fw * 0.04]]); ctx.stroke();
    ctx.fillStyle = 'rgba(95,42,30,0.18)';
    ctx.beginPath();
    ctx.moveTo(nx + fw * 0.04, ny + fw * 0.05);
    ctx.quadraticCurveTo(L(nx, tx, 0.65) + fw * 0.05, L(ny, ty, 0.65), tx + fw * 0.03, ty - fw * 0.02);
    ctx.quadraticCurveTo(L(tx, wx, 0.5) - fw * 0.02, L(ty, wy, 0.5), wx + fw * 0.02, wy);
    ctx.quadraticCurveTo(L(tx, wx, 0.5) - fw * 0.06, L(ty, wy, 0.5) - fw * 0.04, tx - fw * 0.01, ty - fw * 0.02);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(92,38,28,0.22)';
    ctx.beginPath(); ctx.ellipse(tx - fw * 0.02 + OX, wy - fw * 0.01, fw * 0.075, fw * 0.025, -0.15, 0, PI * 2); ctx.fill();
    // 闭口微笑：嘴角/中点逐帧实测（0.479 明显右下偏）
    ctx.strokeStyle = '#7c3a2c'; ctx.lineWidth = Math.max(2.6, fw * 0.045);
    openCurve(ctx, mo); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,205,175,0.32)'; ctx.lineWidth = Math.max(1.6, fw * 0.03);
    openCurve(ctx, [[mo[0][0] + fw * 0.06, mo[0][1] + fw * 0.08], [mo[1][0], mo[1][1] + fw * 0.10], [mo[2][0] - fw * 0.05, mo[2][1] + fw * 0.07]]); ctx.stroke();
  }

  /* 话筒：实测 bbox + 菱形斜网（保留上轮格栅进步） */
  function drawMic(ctx, s) {
    var m = lerpArr(s.a.mic, s.b.mic, s.u);
    var mw = Math.min(m[2], 148), mx = m[0] + (m[2] - mw) / 2 + OX, my = m[1], mh = m[3];
    var gx = mw / 10.5, gy = gx * 1.15, bodyH = Math.max(mh, 720 - my + 20);
    var gr = ctx.createLinearGradient(mx, 0, mx + mw, 0);
    gr.addColorStop(0, '#3c3d44'); gr.addColorStop(0.22, '#c9cad2'); gr.addColorStop(0.5, '#8e8f99');
    gr.addColorStop(0.78, '#b9bac2'); gr.addColorStop(1, '#35363e');
    ctx.fillStyle = gr; U.rrect(ctx, mx, my, mw, bodyH, 9); ctx.fill();
    ctx.save(); U.rrect(ctx, mx, my, mw, bodyH, 9); ctx.clip();
    ctx.strokeStyle = 'rgba(28,28,34,0.7)'; ctx.lineWidth = Math.max(1.4, gx * 0.18);
    ctx.beginPath();
    for (var i = -Math.ceil(bodyH / gx); i < mw / gx + bodyH / gx + 2; i++) {
      ctx.moveTo(mx + i * gx, my + 10); ctx.lineTo(mx + i * gx - bodyH * (gx / gy) * 0.5, my + bodyH);
      ctx.moveTo(mx + i * gx, my + 10); ctx.lineTo(mx + i * gx + bodyH * (gx / gy) * 0.5, my + bodyH);
    }
    ctx.stroke();
    ctx.fillStyle = 'rgba(235,236,242,0.5)';
    var r = Math.max(0.8, gx * 0.10);
    for (var yy = my + 12 + gy / 2; yy < my + bodyH; yy += gy) {
      for (var xx = mx + gx / 2 + ((yy / gy) % 2) * gx / 2; xx < mx + mw; xx += gx) {
        ctx.beginPath(); ctx.arc(xx, yy, r, 0, PI * 2); ctx.fill();
      }
    }
    ctx.fillStyle = '#26262e'; ctx.fillRect(mx, my, mw, 9);
    ctx.fillStyle = '#e6e7ee'; ctx.fillRect(mx, my + 9, mw, 4);
    ctx.fillStyle = 'rgba(40,40,48,0.6)'; ctx.fillRect(mx, my + 13, mw, 2);
    ctx.restore();
    ctx.strokeStyle = '#20202a'; ctx.lineWidth = 2.5; U.rrect(ctx, mx, my, mw, bodyH, 9); ctx.stroke();
  }

  function draw(ctx, t) {
    var s = sample(t); if (!s) return false;
    var sil = silhouetteFor(s);
    drawWindow(ctx, s);
    drawSilhouette(ctx, s, sil);
    drawEar(ctx, s);
    drawRegions(ctx, s);
    drawFeatures(ctx, s);
    drawMic(ctx, s);
    lastSil = sil;
    return true;
  }
  H.shot1Geo = { draw: draw, sample: sample, silhouette: function () { return lastSil; } };
})(typeof window !== 'undefined' ? window : globalThis);
