/* Shot #9 (7.913–8.746s) 独立源帧场景/人物矢量绘制。
 * 数据：tools/extract/shot9.json（真实 PTS 源帧实测，960x720 有效画面坐标）。
 * 背景：蓝砖拱廊三道透视拱 + 暖光洞内 + 右上街灯；人物：约 40% 画高、中偏左行走的
 *       米白长风衣+黑高领+黑裤+黑鞋，头身比/手臂/步态按源帧锚点插值。
 * 只接管 #9，不改其它镜头、音轨、时钟或共享通道；运行时纯矢量，无位图。 */
(function (global) {
  'use strict';
  var H = global.Heji = global.Heji || {};
  var OX = 160, SW = 960, SH = 720;
  function data() { return H.poseOverrides && H.poseOverrides.shot9; }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function rgb(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
  function css(c, a) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + (a === undefined ? 1 : a) + ')'; }
  function mix(a, b, f) { return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]; }
  function sh(c, k) { return [Math.min(255, c[0] * k), Math.min(255, c[1] * k), Math.min(255, c[2] * k)]; }

  function sample(t) {
    var d = data(); if (!d) return null;
    var F = d.frames, n = F.length, i = 0;
    if (t <= F[0].t) i = 0; else if (t >= F[n - 1].t) i = n - 2;
    else { while (i < n - 2 && F[i + 1].t <= t) i++; }
    var a = F[i], b = F[i + 1], f = clamp((t - a.t) / Math.max(1e-6, b.t - a.t), 0, 1);
    var pose = {}, keys = Object.keys(a.pose);
    for (var j = 0; j < keys.length; j++) {
      var p = a.pose[keys[j]], q = b.pose[keys[j]];
      pose[keys[j]] = [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f];
    }
    var ha = a.head, hb = b.head;
    var head = { cx: ha.cx + (hb.cx - ha.cx) * f, cy: ha.cy + (hb.cy - ha.cy) * f,
      rx: ha.rx + (hb.rx - ha.rx) * f, ry: ha.ry + (hb.ry - ha.ry) * f,
      tilt: ha.tilt + (hb.tilt - ha.tilt) * f };
    return { pose: pose, head: head, cam: (a.cam || 0) + ((b.cam || 0) - (a.cam || 0)) * f };
  }

  function poly(ctx, pts, close) {
    if (!pts || !pts.length) return;
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    if (close) ctx.closePath();
  }
  /* 圆角折线：按关节中点做二次贝塞尔，避免生硬折角 */
  function limb(ctx, pts, width, col) {
    if (pts.length < 2) return;
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = col; ctx.lineWidth = width;
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length - 1; i++) {
      var mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2;
      ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
    }
    ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
    ctx.stroke(); ctx.restore();
  }

  function archPath(ctx, a) {
    var cx = a.cx + OX, hw = a.w / 2, hh = Math.max(6, a.spring - a.top);
    ctx.beginPath();
    ctx.moveTo(cx - hw, a.floor + 2); ctx.lineTo(cx - hw, a.spring);
    ctx.ellipse(cx, a.spring, hw, hh, 0, Math.PI, 0, false);
    ctx.lineTo(cx + hw, a.floor + 2); ctx.closePath();
  }
  function drawArch(ctx, a, warm, rim) {
    var cx = a.cx + OX, hw = a.w / 2;
    ctx.save(); archPath(ctx, a); ctx.clip();
    var g = ctx.createLinearGradient(0, a.top, 0, a.floor);
    g.addColorStop(0, 'rgba(6,9,26,0.98)');
    g.addColorStop(0.28, 'rgba(6,9,28,0.90)');
    g.addColorStop(0.62, css(mix(warm, [28, 20, 26], 0.55)));
    g.addColorStop(0.86, css(warm));
    g.addColorStop(1, css(mix(warm, [255, 220, 165], 0.48)));
    ctx.fillStyle = g; ctx.fillRect(cx - hw - 2, a.top - 4, a.w + 4, a.floor - a.top + 8);
    // 洞内远暖砖与暗边
    var side = ctx.createLinearGradient(cx - hw, 0, cx + hw, 0);
    side.addColorStop(0, 'rgba(3,5,16,0.72)'); side.addColorStop(0.22, 'rgba(3,5,16,0)');
    side.addColorStop(0.78, 'rgba(3,5,16,0)'); side.addColorStop(1, 'rgba(3,5,16,0.62)');
    ctx.fillStyle = side; ctx.fillRect(cx - hw, a.top, a.w, a.floor - a.top + 4);
    ctx.strokeStyle = 'rgba(240,190,130,0.22)'; ctx.lineWidth = 1;
    for (var y = a.top + 70; y < a.floor - 20; y += 16) {
      ctx.beginPath(); ctx.moveTo(cx - hw, y); ctx.lineTo(cx + hw, y); ctx.stroke();
    }
    // 亮石阶沿
    var sh2 = Math.max(5, 0.05 * a.w);
    var sill = ctx.createLinearGradient(0, a.floor - sh2, 0, a.floor + sh2);
    sill.addColorStop(0, 'rgba(225,232,248,0.92)'); sill.addColorStop(0.6, 'rgba(155,168,202,0.85)');
    sill.addColorStop(1, 'rgba(24,30,52,0.9)');
    ctx.fillStyle = sill; ctx.fillRect(cx - hw, a.floor - sh2, a.w, sh2 * 1.6);
    ctx.restore();
    // 拱券复层：外深内亮（透视厚度）
    archPath(ctx, a); ctx.strokeStyle = 'rgba(6,8,22,0.85)'; ctx.lineWidth = a.rim + 4; ctx.stroke();
    archPath(ctx, a); ctx.strokeStyle = css(mix(rim, [10, 14, 32], 0.28), 0.95); ctx.lineWidth = a.rim + 3; ctx.stroke();
    ctx.save(); archPath(ctx, a); ctx.clip();
    ctx.strokeStyle = 'rgba(212,224,248,0.7)'; ctx.lineWidth = 2; ctx.beginPath();
    var cx2 = a.cx + OX, hw2 = a.w / 2;
    ctx.ellipse(cx2 - hw2 * 0.5, a.spring, hw2 * 0.55, Math.max(6, a.spring - a.top), 0, Math.PI * 1.05, Math.PI * 1.55, false);
    ctx.stroke(); ctx.restore();
    archPath(ctx, a); ctx.strokeStyle = 'rgba(8,10,26,0.45)'; ctx.lineWidth = 2; ctx.stroke();
  }

  function drawBackground(ctx, d, cam) {
    var wall = rgb(d.wall), warm = rgb(d.warm), rim = rgb(d.rim);
    var hy = d.horizon ? d.horizon[0] : 482;
    ctx.save(); ctx.beginPath(); ctx.rect(OX, 0, SW, SH); ctx.clip();
    ctx.translate(cam, 0);
    // 蓝砖墙基调（上亮下暗）
    var wg = ctx.createLinearGradient(0, 0, 0, SH);
    wg.addColorStop(0, css(sh(wall, 1.05))); wg.addColorStop(0.55, css(wall)); wg.addColorStop(1, css(sh(wall, 0.48)));
    ctx.fillStyle = wg; ctx.fillRect(OX - 40, 0, SW + 80, SH);
    // 砖缝：细横密缝+错缝，随高度微缩
    var y = 0, row = 0;
    while (y < SH) {
      var dy = 10.5 + row * 0.10, bw = 52 + row * 0.28, off = (row % 2) * bw * 0.5;
      ctx.strokeStyle = 'rgba(8,12,30,0.34)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(OX - 40, y + 0.5); ctx.lineTo(OX + SW + 40, y + 0.5); ctx.stroke();
      ctx.beginPath();
      for (var x = OX - 40 - off; x < OX + SW + 40; x += bw) { ctx.moveTo(x, y); ctx.lineTo(x, y + dy); }
      ctx.stroke();
      y += dy; row++;
    }
    // 顶部暗檐 + 右上暖灯晕
    var tg = ctx.createLinearGradient(0, 0, 0, 110);
    tg.addColorStop(0, 'rgba(3,6,20,0.62)'); tg.addColorStop(1, 'rgba(3,6,20,0)');
    ctx.fillStyle = tg; ctx.fillRect(OX - 40, 0, SW + 80, 110);
    var glow = ctx.createRadialGradient(OX + 925, 170, 10, OX + 925, 170, 230);
    glow.addColorStop(0, 'rgba(255,190,120,0.30)'); glow.addColorStop(0.45, 'rgba(155,120,150,0.14)'); glow.addColorStop(1, 'rgba(100,100,160,0)');
    ctx.fillStyle = glow; ctx.fillRect(OX + 650, 0, 310, 420);
    // 拱洞（远小近大）
    var list = d.arches.slice().sort(function (p, q) { return p.w - q.w; });
    list.forEach(function (a) { drawArch(ctx, a, warm, rim); });
    // 地面：墙脚→前景，左下深蓝暗带+洞口暖色倒影
    var fg = ctx.createLinearGradient(0, hy, 0, SH);
    fg.addColorStop(0, 'rgba(22,27,48,0.98)'); fg.addColorStop(0.32, 'rgba(30,34,56,0.96)');
    fg.addColorStop(0.62, 'rgba(52,54,72,0.92)'); fg.addColorStop(1, 'rgba(8,10,22,0.98)');
    ctx.fillStyle = fg; ctx.fillRect(OX - 40, hy, SW + 80, SH - hy);
    list.forEach(function (a) {
      ctx.save(); ctx.translate(a.cx + OX, a.floor + 20); ctx.scale(1, 0.21);
      var pg = ctx.createRadialGradient(0, 0, 4, 0, 0, a.w * 1.05);
      pg.addColorStop(0, 'rgba(255,208,150,0.42)'); pg.addColorStop(1, 'rgba(255,190,130,0)');
      ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(0, 0, a.w * 1.05, 0, 6.2832); ctx.fill(); ctx.restore();
    });
    // 墙脚与地面分界暗线
    ctx.strokeStyle = 'rgba(6,9,24,0.7)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(OX - 40, hy + 1); ctx.lineTo(OX + SW + 40, hy + 1); ctx.stroke();
    // 右上街灯杆与灯泡
    var L = d.lamps[0];
    ctx.strokeStyle = '#151a2d'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(OX + L.x, L.y - 30); ctx.lineTo(OX + L.x, 525); ctx.stroke();
    ctx.strokeStyle = 'rgba(120,140,190,0.45)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(OX + L.x - 2, L.y - 20); ctx.lineTo(OX + L.x - 2, 520); ctx.stroke();
    var lg = ctx.createRadialGradient(OX + L.x, L.y, 2, OX + L.x, L.y, 38);
    lg.addColorStop(0, 'rgba(255,244,210,0.95)'); lg.addColorStop(0.35, 'rgba(255,180,100,0.6)'); lg.addColorStop(1, 'rgba(255,150,80,0)');
    ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(OX + L.x, L.y, 38, 0, 6.2832); ctx.fill();
    ctx.fillStyle = '#fff5d8'; ctx.beginPath(); ctx.arc(OX + L.x, L.y, 7, 0, 6.2832); ctx.fill();
    ctx.restore();
  }

  function drawFigure(ctx, p, head) {
    var k = p;
    function pt(n) { return [k[n][0] + OX, k[n][1]]; }
    var shl = pt('shl'), shr = pt('shr'), ell = pt('ell'), elr = pt('elr'),
        wrl = pt('wrl'), wrr = pt('wrr'), hipl = pt('hipl'), hipr = pt('hipr'),
        knl = pt('knl'), knr = pt('knr'), ankl = pt('ankl'), ankr = pt('ankr'),
        toeL = pt('toeL'), toeR = pt('toeR');
    var coat = '#e2d4c4', coatSh = '#c4b3a4', coatWarm = '#efcbb2', black = '#0b0c14';
    // 地面投影（脚下暗椭圆）
    ctx.save(); ctx.fillStyle = 'rgba(3,5,16,0.46)';
    ctx.beginPath(); ctx.ellipse((ankl[0] + ankr[0]) / 2 + 10, 642, 76, 10, 0, 0, 6.2832); ctx.fill(); ctx.restore();
    // 黑裤腿
    limb(ctx, [hipl, knl, ankl], 27, black);
    limb(ctx, [hipr, knr, ankr], 27, '#0e0f17');
    // 黑鞋
    ctx.fillStyle = '#08090f';
    poly(ctx, [[ankl[0] - 11, ankl[1] - 8], [ankl[0] + 9, ankl[1] - 8], [toeL[0] + 16, toeL[1] + 4], [ankl[0] - 12, ankl[1] + 5]], true); ctx.fill();
    poly(ctx, [[ankr[0] - 10, ankr[1] - 8], [ankr[0] + 10, ankr[1] - 8], [toeR[0] + 15, toeR[1] + 4], [ankr[0] - 11, ankr[1] + 5]], true); ctx.fill();
    // 黑高领 + 内搭（窄直躯干）
    ctx.fillStyle = black;
    poly(ctx, [[shl[0] + 9, shl[1] - 4], [shr[0] - 5, shr[1] - 4], [hipr[0] - 2, hipr[1] + 6], [hipl[0] + 2, hipl[1] + 6]], true); ctx.fill();
    // 后（右）长风衣摆：从右肩斜落到右小腿外侧再回髋
    ctx.fillStyle = coatSh;
    poly(ctx, [[shr[0] - 10, shr[1] - 6], [shr[0] + 12, shr[1] + 2], [hipr[0] + 28, hipr[1] + 96], [hipr[0] + 30, hipr[1] + 136], [hipr[0] - 4, hipr[1] + 126], [hipl[0] + 6, hipl[1] + 10]], true); ctx.fill();
    // 右臂（远处手）：米白袖 + 肤色手
    limb(ctx, [shr, elr, wrr], 23, coatWarm);
    ctx.fillStyle = '#d2a38c'; ctx.beginPath(); ctx.ellipse(wrr[0], wrr[1], 11, 7, 0.2, 0, 6.2832); ctx.fill();
    // 左臂（近处手）：米白宽袖 + 肤色手
    limb(ctx, [shl, ell, wrl], 27, coat);
    ctx.fillStyle = '#d8ab92'; ctx.beginPath(); ctx.ellipse(wrl[0] + 4, wrl[1], 10, 7, -0.1, 0, 6.2832); ctx.fill();
    // 前（左）长风衣摆：从颈侧斜向下展开至左小腿
    ctx.fillStyle = coat;
    poly(ctx, [[shl[0] - 6, shl[1] - 8], [shl[0] + 14, shl[1] - 8], [hipl[0] + 14, hipl[1] + 4], [hipl[0] + 10, hipl[1] + 142], [hipl[0] - 40, hipl[1] + 150], [hipl[0] - 22, hipl[1] + 5]], true); ctx.fill();
    // 前摆暖光边与翻领
    ctx.fillStyle = coatWarm;
    poly(ctx, [[shl[0] + 8, shl[1] - 8], [shl[0] + 17, shl[1] - 4], [hipl[0] + 16, hipl[1] + 4], [hipl[0] + 12, hipl[1] + 144], [hipl[0] + 7, hipl[1] + 144], [hipl[0] + 10, hipl[1] + 6]], true); ctx.fill();
    // 脖颈（短）
    ctx.fillStyle = '#c99b82';
    ctx.fillRect(head.cx + OX - 7, head.cy + head.ry - 4, 14, shl[1] - (head.cy + head.ry) + 10);
    // 头部：发 + 脸（连续贝塞尔椭圆，按源帧小而窄的侧转头）
    var hx = head.cx + OX, hy = head.cy, rx = head.rx, ry = head.ry;
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(head.tilt);
    ctx.fillStyle = '#3d2518'; // 棕发（后发/发顶）
    ctx.beginPath(); ctx.ellipse(0, -ry * 0.18, rx * 1.04, ry * 0.92, 0, 0, 6.2832); ctx.fill();
    ctx.fillStyle = '#d2a68e'; // 脸
    ctx.beginPath(); ctx.ellipse(1, ry * 0.12, rx * 0.86, ry * 0.86, 0, 0, 6.2832); ctx.fill();
    ctx.fillStyle = '#3d2518'; // 前额发际
    ctx.beginPath(); ctx.moveTo(-rx * 0.9, -ry * 0.18);
    ctx.quadraticCurveTo(-rx * 0.2, -ry * 1.12, rx * 0.85, -ry * 0.35);
    ctx.quadraticCurveTo(rx * 0.2, -ry * 0.48, -rx * 0.9, -ry * 0.18); ctx.fill();
    // 五官（眼/鼻/嘴，按源帧小比例）
    ctx.fillStyle = '#22150f';
    ctx.beginPath(); ctx.ellipse(rx * 0.36, -ry * 0.02, 3.0, 2.3, 0, 0, 6.2832); ctx.fill();
    ctx.beginPath(); ctx.ellipse(rx * 0.72, -ry * 0.06, 2.3, 2.0, 0, 0, 6.2832); ctx.fill();
    ctx.strokeStyle = '#a8775f'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(rx * 0.62, ry * 0.06); ctx.lineTo(rx * 0.76, ry * 0.28); ctx.lineTo(rx * 0.58, ry * 0.32); ctx.stroke();
    ctx.strokeStyle = '#8e5b4a'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(rx * 0.42, ry * 0.52); ctx.quadraticCurveTo(rx * 0.62, ry * 0.58, rx * 0.74, ry * 0.48); ctx.stroke();
    ctx.restore();
  }

  function draw(ctx, t) {
    var d = data(); if (!d) return false;
    var s = sample(t); if (!s) return false;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.beginPath(); ctx.rect(OX, 0, SW, SH); ctx.clip();
    drawBackground(ctx, d, s.cam);
    drawFigure(ctx, s.pose, s.head);
    ctx.restore();
    return true;
  }

  H.shot9 = { draw: draw, sample: sample, data: data };
})(typeof window !== 'undefined' ? window : globalThis);
