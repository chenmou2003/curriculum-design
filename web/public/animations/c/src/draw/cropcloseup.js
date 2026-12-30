/* #3 / #84 源可见局部裁切镜头（基于授权源真实 PTS 逐帧矢量轮廓，绝不画头/假肢）。
 * #3 (0.913–1.946s)：仅地面黑皮鞋 + 灰白裤脚 + 接触阴影 + 竖直话筒杆/底座；无完整人体、无大窗。
 * #84 (119.946–120.813s)：仅白T恤髋以上 + 深色裤腰 + 拍动双臂/手；无头、不全身穿出画。
 * 数据：tools/cropcloseup.json → poseOverrides.cropcloseup（960x720 有效画面坐标，运行时纯矢量）。 */
(function (global) {
  'use strict';
  var H = global.Heji, U = H.util, L = U.lerp, OX = 160;

  function data() { return H.poseOverrides && H.poseOverrides.cropcloseup; }
  function sample(A, t) {
    if (!A || !A.length) return null;
    if (t <= A[0].t) return { a: A[0], b: A[0], u: 0 };
    var hi = A.length - 1;
    if (t >= A[hi].t) return { a: A[hi], b: A[hi], u: 0 };
    var lo = 0;
    while (hi - lo > 1) { var m = (lo + hi) >> 1; if (A[m].t <= t) lo = m; else hi = m; }
    return { a: A[lo], b: A[hi], u: (t - A[lo].t) / (A[hi].t - A[lo].t) };
  }
  function mix(a, b, u) { return U.mix(a, b, u); }
  function col(s, k, d) {
    var A = s.a[k], B = s.b[k];
    return A && B ? mix(A, B, s.u) : (A || d);
  }
  function curve(ctx, pts, closed) {
    var n = pts.length;
    if (n < 2) return;
    ctx.beginPath();
    ctx.moveTo(pts[0][0] + OX, pts[0][1]);
    if (n === 2) { ctx.lineTo(pts[1][0] + OX, pts[1][1]); return; }
    var cnt = closed ? n : n - 1;
    for (var i = 0; i < cnt; i++) {
      var p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      if (!closed && i === n - 2) p3 = p2;
      ctx.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6 + OX, p1[1] + (p2[1] - p0[1]) / 6,
                        p2[0] - (p3[0] - p1[0]) / 6 + OX, p2[1] - (p3[1] - p1[1]) / 6,
                        p2[0] + OX, p2[1]);
    }
    if (closed) ctx.closePath();
  }
  function fillCurve(ctx, pts, fill) {
    if (!pts || pts.length < 3) return;
    curve(ctx, pts, true); ctx.fillStyle = fill; ctx.fill();
  }
  function ptsMix(p, q, u) {
    if (!p || !q) return p || q || [];
    if (typeof p[0] === 'number') return [L(p[0], q[0], u), L(p[1], q[1], u)];
    if (p.length !== q.length) return u < 0.5 ? p : q;
    return p.map(function (v, i) { return [L(v[0], q[i][0], u), L(v[1], q[i][1], u)]; });
  }
  function morphPoly(s, key) {
    return ptsMix(s.a[key], s.b[key], s.u);
  }
  function baseFill(ctx, c) {
    ctx.fillStyle = c; ctx.fillRect(OX, 0, 960, 720);
  }

  /* ---------- #3：地面鞋/裤脚/竖杆 ---------- */
  function draw3(ctx, t) {
    var D = data(); if (!D || !D.s3) return false;
    var s = sample(D.s3, t); if (!s) return false;
    var A = s.a, B = s.b, u = s.u;
    var floor = col(s, 'floor', '#c6c9df');
    // 地面：近蓝白亮面 + 远处灰白过渡 + 接触影带
    var g = ctx.createLinearGradient(OX, 240, OX + 960, 720);
    g.addColorStop(0, '#d7daf0'); g.addColorStop(0.45, floor); g.addColorStop(1, '#b8bdd2');
    baseFill(ctx, g);
    ctx.fillStyle = 'rgba(126,131,150,0.22)';
    ctx.beginPath(); ctx.moveTo(OX, 280); ctx.lineTo(OX + 960, 250);
    ctx.lineTo(OX + 960, 330); ctx.lineTo(OX, 360); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(92,96,110,0.13)';
    ctx.beginPath(); ctx.moveTo(OX, 485); ctx.lineTo(OX + 960, 455);
    ctx.lineTo(OX + 960, 720); ctx.lineTo(OX, 720); ctx.closePath(); ctx.fill();

    // 竖直话筒杆（实测逐帧中心线，棕色木杆 + 下部银色金属杆 + 底部圆盘）
    var pole = ptsMix(A.pole, B.pole, u);
    var pc = col(s, 'poleC', '#6b3c1c');
    if (pole.length > 1) {
      ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (var i = 0; i < pole.length - 1; i++) {
        var y0 = pole[i][1], y1 = pole[i + 1][1];
        var isMetal = y0 >= 520;
        ctx.strokeStyle = isMetal ? '#a6a9b4' : pc;
        ctx.lineWidth = isMetal ? 13 : 17;
        ctx.beginPath(); ctx.moveTo(pole[i][0] + OX, y0); ctx.lineTo(pole[i + 1][0] + OX, y1); ctx.stroke();
        if (!isMetal) {
          ctx.strokeStyle = 'rgba(255,205,150,0.35)'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(pole[i][0] + OX - 5, y0); ctx.lineTo(pole[i + 1][0] + OX - 5, y1); ctx.stroke();
          ctx.strokeStyle = 'rgba(35,18,8,0.45)'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(pole[i][0] + OX + 7, y0); ctx.lineTo(pole[i + 1][0] + OX + 7, y1); ctx.stroke();
        }
      }
      var bx = pole[pole.length - 1][0] + OX;
      ctx.fillStyle = '#5c5c60';
      ctx.beginPath(); ctx.ellipse(bx, 714, 150, 26, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(30,30,34,0.45)';
      ctx.beginPath(); ctx.ellipse(bx, 718, 155, 21, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // 鞋底着地接触阴影（按鞋底中心椭圆 + 柔和扩散）
    var box = ptsMix(A.shoeBox, B.shoeBox, u), toe = ptsMix(A.toe, B.toe, u), heel = ptsMix(A.heel, B.heel, u);
    if (box.length === 2) { box = A.shoeBox; toe = A.toe; heel = A.heel; }
    var ct = ptsMix(A.contact, B.contact, u); if (ct.length === 2) ct = A.contact;
    if (!box || box.length < 4 || !isFinite(box[0]) || !isFinite(box[2]) || !toe || !heel) return true;
    // 源帧鞋底接触阴影：沿鞋底 long axis 的柔和椭圆，而非全鞋宽大影
    var cg = ctx.createRadialGradient(ct[0] + OX, ct[1] + 4, 4,
                                      ct[0] + OX, ct[1] + 4, 92);
    cg.addColorStop(0, 'rgba(40,34,30,0.46)'); cg.addColorStop(0.55, 'rgba(72,68,72,0.20)'); cg.addColorStop(1, 'rgba(90,92,105,0)');
    ctx.fillStyle = cg;
    ctx.beginPath(); ctx.ellipse(ct[0] + OX, ct[1] + 4, 92, 15, -0.04, 0, Math.PI * 2); ctx.fill();

    // 灰白裤脚（从上缘进入，实测裁切轮廓；缺失帧用相邻帧平移）
    var pant = morphPoly(s, 'pant');
    if (!pant || !pant.length) { pant = A.pant || B.pant || []; }
    if (pant.length > 2) {
      var pg = ctx.createLinearGradient(200 + OX, 0, 620 + OX, 0);
      pg.addColorStop(0, '#aeb1bc'); pg.addColorStop(0.35, col(s, 'pantC', '#c8cbd4'));
      pg.addColorStop(0.72, '#dfe1e8'); pg.addColorStop(1, '#aeb2bd');
      fillCurve(ctx, pant, pg);
      // 裤脚折边阴影与褶线
      var py = Math.max.apply(null, pant.map(function (p) { return p[1]; }));
      var px0 = Math.min.apply(null, pant.map(function (p) { return p[0]; }));
      var px1 = Math.max.apply(null, pant.map(function (p) { return p[0]; }));
      ctx.strokeStyle = 'rgba(70,74,88,0.38)'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(px0 + OX + 12, py - 42); ctx.quadraticCurveTo((px0 + px1) / 2 + OX, py - 26, px1 + OX - 12, py - 46); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(px0 + OX + 24, py - 28); ctx.quadraticCurveTo((px0 + px1) / 2 + OX, py - 12, px1 + OX - 24, py - 30); ctx.stroke();
    }

    // 黑皮鞋：实测鞋轮廓 + 鞋头/鞋跟/鞋底/鞋面光泽
    var shoe = morphPoly(s, 'shoe');
    if (shoe.length > 2) {
      var sc = col(s, 'shoeC', '#241910');
      var sx0 = box[0] + OX, sx1 = box[2] + OX;
      var lg = ctx.createLinearGradient(sx0, 0, sx1, 0);
      lg.addColorStop(0, '#0c0908'); lg.addColorStop(0.28, sc); lg.addColorStop(0.58, '#392a1c');
      lg.addColorStop(0.82, '#1c140e'); lg.addColorStop(1, '#0b0807');
      fillCurve(ctx, shoe, lg);
      // 鞋面反光（鞋头弧面）
      var tx = toe[0] + OX, ty = Math.min(toe[1], heel[1] + 70), hx = heel[0] + OX, hy = heel[1];
      ctx.save();
      curve(ctx, shoe, true); ctx.clip();
      var hl = ctx.createRadialGradient(tx + 95, ty - 24, 3, tx + 95, ty - 24, 58);
      hl.addColorStop(0, 'rgba(215,200,175,0.28)'); hl.addColorStop(0.45, 'rgba(130,115,90,0.10)'); hl.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = hl;
      ctx.beginPath(); ctx.ellipse(tx + 95, ty - 24, 58, 22, -0.14, 0, Math.PI * 2); ctx.fill();
      // 鞋帮折线
      ctx.strokeStyle = 'rgba(10,7,5,0.45)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(tx + 95, ty - 42); ctx.quadraticCurveTo((tx + hx) / 2 + 10, ty - 62, hx - 40, hy - 48); ctx.stroke();
      ctx.restore();
      // 鞋底（实测底缘）
      var sole = ptsMix(A.sole, B.sole, u);
      if (sole.length > 2) {
        ctx.strokeStyle = '#1e1713'; ctx.lineWidth = 4;
        curve(ctx, sole.map(function (p) { return [p[0], p[1] - 2]; }), false); ctx.stroke();
      }
      // 鞋跟底线
      ctx.strokeStyle = '#0d0a09'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(hx - 24, hy - 10); ctx.lineTo(hx + 8, hy - 10); ctx.stroke();
    }
    return true;
  }

  /* ---------- #84：白T恤髋以上 + 拍动手臂（无头） ---------- */
  function draw84(ctx, t) {
    var D = data(); if (!D || !D.s84) return false;
    var s = sample(D.s84, t); if (!s) return false;
    var A = s.a, B = s.b, u = s.u;
    // 灰白砖墙：实测砖块尺度/灰调（低频矢量，不复制位图纹理）
    var wc = '#aeb1b5';
    var wg = ctx.createLinearGradient(OX, 0, OX + 960, 720);
    wg.addColorStop(0, U.mix(wc, '#c3c6cb', 0.5));
    wg.addColorStop(0.5, wc);
    wg.addColorStop(1, U.mix(wc, '#6f7378', 0.35));
    baseFill(ctx, wg);
    var bh = 42, bw = 148;
    for (var row = -1; row < 18; row++) {
      var y = row * bh, off = (row % 2) * (bw / 2);
      ctx.fillStyle = 'rgba(70,72,76,0.22)';
      ctx.fillRect(OX, y, 960, 3);
      for (var x = OX - bw; x < OX + 960 + bw; x += bw) {
        var v = ((row * 7 + Math.round(x / bw) * 13) % 5) * 6 - 12;
        ctx.fillStyle = 'rgba(' + (v < 0 ? '35,38,42,' : '235,238,242,') + (Math.abs(v) / 260) + ')';
        ctx.fillRect(x + off + 3, y + 3, bw - 7, bh - 7);
        ctx.fillStyle = 'rgba(255,255,255,0.05)';
        ctx.fillRect(x + off + 5, y + 5, bw - 11, 4);
      }
    }

    var pants = morphPoly(s, 'pants');
    var shirt = morphPoly(s, 'shirt');
    var skC = col(s, 'skinC', '#9a6558');
    var skins = u < 0.5 ? A.skin : B.skin;
    if (typeof skins[0][0] === 'number') skins = [skins];

    // 深色裤腰（下缘裁切，无腿）
    if (pants.length > 2) {
      var pg = ctx.createLinearGradient(300 + OX, 480, 900 + OX, 720);
      pg.addColorStop(0, col(s, 'pantsC', '#33353b')); pg.addColorStop(0.55, '#1d1f24'); pg.addColorStop(1, '#2b2d33');
      fillCurve(ctx, pants, pg);
      ctx.strokeStyle = 'rgba(120,122,130,0.25)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(340 + OX, 500); ctx.quadraticCurveTo(600 + OX, 540, 900 + OX, 520); ctx.stroke();
    }
    // 拍动的手臂与手（先画皮肤，白T恤袖口再覆盖上臂根部，保证无头/无假肢）
    skins.forEach(function (p) {
      if (p.length < 3) return;
      var g2 = ctx.createLinearGradient(0, 160, OX + 960, 500);
      g2.addColorStop(0, U.mix(skC, '#c58b66', 0.22)); g2.addColorStop(0.55, skC);
      g2.addColorStop(1, U.mix(skC, '#8e5742', 0.18));
      fillCurve(ctx, p, g2);
    });
    // 白 T 恤（上缘裁切，无头/无领口）
    if (shirt.length > 2) {
      var sg = ctx.createLinearGradient(250 + OX, 0, 900 + OX, 400);
      sg.addColorStop(0, '#f8f8fc'); sg.addColorStop(0.45, col(s, 'shirtC', '#e8e8f2'));
      sg.addColorStop(0.78, '#d8d9e6'); sg.addColorStop(1, '#efeff7');
      fillCurve(ctx, shirt, sg);
      ctx.save(); curve(ctx, shirt, true); ctx.clip();
      ctx.strokeStyle = 'rgba(120,124,145,0.16)'; ctx.lineWidth = 3;
      for (var i = 0; i < 4; i++) {
        var fx = 420 + i * 95 + OX;
        ctx.beginPath(); ctx.moveTo(fx, 0); ctx.quadraticCurveTo(fx + 18, 180, fx - 12, 380); ctx.stroke();
      }
      ctx.restore();
    }
    return true;
  }

  function draw(ctx, shot, t) {
    if (shot === 3) return draw3(ctx, t);
    if (shot === 84) return draw84(ctx, t);
    return false;
  }
  H.cropCloseup = { draw: draw };
})(typeof window !== 'undefined' ? window : globalThis);
