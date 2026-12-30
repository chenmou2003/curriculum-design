/* 餐厅舞台三人远景（#33/#49/#51/#63/#65/#93/#95/#120）：布景+三演员源实测锚点渲染。
 * 数据来自 src/data/cafestage.js（授权 source.mp4 真实 PTS 抽帧实测），纯 Canvas 2D 矢量，无位图/视频。 */
(function (global) {
  'use strict';
  var H = global.Heji = global.Heji || {};
  var U = H.util, PI = Math.PI, OX = 160;

  function lerp(a, b, w) { return a + (b - a) * w; }
  function pick(arr, t) {
    if (!arr || !arr.length) return null;
    if (t <= arr[0][0]) return arr[0];
    var n = arr.length;
    if (t >= arr[n - 1][0]) return arr[n - 1];
    var lo = 0, hi = n - 1;
    while (hi - lo > 1) { var m = (lo + hi) >> 1; if (arr[m][0] <= t) lo = m; else hi = m; }
    var A = arr[lo], B = arr[hi], w = (t - A[0]) / Math.max(1e-6, B[0] - A[0]);
    var o = [t];
    for (var i = 1; i < Math.min(A.length, B.length); i++) o.push(lerp(A[i], B[i], w));
    return o;
  }

  /* 体型/配色（源帧实测）：blonde 黑吊带+黑七分裤、rick 深蓝西装+白裤、wblonde 黑露肩上衣+短裙长金发 */
  var LOOK = {
    blonde: { skin: '#d9a77c', hair: '#e0b45e', hairLen: 0.55, top: '#181722', skirt: null, pants: '#1c1b24', leg: '#d9a77c', sleeve: 0, shoe: '#1a1614', bulk: 0.92 },
    rick: { skin: '#d5a184', hair: '#4a321f', hairLen: 0.16, top: '#232f45', shirt: '#e9e4dc', pants: '#ede6da', leg: '#ede6da', sleeve: 1, shoe: '#231a16', bulk: 1.06 },
    wblonde: { skin: '#dcab82', hair: '#e6bc68', hairLen: 0.72, top: '#1b1a22', skirt: '#1d1c25', pants: null, leg: '#dcab82', sleeve: 0, shoe: '#17130f', bulk: 0.96 }
  };

  /* 锥形肢体：p0→p1，宽 w0→w1，圆头 */
  function limb(ctx, p0, p1, w0, w1, col) {
    var dx = p1[0] - p0[0], dy = p1[1] - p0[1], L = Math.hypot(dx, dy) || 1;
    var nx = -dy / L, ny = dx / L;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(p0[0] + nx * w0 / 2, p0[1] + ny * w0 / 2);
    ctx.lineTo(p1[0] + nx * w1 / 2, p1[1] + ny * w1 / 2);
    ctx.lineTo(p1[0] - nx * w1 / 2, p1[1] - ny * w1 / 2);
    ctx.lineTo(p0[0] - nx * w0 / 2, p0[1] - ny * w0 / 2);
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(p0[0], p0[1], w0 / 2, 0, 6.2832); ctx.fill();
    ctx.beginPath(); ctx.arc(p1[0], p1[1], w1 / 2, 0, 6.2832); ctx.fill();
  }

  function shade(ctx, fn, col, a) {
    ctx.save(); ctx.globalAlpha = a; fn(); ctx.restore();
  }

  /* 用源骨架（若该人匹配得上）或按框推的默认姿态画体积人体 */
  function drawFigure(ctx, role, box, joints, t) {
    var L = LOOK[role] || LOOK.blonde;
    var x0 = box[1], y0 = box[2], x1 = box[3], y1 = box[4];
    var cx = (x0 + x1) / 2, h = y1 - y0, w = x1 - x0;
    if (h < 20) return;
    var u = h;                     // 全身高（像素）
    var J = null;
    if (joints) {
      var nose = joints.nose, shl = joints.shl, shr = joints.shr;
      if (nose && nose[2] >= 0.4 && shl && shr && shl[1] < y1 && shl[2] >= 0.3 && shr[2] >= 0.3) J = joints;
    }
    var headR = u * 0.075;
    var head = J ? [(J.nose[0] - OX), J.nose[1] - headR * 0.35] : [cx, y0 + headR * 1.05];
    var shW = J ? Math.max(Math.abs(J.shr[0] - J.shl[0]), u * 0.16) : Math.max(w * 0.72, u * 0.20);
    var shY = J ? (J.shl[1] + J.shr[1]) / 2 : y0 + u * 0.20;
    shW *= L.bulk;
    var hipY = J && J.hipl && J.hipr && J.hipl[2] >= 0.3 ? (J.hipl[1] + J.hipr[1]) / 2 : y0 + u * 0.50;
    var hipW = Math.max(shW * 0.82, u * 0.15);
    var hipX = J && J.hipl && J.hipr && J.hipl[2] >= 0.3 ? (J.hipl[0] + J.hipr[0]) / 2 - OX : cx;
    var shX = J ? (J.shl[0] + J.shr[0]) / 2 - OX : cx;
    var armW = u * 0.055, legW = u * 0.062;
    var skin = L.skin, top = L.top;
    // 腿
    var legPts = [];
    if (J && J.ankl && J.ankr && J.ankl[2] >= 0.3 && J.ankr[2] >= 0.3) {
      legPts.push([[J.hipl[0] - OX, J.hipl[1]], [J.knl[0] - OX, J.knl[1]], [J.ankl[0] - OX, J.ankl[1]], [J.toeL ? J.toeL[0] - OX : J.ankl[0] - OX, J.toeL ? J.toeL[1] : J.ankl[1]]]);
      legPts.push([[J.hipr[0] - OX, J.hipr[1]], [J.knr[0] - OX, J.knr[1]], [J.ankr[0] - OX, J.ankr[1]], [J.toeR ? J.toeR[0] - OX : J.ankr[0] - OX, J.toeR ? J.toeR[1] : J.ankr[1]]]);
    } else {
      legPts.push([[hipX - hipW * 0.26, hipY], [hipX - hipW * 0.28, (hipY + y1) / 2], [hipX - hipW * 0.24, y1], [hipX - hipW * 0.20, y1]]);
      legPts.push([[hipX + hipW * 0.26, hipY], [hipX + hipW * 0.28, (hipY + y1) / 2], [hipX + hipW * 0.24, y1], [hipX + hipW * 0.20, y1]]);
    }
    legPts.forEach(function (lp) {
      limb(ctx, lp[0], lp[1], legW * 1.15, legW * 1.0, L.pants ? L.pants : skin);
      limb(ctx, lp[1], lp[2], legW, legW * 0.72, L.pants && L.pants === L.leg ? L.leg : (L.pants || skin));
      // 脚
      var ft = lp[3], an = lp[2];
      ctx.fillStyle = L.shoe;
      ctx.beginPath(); ctx.ellipse(an[0] + (ft[0] - an[0]) * 0.5 + legW * 0.25, an[1] + legW * 0.18, legW * 0.85, legW * 0.42, 0, 0, 6.2832); ctx.fill();
    });
    if (L.skirt) {
      ctx.fillStyle = L.skirt;
      ctx.beginPath();
      ctx.moveTo(hipX - hipW * 0.55, hipY - u * 0.02);
      ctx.lineTo(hipX + hipW * 0.55, hipY - u * 0.02);
      ctx.lineTo(hipX + hipW * 0.78, hipY + u * 0.17);
      ctx.lineTo(hipX - hipW * 0.78, hipY + u * 0.17);
      ctx.closePath(); ctx.fill();
    }
    // 躯干
    ctx.fillStyle = top;
    ctx.beginPath();
    ctx.moveTo(shX - shW / 2, shY);
    ctx.lineTo(shX + shW / 2, shY);
    ctx.lineTo(hipX + hipW / 2, hipY);
    ctx.lineTo(hipX - hipW / 2, hipY);
    ctx.closePath(); ctx.fill();
    if (L.shirt) {
      ctx.fillStyle = L.shirt;
      ctx.beginPath();
      ctx.moveTo(shX - shW * 0.16, shY + u * 0.01);
      ctx.lineTo(shX + shW * 0.16, shY + u * 0.01);
      ctx.lineTo(hipX + hipW * 0.12, hipY - u * 0.01);
      ctx.lineTo(hipX - hipW * 0.12, hipY - u * 0.01);
      ctx.closePath(); ctx.fill();
    }
    // 手臂
    var armPts = [];
    if (J && J.wrl && J.wrr && J.ell && J.elr && J.wrl[2] >= 0.3 && J.wrr[2] >= 0.3) {
      armPts.push([[J.shl[0] - OX, J.shl[1]], [J.ell[0] - OX, J.ell[1]], [J.wrl[0] - OX, J.wrl[1]]]);
      armPts.push([[J.shr[0] - OX, J.shr[1]], [J.elr[0] - OX, J.elr[1]], [J.wrr[0] - OX, J.wrr[1]]]);
    } else {
      armPts.push([[shX - shW / 2, shY + u * 0.015], [shX - shW * 0.62, shY + u * 0.16], [shX - shW * 0.52, shY + u * 0.30]]);
      armPts.push([[shX + shW / 2, shY + u * 0.015], [shX + shW * 0.62, shY + u * 0.16], [shX + shW * 0.52, shY + u * 0.30]]);
    }
    armPts.forEach(function (ap) {
      var up = L.sleeve ? top : skin, lo = L.sleeve ? top : skin;
      limb(ctx, ap[0], ap[1], armW * 1.15, armW, up);
      limb(ctx, ap[1], ap[0 + 2], armW, armW * 0.8, lo);
    });
    // 头 + 头发
    ctx.fillStyle = skin; ctx.beginPath(); ctx.ellipse(head[0], head[1], headR * 0.82, headR, 0, 0, 6.2832); ctx.fill();
    ctx.fillStyle = L.hair;
    ctx.beginPath(); ctx.ellipse(head[0], head[1] - headR * 0.28, headR * 0.95, headR * 0.92, 0, PI, 2 * PI); ctx.fill();
    var hl = headR * (1.2 + L.hairLen * 2.6);
    ctx.beginPath();
    ctx.moveTo(head[0] - headR * 0.92, head[1] - headR * 0.1);
    ctx.quadraticCurveTo(head[0] - headR * 1.25, head[1] + hl * 0.5, head[0] - headR * 0.72, head[1] + hl);
    ctx.lineTo(head[0] + headR * 0.72, head[1] + hl);
    ctx.quadraticCurveTo(head[0] + headR * 1.25, head[1] + hl * 0.5, head[0] + headR * 0.92, head[1] - headR * 0.1);
    ctx.closePath(); ctx.fill();
    // 体积暗面
    shade(ctx, function () {
      ctx.fillStyle = '#000';
      ctx.beginPath();
      ctx.moveTo(shX + shW * 0.18, shY + u * 0.01);
      ctx.lineTo(shX + shW / 2, shY);
      ctx.lineTo(hipX + hipW / 2, hipY);
      ctx.lineTo(hipX + hipW * 0.15, hipY);
      ctx.closePath(); ctx.fill();
    }, null, 0.16);
  }

  /* 三演员 ↔ 源骨架一对一分配：源骨架鼻尖必须落在该角色「源实测框」内（x±30 / y 容差），
   * 按距框中心距离贪心一对一；未匹配到角色的骨架和未匹配到骨架的角色各自不回退复用同一骨架，
   * 角色改用自身源实测框的站姿绘制（框位置仍来自源帧），确保镜内始终是三个不同站位的人。 */
  function assignJoints(sample, roles, boxes) {
    var out = roles.map(function () { return null; });
    if (!sample || !sample.actors) return out;
    var pairs = [];
    for (var r = 0; r < roles.length; r++) {
      var b = boxes[r];
      if (!b) continue;
      var cx = (b[1] + b[3]) / 2 + OX;
      for (var i = 0; i < sample.actors.length; i++) {
        var k = sample.actors[i];
        if (!k.nose || k.nose[2] < 0.4 || k.nose[0] <= OX) continue;
        var nx = k.nose[0], ny = k.nose[1];
        if (nx < b[1] + OX - 30 || nx > b[3] + OX + 30) continue;
        if (ny < b[2] - 40 || ny > b[4] + 20) continue;
        pairs.push([Math.abs(nx - cx), r, i]);
      }
    }
    pairs.sort(function (a, b) { return a[0] - b[0]; });
    var usedR = {}, usedA = {};
    for (var p = 0; p < pairs.length; p++) {
      var pr = pairs[p];
      if (usedR[pr[1]] || usedA[pr[2]]) continue;
      usedR[pr[1]] = 1; usedA[pr[2]] = 1;
      out[pr[1]] = sample.actors[pr[2]];
    }
    return out;
  }

  function draw(ctx, t, sh) {
    var D = H.cafeStage && H.cafeStage[String(sh.n)];
    if (!D) return false;
    var frames = D.frames, w1 = pick(frames.map(function (f) { return [f.t].concat(f.win); }), t);
    var st1 = pick(frames.map(function (f) { return [f.t].concat(f.stage); }), t);
    var R = D.ref, C = R.colors;
    var wx0 = w1[1], wy0 = w1[2], wx1 = w1[3], wy1 = w1[4];
    var sy0 = st1[1], sy1 = st1[2], sxL0 = st1[3], sxR0 = st1[4], sxL1 = st1[5], sxR1 = st1[6];
    var dx = wx0 - R.win[0], dy = wy0 - R.win[1];
    ctx.save();
    ctx.translate(OX, 0);
    ctx.beginPath(); ctx.rect(0, 0, 960, 720); ctx.clip();
    // 墙体
    ctx.fillStyle = C.bg; ctx.fillRect(-40, -40, 1040, 800);
    // 大窗画幅（亮花窗）
    var wg = ctx.createLinearGradient(wx0, wy0, wx1, wy1);
    wg.addColorStop(0, C.win); wg.addColorStop(0.55, C.win); wg.addColorStop(1, '#e9c9d2');
    ctx.fillStyle = wg; ctx.fillRect(wx0, wy0, wx1 - wx0, wy1 - wy0);
    // 窗内横向亮窗格（源片下部排窗）
    ctx.save(); ctx.beginPath(); ctx.rect(wx0, wy0, wx1 - wx0, wy1 - wy0); ctx.clip();
    ctx.fillStyle = 'rgba(40,20,16,0.30)';
    var nrow = 7;
    for (var r = 0; r < nrow; r++) {
      var yy = wy0 + (wy1 - wy0) * (r + 0.5) / nrow;
      ctx.fillRect(wx0, yy - 1.5, wx1 - wx0, 3);
    }
    // 顶部尖拱/菱形花饰（源片实测：窗顶大菱形）
    ctx.strokeStyle = 'rgba(56,24,22,0.85)'; ctx.lineWidth = Math.max(3, (wx1 - wx0) * 0.012); ctx.beginPath();
    for (var d = 0; d < 9; d++) {
      var ax = wx0 + (wx1 - wx0) * (d + 0.5) / 9, aw = (wx1 - wx0) / 9;
      ctx.moveTo(ax, wy0); ctx.quadraticCurveTo(ax + aw * 0.42, wy0 + (wy1 - wy0) * 0.10, ax + aw * 0.5, wy0 + (wy1 - wy0) * 0.16);
      ctx.moveTo(ax, wy0); ctx.quadraticCurveTo(ax - aw * 0.42, wy0 + (wy1 - wy0) * 0.10, ax - aw * 0.5, wy0 + (wy1 - wy0) * 0.16);
    }
    ctx.stroke();
    // 竖向窗棂（实测比例）
    ctx.fillStyle = '#2c1713';
    (R.mulls || []).forEach(function (m) {
      var mx = wx0 + m[0] * (wx1 - wx0), mw = Math.max(4, m[1] * (wx1 - wx0));
      ctx.fillRect(mx - mw / 2, wy0, mw, wy1 - wy0);
    });
    // 窗框边柱
    ctx.fillStyle = '#241210'; ctx.fillRect(wx0 - 10, wy0, 10, wy1 - wy0); ctx.fillRect(wx1, wy0, 10, wy1 - wy0);
    ctx.restore();
    // 窗下暗横楣带（百叶/栏杆）
    var ty0 = C.transomY ? C.transomY[0] : wy1, ty1 = C.transomY ? C.transomY[1] : wy1;
    ctx.fillStyle = C.transom; ctx.fillRect(wx0, wy1, wx1 - wx0, ty1 - wy1);
    ctx.strokeStyle = 'rgba(20,10,8,0.5)'; ctx.lineWidth = 2; ctx.beginPath();
    for (var l = wy1 + 6; l < ty1; l += 8) { ctx.moveTo(wx0, l); ctx.lineTo(wx0 + (wx1 - wx0), l); }
    ctx.stroke();
    // 墙裙
    ctx.fillStyle = C.wall; ctx.fillRect(-40, ty1, 1040, Math.max(4, sy0 - ty1));
    ctx.fillStyle = 'rgba(60,40,30,0.35)'; ctx.fillRect(-40, ty1, 1040, 4);
    // 地面
    var fg = ctx.createLinearGradient(0, sy1, 0, 720);
    fg.addColorStop(0, C.floor); fg.addColorStop(1, '#9c6a48');
    ctx.fillStyle = fg; ctx.fillRect(-40, sy1, 1040, 720 - sy1 + 40);
    // 地面光斑（源片：窗光斜照的平行四边形亮斑）
    ctx.save(); ctx.globalAlpha = 0.16; ctx.fillStyle = '#ffe2c8';
    for (var s = 0; s < 6; s++) {
      var px = -80 + s * 190 + dx * 0.6, pw = 70;
      ctx.beginPath();
      ctx.moveTo(px, sy1 + 6); ctx.lineTo(px + pw, sy1 + 6);
      ctx.lineTo(px + pw + 70, 720); ctx.lineTo(px + 40, 720);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    // 舞台台面（梯形）+ 立面
    ctx.fillStyle = C.stageFront;
    ctx.beginPath();
    ctx.moveTo(sxL1, sy1); ctx.lineTo(sxR1, sy1); ctx.lineTo(sxR1 - 6, sy1 + 30); ctx.lineTo(sxL1 + 6, sy1 + 30);
    ctx.closePath(); ctx.fill();
    var tg = ctx.createLinearGradient(0, sy0, 0, sy1);
    tg.addColorStop(0, C.stageTop); tg.addColorStop(1, C.stageTop);
    ctx.fillStyle = tg;
    ctx.beginPath();
    ctx.moveTo(sxL0, sy0); ctx.lineTo(sxR0, sy0); ctx.lineTo(sxR1, sy1); ctx.lineTo(sxL1, sy1);
    ctx.closePath(); ctx.fill();
    // 台面窗光投影（源片：台面亮斑与影条）
    ctx.save();
    ctx.beginPath(); ctx.moveTo(sxL0, sy0); ctx.lineTo(sxR0, sy0); ctx.lineTo(sxR1, sy1); ctx.lineTo(sxL1, sy1); ctx.closePath(); ctx.clip();
    ctx.globalAlpha = 0.22; ctx.fillStyle = '#fff0e4';
    for (var q = 0; q < 7; q++) {
      var bx = sxL0 + (sxR0 - sxL0) * (q + 0.15) / 7;
      ctx.beginPath();
      ctx.moveTo(bx, sy0 + 4); ctx.lineTo(bx + (sxR0 - sxL0) * 0.075, sy0 + 4);
      ctx.lineTo(bx + (sxR0 - sxL0) * 0.10 + (sxR1 - sxL1 - (sxR0 - sxL0)) * 0.35, sy1);
      ctx.lineTo(bx + (sxR0 - sxL0) * 0.05 + (sxR1 - sxL1 - (sxR0 - sxL0)) * 0.35, sy1);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    // 前景白桌布（实测 bbox）
    (R.tables || []).forEach(function (tb) {
      var x0 = tb[0] + dx * 1.5, x1 = tb[1] + dx * 1.5, y0 = tb[2] + dy * 1.5, y1 = tb[3] + dy * 1.2;
      ctx.fillStyle = '#f3ece4';
      ctx.beginPath();
      ctx.moveTo(x0, y0); ctx.lineTo(x1, y0);
      ctx.lineTo(x1 + 6, y1); ctx.lineTo(x0 - 6, y1);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(120,96,80,0.25)';
      ctx.fillRect(x0 - 6, y1 - 5, x1 - x0 + 12, 6);
    });
    // 前景暗色椅背（实测列）
    (R.chairs || []).forEach(function (ch) {
      var cx = ch[0] + dx * 1.9, yt = ch[1] + dy * 1.9, w = Math.max(18, ch[2] * 1.5), h = Math.max(40, ch[3] * 1.05);
      ctx.save(); ctx.globalAlpha = 0.92; ctx.strokeStyle = '#2a1a14'; ctx.lineWidth = Math.max(4, w * 0.16); ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - w * 0.42, yt + h); ctx.lineTo(cx - w * 0.46, yt); ctx.lineTo(cx + w * 0.46, yt); ctx.lineTo(cx + w * 0.42, yt + h);
      ctx.moveTo(cx - w * 0.44, yt + h * 0.42); ctx.lineTo(cx + w * 0.44, yt + h * 0.42);
      ctx.stroke(); ctx.restore();
    });
    // 三演员（源真实框 + 源骨架动作 + 体积人体）
    var sample = H.tracks && H.tracks.sample ? H.tracks.sample(t) : null;
    var order = (sh.cast || []).map(function (c) { return c[0]; });
    var boxes = order.map(function (role) { return pick(D.roles && D.roles[role], t); });
    var js = H.cafeStageDraw.assign(sample, order, boxes);
    order.forEach(function (role, i) {
      var b = boxes[i];
      if (!b) return;
      drawFigure(ctx, role, [b[0], b[1], b[2], b[3], b[4]], js[i], t);
    });
    ctx.restore();
    return true;
  }

  H.cafeStageDraw = { draw: draw, assign: assignJoints, isOk: function (n) { return !!(H.cafeStage && H.cafeStage[String(n)]); } };
})(typeof window !== 'undefined' ? window : global);
