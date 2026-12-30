/* 渲染器：给定绝对时间 t，只依赖 t 绘制当前镜头（无帧间状态）。
 * 全部画面由 Canvas 2D 代码实时绘制，不加载任何视频、帧序列、图片或 Base64 素材。 */
(function (global) {
  'use strict';
  var H = global.Heji, U = H.util, P = H.person, S = H.sets, PO = H.poses;
  var W = 1280, Hh = 720, PI = Math.PI;

  /* 返回满足 shots[i].a <= t 的最大 i（最后一个镜头内部也能正确命中） */
  function shotIndex(t) {
    var s = H.storyboard.shots, lo = 0, hi = s.length - 1;
    if (t < s[0].a) return 0;
    if (t >= s[hi].a) return hi;
    while (hi - lo > 1) { var m = (lo + hi) >> 1; if (s[m].a <= t) lo = m; else hi = m; }
    return lo;
  }
  function camAt(sh, u) {
    var c = sh.cam, e = U.smooth(0, 1, u);
    if (c.length === 3) c = [c[0], c[1], c[2], c[0], c[1], c[2]]; // 静止机位
    return { x: U.lerp(c[0], c[3], e), y: U.lerp(c[1], c[4], e), z: U.lerp(c[2], c[5], e), r: (sh.o.tilt || 0) * Math.sin(u * PI) };
  }
  /* 相机：世界坐标 -> 屏幕（与 sets.js 的 withCam 一致），供人物/道具使用 */
  function applyCam(ctx, c) {
    ctx.save();
    ctx.translate(W / 2, Hh / 2);
    ctx.scale(c.z, c.z);
    if (c.r) ctx.rotate(c.r);
    ctx.translate(-c.x, -c.y);
  }

  function actor(ctx, sh, t, u, a) {
    var who = a[0], poseName = a[1], x = a[2], y = a[3], s = a[4], opt = a[5] || {};
    var fn = PO.get(poseName), p = fn(t, u, opt);
    if (opt.turn !== undefined) p.turn = opt.turn;
    if (opt.backU !== undefined) p.back = u < opt.backU;
    if (opt.back) p.back = true;
    var mouth = 0;
    if (who === 'rick' || who === 'trench' || who === 'shades') mouth = U.mouth(t) * 0.9;
    else if (who === 'barkeep' || who === 'guy2' || who === 'dancer') mouth = U.mouth(t) * 0.35;
    p.blink = (U.hash(Math.floor(t * 2.3) + (who.length * 7)) > 0.86) ? 1 : 0;
    P.draw(ctx, who, { pose: p, s: s, x: x, y: y, back: p.back, mic: opt.mic, mouth: mouth, alpha: opt.ghost });
    return p;
  }

  function drawCafeProps(ctx) {
    var pr = S.props;
    [[-560, 262, 0.9], [-250, 258, 0.86], [260, 258, 0.86], [560, 262, 0.9]].forEach(function (f, i) {
      pr.table(ctx, f[0], f[1], f[2]); pr.chair(ctx, f[0] + 128, f[1] + 6, f[2] * 0.9, i % 2 === 0);
    });
  }
  function drawCafeFront(ctx) {
    var pr = S.props;
    pr.table(ctx, -430, 400, 1.5); pr.chair(ctx, -310, 412, 1.4, false);
    pr.table(ctx, 440, 404, 1.55); pr.chair(ctx, 310, 414, 1.45, true);
  }
  function drawStand(ctx) {
    ctx.strokeStyle = '#2a2a32'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-52, 250); ctx.lineTo(-52, -30); ctx.stroke();
    ctx.fillStyle = '#1b1b20'; U.rrect(ctx, -62, -150, 20, 96, 8); ctx.fill();
    var g = ctx.createRadialGradient(-56, -160, 2, -52, -156, 22);
    g.addColorStop(0, '#f4f4f8'); g.addColorStop(0.5, '#a9aab4'); g.addColorStop(1, '#5a5b66');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(-52, -158, 20, 0, 6.2832); ctx.fill();
    ctx.fillStyle = '#2a2a32'; ctx.beginPath(); ctx.ellipse(-52, 252, 44, 8, 0, 0, 6.2832); ctx.fill();
  }
  function drawFan(ctx, t, c) {
    var fx = -430 + c.x * 0.2, fy = 20;
    var g2 = ctx.createRadialGradient(fx - 20, fy - 20, 4, fx, fy, 120);
    g2.addColorStop(0, '#ffffff'); g2.addColorStop(0.4, '#c8ced6'); g2.addColorStop(1, '#6d737c');
    ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(fx, fy, 110, 0, 6.2832); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 3;
    for (var i = 0; i < 8; i++) {
      var an = i * PI / 4 + t * 3;
      ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + Math.cos(an) * 100, fy + Math.sin(an) * 100); ctx.stroke();
    }
  }
  /* 离屏剪影：先画人物，再用 source-in 整体填成单色，保证是纯色影子 */
  var _sil = null;
  function silCanvas() {
    if (!_sil) {
      _sil = (typeof document !== 'undefined') ? document.createElement('canvas') : new OffscreenCanvas(W, Hh);
      _sil.width = W; _sil.height = Hh;
    }
    return _sil;
  }
  function drawSilhouette(ctx, sh, t, u, c) {
    var sc = silCanvas(), s2 = sc.getContext('2d');
    s2.setTransform(1, 0, 0, 1, 0, 0);
    s2.clearRect(0, 0, W, Hh);
    // 原片构图：双腿从画面左下角伸入，头肩在画面中部，手臂向右上展开。
    // 屏幕空间直接摆放：脚底锚点在左下角外侧，人物"向上"方向指向右上（约 0.85rad），
    // 再沿垂直于身体的方向压扁，得到落在地面上的影子透视。
    s2.translate(60 + c.x * 4, 610);
    s2.rotate(1.02);
    s2.scale(1.92, 1.60);
    sh.cast.forEach(function (a) {
      var p = PO.get(a[1])(t, u, a[5] || {});
      P.draw(s2, a[0], { pose: p, s: a[4] * 1.0, x: a[2], y: a[3] });
    });
    s2.setTransform(1, 0, 0, 1, 0, 0);
    s2.globalCompositeOperation = 'source-in';
    s2.fillStyle = '#16161d'; s2.fillRect(0, 0, W, Hh);
    s2.globalCompositeOperation = 'source-over';
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.save(); ctx.globalAlpha = 0.92; ctx.drawImage(sc, 0, 0); ctx.restore();
  }


  /* ---- 精修附加通道：源帧掩膜跟踪多边形（960x720 有效画面 → 画布 x+160） ---- */
  function ov() { return H.poseOverrides || {}; }
  function ovSample(arr, t) {
    if (!arr || !arr.length) return null;
    var lo = 0, hi = arr.length - 1;
    if (t <= arr[0].t) return arr[0];
    if (t >= arr[hi].t) return arr[hi];
    while (hi - lo > 1) { var m = (lo + hi) >> 1; if (arr[m].t <= t) lo = m; else hi = m; }
    return (t - arr[lo].t <= arr[hi].t - t) ? arr[lo] : arr[hi];
  }
  function fillPolys(ctx, polys, col, alpha) {
    if (!polys || !polys.length) return;
    ctx.save();
    if (alpha !== undefined) ctx.globalAlpha = alpha;
    ctx.fillStyle = col;
    // polys = 轮廓组列表（每组 = 外轮廓 + 孔洞，RETR_CCOMP）；evenodd 挖孔
    polys.forEach(function (group) {
      if (!group || !group.length) return;
      var cs = (group[0] && Array.isArray(group[0][0])) ? group : [group];
      ctx.beginPath();
      cs.forEach(function (c) {
        ctx.moveTo(c[0][0] + 160, c[0][1]);
        for (var i = 1; i < c.length; i++) ctx.lineTo(c[i][0] + 160, c[i][1]);
        ctx.closePath();
      });
      ctx.fill('evenodd');
    });
    ctx.restore();
  }
  /* 影子镜头：真实地面投影多边形（#23/77/90/92），不再用骨架剪影。
   * #77/#90 为源片容器 PTS 逐帧轮廓：环列表含孔(even-odd)、c=实测影色、fd=边缘过渡宽(px→模糊半径)。 */
  function drawShadowPolys(ctx, n, t) {
    var rec = ovSample(ov().shadows && ov().shadows[String(n)], t);
    if (!rec) return false;
    var col = rec.c ? 'rgb(' + rec.c[0] + ',' + rec.c[1] + ',' + rec.c[2] + ')' : '#14141c';
    var fd = rec.fd || 0;
    if (fd > 0.5) {
      ctx.save();
      ctx.filter = 'blur(' + (fd * 0.5).toFixed(1) + 'px)';
      fillPolys(ctx, rec.p, col, rec.c ? 0.97 : 0.92);
      ctx.restore();
    }
    fillPolys(ctx, rec.p, col, rec.c ? 0.97 : 0.92);
    return true;
  }
  /* 平滑闭合/开放轮廓：Catmull-Rom 转三次贝塞尔（矢量曲线，无折线锯齿） */
  function bezPath(ctx, pts, closed, tension) {
    var n = pts.length;
    if (n < 2) return;
    var T = tension === undefined ? 1 / 6 : tension;
    var P = function (i) { return closed ? pts[((i % n) + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]; };
    ctx.moveTo(pts[0][0], pts[0][1]);
    var steps = closed ? n : n - 1;
    for (var i = 0; i < steps; i++) {
      var p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
      ctx.bezierCurveTo(p1[0] + (p2[0] - p0[0]) * T, p1[1] + (p2[1] - p0[1]) * T,
        p2[0] - (p3[0] - p1[0]) * T, p2[1] - (p3[1] - p1[1]) * T, p2[0], p2[1]);
    }
    if (closed) ctx.closePath();
  }
  function bezFill(ctx, pts, col, alpha) {
    if (!pts || pts.length < 3) return;
    ctx.beginPath(); bezPath(ctx, pts, true);
    ctx.save(); if (alpha !== undefined) ctx.globalAlpha = alpha;
    ctx.fillStyle = col; ctx.fill(); ctx.restore();
  }
  function bezStroke(ctx, pts, col, w, closed, alpha) {
    if (!pts || pts.length < 2) return;
    ctx.beginPath(); bezPath(ctx, pts, !!closed);
    ctx.save(); if (alpha !== undefined) ctx.globalAlpha = alpha;
    ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.stroke(); ctx.restore();
  }
  /* #83 脚步特写：源 PTS 逐帧锚点（世界坐标）+ 相机位移 → 贝塞尔矢量裤腿/折边/鞋/投影。
   * 鞋 = 鞋跟(heel)-鞋尖(toe)-鞋底(sole) 曲线；双鞋按 soleY 深度排序绘制（近的后画）；投影随步态逐帧。 */
  function drawFeet83(ctx, t) {
    var rec = ovSample(ov().feet83, t);
    if (!rec) return false;
    // A successfully rendered candidate owns the entire #83 foreground,
    // excluding every legacy shoe, cuff and shadow primitive below.
    if (H.shoe83Stage && !H.shoe83StageOff && H.shoe83Stage.draw(ctx, t, rec)) return true;
    var cx = rec.cam ? rec.cam[0] : 0, cy = rec.cam ? rec.cam[1] : 0;
    var sh = function (pts) { return pts.map(function (p) { return [p[0] + 160 + cx, p[1] + cy]; }); };
    // 地面投影（随步态）
    if (rec.shadow && rec.shadow.length) bezFill(ctx, sh(rec.shadow), '#6c6259', 0.82);
    var legs = (rec.legs || []).slice().sort(function (a, b) {
      var sa = a.shoe ? a.shoe.soleY : a.ybot, sb = b.shoe ? b.shoe.soleY : b.ybot;
      return sa - sb;           // soleY 大(近)的后画 → 前后遮挡正确
    });
    legs.forEach(function (l) {
      var L = sh(l.pantsL), R = sh(l.pantsR);
      var yb = l.ybot + cy, yt = l.ytop + cy;
      // 裤腿从画面上缘进入时向上延伸（源帧腿被上边缘截断）
      if (yt > 1) { L = [[L[0][0], -4]].concat(L); R = [[R[0][0], -4]].concat(R); }
      // 裤腿（左右边界合成闭合贝塞尔）
      var outline = L.concat(R.slice().reverse());
      var g = ctx.createLinearGradient(L[0][0] - 30, 0, R[0][0] + 30, 0);
      g.addColorStop(0, '#2a2530'); g.addColorStop(0.45, '#3b3543'); g.addColorStop(0.75, '#2f2a35'); g.addColorStop(1, '#221d27');
      bezFill(ctx, outline, g, 1);
      // 裤腿纵向褶皱（中线暗折 + 侧缘亮线，随腿形走向）
      var mid = L.map(function (p, i) { return [(p[0] + R[i][0]) / 2 + (i - 3) * 2, p[1]]; });
      bezStroke(ctx, mid, 'rgba(18,14,22,0.55)', 5, false);
      bezStroke(ctx, L, 'rgba(120,112,140,0.22)', 3, false);
      bezStroke(ctx, R, 'rgba(14,10,18,0.5)', 4, false);
      // 裤脚折边（实测 cuff 高亮带）
      if (l.cuff) {
        var c0 = l.cuff[0] + 160 + cx, c1 = l.cuff[1] + 160 + cx, cyy = l.cuff[2] + cy - 6;
        var fold = [[c0 + 3, cyy], [(c0 + c1) / 2, cyy + 4], [c1 - 3, cyy]];
        bezStroke(ctx, fold, 'rgba(150,146,170,0.85)', 7, false);
        // 裤脚口褶皱（两三条短弧）
        var w = c1 - c0;
        bezStroke(ctx, [[c0 + w * 0.12, cyy + 12], [c0 + w * 0.38, cyy + 17], [c0 + w * 0.30, cyy + 26]], 'rgba(20,16,24,0.6)', 3, false);
        bezStroke(ctx, [[c0 + w * 0.62, cyy + 10], [c0 + w * 0.86, cyy + 15], [c0 + w * 0.80, cyy + 24]], 'rgba(20,16,24,0.55)', 3, false);
      }
      var s0 = l.shoe;
      if (!s0 || !s0.sil || s0.sil.length < 6) return;
      // 源帧里被另一脚完全遮挡的鞋只剩几十 px² 的碎片（feet83 实测：119.213 R=69px²，
      // 全镜可见鞋最小 1347px²）→ 不画「伪第二鞋」，只留裤腿
      if (s0.area !== undefined && s0.area < 400) return;
      var sil = sh(s0.sil), toe = [s0.toe[0] + 160 + cx, s0.toe[1] + cy], heel = [s0.heel[0] + 160 + cx, s0.heel[1] + cy];
      // 鞋：贝塞尔轮廓（鞋尖-鞋跟-鞋底）
      var x0 = s0.bbox[0] + 160 + cx, x1 = s0.bbox[2] + 160 + cx;
      var sg = ctx.createLinearGradient(x0, 0, x1, 0);
      sg.addColorStop(0, '#0d0a0a'); sg.addColorStop(0.5, '#1b1512'); sg.addColorStop(1, '#0a0809');
      bezFill(ctx, sil, sg, 1);
      // 鞋头高光（鞋尖方向的一小块）
      bezStroke(ctx, [[toe[0], toe[1] - 2], [(toe[0] + heel[0]) / 2, (toe[1] + heel[1]) / 2 - 14], [heel[0], heel[1] - 12]], 'rgba(210,200,190,0.35)', 4, false);
      // 鞋底（s0.sole 实测最低点序列）+ 着地接触
      if (s0.sole && s0.sole.length > 2) {
        bezStroke(ctx, sh(s0.sole), '#3a3230', 6, false);
        bezStroke(ctx, sh(s0.sole).map(function (p) { return [p[0], p[1] - 3]; }), 'rgba(160,150,140,0.4)', 2, false);
      }
      if (s0.contact) {
        var kx = s0.contact[0] + 160 + cx, ky = s0.contact[1] + cy + 2;
        ctx.save(); ctx.fillStyle = 'rgba(22,18,16,0.55)';
        ctx.beginPath(); ctx.ellipse(kx, ky, 26, 6, 0, 0, 6.2832); ctx.fill(); ctx.restore();
      }
    });
    return true;
  }
  /* #1 面部特写：真源 PTS 锚帧(face1c)驱动的分区矢量重绘（窗/颌/发/五官/话筒全对齐） */
  function drawShot1(ctx, t) {
    if (H.shot1Geo && ov().face1d && H.shot1Geo.draw(ctx, t)) return true;
    if (H.shot1Face && ov().face1c && H.shot1Face.draw(ctx, t)) return true;
    var rec = ovSample(ov().shot1, t);
    if (!rec || !rec.hair || !rec.hair.length || !rec.face || !rec.face.length) return false;
    fillPolys(ctx, rec.jacket, '#17171c');
    fillPolys(ctx, rec.face, '#e8b48c');
    fillPolys(ctx, rec.hair, '#a8431c');
    return true;
  }
  /* #4 手部特写：外套暗区 + 条纹衬衫 + 跟踪手形 */
  function drawHand4(ctx, t) {
    var rec = ovSample(ov().hand4, t);
    if (!rec) return false;
    // 左白墙（含麦杆竖线）
    ctx.fillStyle = '#e6e4f0'; ctx.fillRect(160, 0, 200, 720);
    ctx.strokeStyle = '#8a8a96'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(330, 0); ctx.lineTo(322, 720); ctx.stroke();
    fillPolys(ctx, rec.jacket, '#101014');
    fillPolys(ctx, rec.stripes, '#d9d4c4');
    fillPolys(ctx, rec.hand, '#d99a76');
    return true;
  }
  /* #118 餐厅：后景(窗/半墙/地) → 人物(rick/blonde) → 前景(咖啡机/虚化/横扫) 三层 */
  function drawCafe118(ctx, t, u) {
    var O = ov(), C = O.cafe118 || {}, M = C.model, Hh2 = O.cafe118h || {};
    var rec = ovSample(C.frames, t), pr = ovSample(Hh2.frames, t);
    if (!rec || !M) return false;
    var stage118 = H.shot118ActorStage && !H.shot118ActorStageOff ? H.shot118ActorStage : null;
    var anchored118 = stage118 && stage118.sample(t);
    var cam = rec.cam || { s: 1, tx: 0, ty: 0, src: 'interp' };
    var dx = cam.tx, dy = cam.ty, sc = cam.s;
    // ---------- 后景：暖褐墙 + 左窗（远景物视差 < 前景，随相机 0.6 倍平移）----------
    var g = ctx.createLinearGradient(160, 0, 1120, 0);
    g.addColorStop(0, '#6a5448'); g.addColorStop(0.55, '#584434'); g.addColorStop(1, '#3b2d22');
    ctx.fillStyle = g; ctx.fillRect(160, 0, 960, 380);
    var winR = ((pr && pr.winR) || 420) + 160 + dx * 0.6;
    if (winR > 22) {
      ctx.save(); ctx.beginPath(); ctx.rect(160, 0, Math.min(winR, 960), 372); ctx.clip();
      ctx.fillStyle = '#b1a7b3'; ctx.fillRect(160, 0, winR, 372);
      ctx.strokeStyle = '#645855'; ctx.lineWidth = 8; ctx.beginPath();
      for (var wx = 180; wx < winR + 80; wx += 76) { ctx.moveTo(wx, 0); ctx.lineTo(wx, 372); }
      ctx.stroke();
      ctx.lineWidth = 4; ctx.globalAlpha = 0.6; ctx.beginPath();
      for (var wy = 30; wy < 372; wy += 30) { ctx.moveTo(160, wy); ctx.lineTo(winR, wy); }
      ctx.stroke(); ctx.globalAlpha = 1; ctx.fillStyle = '#645855';
      for (var ax = 180; ax < winR + 80; ax += 76) {
        ctx.beginPath(); ctx.moveTo(ax + 6, 100); ctx.lineTo(ax + 38, 44); ctx.lineTo(ax + 70, 100);
        ctx.lineTo(ax + 60, 100); ctx.lineTo(ax + 38, 66); ctx.lineTo(ax + 16, 100); ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }
    // 半墙（顶沿 372 + 相机 ty*0.35）+ 粉白地板（随相机 ty*0.5）
    var hy = Math.max(300, Math.min(430, 372 + dy * 0.35));
    ctx.fillStyle = '#8f6e5a'; ctx.fillRect(160, hy, 960, 720 - hy);
    ctx.fillStyle = 'rgba(255,235,220,0.25)'; ctx.fillRect(160, hy, 960, 8);
    var fy = Math.max(520, Math.min(672, 545 + dy * 0.5));
    var fg = ctx.createLinearGradient(0, fy, 0, 720);
    fg.addColorStop(0, '#e0bcc6'); fg.addColorStop(0.5, '#c8969f'); fg.addColorStop(1, '#8f6f66');
    ctx.fillStyle = fg; ctx.fillRect(160, fy, 960, 720 - fy);
    ctx.fillStyle = 'rgba(247,232,238,0.55)';
    ctx.beginPath(); ctx.moveTo(340 + dx * 0.4, 720); ctx.lineTo(600 + dx * 0.4, fy + 10);
    ctx.lineTo(810 + dx * 0.4, fy + 10); ctx.lineTo(650 + dx * 0.4, 720); ctx.closePath(); ctx.fill();
    // 静态家具（桌椅剪影，源掩膜跟踪）
    fillPolys(ctx, Hh2.furn, '#41302a', 0.92);
    // ---------- 中景人物（源掩膜轮廓，虚化按清晰度）----------
    if (pr) {
      ctx.save(); ctx.filter = 'blur(1.6px)';
      fillPolys(ctx, pr.blondeSkin, '#a9705c');
      fillPolys(ctx, pr.blonde, '#332e2b');
      ctx.restore();
      // 旧版在 blonde 掩膜上方 by0-12 画悬浮椭圆 → 凭空黄/白球；掩膜本身已含发色，不再叠色造形
      if (pr.micX && !(anchored118 && anchored118.fullyOccluded)) {
        ctx.strokeStyle = '#6a5f52'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(pr.micX + 160, pr.micTop + 16); ctx.lineTo(pr.micX + 160, fy + 24); ctx.stroke();
        ctx.fillStyle = '#8a8074';
        ctx.beginPath(); ctx.ellipse(pr.micX + 160, pr.micTop + 10, 10, 14, 0, 0, 6.283); ctx.fill();
        ctx.fillStyle = '#4a4238';
        ctx.beginPath(); ctx.ellipse(pr.micX + 160, fy + 24, 26, 7, 0, 0, 6.283); ctx.fill();
      }
      var actor118Handled = !!(anchored118 && stage118.draw(ctx, t, pr, anchored118));
      // #118 stage draws or explicitly suppresses the single male, never both.
      if (!actor118Handled) {
      ctx.save(); ctx.filter = 'blur(1.6px)';
      fillPolys(ctx, pr.pants, '#e4d8cd');
      fillPolys(ctx, pr.jacket, '#33261f');
      ctx.restore();
      if (pr.head && pr.head.length) {
        var hy0 = 1e9, hy1 = -1e9, hx0 = 1e9, hx1 = -1e9;
        pr.head.forEach(function (gp) { var cs = (gp[0] && Array.isArray(gp[0][0])) ? gp : [gp]; cs.forEach(function (c) { c.forEach(function (pt) { if (pt[1] < hy0) hy0 = pt[1]; if (pt[1] > hy1) hy1 = pt[1]; if (pt[0] < hx0) hx0 = pt[0]; if (pt[0] > hx1) hx1 = pt[0]; }); }); });
        var hsplit = hy0 - 4 + (hy1 - hy0) * 0.45;
        ctx.save(); ctx.beginPath(); ctx.rect(hx0 + 158, hy0 - 6, hx1 - hx0 + 4, hsplit - hy0 + 6); ctx.clip();
        fillPolys(ctx, pr.head, '#41291c'); ctx.restore();
        ctx.save(); ctx.beginPath(); ctx.rect(hx0 + 158, hsplit, hx1 - hx0 + 4, hy1 - hsplit + 8); ctx.clip();
        fillPolys(ctx, pr.head, '#b0705a'); ctx.restore();
      }
      fillPolys(ctx, pr.shoes, '#241c18');
      }
    }
    // ---------- 前景主体：咖啡机（仅原片可见段；静止世界模型 + 逐帧相机变换）----------
    var measuredMach118 = anchored118 && anchored118.coffeeMachine;
    var machVis = rec.mach !== false && !(measuredMach118 && measuredMach118.visible === false);
    if (machVis) {
      ctx.save();
      // Partial machine visibility is measured in 960-screen space. Clip before
      // the independent camera/world transform, retaining original foreground masks.
      if (measuredMach118 && measuredMach118.visible === 'partial') { ctx.beginPath(); ctx.rect(160,0,180,720); ctx.clip(); }
      ctx.translate(160 + dx, dy); ctx.scale(sc, sc);
      var knobs = {
        topKnob: rec.topKnob && { p: rec.topKnob.slice(0, 2), r: rec.topKnob[2] },
        leftKnob: rec.leftKnob && { p: rec.leftKnob.slice(0, 2), r: rec.leftKnob[2] },
        rightKnob: rec.rightKnob && { p: rec.rightKnob.slice(0, 2), r: rec.rightKnob[2] }
      };
      var col = rec.col || M.col, cx0 = col[0], cy0 = col[1], cx1 = col[2], cy1 = col[3];
      var cw = cx1 - cx0, chh = cy1 - cy0, cmx = (cx0 + cx1) / 2;
      // 顶盖盘（椭圆盘 ×2 层）
      ctx.fillStyle = '#5f544e';
      ctx.beginPath(); ctx.ellipse(cmx, cy0 + 30, cw * 0.58, 24, 0, 0, 6.2832); ctx.fill();
      ctx.fillStyle = '#8f8177';
      ctx.beginPath(); ctx.ellipse(cmx, cy0 + 22, cw * 0.47, 17, 0, 0, 6.2832); ctx.fill();
      ctx.fillStyle = '#4c413c';
      ctx.beginPath(); ctx.ellipse(cmx, cy0 + 40, cw * 0.42, 12, 0, 0, 6.2832); ctx.fill();
      // 顶红球（实测圆心/半径）
      if (knobs.topKnob) {
        var tk = knobs.topKnob;
        var tg = ctx.createRadialGradient(tk.p[0] - tk.r * 0.34, tk.p[1] - tk.r * 0.4, tk.r * 0.15, tk.p[0], tk.p[1], tk.r * 1.05);
        tg.addColorStop(0, '#f4583f'); tg.addColorStop(0.55, '#c62219'); tg.addColorStop(1, '#73100f');
        ctx.fillStyle = tg;
        ctx.beginPath(); ctx.arc(tk.p[0], tk.p[1], tk.r, 0, 6.2832); ctx.fill();
      }
      // 柱体（金属竖条反射）
      var bodyTop = cy0 + 48, bodyBot = cy1 - 44;
      var mg = ctx.createLinearGradient(cx0, 0, cx1, 0);
      mg.addColorStop(0, '#3d3230'); mg.addColorStop(0.07, '#6f6058'); mg.addColorStop(0.19, '#a3958d');
      mg.addColorStop(0.32, '#6a5a52'); mg.addColorStop(0.45, '#b7a9a0'); mg.addColorStop(0.57, '#87766c');
      mg.addColorStop(0.71, '#c2b4ac'); mg.addColorStop(0.85, '#7a6a60'); mg.addColorStop(1, '#3a2f2c');
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.moveTo(cx0 + cw * 0.10, bodyTop);
      ctx.quadraticCurveTo(cmx, bodyTop - 8, cx1 - cw * 0.10, bodyTop);
      ctx.lineTo(cx1 - cw * 0.05, bodyBot);
      ctx.quadraticCurveTo(cmx, bodyBot + 10, cx0 + cw * 0.05, bodyBot);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,248,240,0.30)';
      ctx.fillRect(cx0 + cw * 0.40, bodyTop + 14, cw * 0.055, bodyBot - bodyTop - 30);
      ctx.fillStyle = 'rgba(255,240,230,0.16)';
      ctx.fillRect(cx0 + cw * 0.655, bodyTop + 20, cw * 0.04, bodyBot - bodyTop - 46);
      ctx.fillStyle = 'rgba(10,6,6,0.42)';
      ctx.fillRect(cx0 + cw * 0.08, bodyTop + 8, cw * 0.06, bodyBot - bodyTop - 22);
      // 顶箍圈两道 + 中部横向接缝
      ctx.strokeStyle = 'rgba(28,22,20,0.6)'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(cx0 + cw * 0.10, bodyTop + 16); ctx.quadraticCurveTo(cmx, bodyTop + 6, cx1 - cw * 0.10, bodyTop + 16); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx0 + cw * 0.10, bodyTop + 30); ctx.quadraticCurveTo(cmx, bodyTop + 20, cx1 - cw * 0.10, bodyTop + 30); ctx.stroke();
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(cx0 + cw * 0.07, bodyTop + chh * 0.40); ctx.quadraticCurveTo(cmx, bodyTop + chh * 0.40 + 8, cx1 - cw * 0.07, bodyTop + chh * 0.40); ctx.stroke();
      // 底盘（椭圆盖 + 螺栓环）
      ctx.fillStyle = '#6a5c54';
      ctx.beginPath(); ctx.ellipse(cmx, bodyBot + 10, cw * 0.55, 26, 0, 0, 6.2832); ctx.fill();
      ctx.fillStyle = '#3f342e';
      ctx.beginPath(); ctx.ellipse(cmx, bodyBot + 22, cw * 0.5, 19, 0, 0, 6.2832); ctx.fill();
      for (var bi = 0; bi < 8; bi++) {
        var ba = bi / 8 * 6.2832;
        ctx.fillStyle = 'rgba(232,220,208,0.65)';
        ctx.beginPath(); ctx.arc(cmx + Math.cos(ba) * cw * 0.34, bodyBot + 20 + Math.sin(ba) * 13, 3.2, 0, 6.2832); ctx.fill();
      }
      // 侧面旋钮（实测圆心/半径，球体渐变 + 与柱体相连短轴）
      ['leftKnob', 'rightKnob'].forEach(function (k) {
        var kk = knobs[k]; if (!kk) return;
        var kx = kk.p[0], ky = kk.p[1], kr = kk.r;
        ctx.strokeStyle = '#3a2e28'; ctx.lineWidth = Math.max(4, kr * 0.32);
        ctx.beginPath(); ctx.moveTo(kx > cmx ? cx1 - cw * 0.08 : cx0 + cw * 0.08, ky + kr * 0.18); ctx.lineTo(kx, ky); ctx.stroke();
        var rg = ctx.createRadialGradient(kx - kr * 0.3, ky - kr * 0.35, kr * 0.15, kx, ky, kr * 1.05);
        rg.addColorStop(0, '#f4583f'); rg.addColorStop(0.55, '#c8241b'); rg.addColorStop(1, '#78110f');
        ctx.fillStyle = rg;
        ctx.beginPath(); ctx.arc(kx, ky, kr, 0, 6.2832); ctx.fill();
      });
      ctx.restore();
    }
    // ---------- 前景：源掩膜实测形状（近景人物横掠、白杯/手、衣袖虚化）----------
    if (pr) {
      if (pr.sweepHead && pr.sweepHead.length) {
        ctx.save(); ctx.filter = 'blur(14px)';
        fillPolys(ctx, pr.sweepHead, '#4a3226', 0.88);
        ctx.restore();
      }
      if (pr.sweepShirt && pr.sweepShirt.length) {
        ctx.save(); ctx.filter = 'blur(9px)';
        fillPolys(ctx, pr.sweepShirt, '#efe8e3', 0.92);
        ctx.restore();
      }
      // 前景实拍手/白杯（#118 182.613 源帧实测轮廓，其余帧数据为 null 不画）
      if (rec.cup) { ctx.save(); ctx.filter = 'blur(4px)'; fillPolys(ctx, rec.cup, '#f2ece6', 0.9); ctx.restore(); }
      if (rec.hand) { ctx.save(); ctx.filter = 'blur(4px)'; fillPolys(ctx, rec.hand, '#a8694a', 0.88); ctx.restore(); }
      if (pr.blurF) { ctx.save(); ctx.filter = 'blur(9px)'; fillPolys(ctx, pr.blurF, '#efe9e4', 0.88); ctx.restore(); }
      if (pr.blurR) { ctx.save(); ctx.filter = 'blur(10px)'; fillPolys(ctx, pr.blurR, '#e8dcd2', 0.88); ctx.restore(); }
    }
    return true;
  }

  /* bodyfit 锚帧插值：按绝对 t 找最近锚，距锚 >0.45s 完全回退 figure 保底（与 #17 一致） */
  function bodyfitAnchor(bf, t) {
    var A = bf.anchors || [], best = null, bd = 1e9;
    for (var i = 0; i < A.length; i++) { var d = Math.abs(A[i].t - t); if (d < bd) { bd = d; best = A[i]; } }
    if (!best) return null;
    // 锚帧自带源骨架（bodyfit.json 的 k 记录在 anchor.k，运行时用同一 tracks.sample 取）
    var kA = null, smp = H.tracks.sample(best.pts);
    if (smp && smp.actors && smp.actors[0]) kA = smp.actors[0];
    if (!kA) return null;
    return { a: best, w: U.clamp(1 - bd / 0.45, 0, 1), kA: kA };
  }
  var _bfc = null;
  function bfCanvas() {
    if (!_bfc) { _bfc = document.createElement('canvas'); _bfc.width = W; _bfc.height = Hh; }
    return _bfc;
  }

  function vignette(ctx, amt) {
    var g = ctx.createRadialGradient(W / 2, Hh / 2, Hh * 0.35, W / 2, Hh / 2, Hh * 0.95);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,' + amt + ')');
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, Hh);
  }

  /* 源帧驱动路径：背景(旧矢量布景+源机位平移) + figure(检测骨架绝对坐标)。
   * 有效画面 4:3 = x∈[160,1120]，两侧黑边与原片一致。 */
  function renderTracked(ctx, t, sh, tr) {
    var u = U.clamp((t - sh.a) / Math.max(1e-6, sh.b - sh.a), 0, 1);
    var o = sh.o;
    // 背景机位：原 cam 预设 + 源视频背景带估计的镜头内平移（cam 数据，归一化→像素）
    var c = camAt(sh, u);
    var cd = tr.cam;
    if (cd && cd.length) {
      var x = t * tr.fps, lo = 0, hi = cd.length - 1;
      while (hi - lo > 1) { var m = (lo + hi) >> 1; if (cd[m][0] <= x) lo = m; else hi = m; }
      var A = cd[lo], B = cd[hi], span = B[0] - A[0], f = span > 0 ? U.clamp((x - A[0]) / span, 0, 1) : 0;
      c = { x: c.x + (A[1] + (B[1] - A[1]) * f) * 960, y: c.y + (A[2] + (B[2] - A[2]) * f) * 720, z: c.z, r: c.r };
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, Hh);
    ctx.save();
    ctx.beginPath(); ctx.rect(160, 0, 960, 720); ctx.clip();
    // 精修镜头：源帧跟踪多边形优先（#1/#4/#83/#118/影子），其余保持原矢量布景
    if (sh.n === 17 && H.shot17 && ov().shot17) { H.shot17.draw(ctx, t); ctx.restore(); ctx.setTransform(1,0,0,1,0,0); ctx.fillStyle='#000'; ctx.fillRect(0,0,160,Hh); ctx.fillRect(1120,0,160,Hh); vignette(ctx,0.12); return sh; }
    if ((sh.n === 3 || sh.n === 84) && H.cropCloseup && ov().cropcloseup && H.cropCloseup.draw(ctx, sh.n, t)) { ctx.restore(); ctx.setTransform(1,0,0,1,0,0); ctx.fillStyle='#000'; ctx.fillRect(0,0,160,Hh); ctx.fillRect(1120,0,160,Hh); vignette(ctx,0.12); return sh; }
    if (sh.n === 1) { if (!drawShot1(ctx, t)) S.draw('white', ctx, { x: 0, y: 0, z: 1 }, t); ctx.restore(); ctx.setTransform(1,0,0,1,0,0); ctx.fillStyle='#000'; ctx.fillRect(0,0,160,Hh); ctx.fillRect(1120,0,160,Hh); vignette(ctx,0.12); return sh; }
    if (sh.n === 106 && H.farArches) { H.farArches.draw106(ctx, t); ctx.restore(); ctx.setTransform(1,0,0,1,0,0); ctx.fillStyle='#000'; ctx.fillRect(0,0,160,Hh); ctx.fillRect(1120,0,160,Hh); vignette(ctx,0.14); return sh; }
    if (sh.n === 9 && H.shot9 && ov().shot9 && H.shot9.draw(ctx, t)) { ctx.restore(); ctx.setTransform(1,0,0,1,0,0); ctx.fillStyle='#000'; ctx.fillRect(0,0,160,Hh); ctx.fillRect(1120,0,160,Hh); vignette(ctx,0.16); return sh; }
    if (sh.n === 4) { drawHand4(ctx, t); ctx.restore(); ctx.setTransform(1,0,0,1,0,0); ctx.fillStyle='#000'; ctx.fillRect(0,0,160,Hh); ctx.fillRect(1120,0,160,Hh); vignette(ctx,0.12); return sh; }
    if (sh.n === 83) { S.draw('ground', ctx, { x: 0, y: 0, z: 1 }, t); drawFeet83(ctx, t); ctx.restore(); ctx.setTransform(1,0,0,1,0,0); ctx.fillStyle='#000'; ctx.fillRect(0,0,160,Hh); ctx.fillRect(1120,0,160,Hh); vignette(ctx,0.16); return sh; }
    if ((sh.n === 109 || sh.n === 112) && H.blueFemale && ov().bluefemale) { H.blueFemale.draw(ctx, sh, t); ctx.restore(); vignette(ctx, 0.14); return sh; }
    if (sh.n === 118) { drawCafe118(ctx, t, u); ctx.restore(); ctx.setTransform(1,0,0,1,0,0); ctx.fillStyle='#000'; ctx.fillRect(0,0,160,Hh); ctx.fillRect(1120,0,160,Hh); vignette(ctx,0.14); return sh; }
    if ((sh.n === 23 || sh.n === 77 || sh.n === 90 || sh.n === 92) && ov().shadows) {
      S.draw('ground', ctx, { x: 0, y: 0, z: 1 }, t);
      drawShadowPolys(ctx, sh.n, t);
      ctx.restore(); ctx.setTransform(1,0,0,1,0,0); ctx.fillStyle='#000'; ctx.fillRect(0,0,160,Hh); ctx.fillRect(1120,0,160,Hh); vignette(ctx,0.2); return sh;
    }
    if (H.cafeStageDraw && H.cafeStageDraw.isOk(sh.n)) {
      H.cafeStageDraw.draw(ctx, t, sh);
      ctx.restore(); ctx.setTransform(1,0,0,1,0,0); ctx.fillStyle='#000'; ctx.fillRect(0,0,160,Hh); ctx.fillRect(1120,0,160,Hh); vignette(ctx,0.14); return sh;
    }
    if (sh.set === 'ground') {
      S.draw('ground', ctx, { x: c.x * 0.3, y: 0, z: 1 }, t);
    } else if (sh.set === 'arches' && H.bgSceneDraw && H.bgSceneDraw.isOk(sh.n)) {
      // 拱廊：真实 PTS 地标拟合的平滑矢量场景（椭圆拱顶/透视砖墙/实测色/镜级相机），接管背景
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      H.bgSceneDraw.draw(ctx, sh, t);
      // #98 第三小拱 hook 已按证据撤回（fararches 该镜无改善，见 docs/pose/FARARCHES-AUDIT.md）
    } else {
      var so = { lamp: o.lamp ? { x: 620, y: -430 } : null };
      if (sh.set === 'arches' && o.persp) so.persp = o.persp;
      S.draw(sh.set, ctx, c, t, so);
      if (sh.set === 'cafe' && o.props) { applyCam(ctx, c); drawCafeProps(ctx); ctx.restore(); }
    }
    // 人物：绝对画面坐标（不应用 cam）
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    // #7: a successful independently composed source-anchored actor+mic
    // replaces the tracked actor and old microphone together, never overlays.
    var shot7Active = sh.n === 7 && H.shot7SourceStage && H.shot7SourceStage.draw(ctx,t);
    // #11 has one complete source-anchored upper-body layer. Old actor is
    // suppressed only on successful draw; the original tracked path is fallback.
    var shot11Active = sh.n === 11 && H.shot11SourceStage && H.shot11SourceStage.draw(ctx,t);
    // #52: complete source-anchored actor and mic, or original tracking fallback.
    var shot52Active = sh.n === 52 && H.shot52SourceStage && H.shot52SourceStage.draw(ctx,t);
    var shot6Active = sh.n === 6 && H.shot6SourcePortraitStage && H.shot6SourcePortraitStage.draw(ctx,t);
    var shot35Active = sh.n === 35 && H.shot35SourceStage && H.shot35SourceStage.draw(ctx,t);
    var shot42Active = sh.n === 42 && H.shot42SourceStage && H.shot42SourceStage.draw(ctx,t);
    var sample = shot7Active ? null : H.tracks.sample(t);
    if (shot42Active) sample = null;
    if (shot35Active) sample = null;
    if (shot6Active) sample = null;
    if (shot52Active) sample = null;
    if (shot11Active) sample = null;
    if (sample) {
      var cast = sh.cast;
      var isSil = sh.set === 'ground' && cast[0] && cast[0][5] && cast[0][5].sil;
      if (isSil) {
        // 影子镜头：检测骨架 → 地面透视压扁的单色剪影（源片 30.7/110.5/131s）
        var sc = silCanvas(), s2 = sc.getContext('2d');
        s2.setTransform(1, 0, 0, 1, 0, 0);
        s2.clearRect(0, 0, W, Hh);
        sample.actors.forEach(function (k, i) {
          var who = cast[Math.min(i, cast.length - 1)][0];
          // 以髋为锚点压扁：影子沿地面斜向延伸
          // 检测骨架已是地面投影形状（斜向人形），直接绘制单色剪影
          H.figure.draw(s2, who, k, { shadow: true, t: t });
        });
        s2.setTransform(1, 0, 0, 1, 0, 0);
        s2.globalCompositeOperation = 'source-in';
        s2.fillStyle = '#14141c'; s2.fillRect(0, 0, W, Hh);
        s2.globalCompositeOperation = 'source-over';
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.save(); ctx.globalAlpha = 0.9; ctx.drawImage(sc, 0, 0); ctx.restore();
      } else {
        // bodyfit 仅用于「单人镜」(cast 长度 1)：多人镜按索引匹配会贴错人，保留完整基线
        var bf = ov().bodyfit && ov().bodyfit[String(sh.n)];
        var bfa = (bf && H.bodyfit && cast.length === 1) ? bodyfitAnchor(bf, t) : null;
        // 单人镜多检测：只画 tracks 选出的唯一主 actor（分差不足时 primary=-1，保持基线画全部）
        var ks = (cast.length === 1 && sample.actors.length > 1 && sample.primary >= 0)
          ? [sample.actors[sample.primary]] : sample.actors;
        if (!bfa) {
          ks.forEach(function (k, i) {
            var who = cast[Math.min(i, cast.length - 1)][0];
            H.figure.draw(ctx, who, k, { t: t });
          });
        } else {
          // 连续人体边界 + 统一衣色：figure 骨架保底画入离屏层 → bodyfit 以 source-atop 叠源掩膜色区
          var fc = bfCanvas(), f2 = fc.getContext('2d');
          f2.setTransform(1, 0, 0, 1, 0, 0); f2.clearRect(0, 0, W, Hh);
          ks.forEach(function (k, i) {
            var who = cast[Math.min(i, cast.length - 1)][0];
            H.figure.draw(f2, who, k, { t: t });
          });
          // 主 actor：单 cast 用 tracks 主选；否则肩部置信最高者
          var ki = 0, bestV = -1;
          ks.forEach(function (k, i) {
            var v = Math.min(k.shl[2], k.shr[2]);
            if (v > bestV) { bestV = v; ki = i; }
          });
          var who0 = cast[Math.min(ki, cast.length - 1)][0], lk0 = H.figure.look(who0);
          H.bodyfit.apply(f2, who0, ks[ki], bfa.a,
            { w: bfa.w, kAnchor: bfa.kA, skipCoat: !!lk0.stripes, t: t });
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          ctx.drawImage(fc, 0, 0);
        }
      }
    }
    if (o.stand && !shot7Active) {
      // #6 only: render the independently PTS-anchored microphone AFTER the
      // foreground face/body. Do not also draw the old screen-space stand.
      if (shot52Active) { /* source layer already contains the microphone */ }
      else if (shot35Active) { /* source #35 layer already contains microphone */ }
      else if (sh.n === 6 && H.shot6Mic && !H.shot6MicOff) H.shot6Mic.draw(ctx, t);
      else drawMicStand(ctx, sh, t);
    }
    if (sh.set === 'bar') S.draw('bar', ctx, c, t, { layer: 'front' });
    if (sh.set === 'cafe' && o.props) { applyCam(ctx, c); drawCafeFront(ctx); ctx.restore(); }
    ctx.restore();
    // 黑边（覆盖溢出）
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, 160, Hh); ctx.fillRect(1120, 0, 160, Hh);
    vignette(ctx, 0.16);
    if (o.fadeOut && t > o.fadeOut[0]) {
      var a2 = U.smooth(o.fadeOut[0], o.fadeOut[1], t);
      ctx.fillStyle = 'rgba(0,0,0,' + a2 + ')'; ctx.fillRect(0, 0, W, Hh);
    }
    return sh;
  }

  /* 实体网纹话筒（源片花窗棚/餐厅镜头）：矩形镀铬网纹头 + 立杆。
   * 位置：shot1/6 等特写在画面下方正中；餐厅镜头在人物右侧。 */
  function drawMicStand(ctx, sh, t) {
    var mx = 620, my = 600, mw = 110, mh = 150;
    if (sh.n === 1 || sh.n === 6) { mx = 608; my = 680; mw = 118; mh = 190; }
    ctx.save();
    // 杆
    ctx.strokeStyle = '#3a3a42'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(mx, my + mh * 0.4); ctx.lineTo(mx, 760); ctx.stroke();
    // 网纹头（圆角矩形 + 交叉网纹）
    var g = ctx.createLinearGradient(mx - mw / 2, 0, mx + mw / 2, 0);
    g.addColorStop(0, '#6a6b74'); g.addColorStop(0.3, '#e8e9ee'); g.addColorStop(0.55, '#b9bac2'); g.addColorStop(1, '#55565e');
    ctx.fillStyle = g;
    U.rrect(ctx, mx - mw / 2, my - mh / 2, mw, mh, 14); ctx.fill();
    ctx.save();
    U.rrect(ctx, mx - mw / 2, my - mh / 2, mw, mh, 14); ctx.clip();
    ctx.strokeStyle = 'rgba(40,40,48,0.6)'; ctx.lineWidth = 2;
    ctx.beginPath();
    for (var i = -12; i <= 12; i++) {
      ctx.moveTo(mx - mw / 2, my - mh / 2 + i * 9 + mh / 2);
      ctx.lineTo(mx + mw / 2, my - mh / 2 + i * 9 + mh / 2 - 14);
      ctx.moveTo(mx - mw / 2, my - mh / 2 + i * 9 + mh / 2 - 14);
      ctx.lineTo(mx + mw / 2, my - mh / 2 + i * 9 + mh / 2);
    }
    ctx.stroke();
    // 顶部镀铬横条
    ctx.fillStyle = '#2e2e36'; ctx.fillRect(mx - mw / 2, my - mh / 2, mw, 12);
    ctx.fillStyle = '#d9dae0'; ctx.fillRect(mx - mw / 2, my - mh / 2 + 12, mw, 4);
    ctx.restore();
    ctx.strokeStyle = '#26262e'; ctx.lineWidth = 3;
    U.rrect(ctx, mx - mw / 2, my - mh / 2, mw, mh, 14); ctx.stroke();
    ctx.restore();
  }

  function render(ctx, t) {
    t = U.clamp(t, 0, H.storyboard.duration);
    var sh = H.storyboard.shots[shotIndex(t)];
    if (sh.n === 107 && H.shot107SourceStage && H.shot107SourceStage.draw(ctx,t)) return sh;
    if (sh.n === 80 && H.shot80SourceStage && H.shot80SourceStage.draw(ctx,t)) return sh;
    if (sh.n === 76 && H.shot76SourceStage && H.shot76SourceStage.draw(ctx,t)) return sh;
    if (sh.n === 58 && H.shot58SourceStage && H.shot58SourceStage.draw(ctx,t)) return sh;
    if (sh.n === 34 && H.shot34SourceStage && H.shot34SourceStage.draw(ctx,t)) return sh;
    if (sh.n === 120 && H.shot120SourceStage && H.shot120SourceStage.draw(ctx,t)) return sh;
    if (sh.n === 95 && H.shot95SourceStage && H.shot95SourceStage.draw(ctx,t)) return sh;
    if (sh.n === 69 && H.shot69SourceStage && H.shot69SourceStage.draw(ctx,t)) return sh;
    if (sh.n === 65 && H.shot65SourceStage && H.shot65SourceStage.draw(ctx,t)) return sh;
    if (sh.n === 37 && H.shot37SourceStage && H.shot37SourceStage.draw(ctx,t)) return sh;
    if (sh.n === 68 && H.shot68SourceStage && H.shot68SourceStage.draw(ctx,t)) return sh;
    if (sh.n === 71 && H.shot71SourceStage && H.shot71SourceStage.draw(ctx,t)) return sh;
    if (sh.n === 83 && H.shot83FullStage && H.shot83FullStage.draw(ctx,t)) return sh;
    if (sh.n === 121 && H.shot121SourceStage && H.shot121SourceStage.draw(ctx,t)) return sh;
    if (sh.n === 118 && H.shot118FullSourceStage && H.shot118FullSourceStage.draw(ctx,t)) return sh;
    if (sh.n === 117 && H.shot117SourceStage && H.shot117SourceStage.draw(ctx,t)) return sh;
    if (sh.n === 124 && H.shot124SourceStage && H.shot124SourceStage.draw(ctx,t)) return sh;
    if (sh.n === 123 && H.shot123SourceStage && H.shot123SourceStage.draw(ctx,t)) return sh;
    if (sh.n === 114 && H.shot114SourceStage && H.shot114SourceStage.draw(ctx,t)) return sh;
    if (sh.n === 86 && H.shot86SourceStage && H.shot86SourceStage.draw(ctx,t)) return sh;
    if (sh.n === 111 && H.shot111SourceStage && H.shot111SourceStage.draw(ctx,t)) return sh;
    if (sh.n === 113 && H.shot113SourceStage && H.shot113SourceStage.draw(ctx,t)) return sh;
    if (sh.n === 116 && H.shot116SourceStage && H.shot116SourceStage.draw(ctx,t)) return sh;
    if (sh.n === 75 && H.shot75SourceStage && H.shot75SourceStage.draw(ctx,t)) return sh;
    if (sh.n === 105 && H.shot105SourceStage && H.shot105SourceStage.draw(ctx,t)) return sh;
    if (sh.n === 106 && H.shot106SourceStage && H.shot106SourceStage.draw(ctx,t)) return sh;
    if (sh.n === 67 && H.shot67SourceStage && H.shot67SourceStage.draw(ctx,t)) return sh;
    if (sh.n === 97 && H.shot97SourceStage && H.shot97SourceStage.draw(ctx,t)) return sh;
    if (sh.n === 99 && H.shot99SourceStage && H.shot99SourceStage.draw(ctx,t)) return sh;
    if (sh.n === 39 && H.shot39SourceStage && H.shot39SourceStage.draw(ctx,t)) return sh;
    if (sh.n === 66 && H.shot66SourceStage && H.shot66SourceStage.draw(ctx,t)) return sh;
    if (sh.n === 82 && H.shot82SourceStage && H.shot82SourceStage.draw(ctx,t)) return sh;
    if (sh.n === 27 && H.shot27SourceStage && H.shot27SourceStage.draw(ctx,t)) return sh;
    if (sh.n === 31 && H.shot31SourceStage && H.shot31SourceStage.draw(ctx,t)) return sh;
    if (sh.n === 81 && H.shot81SourceStage && H.shot81SourceStage.draw(ctx,t)) return sh;
    if (sh.n === 16 && H.shot16SourceStage && H.shot16SourceStage.draw(ctx,t)) return sh;
    if (sh.n === 5 && H.shot5SourceStage && H.shot5SourceStage.draw(ctx,t)) return sh;
    if (sh.n === 12 && H.shot12SourceStage && H.shot12SourceStage.draw(ctx,t)) return sh;
    if (sh.n === 15 && H.shot15SourceStage && H.shot15SourceStage.draw(ctx,t)) return sh;
    if (sh.n === 47 && H.shot47SourceStage && H.shot47SourceStage.draw(ctx,t)) return sh;
    if (sh.n === 53 && H.shot53SourceStage && H.shot53SourceStage.draw(ctx,t)) return sh;
    if (sh.n === 55 && H.shot55SourceStage && H.shot55SourceStage.draw(ctx,t)) return sh;
    if (sh.n === 56 && H.shot56SourceStage && H.shot56SourceStage.draw(ctx,t)) return sh;
    if (sh.n === 48 && H.shot48SourceStage && H.shot48SourceStage.draw(ctx,t)) return sh;
    if (sh.n === 51 && H.cafe51Stage && H.cafe51Stage.draw(ctx,sh.n,t)) return sh;
    if (sh.n === 44 && H.shot44SourceStage && H.shot44SourceStage.draw(ctx,t)) return sh;
    if (sh.n === 46 && H.shot46SourceStage && H.shot46SourceStage.draw(ctx,t)) return sh;
    if (sh.n === 41 && H.shot41SourceStage && H.shot41SourceStage.draw(ctx,t)) return sh;
    if (sh.n === 43 && H.shot43SourceStage && H.shot43SourceStage.draw(ctx,t)) return sh;
    if (sh.n === 45 && H.shot45SourceStage && H.shot45SourceStage.draw(ctx,t)) return sh;
    if (sh.n === 49 && H.cafe49Stage && H.cafe49Stage.draw(ctx,sh.n,t)) return sh;
    if (sh.n === 40 && H.shot40SourceStage && H.shot40SourceStage.draw(ctx,t)) return sh;
    // #64: complete source portrait/gesture/microphone scene, commit after success.
    if (sh.n === 64 && H.shot64SourceStage && H.shot64SourceStage.draw(ctx,t)) return sh;
    // #74: complete source scene, only replaces after successful composition.
    if (sh.n === 74 && H.shot74SourceStage && H.shot74SourceStage.draw(ctx,t)) return sh;
    // #50: complete source scene, only replaces after successful composition.
    if (sh.n === 50 && H.shot50SourceStage && H.shot50SourceStage.draw(ctx,t)) return sh;
    // #72: complete source-based handspring scene, only replaces after success.
    if (sh.n === 72 && H.shot72SourceStage && H.shot72SourceStage.draw(ctx,t)) return sh;
    // #54: full source-anchored jump scene, only replaces after complete composition.
    if (sh.n === 54 && H.shot54SourceStage && H.shot54SourceStage.draw(ctx,t)) return sh;
    // #130 full source-anchored scene handles its measured fade exactly once.
    if (sh.n === 130 && H.shot130SourceStage && H.shot130SourceStage.draw(ctx,t)) return sh;
    var tr = H.tracks.shotTrack(t);
    if (tr && tr.actors.length) return renderTracked(ctx, t, sh, tr);
    // Only #83: the source prop anchors are independent of person-track availability.
    // If a source frame lacks tracked actors, offer the same complete replacement;
    // otherwise continue the untouched fallback rather than overlay a second pair.
    if (sh.n === 83 && H.shoe83Stage && !H.shoe83StageOff) {
      var footRec = ovSample(ov().feet83, t);
      if (footRec) {
        ctx.setTransform(1,0,0,1,0,0); ctx.fillStyle='#000'; ctx.fillRect(0,0,W,Hh);
        ctx.save(); ctx.beginPath(); ctx.rect(160,0,960,720); ctx.clip();
        S.draw('ground', ctx, {x:0,y:0,z:1}, t);
        var didFeet = H.shoe83Stage.draw(ctx,t,footRec);
        ctx.restore();
        if (didFeet) { ctx.setTransform(1,0,0,1,0,0); ctx.fillStyle='#000'; ctx.fillRect(0,0,160,Hh); ctx.fillRect(1120,0,160,Hh); vignette(ctx,0.16); return sh; }
      }
    }
    var u = U.clamp((t - sh.a) / Math.max(1e-6, sh.b - sh.a), 0, 1);
    var c = camAt(sh, u), o = sh.o;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#05060c'; ctx.fillRect(0, 0, W, Hh);

    if (sh.set === 'ground' && !o.feet) {
      // 影子镜头：水泥地 + 压扁的单色剪影
      S.draw('ground', ctx, { x: 0, y: 0, z: 1 }, t);
      drawSilhouette(ctx, sh, t, u, c);
      vignette(ctx, 0.28);
      return sh;
    }

    // 布景（内部自带相机变换）
    var so = { lamp: o.lamp ? { x: 620, y: -430 } : null };
      if (sh.set === 'arches' && o.persp) so.persp = o.persp;
      S.draw(sh.set, ctx, c, t, so);
    if (sh.set === 'ground') {
      // 脚步特写：地面按 1:1 绘制（避免颗粒被放大），只对人物应用机位
      S.draw('ground', ctx, { x: 0, y: 0, z: 1 }, t);
      applyCam(ctx, c);
      sh.cast.forEach(function (a) { actor(ctx, sh, t, u, a); });
      ctx.restore();
      vignette(ctx, 0.25);
      return sh;
    }

    // 人物与道具（世界坐标）
    applyCam(ctx, c);
    if (sh.set === 'cafe' && o.props) drawCafeProps(ctx);
    if (o.stand && !(sh.n === 6 && H.shot6Mic && !H.shot6MicOff)) drawStand(ctx);
    sh.cast.forEach(function (a) { actor(ctx, sh, t, u, a); });
    if (sh.set === 'cafe' && o.props) drawCafeFront(ctx);
    if (sh.set === 'bar' && o.fan) drawFan(ctx, t, c);
    ctx.restore();

    // Missing-track fallback: the same single screen-space foreground mic,
    // never the old world-space microphone transformed by the shot camera.
    if (o.stand && sh.n === 6 && H.shot6Mic && !H.shot6MicOff) H.shot6Mic.draw(ctx, t);

    if (sh.set === 'bar') S.draw('bar', ctx, c, t, { layer: 'front' });

    if (o.wipe) {
      // 镜头后段前景人物快速横扫遮挡（镜头内动作，不是切点）：屏幕空间
      var k = U.smooth(0.50, 0.98, u);
      if (k > 0.001) {
        var wx = U.lerp(1500, -500, k);
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.save(); ctx.globalAlpha = 0.94;
        ctx.fillStyle = '#1d1a1f';
        ctx.beginPath();
        ctx.moveTo(wx - 260, 760); ctx.bezierCurveTo(wx - 300, 300, wx - 170, -60, wx + 20, -140);
        ctx.bezierCurveTo(wx + 210, -60, wx + 300, 300, wx + 280, 760); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#2b2328'; ctx.beginPath(); ctx.arc(wx + 20, -200, 110, 0, 6.2832); ctx.fill();
        ctx.restore();
      }
    }

    if (sh.n === 6 && H.shot6Mic && !H.shot6MicOff) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, 160, Hh); ctx.fillRect(1120, 0, 160, Hh);
    }
    vignette(ctx, 0.22);
    if (o.fadeOut && t > o.fadeOut[0]) {
      var a2 = U.smooth(o.fadeOut[0], o.fadeOut[1], t);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = 'rgba(4,5,14,' + a2 + ')'; ctx.fillRect(0, 0, W, Hh);
    }
    return sh;
  }

  H.renderer = { render: render, shotIndex: shotIndex, camAt: camAt, W: W, H: Hh };
})(typeof window !== 'undefined' ? window : globalThis);
