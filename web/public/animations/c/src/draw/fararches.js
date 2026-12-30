/* #98 右侧远处第三小拱 + #106 远景拱廊/小舞者（仅这两镜）。
 * 数据：tools/fararches.json → pose-overrides.fararches（授权源帧真实 PTS 实测，960x720 有效画面坐标）。
 * #98：旧 bgscene 门控 w>=80 把 cx≈660–930 的远处第三小拱整条过滤，这里按逐帧实测 cx/w/top/floor/行色补回。
 * #106：旧 bgscene 门控失败回退通用布景（两扇等大拱+无斜天梁），这里按源帧实测拱洞/蓝砖墙/斜天棚重画，
 *       舞者用同镜 MediaPipe 骨架（tracks.sample）画白长袖+黑短裤人物。纯数值矢量，无位图。 */
(function (global) {
  'use strict';
  var H = global.Heji = global.Heji || {};
  var OX = 160, SW = 960, SH = 720;

  function data() { return H.poseOverrides && H.poseOverrides.fararches; }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function rgb(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
  function css(c, a) { return 'rgba(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ',' + (a === undefined ? 1 : a) + ')'; }
  function mix(a, b, f) { return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]; }
  function sh(c, k) { return [Math.min(255, c[0] * k), Math.min(255, c[1] * k), Math.min(255, c[2] * k)]; }

  /* ---------- #98：右侧远处第三小拱（逐 PTS 锚插值） ---------- */
  function sample98(t) {
    var D = data(); if (!D || !D.s98) return null;
    var A = D.s98.anchors, n = A.length, i = 0;
    if (t <= A[0].t) i = 0; else if (t >= A[n - 1].t) i = n - 2;
    else { while (i < n - 2 && A[i + 1].t <= t) i++; }
    var a = A[i], b = A[i + 1], f = clamp((t - a.t) / Math.max(1e-6, b.t - a.t), 0, 1);
    return { cx: a.cx + (b.cx - a.cx) * f, w: a.w + (b.w - a.w) * f, top: a.top + (b.top - a.top) * f,
      floor: a.floor + (b.floor - a.floor) * f, spring: a.spring + (b.spring - a.spring) * f,
      rim: a.rim + (b.rim - a.rim) * f };
  }

  function archPath(ctx, a) {
    var cx = a.cx + OX, hw = a.w / 2, sp = a.spring, tp = a.top;
    ctx.beginPath();
    ctx.moveTo(cx - hw, a.floor + 2); ctx.lineTo(cx - hw, sp);
    ctx.bezierCurveTo(cx - hw, sp - (sp - tp) * 1.18, cx - hw * 0.46, tp, cx, tp);
    ctx.bezierCurveTo(cx + hw * 0.46, tp, cx + hw, sp - (sp - tp) * 1.18, cx + hw, sp);
    ctx.lineTo(cx + hw, a.floor + 2); ctx.closePath();
  }

  function draw98(ctx, t) {
    var a = sample98(t); if (!a) return false;
    var cx = a.cx + OX, hw = a.w / 2, h = a.floor - a.top, sw = Math.max(4, h * 0.05);
    ctx.save();
    archPath(ctx, a); ctx.clip();
    // 洞内暗底（源片洞内右半与顶部为暗）
    ctx.fillStyle = 'rgba(30,26,34,0.97)';
    ctx.fillRect(cx - hw - 3, a.top - 6, a.w + 6, h + 12);
    // 洞内左侧暗紫柱
    ctx.fillStyle = 'rgba(40,26,64,0.95)';
    ctx.fillRect(cx - hw, a.top, hw * 0.22, h);
    // 洞内暖光区（源片：窄而亮，位于洞左半，底部渐亮）
    var wx = cx - hw * 0.82, ww = hw * 1.12, wy0 = a.top + h * 0.30, wy1 = a.floor - sw;
    var g = ctx.createLinearGradient(0, wy0, 0, wy1);
    g.addColorStop(0, 'rgba(122,64,18,0.98)'); g.addColorStop(0.45, '#c07a26');
    g.addColorStop(0.8, '#d89a3e'); g.addColorStop(1, '#e8b45c');
    ctx.fillStyle = g; ctx.fillRect(wx, wy0, ww, wy1 - wy0);
    // 暖区左缘暗过渡
    var lg = ctx.createLinearGradient(wx, 0, wx + ww * 0.3, 0);
    lg.addColorStop(0, 'rgba(28,20,30,0.85)'); lg.addColorStop(1, 'rgba(28,20,30,0)');
    ctx.fillStyle = lg; ctx.fillRect(wx, wy0, ww * 0.26, wy1 - wy0);
    // 暖区砖缝
    ctx.strokeStyle = 'rgba(96,44,10,0.28)'; ctx.lineWidth = 1;
    for (var y = wy0 + 3; y < wy1; y += 4.2) { ctx.beginPath(); ctx.moveTo(wx, y); ctx.lineTo(wx + ww, y); ctx.stroke(); }
    // 洞内右缘受光立面色带（源片右缘一线亮蓝）
    var rg = ctx.createLinearGradient(cx + hw * 0.42, 0, cx + hw, 0);
    rg.addColorStop(0, 'rgba(120,140,178,0)'); rg.addColorStop(0.75, 'rgba(150,168,206,0.72)');
    rg.addColorStop(1, 'rgba(196,214,246,0.9)');
    ctx.fillStyle = rg; ctx.fillRect(cx + hw * 0.5, a.top, hw * 0.5, h);
    // 底部浅蓝石台
    var sg = ctx.createLinearGradient(0, a.floor - sw, 0, a.floor + 2);
    sg.addColorStop(0, 'rgba(214,228,252,0.95)'); sg.addColorStop(0.5, 'rgba(160,180,220,0.95)');
    sg.addColorStop(1, 'rgba(96,116,166,0.95)');
    ctx.fillStyle = sg; ctx.fillRect(cx - hw, a.floor - sw, a.w, sw * 1.5);
    ctx.restore();
    // 拱券石边：源片为较宽的浅蓝白石带，外沿暗线
    archPath(ctx, a); ctx.strokeStyle = 'rgba(12,16,32,0.75)'; ctx.lineWidth = a.rim + 5; ctx.stroke();
    archPath(ctx, a); ctx.strokeStyle = 'rgba(150,168,206,0.95)'; ctx.lineWidth = a.rim + 1; ctx.stroke();
    archPath(ctx, a); ctx.strokeStyle = 'rgba(206,220,248,0.45)'; ctx.lineWidth = Math.max(1.5, a.rim * 0.35); ctx.stroke();
    // 拱顶小十字杆（源片该拱顶上方暗色杆件）
    var ty = a.top - 1;
    ctx.strokeStyle = 'rgba(26,30,50,0.75)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx, ty + 2); ctx.lineTo(cx, ty - h * 0.082); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - h * 0.045, ty - h * 0.05); ctx.lineTo(cx + h * 0.045, ty - h * 0.05); ctx.stroke();
    return true;
  }

  /* ---------- #106：远景拱廊背景 ---------- */
  function draw106Bg(ctx, D) {
    var s = D.s106, wall = rgb(s.wall), ceil = rgb(s.ceil), dark = rgb(s.dark);
    // 蓝砖墙基调
    var wg = ctx.createLinearGradient(0, 0, SW, 0);
    wg.addColorStop(0, css(sh(wall, 1.05))); wg.addColorStop(0.55, css(wall)); wg.addColorStop(1, css(sh(wall, 0.72)));
    ctx.fillStyle = wg; ctx.fillRect(OX, 0, SW, SH);
    // 透视砖缝：向右远处变密（左近右远）
    ctx.save(); ctx.beginPath(); ctx.rect(OX, 0, SW, SH); ctx.clip();
    var y = 40;
    while (y < 610) {
      var f = (y - 40) / 570, dy = 13 + 10 * f;
      ctx.strokeStyle = 'rgba(148,178,232,0.20)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(OX, y + 0.5); ctx.lineTo(OX + SW, y + 0.5); ctx.stroke();
      ctx.beginPath();
      for (var x = 0; x < SW; x += 46 + 18 * f) { ctx.moveTo(OX + x, y); ctx.lineTo(OX + x, y + dy); }
      ctx.stroke();
      y += dy;
    }
    // 斜天梁与吊顶（实测：顶右三角区，斜边向右下降）
    var b0 = s.beam[0], b1 = s.beam[1], k = (b1[1] - b0[1]) / (b1[0] - b0[0]);
    var yAt = function (x) { return b0[1] + (x - b0[0]) * k; };
    ctx.beginPath(); ctx.moveTo(OX + b0[0], b0[1]); ctx.lineTo(OX + SW, yAt(SW)); ctx.lineTo(OX + SW, 0); ctx.lineTo(OX + b0[0], 0); ctx.closePath();
    var cg = ctx.createLinearGradient(0, 0, 0, yAt(SW));
    cg.addColorStop(0, css(sh(ceil, 0.7))); cg.addColorStop(1, css(ceil));
    ctx.fillStyle = cg; ctx.fill();
    ctx.strokeStyle = 'rgba(190,205,240,0.55)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(OX + b0[0], b0[1]); ctx.lineTo(OX + SW, yAt(SW)); ctx.stroke();
    ctx.strokeStyle = 'rgba(6,10,24,0.55)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(OX + b0[0], b0[1] + 5); ctx.lineTo(OX + SW, yAt(SW) + 5); ctx.stroke();
    ctx.restore();

    // 拱洞：远→近
    s.arches.slice().sort(function (p, q) { return p.w - q.w; }).forEach(function (a) {
      var cx = a.cx + OX, hw = a.w / 2, top = Math.max(a.top, yAt(a.cx) + 8), spring = top + 0.42 * a.w;
      var A = { cx: a.cx, w: a.w, top: top, spring: spring, floor: a.floor };
      ctx.save(); archPath(ctx, A); ctx.clip();
      var warm = rgb(a.warm);
      var g = ctx.createLinearGradient(0, top, 0, a.floor);
      if (a.kind === 'dark') {
        g.addColorStop(0, css(dark)); g.addColorStop(0.7, css(mix(dark, [20, 28, 52], 0.5))); g.addColorStop(1, css(mix(dark, [40, 52, 86], 0.6)));
      } else {
        g.addColorStop(0, css(mix(warm, [6, 9, 24], 0.92))); g.addColorStop(0.3, css(mix(warm, [12, 14, 28], 0.6)));
        g.addColorStop(0.62, css(warm)); g.addColorStop(1, css(mix(warm, [255, 214, 158], 0.42)));
      }
      ctx.fillStyle = g; ctx.fillRect(cx - hw - 2, top - 4, a.w + 4, a.floor - top + 8);
      if (a.kind !== 'dark') {
        ctx.strokeStyle = 'rgba(40,22,10,0.30)'; ctx.lineWidth = 1;
        for (var yy = top + 0.45 * (a.floor - top); yy < a.floor - 4; yy += Math.max(5, a.w * 0.035)) {
          ctx.beginPath(); ctx.moveTo(cx - hw, yy); ctx.lineTo(cx + hw, yy); ctx.stroke();
        }
      }
      // 台阶亮石沿
      var sh2 = Math.max(5, 0.075 * a.w);
      var sg = ctx.createLinearGradient(0, a.floor - sh2, 0, a.floor + 2);
      sg.addColorStop(0, css(mix(rgb(a.sill), [230, 238, 255], 0.35), 0.95)); sg.addColorStop(1, css(sh(rgb(a.sill), 0.5), 0.9));
      ctx.fillStyle = sg; ctx.fillRect(cx - hw, a.floor - sh2, a.w, sh2 * 1.5);
      // 洞内右侧受光石柱边（源片每个拱右缘一道亮石条）
      var pg = ctx.createLinearGradient(cx + hw * 0.18, 0, cx + hw, 0);
      pg.addColorStop(0, 'rgba(150,175,225,0)'); pg.addColorStop(1, css(mix(rgb(a.sill), [214, 226, 250], 0.4), 0.72));
      ctx.fillStyle = pg; ctx.fillRect(cx - hw, top, a.w, a.floor - top);
      ctx.restore();
      // 拱券边
      ctx.lineJoin = 'round';
      archPath(ctx, A); ctx.strokeStyle = 'rgba(8,12,26,0.8)'; ctx.lineWidth = a.rim + 4; ctx.stroke();
      archPath(ctx, A); ctx.strokeStyle = css(mix(rgb(a.sill), [120, 140, 184], 0.5), 0.92); ctx.lineWidth = a.rim; ctx.stroke();
      archPath(ctx, A); ctx.strokeStyle = 'rgba(6,10,24,0.55)'; ctx.lineWidth = 2; ctx.stroke();
    });

    // 地面：暗蓝灰，近处略亮（实测）
    var gy = 604;
    var fg = ctx.createLinearGradient(0, gy, 0, SH);
    fg.addColorStop(0, 'rgba(20,28,48,0.96)'); fg.addColorStop(0.55, 'rgba(52,66,96,0.96)'); fg.addColorStop(1, 'rgba(24,32,52,0.98)');
    ctx.fillStyle = fg; ctx.fillRect(OX, gy, SW, SH - gy);
    ctx.fillStyle = 'rgba(150,170,215,0.14)'; ctx.fillRect(OX, gy, SW, 2);
  }

  /* ---------- #106：舞者（同镜 MediaPipe 骨架，白长袖+黑短裤+深肤色） ---------- */
  function seg(ctx, a, b, w0, w1, col) {
    var dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
    ctx.fillStyle = col; ctx.beginPath();
    ctx.moveTo(a[0] + nx * w0, a[1] + ny * w0); ctx.lineTo(b[0] + nx * w1, b[1] + ny * w1);
    ctx.lineTo(b[0] - nx * w1, b[1] - ny * w1); ctx.lineTo(a[0] - nx * w0, a[1] - ny * w0);
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(a[0], a[1], w0, 0, 6.2832); ctx.fill();
    ctx.beginPath(); ctx.arc(b[0], b[1], w1, 0, 6.2832); ctx.fill();
  }

  function draw106Dancer(ctx, k) {
    if (!k) return;
    var sw = Math.hypot(k.shr[0] - k.shl[0], k.shr[1] - k.shl[1]);
    var hipW = Math.hypot(k.hipr[0] - k.hipl[0], k.hipr[1] - k.hipl[1]);
    var u = clamp(sw, 14, 78);
    if (k.shl[2] < 0.25 || k.shr[2] < 0.25) u = clamp(hipW * 1.35, 14, 78);
    var skin = '#6d452a', skinD = '#543219', shirt = '#f1eee6', shirtS = '#cfc9bb', short = '#1b1b21', hair = '#191512';
    var sA = [k.shl[0], k.shl[1]], sB = [k.shr[0], k.shr[1]];
    var hA = [k.hipl[0], k.hipl[1]], hB = [k.hipr[0], k.hipr[1]];
    var eA = [k.ell[0], k.ell[1]], eB = [k.elr[0], k.elr[1]];
    var wA = [k.wrl[0], k.wrl[1]], wB = [k.wrr[0], k.wrr[1]];
    var kA = [k.knl[0], k.knl[1]], kB = [k.knr[0], k.knr[1]];
    var aA = [k.ankl[0], k.ankl[1]], aB = [k.ankr[0], k.ankr[1]];
    var okL = function (p) { return p && p[2] !== undefined && p[2] > 0.15; };
    // 腿：小腿（深肤色）+ 大腿（黑短裤）
    if (k.knl[2] > 0.15 && k.ankl[2] > 0.15) {
      seg(ctx, kA, aA, u * 0.24, u * 0.17, skin);
      seg(ctx, hA, kA, u * 0.30, u * 0.24, short);
      ctx.fillStyle = '#d8d4c8'; ctx.beginPath(); ctx.ellipse(aA[0], aA[1], u * 0.22, u * 0.13, 0, 0, 6.2832); ctx.fill();
    }
    if (k.knr[2] > 0.15 && k.ankr[2] > 0.15) {
      seg(ctx, kB, aB, u * 0.24, u * 0.17, skin);
      seg(ctx, hB, kB, u * 0.30, u * 0.24, short);
      ctx.fillStyle = '#d8d4c8'; ctx.beginPath(); ctx.ellipse(aB[0], aB[1], u * 0.22, u * 0.13, 0, 0, 6.2832); ctx.fill();
    }
    // 躯干：肩-髋四边（白长袖）
    ctx.fillStyle = shirt; ctx.beginPath();
    ctx.moveTo(sA[0], sA[1]); ctx.lineTo(sB[0], sB[1]); ctx.lineTo(hB[0], hB[1]); ctx.lineTo(hA[0], hA[1]); ctx.closePath(); ctx.fill();
    ctx.fillStyle = shirtS; ctx.beginPath();
    var cx = (sA[0] + sB[0] + hA[0] + hB[0]) / 4, cy = (sA[1] + sB[1] + hA[1] + hB[1]) / 4;
    ctx.moveTo(cx, cy); ctx.lineTo(sB[0], sB[1]); ctx.lineTo(hB[0], hB[1]); ctx.closePath(); ctx.fill();
    // 手臂：上臂/前臂白袖 + 手
    [['ell', 'wrl', eA, wA], ['elr', 'wrr', eB, wB]].forEach(function (r, i) {
      var e = r[2], w = r[3], s = i ? sB : sA;
      if (k[r[0]][2] > 0.15) seg(ctx, s, e, u * 0.26, u * 0.22, shirt);
      if (w[2] !== undefined && w[2] > 0.15) {
        seg(ctx, e, w, u * 0.20, u * 0.15, shirt);
        var dx = w[0] - e[0], dy = w[1] - e[1], L = Math.hypot(dx, dy) || 1;
        ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(w[0] + dx / L * u * 0.16, w[1] + dy / L * u * 0.16, u * 0.17, 0, 6.2832); ctx.fill();
      }
    });
    // 头：发+脸（鼻定位）
    var nx = k.nose[0], ny = k.nose[1], hr = u * 0.40;
    var hcx = nx, hcy = ny - hr * 0.35;
    ctx.fillStyle = hair; ctx.beginPath(); ctx.arc(hcx, hcy - hr * 0.18, hr * 1.03, 0, 6.2832); ctx.fill();
    ctx.fillStyle = skin; ctx.beginPath(); ctx.ellipse(hcx, hcy + hr * 0.10, hr * 0.86, hr * 0.92, 0, 0, 6.2832); ctx.fill();
    ctx.fillStyle = hair; ctx.beginPath(); ctx.ellipse(hcx, hcy - hr * 0.52, hr * 0.95, hr * 0.55, 0, Math.PI, 0, false); ctx.fill();
  }

  function draw106(ctx, t) {
    var D = data(); if (!D || !D.s106) return false;
    ctx.save();
    ctx.beginPath(); ctx.rect(OX, 0, SW, SH); ctx.clip();
    draw106Bg(ctx, D);
    var sm = H.tracks && H.tracks.sample ? H.tracks.sample(t) : null;
    if (sm && sm.actors && sm.actors.length) {
      var a = sm.actors[0];
      var ki = 0, bv = -1;
      sm.actors.forEach(function (q, i) { var v = Math.min(q.shl[2], q.shr[2]); if (v > bv) { bv = v; ki = i; } });
      draw106Dancer(ctx, sm.actors[ki]);
    }
    ctx.restore();
    return true;
  }

  H.farArches = { draw98: draw98, draw106: draw106, sample98: sample98 };
})(typeof window !== 'undefined' ? window : globalThis);
