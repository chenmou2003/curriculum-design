/* 源帧驱动人物：直接用检测骨架的绝对画面坐标绘制（无固定姿态循环）。
 * 比例贴近真实人体；头/眼/嘴由面部关键点驱动；手由手部关键点驱动。
 * 全部 Canvas 2D 矢量，无图片/视频素材。坐标 = 1280x720 画布像素（有效画面 x∈[160,1120]）。 */
(function (global) {
  'use strict';
  var H = global.Heji, U = H.util, C = U.clamp, PI = Math.PI;

  /* 角色外观（与 person.js 的 CAST 同源色板，剪裁按源片） */
  var LOOK = {
    rick:    { skin:'#f0c39e', skinSh:'#d29a76', hair:'#5a3018', hairHi:'#7d4a26', hairLo:'#2f1a0c',
      jacket:'#23232b', jacketSh:'#15151b', shirt:'#f5f2ea', pants:'#e9e1cd', pantsSh:'#c9bfa8', shoes:'#17171a', female:false },
    trench:  { skin:'#f0c39e', skinSh:'#d29a76', hair:'#5a3018', hairHi:'#7d4a26', hairLo:'#2f1a0c',
      jacket:'#ece2cc', jacketSh:'#cfc3a6', shirt:'#17171c', pants:'#20202a', pantsSh:'#121218', shoes:'#141416', trench:true, female:false },
    shades:  { skin:'#f0c39e', skinSh:'#d29a76', hair:'#5a3018', hairHi:'#7d4a26', hairLo:'#2f1a0c',
      jacket:'#8fb3e6', jacketSh:'#6f93c8', shirt:'#8fb3e6', pants:'#b3c2d8', pantsSh:'#93a5bf', shoes:'#26262e', shades:true, female:false },
    blonde:  { skin:'#f5d0b5', skinSh:'#ddab8c', hair:'#ecdcae', hairHi:'#fff6d4', hairLo:'#bfa869',
      jacket:'#1a1a21', jacketSh:'#0f0f15', shirt:'#1a1a21', pants:'#1a1a21', pantsSh:'#0f0f15', shoes:'#17171d', female:true, bare:true },
    wblonde: { skin:'#f5d0b5', skinSh:'#ddab8c', hair:'#ecdcae', hairHi:'#fff6d4', hairLo:'#bfa869',
      jacket:'#f6f3ea', jacketSh:'#d9d3c2', shirt:'#f6f3ea', pants:'#f6f3ea', pantsSh:'#d9d3c2', shoes:'#efece2', female:true, dress:true },
    wshades: { skin:'#f5d0b5', skinSh:'#ddab8c', hair:'#ecdcae', hairHi:'#fff6d4', hairLo:'#bfa869',
      jacket:'#f6f3ea', jacketSh:'#d9d3c2', shirt:'#f6f3ea', pants:'#f6f3ea', pantsSh:'#d9d3c2', shoes:'#efece2', female:true, dress:true, shades:true },
    blond:   { skin:'#f2cdb0', skinSh:'#d9a587', hair:'#e9d792', hairHi:'#fbf0c0', hairLo:'#b9a45c',
      jacket:'#f4f3ee', jacketSh:'#d6d4ca', shirt:'#f4f3ee', pants:'#a8bdd4', pantsSh:'#8aa1bb', shoes:'#eeeeea', shades:true, shortHair:true, female:false },
    guy2:    { skin:'#f2cdb0', skinSh:'#d9a587', hair:'#e9d792', hairHi:'#fbf0c0', hairLo:'#b9a45c',
      jacket:'#f4f3ee', jacketSh:'#d6d4ca', shirt:'#f4f3ee', pants:'#a8bdd4', pantsSh:'#8aa1bb', shoes:'#eeeeea', shortHair:true, female:false },
    dancer:  { skin:'#8f5f40', skinSh:'#6d432b', hair:'#1b1411', hairHi:'#3a2b22', hairLo:'#0d0908',
      jacket:'#eef0f4', jacketSh:'#c6c9d2', shirt:'#eef0f4', pants:'#23232a', pantsSh:'#141418', shoes:'#f2f2ef', stripes:true, shorts:true, shortHair:true, female:false },
    barkeep: { skin:'#8f5f40', skinSh:'#6d432b', hair:'#1b1411', hairHi:'#3a2b22', hairLo:'#0d0908',
      jacket:'#f3f1ec', jacketSh:'#d5d1c6', shirt:'#f3f1ec', pants:'#24211f', pantsSh:'#151312', shoes:'#101010', vest:'#2a2622', shortHair:true, female:false }
  };
  function look(who) { return LOOK[who] || LOOK.rick; }

  function seg2(ctx, a, b, w0, w1, col) {
    var dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(a[0] + nx * w0, a[1] + ny * w0);
    ctx.lineTo(b[0] + nx * w1, b[1] + ny * w1);
    ctx.lineTo(b[0] - nx * w1, b[1] - ny * w1);
    ctx.lineTo(a[0] - nx * w0, a[1] - ny * w0);
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(a[0], a[1], w0, 0, 6.2832); ctx.fill();
    ctx.beginPath(); ctx.arc(b[0], b[1], w1, 0, 6.2832); ctx.fill();
  }

  /* 由骨架推比例：以肩宽为基准单位；肩不可见（下半身特写）时用髋宽/腿长推 */
  function metrics(k) {
    var sw = Math.hypot(k.shr[0] - k.shl[0], k.shr[1] - k.shl[1]);
    var hw = Math.hypot(k.hipr[0] - k.hipl[0], k.hipr[1] - k.hipl[1]);
    var torso = Math.hypot((k.shl[0] + k.shr[0]) / 2 - (k.hipl[0] + k.hipr[0]) / 2,
                           (k.shl[1] + k.shr[1]) / 2 - (k.hipl[1] + k.hipr[1]) / 2);
    if (Math.max(k.shl[2], k.shr[2]) < 0.3) {
      // 特写：肩在画面外。髋宽≈肩宽*0.9；腿可见段推全身比例
      var legLen = Math.hypot(k.knl[0] - k.ankl[0], k.knl[1] - k.ankl[1]) +
                   Math.hypot(k.hipl[0] - k.knl[0], k.hipl[1] - k.knl[1]);
      sw = Math.max(hw * 1.1, legLen * 0.42, 40);
      torso = sw * 1.5;
    }
    var headH = sw * 0.62;   // k.face 记录在部分镜头错帧/错人，不作为头高来源
    return { sw: Math.max(sw, 6), hw: Math.max(hw, sw * 0.72), torso: Math.max(torso, sw), headH: Math.max(headH, sw * 0.4) };
  }

  function drawHand(ctx, wrist, el, hd, skin, r) {
    // hd: {x,y,tx,ty,spread} 或 null。掌 = wrist→指根方向，指 = 指根→指尖
    var dx, dy;
    if (hd) { dx = hd.tx - wrist[0]; dy = hd.ty - wrist[1]; }
    else { dx = wrist[0] - el[0]; dy = wrist[1] - el[1]; }
    var L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L;
    var palmL = r * 1.15, fingL = hd ? Math.max(r * 0.5, Math.min(L - palmL, r * 1.4)) : r * 0.9;
    var spread = hd ? C(hd.spread / (r * 3.2), 0.25, 1) : 0.5;
    var px = wrist[0] + dx * palmL, py = wrist[1] + dy * palmL;
    // 掌
    seg2(ctx, wrist, [px, py], r * 0.62, r * 0.72, skin);
    // 四指扇形 + 拇指
    var base = Math.atan2(dy, dx);
    ctx.strokeStyle = skin; ctx.lineCap = 'round';
    for (var i = -1.5; i <= 1.5; i++) {
      var a = base + i * 0.16 * spread;
      ctx.lineWidth = r * 0.34;
      ctx.beginPath(); ctx.moveTo(px, py);
      ctx.lineTo(px + Math.cos(a) * fingL, py + Math.sin(a) * fingL); ctx.stroke();
    }
    var ta = base + 0.85 * (dx >= 0 ? 1 : -1);
    ctx.lineWidth = r * 0.4;
    ctx.beginPath(); ctx.moveTo(wrist[0] + dx * palmL * 0.4, wrist[1] + dy * palmL * 0.4);
    ctx.lineTo(wrist[0] + dx * palmL * 0.4 + Math.cos(ta) * fingL * 0.7, wrist[1] + dy * palmL * 0.4 + Math.sin(ta) * fingL * 0.7); ctx.stroke();
  }

  /* k.face 记录（MediaPipe Face 通道）在部分镜头错帧/错人：只有与同帧骨架耳/鼻自洽才采信 */
  function validFace(k, m) {
    var f = k.face;
    if (!f || !isFinite(f[4]) || !(f[6] > 2)) return null;
    if (!(k.lear && k.rear && Math.min(k.lear[2], k.rear[2]) >= 0.35)) return null;
    var earD = Math.hypot(k.lear[0] - k.rear[0], k.lear[1] - k.rear[1]);
    if (!(earD > 6)) return null;
    var em = [(k.lear[0] + k.rear[0]) / 2, (k.lear[1] + k.rear[1]) / 2];
    if (Math.hypot(f[4] - em[0], f[5] - em[1]) > 0.6 * earD) return null;
    if (f[6] / earD < 0.9 || f[6] / earD > 2.0) return null;
    if (f[7] / earD < 0.9 || f[7] / earD > 1.9) return null;
    return f;
  }
  /* 耳距几何模型（无实测头部锚帧时的回退）：宽=1.62*耳距、高=2.17*耳距、
   * 中心沿头轴（耳线法向）上移 0.17*耳距——常数取自 439 个真实锚帧的中位数，
   * 不按肩宽推头，不做夸张头比例。 */
  function earModel(k) {
    return (H.headfit && H.headfit.fallback) ? H.headfit.fallback(k) : null;
  }
  /* 把实测肤色/发色拉到画面可读亮度（保持源色相），避免蓝调帧里皮肤发灰、头发全黑 */
  function lift(hex, minL, maxL, tint, tintMix) {
    var c = U.hex(hex || '#808080');
    var l = 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2];
    var k = 1;
    if (l < minL) k = minL / Math.max(l, 1);
    else if (l > maxL) k = maxL / l;
    c = [c[0] * k, c[1] * k, c[2] * k];
    if (tint) {
      var t = U.hex(tint);
      c = [c[0] * (1 - tintMix) + t[0] * tintMix, c[1] * (1 - tintMix) + t[1] * tintMix, c[2] * (1 - tintMix) + t[2] * tintMix];
    }
    return 'rgb(' + Math.min(255, Math.round(c[0])) + ',' + Math.min(255, Math.round(c[1])) + ',' + Math.min(255, Math.round(c[2])) + ')';
  }

  /* 颈：上端接实测头部下缘，下端接骨架肩中点（可见肩部时），宽度随头宽而不随肩宽，
   * 因此头尺寸变化时颈部不会横断或错位。 */
  function drawNeck(ctx, k, hm, L) {
    var swM = Math.hypot(k.shl[0] - k.shr[0], k.shl[1] - k.shr[1]);
    if (Math.max(k.shl[2], k.shr[2]) < 0.3 || !(swM > 8)) return;
    var shM = [(k.shl[0] + k.shr[0]) / 2, (k.shl[1] + k.shr[1]) / 2];
    var perp = [-hm.ax1, hm.ax0];
    var up = [hm.ax0, hm.ax1];
    var topC = [hm.cx - up[0] * hm.hh * 0.82, hm.cy - up[1] * hm.hh * 0.82];
    var dx = U.clamp(shM[0] - topC[0], -hm.hw * 0.42, hm.hw * 0.42);
    var botC = [topC[0] + dx, Math.min(topC[1] + hm.hh * 0.62, Math.max(topC[1] + 4, shM[1] - swM * 0.04))];
    var wTop = hm.hw * 0.28, wBot = Math.min(hm.hw * 0.40, swM * 0.14);
    var mTop = [(topC[0] + botC[0]) / 2, (topC[1] + botC[1]) / 2];
    ctx.fillStyle = L.skinSh;
    ctx.beginPath();
    ctx.moveTo(topC[0] + perp[0] * wTop, topC[1] + perp[1] * wTop);
    ctx.quadraticCurveTo(mTop[0] + perp[0] * wTop * 1.04, mTop[1] + perp[1] * wTop * 1.04,
      botC[0] + perp[0] * wBot, botC[1] + perp[1] * wBot);
    ctx.lineTo(botC[0] - perp[0] * wBot, botC[1] - perp[1] * wBot);
    ctx.quadraticCurveTo(mTop[0] - perp[0] * wTop * 1.04, mTop[1] - perp[1] * wTop * 1.04,
      topC[0] - perp[0] * wTop, topC[1] - perp[1] * wTop);
    ctx.closePath(); ctx.fill();
  }

  /* 实测头部（真实 PTS 锚帧 MediaPipe Face Landmarker 的 36 点脸轮廓 + 29 个五官锚点）：
   * 尺寸/中心/轴向/朝向/表情/肤色/发色全部来自同帧实测，不做模板脸、不按肩宽放大。 */
  function drawHeadMeasured(ctx, hm, k, L, m, who) {
    var HF = H.headfit, lm = HF.lm;
    ctx.save();
    ctx.translate(hm.cx, hm.cy);
    ctx.rotate(Math.atan2(hm.ax0, -hm.ax1));
    ctx.scale(hm.hw, hm.hh);
    var skin = lift(hm.skin, 130, 205, L.skin, 0.62);
    var skinShC = lift(hm.skin, 96, 175, L.skinSh, 0.72);
    var hairC = lift(hm.hair, 46, 96, L.hair, 0.66);
    var hairHi = lift(hm.hair, 70, 128, L.hairHi, 0.70);
    var oval = HF.oval(hm), i, q;
    var LV = [];
    for (i = 0; i < oval.length; i++) {
      q = oval[i];
      LV.push([(q[0] - hm.cx) / hm.hw, (q[1] - hm.cy) / hm.hh]);
    }
    function pathFrom(pts) {
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (var j = 1; j < pts.length; j++) ctx.lineTo(pts[j][0], pts[j][1]);
      ctx.closePath();
    }
    function lv(id) {
      var p = lm(hm, id);
      return p ? [(p[0] - hm.cx) / hm.hw, (p[1] - hm.cy) / hm.hh] : null;
    }
    // ---- 头发：外轮廓到头部上缘（v≈-0.98），下界 = 实测发际线（脸轮廓前 16 点 356→…→127） ----
    ctx.fillStyle = hairC;
    ctx.beginPath();
    ctx.moveTo(-0.97, 0.26);
    ctx.bezierCurveTo(-1.02, -0.32, -0.86, -0.80, -0.44, -0.95);
    ctx.bezierCurveTo(-0.18, -1.00, 0.22, -1.00, 0.46, -0.94);
    ctx.bezierCurveTo(0.88, -0.78, 1.00, -0.30, 0.97, 0.26);
    ctx.lineTo(0.84, 0.28);
    for (i = 15; i >= 0; i--) ctx.lineTo(LV[i][0], LV[i][1]);
    ctx.lineTo(-0.84, 0.28);
    ctx.closePath(); ctx.fill();
    // 鬓角（贴脸两侧，到耳上）
    ctx.beginPath();
    ctx.moveTo(-0.98, 0.30); ctx.lineTo(-0.86, 0.30); ctx.lineTo(-0.80, 0.44); ctx.lineTo(-0.93, 0.42); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0.98, 0.30); ctx.lineTo(0.86, 0.30); ctx.lineTo(0.80, 0.44); ctx.lineTo(0.93, 0.42); ctx.closePath(); ctx.fill();
    // 发流高光（沿头轴 3 笔）
    ctx.strokeStyle = hairHi; ctx.lineWidth = 0.05; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-0.60, -0.70); ctx.quadraticCurveTo(-0.04, -0.92, 0.54, -0.66); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-0.82, -0.38); ctx.quadraticCurveTo(-0.14, -0.62, 0.48, -0.42); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-0.68, -0.08); ctx.quadraticCurveTo(-0.2, -0.34, 0.28, -0.22); ctx.stroke();
    // ---- 脸（实测脸轮廓） ----
    ctx.fillStyle = skin;
    pathFrom(LV); ctx.fill();
    var yaw = U.clamp(hm.yaw, -1, 1);
    ctx.save(); pathFrom(LV); ctx.clip();
    ctx.fillStyle = U.rgba(skinShC, 0.34);
    ctx.beginPath();
    ctx.ellipse(yaw >= 0 ? -0.92 : 0.92, 0.18, 0.42, 0.95, 0, 0, 6.2832); ctx.fill();
    ctx.restore();
    // ---- 耳（实测脸轮廓左右最宽点） ----
    ctx.fillStyle = skinShC;
    var earL = lv(127), earR = lv(356);
    if (earL) { ctx.beginPath(); ctx.ellipse(earL[0] - 0.04, 0.20, 0.10, 0.19, 0, 0, 6.2832); ctx.fill(); }
    if (earR) { ctx.beginPath(); ctx.ellipse(earR[0] + 0.04, 0.20, 0.10, 0.19, 0, 0, 6.2832); ctx.fill(); }
    // ---- 眉（实测眉弓点） ----
    ctx.strokeStyle = lift(hm.hair, 34, 80, '#3a2012', 0.35);
    ctx.lineCap = 'round'; ctx.lineWidth = 0.10;
    [[107, 105, 66, 63], [336, 334, 296, 293]].forEach(function (ids) {
      var a = lv(ids[0]), b = lv(ids[1]), c = lv(ids[2]), d = lv(ids[3]);
      if (!a || !b || !c || !d) return;
      ctx.beginPath();
      ctx.moveTo(d[0], d[1] - 0.02);
      ctx.quadraticCurveTo((c[0] + b[0]) / 2, Math.min(b[1], c[1], a[1]) - 0.06, a[0], a[1] - 0.02);
      ctx.stroke();
    });
    // ---- 眼（实测眼角/上下眼睑 + 实测 EAR 开合） ----
    var open = U.clamp((hm.eye - 0.05) / 0.15, 0, 1);
    [[33, 133, 159, 145], [263, 362, 386, 374]].forEach(function (ids) {
      var o = lv(ids[0]), inn = lv(ids[1]), up = lv(ids[2]), lo = lv(ids[3]);
      if (!o || !inn || !up || !lo) return;
      var cx0 = (o[0] + inn[0]) / 2, cy0 = (o[1] + inn[1]) / 2;
      var w = Math.abs(o[0] - inn[0]) * 0.80;
      if (L.shades) {
        ctx.fillStyle = '#0e0e13';
        U.rrect(ctx, cx0 - w * 1.05, cy0 - 0.14, w * 2.1, 0.28, 0.08); ctx.fill();
        return;
      }
      if (open < 0.14) {
        ctx.strokeStyle = '#2a1710'; ctx.lineWidth = 0.06;
        ctx.beginPath(); ctx.moveTo(o[0], o[1]);
        ctx.quadraticCurveTo(cx0, (up[1] + lo[1]) / 2 + 0.05, inn[0], inn[1]); ctx.stroke();
        return;
      }
      var eh = Math.min(0.085, Math.max(0.028, Math.abs(lo[1] - up[1]) * (0.45 + 0.9 * open) + 0.008));
      ctx.save();
      ctx.beginPath(); ctx.ellipse(cx0, cy0, w, eh, 0, 0, 6.2832); ctx.fillStyle = '#f4ece4'; ctx.fill(); ctx.clip();
      ctx.fillStyle = '#4a5c74';
      ctx.beginPath(); ctx.arc(cx0 + yaw * w * 0.30, cy0, Math.min(w * 0.34, eh * 0.62), 0, 6.2832); ctx.fill();
      ctx.fillStyle = '#15100c';
      ctx.beginPath(); ctx.arc(cx0 + yaw * w * 0.30, cy0, Math.min(w * 0.17, eh * 0.32), 0, 6.2832); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = '#2a1710'; ctx.lineWidth = 0.045;
      ctx.beginPath(); ctx.moveTo(o[0], o[1]);
      ctx.quadraticCurveTo(cx0, Math.min(up[1], cy0 - eh) - 0.02, inn[0], inn[1]); ctx.stroke();
    });
    // ---- 鼻（实测鼻梁→鼻尖/鼻翼） ----
    var n6 = lv(6), n1 = lv(1), n98 = lv(98), n327 = lv(327), n2 = lv(2);
    if (n6 && n1) {
      ctx.strokeStyle = U.rgba(skinShC, 0.95); ctx.lineWidth = 0.062; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(n6[0], n6[1]); ctx.lineTo(n1[0], n1[1]); ctx.stroke();
      if (n98 && n327) {
        ctx.beginPath(); ctx.moveTo(n98[0], n98[1]);
        ctx.quadraticCurveTo((n98[0] + n327[0]) / 2, (n1[1] + 0.03), n327[0], n327[1]); ctx.stroke();
      }
      if (n2) {
        ctx.fillStyle = U.rgba(skinShC, 0.5);
        ctx.beginPath(); ctx.ellipse(n2[0], n2[1] + 0.03, 0.16, 0.05, 0, 0, 6.2832); ctx.fill();
      }
    }
    // ---- 嘴：实测嘴角(61,291)定宽、实测唇距/嘴角宽比(hm.mouth)定开合 ----
    var c61 = lv(61), c291 = lv(291), l13 = lv(13), l14 = lv(14), l17 = lv(17);
    if (c61 && c291) {
      var mx = (c61[0] + c291[0]) / 2, my = (c61[1] + c291[1]) / 2;
      var mw = Math.abs(c291[0] - c61[0]) / 2;
      // 开合换算：源实测 唇距/嘴角宽 → 本地 v 单位（ctx 已 scale(hw,hh)）
      var gapV = (hm.mouth || 0) * Math.abs(c291[0] - c61[0]) * (hm.hw / Math.max(hm.hh, 1));
      var mh = Math.min(0.17, Math.max(0, gapV * 0.92));
      if (mh < 0.028) {
        ctx.strokeStyle = '#6d3128'; ctx.lineWidth = 0.055; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(c61[0], c61[1]);
        ctx.quadraticCurveTo(mx, my + 0.035, c291[0], c291[1]); ctx.stroke();
        if (l17) {
          ctx.strokeStyle = U.rgba(skinShC, 0.8); ctx.lineWidth = 0.03;
          ctx.beginPath(); ctx.moveTo(mx - mw * 0.4, l17[1]); ctx.quadraticCurveTo(mx, l17[1] + 0.035, mx + mw * 0.4, l17[1]); ctx.stroke();
        }
      } else {
        ctx.fillStyle = '#3a1216';
        ctx.beginPath(); ctx.ellipse(mx, my + 0.01, mw * 0.92, mh, 0, 0, 6.2832); ctx.fill();
        ctx.save();
        ctx.beginPath(); ctx.ellipse(mx, my + 0.01, mw * 0.92, mh, 0, 0, 6.2832); ctx.clip();
        if (mh > 0.07) { ctx.fillStyle = '#d9d1c2'; ctx.fillRect(mx - mw, my + 0.01 - mh, mw * 2, mh * 0.52); }
        if (mh > 0.10) {
          ctx.fillStyle = '#a2454c';
          ctx.beginPath(); ctx.ellipse(mx, my + 0.01 + mh * 0.55, mw * 0.62, mh * 0.5, 0, 0, 6.2832); ctx.fill();
        }
        ctx.restore();
        ctx.strokeStyle = '#6d3128'; ctx.lineWidth = 0.04;
        ctx.beginPath(); ctx.moveTo(c61[0], c61[1]); ctx.lineTo(c291[0], c291[1]); ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawHead(ctx, k, L, m, who, shadow, t) {
    if (shadow) {
      var hms = (H.headfit && t !== undefined) ? H.headfit.model(t, k) : null;
      var cx0, cy0, hw0, hh0;
      if (hms) { cx0 = hms.cx; cy0 = hms.cy; hw0 = hms.hw; hh0 = hms.hh; }
      else if (k.face) { cx0 = k.face[4]; cy0 = k.face[5]; hw0 = k.face[6] * 0.66; hh0 = k.face[7] * 0.66; }
      else { cx0 = k.nose[0]; cy0 = k.nose[1] - m.sw * 0.1; hw0 = m.sw * 0.32; hh0 = m.sw * 0.42; }
      ctx.fillStyle = L.hair;
      ctx.beginPath(); ctx.ellipse(cx0, cy0, hw0 * 1.05, hh0 * 1.08, 0, 0, 6.2832); ctx.fill();
      var nkX = (k.shl[0] + k.shr[0]) / 2, nkY = (k.shl[1] + k.shr[1]) / 2;
      seg2(ctx, [nkX, nkY], [cx0, cy0 + hh0 * 0.6], m.sw * 0.12, m.sw * 0.11, L.hair);
      return;
    }
    var hm = (H.headfit && t !== undefined) ? H.headfit.model(t, k) : null;
    if (hm) { drawHeadMeasured(ctx, hm, k, L, m, who); return; }
    var em2 = earModel(k);
    if (em2) { drawHeadMeasured(ctx, em2, k, L, m, who); return; }
    var f = validFace(k, m);
    var cx, cy, hw, hh, yaw = 0, tilt = 0, eyeL = 1, eyeR = 1, mouth = 0, mw = 0.45;
    if (f) {
      cx = f[4]; cy = f[5]; hw = f[6] * 0.78; hh = f[7] * 0.72;
      yaw = C(f[8] * 2.2, -1, 1); tilt = C(f[9], -0.55, 0.55);
      eyeL = C(f[0] * 2.2, 0, 1); eyeR = C(f[1] * 2.2, 0, 1);
      mouth = C(f[2] * 3.2, 0, 1); mw = C(f[3], 0.2, 1);
    } else {
      var ex = (k.lear[0] + k.rear[0]) / 2, ey = (k.lear[1] + k.rear[1]) / 2;
      cx = k.nose[0] * 0.55 + ex * 0.45; cy = k.nose[1] * 0.55 + ey * 0.45 - m.sw * 0.05;
      hw = m.sw * 0.30; hh = m.sw * 0.40;
      yaw = C((k.nose[0] - ex) / (m.sw * 0.3), -1, 1);
      tilt = C(Math.atan2(k.rear[1] - k.lear[1], k.rear[0] - k.lear[0]), -0.55, 0.55);
      var back = Math.min(k.lear[2], k.rear[2]) < 0.35 && k.nose[2] < 0.35;
      if (back) { drawBackHead(ctx, cx, cy, hw, hh, L); return; }
    }
    // 颈
    var neckX = (k.shl[0] + k.shr[0]) / 2, neckY = (k.shl[1] + k.shr[1]) / 2;
    seg2(ctx, [neckX, neckY - m.sw * 0.06], [cx, cy + hh * 0.8], m.sw * 0.09, m.sw * 0.085, L.skinSh);
    ctx.save();
    ctx.translate(cx, cy); ctx.rotate(tilt * 0.6);
    var ay = Math.abs(yaw);
    // 脸形（椭圆+下颌收窄）
    ctx.fillStyle = L.skin;
    ctx.beginPath();
    ctx.moveTo(-hw, -hh * 0.15);
    ctx.bezierCurveTo(-hw, -hh * 1.05, hw, -hh * 1.05, hw, -hh * 0.15);
    ctx.bezierCurveTo(hw, hh * 0.45, hw * 0.5 + yaw * hw * 0.2, hh * 0.95, yaw * hw * 0.25, hh);
    ctx.bezierCurveTo(-hw * 0.5 + yaw * hw * 0.2, hh * 0.95, -hw, hh * 0.45, -hw, -hh * 0.15);
    ctx.closePath(); ctx.fill();
    // 侧脸阴影
    ctx.save(); ctx.clip();
    ctx.fillStyle = U.rgba(L.skinSh, 0.5);
    ctx.beginPath(); ctx.ellipse(-yaw * hw * 1.15 + (yaw >= 0 ? -hw : hw), hh * 0.1, hw * 0.42, hh, 0, 0, 6.2832); ctx.fill();
    ctx.restore();
    // 耳
    if (ay < 0.7) {
      ctx.fillStyle = L.skinSh;
      ctx.beginPath(); ctx.ellipse(-hw * 0.98, hh * 0.05, hw * 0.14, hh * 0.2, 0, 0, 6.2832); ctx.fill();
      ctx.beginPath(); ctx.ellipse(hw * 0.98, hh * 0.05, hw * 0.14, hh * 0.2, 0, 0, 6.2832); ctx.fill();
    }
    var fx = yaw * hw * 0.32;
    // 眼（数据驱动开合）
    var eo = 1 - 0.45 * ay;
    for (var s = -1; s <= 1; s += 2) {
      var exx = fx + s * hw * 0.42, eyy = -hh * 0.08;
      var open = s < 0 ? eyeL : eyeR;
      var w = hw * 0.22 * (s === (yaw > 0 ? -1 : 1) ? eo : 1);
      if (L.shades) {
        ctx.fillStyle = '#0e0e13';
        U.rrect(ctx, exx - w * 1.35, eyy - hh * 0.14, w * 2.7, hh * 0.28, w * 0.7); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.18)';
        ctx.fillRect(exx - w * 0.9, eyy - hh * 0.10, w * 0.7, hh * 0.16);
      } else if (open < 0.42) {
        ctx.strokeStyle = '#3a221a'; ctx.lineWidth = Math.max(1.2, hw * 0.06); ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(exx - w, eyy + hh * 0.02);
        ctx.quadraticCurveTo(exx, eyy + hh * 0.08, exx + w, eyy + hh * 0.02); ctx.stroke();
      } else {
        var eh = hh * 0.09 * (0.35 + 0.65 * open);
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.ellipse(exx, eyy, w, eh, 0, 0, 6.2832); ctx.fill();
        ctx.fillStyle = '#4a5c74';
        ctx.beginPath(); ctx.ellipse(exx + yaw * w * 0.3, eyy, w * 0.45, Math.min(eh, w * 0.5), 0, 0, 6.2832); ctx.fill();
        ctx.fillStyle = '#14100e';
        ctx.beginPath(); ctx.ellipse(exx + yaw * w * 0.3, eyy, w * 0.22, Math.min(eh * 0.6, w * 0.26), 0, 0, 6.2832); ctx.fill();
        ctx.strokeStyle = '#3a221a'; ctx.lineWidth = Math.max(1, hw * 0.045);
        ctx.beginPath(); ctx.moveTo(exx - w, eyy - eh * 0.4);
        ctx.quadraticCurveTo(exx, eyy - eh * 1.9, exx + w, eyy - eh * 0.4); ctx.stroke();
      }
      if (!L.shades) {
        ctx.strokeStyle = L.hairLo; ctx.lineWidth = Math.max(1.4, hw * 0.07); ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(exx - w, -hh * 0.26);
        ctx.quadraticCurveTo(exx, -hh * 0.33, exx + w, -hh * 0.25); ctx.stroke();
      }
    }
    if (L.shades) {
      ctx.strokeStyle = '#0e0e13'; ctx.lineWidth = Math.max(1.2, hw * 0.05);
      ctx.beginPath(); ctx.moveTo(fx - hw * 0.2, -hh * 0.06); ctx.lineTo(fx + hw * 0.2, -hh * 0.06); ctx.stroke();
    }
    // 鼻
    ctx.strokeStyle = L.skinSh; ctx.lineWidth = Math.max(1.2, hw * 0.055); ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(fx + yaw * hw * 0.1, -hh * 0.05);
    ctx.lineTo(fx + yaw * hw * 0.34, hh * 0.28);
    ctx.quadraticCurveTo(fx + yaw * hw * 0.1, hh * 0.34, fx - hw * 0.06, hh * 0.3);
    ctx.stroke();
    // 嘴（开合+宽度来自面部数据）
    var mx = fx + yaw * hw * 0.12, my = hh * 0.55;
    var mww = hw * (0.30 + 0.18 * mw), mh = hh * (0.03 + 0.22 * mouth);
    if (mouth < 0.1) {
      ctx.strokeStyle = '#8a3b34'; ctx.lineWidth = Math.max(1.4, hw * 0.06);
      ctx.beginPath(); ctx.moveTo(mx - mww, my);
      ctx.quadraticCurveTo(mx, my + hh * 0.05, mx + mww, my); ctx.stroke();
    } else {
      ctx.fillStyle = '#4a1518';
      ctx.beginPath(); ctx.ellipse(mx, my + mh * 0.3, mww, mh, 0, 0, 6.2832); ctx.fill();
      ctx.save(); ctx.clip();
      ctx.fillStyle = '#fff'; ctx.fillRect(mx - mww, my + mh * 0.3 - mh, mww * 2, mh * 0.7);
      ctx.fillStyle = '#c8605c';
      ctx.beginPath(); ctx.ellipse(mx, my + mh * 1.3, mww * 0.7, mh * 0.6, 0, 0, 6.2832); ctx.fill();
      ctx.restore();
    }
    // 头发
    drawHair(ctx, L, hw, hh, yaw, who);
    ctx.restore();
  }

  function drawHair(ctx, L, hw, hh, yaw, who) {
    var lk = LOOK[who] || {};
    if (lk.female && !lk.shortHair) {
      // 中分长发：头顶圆弧 + 两侧贴脸垂到胸前（不上翘）
      ctx.fillStyle = L.hair;
      ctx.beginPath();
      ctx.moveTo(-hw * 1.08, hh * 0.1);
      ctx.bezierCurveTo(-hw * 1.18, -hh * 1.2, hw * 1.18, -hh * 1.2, hw * 1.08, hh * 0.1);
      ctx.lineTo(hw * 1.12, hh * 1.6);
      ctx.quadraticCurveTo(hw * 0.95, hh * 1.95, hw * 0.72, hh * 1.9);
      ctx.lineTo(hw * 0.68, hh * 0.5);
      ctx.quadraticCurveTo(hw * 0.6, -hh * 0.3, hw * 0.3, -hh * 0.62);
      ctx.quadraticCurveTo(0, -hh * 0.8, -hw * 0.3, -hh * 0.62);
      ctx.quadraticCurveTo(-hw * 0.6, -hh * 0.3, -hw * 0.68, hh * 0.5);
      ctx.lineTo(-hw * 0.72, hh * 1.9);
      ctx.quadraticCurveTo(-hw * 0.95, hh * 1.95, -hw * 1.12, hh * 1.6);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = L.hairHi; ctx.lineWidth = Math.max(1.2, hw * 0.05);
      ctx.beginPath(); ctx.moveTo(-hw * 0.85, -hh * 0.4); ctx.quadraticCurveTo(-hw * 1.0, hh * 0.7, -hw * 0.9, hh * 1.7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(hw * 0.85, -hh * 0.4); ctx.quadraticCurveTo(hw * 1.0, hh * 0.7, hw * 0.9, hh * 1.7); ctx.stroke();
      return;
    }
    if (lk.shortHair) {
      ctx.fillStyle = L.hair;
      ctx.beginPath();
      ctx.moveTo(-hw * 1.02, -hh * 0.25);
      ctx.bezierCurveTo(-hw * 1.1, -hh * 1.15, hw * 1.1, -hh * 1.15, hw * 1.02, -hh * 0.25);
      ctx.bezierCurveTo(hw * 0.8, -hh * 0.62, hw * 0.3, -hh * 0.78, 0, -hh * 0.72);
      ctx.bezierCurveTo(-hw * 0.4, -hh * 0.78, -hw * 0.8, -hh * 0.6, -hw * 1.02, -hh * 0.25);
      ctx.closePath(); ctx.fill();
      return;
    }
    // 姜黄侧分蓬松短发（Rick）：左侧分缝、顶部向右上蓬起、鬓角贴脸
    var lift = hh * 0.30;
    ctx.fillStyle = L.hair;
    ctx.beginPath();
    ctx.moveTo(-hw * 1.02, hh * 0.05);
    ctx.bezierCurveTo(-hw * 1.1, -hh * 0.75, -hw * 0.85, -hh * 1.05 - lift * 0.3, -hw * 0.3, -hh * 1.12 - lift * 0.7);
    ctx.bezierCurveTo(hw * 0.25, -hh * 1.28 - lift, hw * 0.95, -hh * 1.1 - lift * 0.5, hw * 1.05, -hh * 0.45);
    ctx.lineTo(hw * 1.0, hh * 0.0);
    ctx.bezierCurveTo(hw * 0.88, -hh * 0.42, hw * 0.6, -hh * 0.6, hw * 0.25, -hh * 0.62);
    ctx.bezierCurveTo(-hw * 0.15, -hh * 0.68, -hw * 0.6, -hh * 0.55, -hw * 0.82, -hh * 0.28);
    ctx.bezierCurveTo(-hw * 0.92, -hh * 0.1, -hw * 0.98, hh * 0.0, -hw * 1.02, hh * 0.05);
    ctx.closePath(); ctx.fill();
    // 分缝与发流纹理
    ctx.strokeStyle = L.hairHi; ctx.lineWidth = Math.max(1.4, hw * 0.055); ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-hw * 0.55, -hh * 0.85 - lift * 0.4);
    ctx.quadraticCurveTo(hw * 0.1, -hh * 1.15 - lift * 0.8, hw * 0.75, -hh * 0.75 - lift * 0.3);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-hw * 0.75, -hh * 0.55);
    ctx.quadraticCurveTo(-hw * 0.1, -hh * 0.9, hw * 0.55, -hh * 0.62);
    ctx.stroke();
    ctx.strokeStyle = L.hairLo; ctx.lineWidth = Math.max(1, hw * 0.04);
    ctx.beginPath();
    ctx.moveTo(-hw * 0.62, -hh * 0.95 - lift * 0.3);
    ctx.quadraticCurveTo(-hw * 0.5, -hh * 0.5, -hw * 0.7, -hh * 0.2);
    ctx.stroke();
    ctx.beginPath(); ctx.moveTo(hw * 0.3, -hh * 1.0 - lift * 0.6); ctx.quadraticCurveTo(hw * 0.7, -hh * 0.8, hw * 0.85, -hh * 0.4); ctx.stroke();
  }

  function drawBackHead(ctx, cx, cy, hw, hh, L) {
    ctx.fillStyle = L.hair;
    ctx.beginPath(); ctx.ellipse(cx, cy, hw * 1.05, hh * 1.1, 0, 0, 6.2832); ctx.fill();
    if (L.female) {
      ctx.beginPath();
      ctx.moveTo(cx - hw, cy);
      ctx.bezierCurveTo(cx - hw * 1.2, cy + hh * 1.5, cx - hw * 0.8, cy + hh * 2.4, cx, cy + hh * 2.5);
      ctx.bezierCurveTo(cx + hw * 0.8, cy + hh * 2.4, cx + hw * 1.2, cy + hh * 1.5, cx + hw, cy);
      ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = L.hairHi; ctx.lineWidth = Math.max(1.2, hw * 0.05);
    ctx.beginPath(); ctx.moveTo(cx - hw * 0.5, cy - hh * 0.7); ctx.quadraticCurveTo(cx, cy - hh * 1.0, cx + hw * 0.5, cy - hh * 0.7); ctx.stroke();
  }

  /* 主绘制：k = tracks.sample 的 actor 骨架（像素坐标） */
  function draw(ctx, who, k, opt) {
    opt = opt || {};
    var L = opt.shadow ? shadowLook(who) : look(who), m = metrics(k);
    var sw = m.sw, u = sw / 80;   // 基准：肩宽80px 时线宽与原 person 一致
    ctx.save();
    if (opt.alpha !== undefined) ctx.globalAlpha = opt.alpha;

    var hipC = [(k.hipl[0] + k.hipr[0]) / 2, (k.hipl[1] + k.hipr[1]) / 2];
    var shC = [(k.shl[0] + k.shr[0]) / 2, (k.shl[1] + k.shr[1]) / 2];
    var hasUpper = Math.max(k.shl[2], k.shr[2]) >= 0.3;
    var hmHead = (H.headfit && opt.t !== undefined) ? H.headfit.model(opt.t, k) : null;
    var hasHead = !!hmHead || ((k.face || k.nose[2] >= 0.3) && k.nose[0] > 175 && k.nose[0] < 1105);
    // 遮挡/检测倒置：髋不低于肩时，按肩宽推髋位置（保守外推）
    var hipBad = hipC[1] < shC[1] + sw * 0.3;
    if (hasUpper && hipBad) {
      hipC = [shC[0] + (k.nose[0] - shC[0]) * 0.15, shC[1] + sw * 1.35];
      k = fixLower(k, shC, hipC, sw);
    }

    // ---- 腿 ----
    var legCol = (L.dress || L.bare) ? L.skin : L.pants;
    var lowCol = L.shorts ? L.skin : legCol;
    var legW = sw * (L.female ? 0.105 : 0.135) * (opt.shadow ? 1.5 : 1);
    [['hipl', 'knl', 'ankl', 'heelL', 'toeL'], ['hipr', 'knr', 'ankr', 'heelR', 'toeR']].forEach(function (names) {
      var hip = k[names[0]], kn = k[names[1]], an = k[names[2]], toe = k[names[4]];
      if (an[2] < 0.15 && kn[2] < 0.15 && hip[2] < 0.15) return;
      // 特写：髋/膝在画面外时用踝上推（保守外推，只画可见段）
      if (kn[2] < 0.25) kn = [an[0] + 8, an[1] - sw * 1.6, 0.3];
      if (hip[2] < 0.25) hip = [kn[0] + 4, kn[1] - sw * 1.6, 0.3];
      seg2(ctx, hip, kn, legW * 1.15, legW, legCol);
      seg2(ctx, kn, an, legW, legW * 0.8, lowCol);
      // 鞋：踝→脚尖方向的楔形（鞋帮高、鞋底平、鞋尖收窄）
      var dx = toe[0] - an[0], dy = toe[1] - an[1], dl = Math.hypot(dx, dy) || 1;
      if (dl < sw * 0.05) { dx = (names[0] === 'hipl' ? -1 : 1) * sw * 0.16; dy = 0; dl = Math.hypot(dx, dy); }
      var ux2 = dx / dl, uy2 = dy / dl, nx2 = -uy2, ny2 = ux2;
      var shoeL = Math.max(dl * 1.25, sw * 0.30), heelW = sw * 0.10, soleW = sw * 0.045;
      var heel = [an[0] - ux2 * shoeL * 0.18, an[1] - uy2 * shoeL * 0.18];
      var tip = [an[0] + ux2 * shoeL, an[1] + uy2 * shoeL];
      ctx.fillStyle = L.shoes;
      ctx.beginPath();
      ctx.moveTo(heel[0] + nx2 * heelW, heel[1] + ny2 * heelW);
      ctx.quadraticCurveTo(an[0] + nx2 * heelW * 1.1, an[1] + ny2 * heelW * 1.1, tip[0] + nx2 * soleW, tip[1] + ny2 * soleW);
      ctx.lineTo(tip[0] - nx2 * soleW * 0.6, tip[1] - ny2 * soleW * 0.6);
      ctx.lineTo(heel[0] - nx2 * heelW * 0.7, heel[1] - ny2 * heelW * 0.7);
      ctx.closePath(); ctx.fill();
      // 裤脚盖住鞋帮上沿
      seg2(ctx, [an[0] - ux2 * sw * 0.02, an[1] - uy2 * sw * 0.02 - sw * 0.06], an, legW * 0.85, legW * 0.8, lowCol);
    });

    // ---- 颈（锚定：头下缘 → 肩中点） ----
    var hmN = hmHead || earModel(k);
    if (hasHead && hmN) drawNeck(ctx, k, hmN, L);

    // ---- 躯干 ----
    if (hasUpper) {
    var ux = (shC[0] - hipC[0]) / m.torso, uy = (shC[1] - hipC[1]) / m.torso;
    var rx = -uy, ry = ux;
    var wSh = sw * (L.trench ? 0.5 : 0.54), wHip = m.hw * 0.58;
    function pt(base, off, up) { return [base[0] + rx * off + ux * (up || 0), base[1] + ry * off + uy * (up || 0)]; }
    // 内搭
    ctx.fillStyle = L.shirt;
    torsoPath(ctx, shC, hipC, rx, ry, ux, uy, wSh * 0.94, wHip * 0.9, sw * 0.1);
    ctx.fill();
    if (L.bare || L.dress) {
      // 无袖/连衣裙上身
      ctx.fillStyle = L.jacket;
      torsoPath(ctx, shC, hipC, rx, ry, ux, uy, wSh * 0.8, wHip, L.dress ? sw * 0.55 : sw * 0.12);
      ctx.fill();
      if (L.dress) {
        // 裙摆
        ctx.beginPath();
        var hL = pt(hipC, -wHip, 0), hR = pt(hipC, wHip, 0);
        ctx.moveTo(hL[0], hL[1]);
        ctx.lineTo(hR[0], hR[1]);
        var hemY = Math.max(k.knl[1], k.knr[1]) + sw * 0.1;
        ctx.lineTo(hipC[0] + wHip * 1.5, hemY);
        ctx.quadraticCurveTo(hipC[0], hemY + sw * 0.12, hipC[0] - wHip * 1.5, hemY);
        ctx.closePath(); ctx.fill();
      }
    } else {
      // 外套（西装/风衣/衬衫）：开襟露内搭
      var ext = L.trench ? sw * 1.05 : sw * 0.16;
      ctx.fillStyle = L.jacket;
      ctx.beginPath();
      var sLo = pt(shC, -wSh, sw * 0.06), sRo = pt(shC, wSh, sw * 0.06);
      var nkl = pt(shC, -sw * 0.16, sw * 0.1), nkr = pt(shC, sw * 0.16, sw * 0.1);
      ctx.moveTo(sLo[0], sLo[1]);
      ctx.quadraticCurveTo(nkl[0], nkl[1] - sw * 0.06, shC[0] - ux * 0, shC[1] - sw * 0.1);
      ctx.quadraticCurveTo(nkr[0], nkr[1] - sw * 0.06, sRo[0], sRo[1]);
      var bR = pt(hipC, wHip * (L.trench ? 1.25 : 1.05), -ext);
      var bL = pt(hipC, -wHip * (L.trench ? 1.25 : 1.05), -ext);
      ctx.lineTo(bR[0], bR[1]); ctx.lineTo(bL[0], bL[1]);
      ctx.closePath(); ctx.fill();
      // 开襟 V
      ctx.fillStyle = L.shirt;
      ctx.beginPath();
      ctx.moveTo(nkl[0], nkl[1]); ctx.lineTo(nkr[0], nkr[1]);
      var vB = pt(hipC, 0, L.trench ? -sw * 0.1 : sw * 0.25);
      ctx.lineTo(vB[0] + sw * 0.09, vB[1]); ctx.lineTo(vB[0] - sw * 0.09, vB[1]);
      ctx.closePath(); ctx.fill();
      // 翻领
      ctx.fillStyle = L.trench ? '#f6efdd' : L.jacketSh;
      var lapW = L.trench ? 0.52 : 0.34, lapD = L.trench ? 0.4 : 0.22;
      ctx.beginPath();
      ctx.moveTo(nkl[0], nkl[1]);
      ctx.lineTo(shC[0] - rx * sw * lapW, shC[1] - ry * sw * lapW + sw * lapD);
      ctx.lineTo(shC[0] - rx * sw * 0.12, shC[1] - ry * sw * 0.12 + sw * (lapD + 0.12));
      ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(nkr[0], nkr[1]);
      ctx.lineTo(shC[0] + rx * sw * lapW, shC[1] + ry * sw * lapW + sw * lapD);
      ctx.lineTo(shC[0] + rx * sw * 0.12, shC[1] + ry * sw * 0.12 + sw * (lapD + 0.12));
      ctx.closePath(); ctx.fill();
      if (L.vest) {
        ctx.fillStyle = L.vest;
        torsoPath(ctx, shC, hipC, rx, ry, ux, uy, wSh * 0.62, wHip * 0.8, 0);
        ctx.fill();
      }
      if (L.stripes && !opt.shadow) {
        ctx.save();
        torsoPath(ctx, shC, hipC, rx, ry, ux, uy, wSh * 0.94, wHip * 0.9, sw * 0.1);
        ctx.clip();
        ctx.strokeStyle = '#23232a'; ctx.lineWidth = sw * 0.055;
        for (var si = -4; si <= 4; si++) {
          var yy = shC[1] + si * sw * 0.16;
          ctx.beginPath(); ctx.moveTo(shC[0] - sw, yy); ctx.lineTo(shC[0] + sw, yy); ctx.stroke();
        }
        ctx.restore();
      }
      // 侧面阴影
      ctx.save();
      torsoPath(ctx, shC, hipC, rx, ry, ux, uy, wSh, wHip, ext);
      ctx.clip();
      ctx.fillStyle = U.rgba(L.jacketSh, 0.55);
      ctx.beginPath();
      ctx.moveTo(shC[0] + rx * wSh * 0.35, shC[1] + ry * wSh * 0.35);
      ctx.lineTo(shC[0] + rx * wSh * 1.1, shC[1] + ry * wSh * 1.1);
      ctx.lineTo(hipC[0] + rx * wHip * 1.3, hipC[1] + ry * wHip * 1.3 + ext);
      ctx.lineTo(hipC[0] + rx * wHip * 0.25, hipC[1] + ry * wHip * 0.25 + ext);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }

    } // end hasUpper torso

    // ---- 手臂 ----
    if (hasUpper) {
    var sleeveCol = (L.bare || L.dress) ? L.skin : L.jacket;
    var foreCol = (L.bare || L.dress || L.vest) ? L.skin : (L.trench ? L.jacket : L.jacket);
    var armW = sw * 0.115 * (opt.shadow ? 1.6 : 1);
    [['shl', 'ell', 'wrl', 0], ['shr', 'elr', 'wrr', 1]].forEach(function (names) {
      var sh = k[names[0]], el = k[names[1]], wr = k[names[2]];
      var hd = null;
      for (var i = 0; i < k.hands.length; i++) if (k.hands[i].side === names[3]) hd = k.hands[i];
      if (sh[2] < 0.2 && el[2] < 0.2 && wr[2] < 0.2) return;
      seg2(ctx, sh, el, armW * 1.2, armW, sleeveCol);
      seg2(ctx, el, wr, armW, armW * 0.78, L.vest ? L.skin : foreCol);
      if (L.stripes && !opt.shadow) {
        // 条纹长袖
        ctx.save();
        ctx.strokeStyle = '#23232a'; ctx.lineWidth = sw * 0.05; ctx.lineCap = 'butt';
        var dx = wr[0] - sh[0], dy = wr[1] - sh[1], dl = Math.hypot(dx, dy) || 1;
        var nx = -dy / dl, ny = dx / dl;
        for (var t = 0.15; t < 1; t += 0.18) {
          var px = sh[0] + dx * t, py = sh[1] + dy * t;
          ctx.beginPath(); ctx.moveTo(px - nx * armW, py - ny * armW); ctx.lineTo(px + nx * armW, py + ny * armW); ctx.stroke();
        }
        ctx.restore();
      }
      drawHand(ctx, wr, el, hd, L.skin, sw * 0.085);
    });

    } // end hasUpper arms

    // ---- 头 ----
    if (hasHead) drawHead(ctx, k, L, m, who, opt.shadow, opt.t);
    ctx.restore();
  }

  function torsoPath(ctx, shC, hipC, rx, ry, ux, uy, wSh, wHip, ext) {
    ctx.beginPath();
    ctx.moveTo(shC[0] - rx * wSh, shC[1] - ry * wSh);
    ctx.quadraticCurveTo(shC[0] + ux * sw0(shC, hipC), shC[1] + uy * sw0(shC, hipC), shC[0] + rx * wSh, shC[1] + ry * wSh);
    ctx.lineTo(hipC[0] + rx * wHip - ux * ext, hipC[1] + ry * wHip - uy * ext);
    ctx.lineTo(hipC[0] - rx * wHip - ux * ext, hipC[1] - ry * wHip - uy * ext);
    ctx.closePath();
  }
  function sw0(shC, hipC) { return Math.hypot(shC[0] - hipC[0], shC[1] - hipC[1]) * 0.12; }

  function shadowLook(who) {
    var L = look(who), o = {}, k;
    for (k in L) o[k] = (typeof L[k] === 'string') ? '#16161d' : L[k];
    return o;
  }

  /* 髋部外推后，下肢保持相对形状整体平移 */
  function fixLower(k, shC, hipC, sw) {
    var o = {}, key;
    for (key in k) o[key] = k[key];
    var oldHip = [(k.hipl[0] + k.hipr[0]) / 2, (k.hipl[1] + k.hipr[1]) / 2];
    var dx = hipC[0] - oldHip[0], dy = hipC[1] - oldHip[1];
    ['hipl', 'hipr', 'knl', 'knr', 'ankl', 'ankr', 'heelL', 'heelR', 'toeL', 'toeR'].forEach(function (n) {
      o[n] = [k[n][0] + dx, k[n][1] + dy, Math.min(k[n][2], 0.35)];
    });
    return o;
  }

  H.figure = { draw: draw, look: look, metrics: metrics };
})(typeof window !== 'undefined' ? window : globalThis);
