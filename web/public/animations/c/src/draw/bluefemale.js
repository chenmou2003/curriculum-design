/* 专用局部入口：仅 #109 (172.646-173.046) 与 #112 (174.879-175.513) 的蓝砖墙前金发女性近景。
 * 数据 tools/blue_female.json 由真实用户授权源 PTS 帧实测（墙缝行、蓝光深浅、发/肤/吊带色）。
 * 运行时纯矢量路径与数值插值，不嵌视频/位图/Base64，不改全局 headfit 或任何其它镜头。 */
(function (global) {
  'use strict';
  var H = global.Heji || (global.Heji = {});
  var OX = 160;
  function rgb(hex) {
    var n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function mix(a, b, f) {
    var A = rgb(a), B = rgb(b);
    return 'rgb(' + [0,1,2].map(function (i) { return Math.round(A[i] + (B[i] - A[i]) * f); }).join(',') + ')';
  }
  function rgba(hex, a) {
    var c = rgb(hex); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')';
  }
  function data() { return H.poseOverrides && H.poseOverrides.bluefemale; }
  function sample(t) {
    var d = data(); if (!d || !d.frames || !d.frames.length) return d;
    var F = d.frames, i = 0;
    while (i < F.length - 1 && F[i + 1].t <= t) i++;
    var a = F[i], b = F[Math.min(i + 1, F.length - 1)];
    var f = b.t > a.t ? Math.max(0, Math.min(1, (t - a.t) / (b.t - a.t))) : 0;
    return {
      t: t,
      wl: [0,1,2].map(function (k) { return a.wl[k] + (b.wl[k] - a.wl[k]) * f; }),
      wr: [0,1,2].map(function (k) { return a.wr[k] + (b.wr[k] - a.wr[k]) * f; }),
      rows: a.rows.map(function (v, k) { var w = (b.rows[k] === undefined ? v : b.rows[k]); return v + (w - v) * f; })
    };
  }
  /* 蓝砖墙：实测行距/横缝位置 + 逐帧实测蓝光深浅、右侧暗化，粗糙砖块纹理用确定性矢量短斑（非位图） */
  function drawBlueWall(ctx, sh, t, s) {
    var cfg = (data() && data()[String(sh.n)]) || { rows: [64,151,247,332], ch: 88, bw: 190 };
    var rows = (s && s.rows && s.rows.length >= 4) ? s.rows : cfg.rows;
    var wl = s ? s.wl : [47,64,119], wr = s ? s.wr : [38,41,62];
    function col(x, y, k) {
      var f = Math.max(0, Math.min(1, x / 960));
      var top = Math.max(0, Math.min(1, 1 - y / 720));
      var v = wl[k] * (1 - f) + wr[k] * f;
      return Math.max(0, Math.min(255, Math.round(v * (0.86 + 0.22 * top))));
    }
    var g = ctx.createLinearGradient(0, 0, 960, 0);
    g.addColorStop(0, 'rgb(' + col(0, 200, 0) + ',' + col(0,200,1) + ',' + col(0,200,2) + ')');
    g.addColorStop(1, 'rgb(' + col(960, 200, 0) + ',' + col(960,200,1) + ',' + col(960,200,2) + ')');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 960, 720);
    // 横缝：每行亮蓝灰砂浆 + 上方砖体暗边（实测 ~90px 砖高，#109 约 88px，#112 约 122px）
    var i, y, bw = cfg.bw, ch = cfg.ch;
    for (i = -1; i < 9; i++) {
      y = (i < rows.length && isFinite(rows[i])) ? rows[i] : rows[rows.length - 1] + (i - rows.length + 1) * ch;
      if (y < -40 || y > 760) continue;
      var mg = ctx.createLinearGradient(0, y - 7, 0, y + 9);
      mg.addColorStop(0, rgba('#5d7ac2', 0));
      mg.addColorStop(0.45, rgba('#7693d8', 0.36));
      mg.addColorStop(1, rgba('#0c1738', 0));
      ctx.fillStyle = mg; ctx.fillRect(0, y - 7, 960, 16);
      ctx.strokeStyle = rgba('#0d1a3c', 0.42); ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(0, y + 5); ctx.lineTo(960, y + 5); ctx.stroke();
      // 竖缝（交错半砖）
      var off = (i % 2) * bw * 0.5;
      ctx.strokeStyle = rgba('#111e45', 0.34); ctx.lineWidth = 2.0;
      for (var x = off - bw; x < 960 + bw; x += bw) {
        ctx.beginPath(); ctx.moveTo(x, y - ch + 5); ctx.lineTo(x, y + 4); ctx.stroke();
      }
      // 砖面斑驳（确定性伪随机，保留蓝砖粗粝质感，非逐像素复制）
      var y0 = y - ch + 7;
      for (var c = -1; c < Math.ceil(960 / bw) + 1; c++) {
        var bx = c * bw + off;
        for (var q = 0; q < 7; q++) {
          var h = ((i + 11) * 73 + (c + 7) * 37 + q * 19) % 97;
          var sx = bx + 10 + (h * 23) % Math.max(20, bw - 24);
          var sy = y0 + (h * 31) % Math.max(12, ch - 18);
          var sw = 8 + (h % 19), shh = 4 + (h % 9);
          ctx.fillStyle = (h % 3 === 0) ? rgba('#0a1534', 0.22) : rgba('#6f8fd8', 0.13);
          ctx.fillRect(sx, sy, sw, shh);
        }
      }
    }
    // 右侧暗角与顶部蓝光方向
    var vg = ctx.createRadialGradient(240, 90, 40, 520, 360, 860);
    vg.addColorStop(0, 'rgba(72,118,220,0.16)');
    vg.addColorStop(0.6, 'rgba(10,18,45,0.0)');
    vg.addColorStop(1, 'rgba(3,6,20,0.52)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, 960, 720);
  }
  function curve(ctx, pts, close) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length - 1; i++) {
      var mx = (pts[i][0] + pts[i+1][0]) / 2, my = (pts[i][1] + pts[i+1][1]) / 2;
      ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
    }
    ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
    if (close) ctx.closePath();
  }
  /* 侧分金发 women：后发、浅色吊带、肩臂、颈、脸、侧分刘海/发丝、五官、阴影蓝光 */
  function drawWoman(ctx, sh, t) {
    var is109 = sh.n === 109;
    // 镜内相对运动（真实源 PTS 可见：#109 头肩略向右下移动 + 下颌微抬；#112 头肩微右移）
    var u = is109 ? (t - 172.646) / 0.4 : (t - 174.879) / 0.634;
    u = Math.max(0, Math.min(1, u));
    var P = data().palette;
    var skin = P.skin, skinSh = P.skinSh, hair = P.hairBase, hairHi = P.hairHi, hairLo = P.hairLo;
    var dress = P.camisole, dressSh = P.camisoleSh;
    var hx = is109 ? (460 + 28 * u) : (522 + 8 * u);
    var hy = is109 ? (278 + 14 * u) : (320 + 6 * u);
    // #109 源帧实测：172.646 头偏左露齿笑→172.9 头向右下偏、笑收窄（眼神/嘴随 u 连续变化）
    var headTurn = is109 ? (0.10 + 0.16 * u) : (0.04 + 0.02 * Math.sin(u * 2));
    var smile = 0;
    var ang = is109 ? (0.24 - 0.05 * u) : (0.03 + 0.02 * u);
    var hw = is109 ? 118 : 178, hh = is109 ? 148 : 222;
    // ---------- 后侧长发（右侧垂下，左额侧分刘海） ----------
    ctx.save();
    ctx.fillStyle = mix(hairLo, hair, 0.45);
    curve(ctx, is109 ? [
      [hx+22, hy-hh*0.95],[hx+95, hy-hh*0.72],[hx+132, hy-hh*0.15],
      [hx+155, hy+hh*0.68],[hx+135, hy+hh*0.90],[hx+100, hy+hh*0.85],
      [hx+90, hy+hh*0.32],[hx+40, hy-hh*0.3]
    ] : [
      [hx+30, hy-hh*0.92],[hx+135, hy-hh*0.68],[hx+205, hy-hh*0.08],
      [hx+205, hy+hh*0.50],[hx+178, hy+hh*0.66],[hx+165, hy+hh*0.36],
      [hx+120, hy-hh*0.25]
    ], true); ctx.fill();
    // ---------- 躯干/肩臂连体（全幅延伸出画面，无蓝缝/无悬空肩） ----------
    var shY = is109 ? 440 : 548;
    ctx.fillStyle = skin;
    if (is109) {
      // 左肩--左肘--左腰与躯干连成一体：先用整块宽躯干铺底，再画叉腰手臂
      ctx.beginPath();
      ctx.moveTo(-120, 720); ctx.lineTo(-120, shY+180);
      ctx.quadraticCurveTo(hx-140, shY-10, hx-54, hy+hh*0.58);
      ctx.quadraticCurveTo(hx, hy+hh*0.78, hx+54, hy+hh*0.58);
      ctx.quadraticCurveTo(hx+180, shY-20, hx+260, shY+180);
      ctx.lineTo(hx+300, 720); ctx.closePath(); ctx.fill();
      // 左臂叉腰（连续宽带，从肩到肘再到下缘）
      curve(ctx, [
        [hx-54, hy+hh*0.58],[hx-140, shY+10],[-120, shY+150],[-120, shY+265],
        [hx-165, shY+210],[hx-105, shY+130],[hx-82, shY+150]
      ], true); ctx.fill();
      // 叉腰阴影凹口（左臂与躯干之间）
      ctx.fillStyle = rgba('#11224c', 0.58);
      curve(ctx, [[hx-165, shY+210],[hx-105, shY+130],[hx-82, shY+155],[hx-140, shY+260]], true); ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(-140, 720); ctx.lineTo(-140, shY+120);
      ctx.quadraticCurveTo(hx-220, shY-10, hx-70, hy+hh*0.58);
      ctx.quadraticCurveTo(hx, hy+hh*0.80, hx+70, hy+hh*0.58);
      ctx.quadraticCurveTo(hx+220, shY-10, hx+320, shY+120);
      ctx.lineTo(1100, 720); ctx.closePath(); ctx.fill();
    }
    // 颈部（上端嵌进下颌，下端埋入胸口，无蓝缝）
    ctx.fillStyle = skin;
    curve(ctx, [
      [hx-40, hy+hh*0.52],[hx+48, hy+hh*0.50],[hx+72, shY+46],
      [hx+12, shY+82],[hx-54, shY+38]
    ], true); ctx.fill();
    ctx.fillStyle = rgba(skinSh, 0.42);
    curve(ctx, [[hx+22, hy+hh*0.55],[hx+52, hy+hh*0.50],[hx+72, shY+46],[hx+34, shY+52]], true); ctx.fill();
    // ---------- 浅色吊带上衣：深 V 领 + 双细肩带 + 胸前褶皱，非白块 ----------
    ctx.fillStyle = dress;
    var topY = is109 ? 440 : 548;
    if (is109) {
      curve(ctx, [
        [hx-88, topY-6],[hx-66, topY+8],[hx-12, topY+162],[hx+22, topY+18],
        [hx+84, topY-6],[hx+118, topY+8],[hx+150, 720],[hx-132, 720],[hx-112, topY+10]
      ], true); ctx.fill();
    } else {
      curve(ctx, [
        [hx-112, topY-10],[hx-82, topY+8],[hx-2, topY+172],[hx+76, topY+8],
        [hx+110, topY-8],[hx+148, topY+18],[hx+175, 720],[hx-160, 720],[hx-140, topY+14]
      ], true); ctx.fill();
    }
    // 领口阴影与褶皱线
    ctx.strokeStyle = rgba(dressSh, 0.72); ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(hx-80, topY+6); ctx.quadraticCurveTo(hx-46, topY+100, hx-12, topY+162); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(hx+104, topY-4); ctx.quadraticCurveTo(hx+50, topY+100, hx-2, topY+172); ctx.stroke();
    ctx.strokeStyle = rgba(dressSh, 0.35); ctx.lineWidth = 1.8;
    for (var f = 0; f < 3; f++) {
      ctx.beginPath(); ctx.moveTo(hx-70 + f*55, topY+190 + f*14);
      ctx.quadraticCurveTo(hx-50 + f*55, topY+240 + f*14, hx-38 + f*55, 720); ctx.stroke();
    }
    // 细项链
    ctx.strokeStyle = rgba('#51372d', 0.6); ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(hx-32, shY+42); ctx.quadraticCurveTo(hx+10, shY+90, hx+56, shY+40); ctx.stroke();
    // ---------- 脸（椭圆下颌 + 侧转，实测比例） ----------
    ctx.save();
    ctx.translate(hx, hy); ctx.rotate(ang);
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.moveTo(-hw*0.86, -hh*0.28);
    ctx.bezierCurveTo(-hw*0.94, hh*0.20, -hw*0.58, hh*0.86, 0, hh*0.94);
    ctx.bezierCurveTo(hw*0.56, hh*0.88, hw*0.92, hh*0.22, hw*0.84, -hh*0.30);
    ctx.bezierCurveTo(hw*0.74, -hh*0.84, -hw*0.74, -hh*0.84, -hw*0.86, -hh*0.28);
    ctx.closePath(); ctx.fill();
    // 右侧蓝光脸影（源片右脸偏暗蓝、左脸受暖光）
    ctx.save(); ctx.clip();
    var fg = ctx.createLinearGradient(-hw, 0, hw, 0);
    fg.addColorStop(0, 'rgba(255,210,170,0.14)');
    fg.addColorStop(0.44, 'rgba(40,40,90,0)');
    fg.addColorStop(1, 'rgba(18,26,66,0.52)');
    ctx.fillStyle = fg; ctx.fillRect(-hw, -hh, hw*2, hh*2);
    ctx.restore();
    // 右耳
    ctx.fillStyle = skinSh;
    ctx.beginPath(); ctx.ellipse(hw*(0.86 + headTurn*0.14), hh*0.10, hw*0.10, hh*0.16, 0.1, 0, 6.2832); ctx.fill();
    // ---------- 侧分金发（左侧短刘海 + 头顶分缝 + 右侧长发丝方向） ----------
    ctx.fillStyle = hair;
    ctx.beginPath();
    ctx.moveTo(-hw*0.90, -hh*0.26);
    ctx.bezierCurveTo(-hw*0.96, -hh*0.84, -hw*0.42, -hh*1.02, hw*0.08, -hh*0.98);
    ctx.bezierCurveTo(hw*0.62, -hh*0.98, hw*0.94, -hh*0.62, hw*0.88, -hh*0.16);
    ctx.bezierCurveTo(hw*0.72, -hh*0.34, hw*0.50, -hh*0.46, hw*0.24, -hh*0.46);
    // 侧分线：左额斜刘海，露出额头右半
    ctx.bezierCurveTo(-hw*0.24, -hh*0.40, -hw*0.56, -hh*0.28, -hw*0.76, -hh*0.06);
    ctx.bezierCurveTo(-hw*0.86, -hh*0.04, -hw*0.92, -hh*0.12, -hw*0.90, -hh*0.26);
    ctx.closePath(); ctx.fill();
    // 发丝高光（从头顶分缝向右下弧线，与源一致）
    ctx.strokeStyle = rgba(hairHi, 0.62); ctx.lineWidth = 3.2; ctx.lineCap = 'round';
    for (var r = 0; r < 5; r++) {
      ctx.beginPath();
      ctx.moveTo(-hw*0.18 + r*hw*0.06, -hh*0.94 + r*7);
      ctx.quadraticCurveTo(hw*0.35 + r*hw*0.07, -hh*0.78 + r*9, hw*0.75 + r*hw*0.05, -hh*0.28 + r*14);
      ctx.stroke();
    }
    ctx.strokeStyle = rgba(hairLo, 0.38); ctx.lineWidth = 2;
    for (var r2 = 0; r2 < 3; r2++) {
      ctx.beginPath();
      ctx.moveTo(-hw*0.70, -hh*0.30 + r2*9);
      ctx.quadraticCurveTo(-hw*0.42, -hh*0.52 + r2*6, -hw*0.10, -hh*0.44 + r2*4);
      ctx.stroke();
    }
    // ---------- 五官：贴源位置、不凸眼 ----------
    var ex = is109 ? -hw*0.02 : (-hw*0.06 + headTurn * hw * 0.35), ey = -hh*0.06;
    // 眉（细弧）
    ctx.strokeStyle = '#5c4638'; ctx.lineWidth = 3.6;
    ctx.beginPath(); ctx.moveTo(ex-hw*0.42, ey-hh*0.20); ctx.quadraticCurveTo(ex-hw*0.24, ey-hh*0.27, ex-hw*0.08, ey-hh*0.20); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ex+hw*0.10, ey-hh*0.21); ctx.quadraticCurveTo(ex+hw*0.28, ey-hh*0.27, ex+hw*0.44, ey-hh*0.19); ctx.stroke();
    // 眼：扁椭圆眼白 + 虹膜 + 上睑线（高度约 0.07hh，非凸眼）
    function eye(cx, cy, w, squint) {
      ctx.save();
      ctx.fillStyle = '#eee6dd';
      ctx.beginPath(); ctx.ellipse(cx, cy, w, Math.max(0.014, hh*(0.042 - (squint||0))), 0, 0, 6.2832); ctx.fill();
      ctx.fillStyle = '#3d3a4e';
      ctx.beginPath(); ctx.arc(cx + w*0.05, cy, hh*0.038, 0, 6.2832); ctx.fill();
      ctx.fillStyle = '#15121c';
      ctx.beginPath(); ctx.arc(cx + w*0.05, cy, hh*0.019, 0, 6.2832); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(cx - w*0.08, cy - hh*0.012, hh*0.011, 0, 6.2832); ctx.fill();
      ctx.strokeStyle = '#2b1e1c'; ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.moveTo(cx-w*1.04, cy-hh*0.01); ctx.quadraticCurveTo(cx, cy-hh*0.075, cx+w*1.04, cy-hh*0.01); ctx.stroke();
      ctx.restore();
    }
    eye(ex - hw*0.25, ey + headTurn * hh * 0.05, hw*0.17);
    eye(ex + hw*0.27, ey - hh*0.01 + headTurn * hh * 0.03, hw*0.16);
    // 鼻梁与鼻尖（细线 + 小阴影）
    ctx.strokeStyle = rgba(skinSh, 0.75); ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(ex + hw*0.02, ey + hh*0.02);
    ctx.quadraticCurveTo(ex - hw*0.03, ey + hh*0.19, ex - hw*0.01, ey + hh*0.26); ctx.stroke();
    ctx.fillStyle = rgba(skinSh, 0.45);
    ctx.beginPath(); ctx.ellipse(ex + hw*0.02, ey + hh*0.27, hw*0.08, hh*0.022, 0, 0, 6.2832); ctx.fill();
    // 嘴（#109 微笑露齿；#112 闭口浅笑）
    var my = ey + hh*0.46, mx = ex + hw*0.03, mw = hw*0.22;
    ctx.fillStyle = '#9a4d55';
    if (is109) {
      ctx.beginPath(); ctx.moveTo(mx-mw, my); ctx.quadraticCurveTo(mx, my-hh*0.02, mx+mw, my-hh*0.01);
      ctx.quadraticCurveTo(mx, my+hh*0.15, mx-mw, my); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#e6ded4';
      ctx.beginPath(); ctx.moveTo(mx-mw*0.78, my+hh*0.01); ctx.quadraticCurveTo(mx, my+hh*0.05, mx+mw*0.78, my+hh*0.01);
      ctx.quadraticCurveTo(mx, my+hh*0.07, mx-mw*0.78, my+hh*0.01); ctx.fill();
    } else {
      ctx.beginPath(); ctx.moveTo(mx-mw, my); ctx.quadraticCurveTo(mx, my+hh*0.075, mx+mw, my-hh*0.005);
      ctx.quadraticCurveTo(mx, my+hh*0.025, mx-mw, my); ctx.fill();
      ctx.strokeStyle = '#7a3840'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(mx-mw, my); ctx.quadraticCurveTo(mx, my+hh*0.055, mx+mw, my-hh*0.005); ctx.stroke();
    }
    ctx.restore();
    // 右侧冷蓝光统一压色（源片右脸/右肩蓝影，左脸暖光）
    ctx.save();
    ctx.beginPath(); ctx.rect(160, 0, 960, 720); ctx.clip();
    var side = ctx.createLinearGradient(hx - hw, 0, hx + hw * 2.1, 0);
    side.addColorStop(0, 'rgba(255,190,145,0.08)');
    side.addColorStop(0.38, 'rgba(30,45,110,0)');
    side.addColorStop(0.50, 'rgba(22,34,92,' + (0.18 + headTurn * 0.3).toFixed(3) + ')');
    side.addColorStop(0.62, 'rgba(18,30,80,0.30)');
    side.addColorStop(1, 'rgba(12,22,66,0.46)');
    ctx.fillStyle = side; ctx.fillRect(160, 0, 960, 720);
    ctx.restore();
    ctx.restore(); // match drawWoman outer save (hair + body)
  }
  function draw(ctx, sh, t) {
    var s = sample(t);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.save();
    ctx.beginPath(); ctx.rect(160, 0, 960, 720); ctx.clip();
    ctx.translate(OX, 0);
    drawBlueWall(ctx, sh, t, s);
    drawWoman(ctx, sh, t);
    ctx.restore();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, 160, 720); ctx.fillRect(1120, 0, 160, 720);
    return sh;
  }
  H.blueFemale = { draw: draw, sample: sample };
})(typeof window !== 'undefined' ? window : globalThis);
