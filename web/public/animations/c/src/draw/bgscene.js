/* 拱廊参数化矢量场景（真实 PTS 背景地标拟合；数据 tools/extract/bgscene.py → src/data/bgscene.js）。
 * 拱 = 半椭圆拱顶（canvas ellipse 连续曲线）+ 竖边，墙色/洞内暖砖/拱券石边色全部实测；
 * 镜内相机 cam[t]（拱洞地标线性拟合的平移/缩放）只作用于背景，演员保持源人体运动绝对坐标。
 * 门控失败或低置信镜头 ok=0 → 不接管，保留旧矢量布景。无位图/视频/Base64。 */
(function (global) {
  'use strict';
  var H = global.Heji = global.Heji || {};
  var OX = 160, SW = 960, SH = 720;
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

  var _clean = false;
  function sanitize() {
    if (_clean) return;
    var D = H.bgScene; _clean = true;
    if (!D || !D.shots) return;
    Object.keys(D.shots).forEach(function (k) {
      var r = D.shots[k];
      if (!r || !r.ok) return;
      var bad = false;
      (r.anchors || []).forEach(function (A) {
        A.arches = (A.arches || []).filter(function (a) {
          return a.w >= 80 && a.floor <= 640 && a.top >= 0 && a.spring > a.top + 18 && a.cx > -0.2 * a.w && a.cx < 960 + 0.2 * a.w;
        });
        if (!A.arches.length) bad = true;
      });
      if (bad || !r.anchors || r.anchors.length < 3) { r.ok = 0; r.anchors = []; r.cam = []; }
    });
  }
  function rec(n) { sanitize(); var D = H.bgScene; return D && D.shots ? D.shots[String(n)] : null; }
  function isOk(n) { var r = rec(n); return !!(r && r.ok); }

  function rgb(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
  function mix(a, b, f) { return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]; }
  function css(c, a) { return 'rgba(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ',' + (a === undefined ? 1 : a) + ')'; }
  function sh(c, k) { return [Math.min(255, c[0] * k), Math.min(255, c[1] * k), Math.min(255, c[2] * k)]; }

  /* 锚帧间按绝对时间线性插值（拱参数 + 实测色） */
  function sample(r, t) {
    var A = r.anchors, n = A.length, i = 0;
    if (t <= A[0].t) i = 0;
    else if (t >= A[n - 1].t) i = n - 2;
    else { while (i < n - 2 && A[i + 1].t <= t) i++; }
    var a = A[i], b = A[i + 1], f = clamp((t - a.t) / Math.max(1e-6, b.t - a.t), 0, 1);
    var na = Math.min(a.arches.length, b.arches.length), list = [];
    for (var j = 0; j < na; j++) {
      var p = a.arches[j], q = b.arches[j];
      list.push({ cx: p.cx + (q.cx - p.cx) * f, w: p.w + (q.w - p.w) * f, top: p.top + (q.top - p.top) * f,
        spring: p.spring + (q.spring - p.spring) * f, floor: p.floor + (q.floor - p.floor) * f,
        rim: p.rim + (q.rim - p.rim) * f });
    }
    if (!list.length) list.push({ cx: a.arches[0] ? a.arches[0].cx : 480, w: 300, top: 120, spring: 260, floor: 520, rim: 14 });
    return {
      list: list, wallC: mix(rgb(a.wall), rgb(b.wall), f), warmC: mix(rgb(a.warm), rgb(b.warm), f),
      rimC: mix(rgb(a.rim), rgb(b.rim), f),
      horizon: a.horizon && b.horizon ? [a.horizon[0] + (b.horizon[0] - a.horizon[0]) * f, a.horizon[1] + (b.horizon[1] - a.horizon[1]) * f] : null
    };
  }

  /* 透视砖墙：竖缝与水平缝按 w 缩放（近处宽、远处窄 → 真实透视感），色差按哈希 */
  function brickWall(ctx, wallC, hy, unit) {
    var yTop = 0, yBot = SH;
    ctx.save();
    // 水平砖缝（y 间距随深度等比缩窄：以地平线 hy 为基准）
    var rows = [], y = yTop, dy = 21 * unit;
    while (y < yBot && rows.length < 80) {
      rows.push(y);
      var depth = hy ? Math.max(0.35, Math.abs(y - hy) / (SH - hy)) : 1;
      y += Math.max(4, dy * depth); dy *= 1.015;
    }
    for (var k = 0; k < rows.length; k++) {
      var ya = rows[k], yb = rows[k + 1] === undefined ? yBot : rows[k + 1], hh = yb - ya;
      if (hh < 0.8) continue;
      var depth2 = hy ? Math.max(0.32, Math.abs(ya - hy) / (SH - hy)) : 1;
      var bw = Math.max(8, 120 * unit * depth2);
      var off = (k % 2) * bw * 0.5;
      for (var x = OX - off; x < OX + SW; x += bw) {
        var hsh = ((Math.round(x * 0.37) * 131 + k * 977) % 1000) / 1000;
        ctx.fillStyle = css(hsh < 0.5 ? sh(wallC, 1.05 + hsh * 0.16) : sh(wallC, 0.86 - (hsh - 0.5) * 0.2), 0.9);
        ctx.fillRect(x + 0.7, ya + 0.6, bw - 1.4, hh - 1.2);
      }
      ctx.strokeStyle = css(sh(wallC, 0.46), 0.55); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(OX, ya + 0.5); ctx.lineTo(OX + SW, ya + 0.5); ctx.stroke();
      ctx.strokeStyle = css(sh(wallC, 0.5), 0.45);
      ctx.beginPath();
      for (var x2 = OX - off; x2 < OX + SW; x2 += bw) { ctx.moveTo(x2, ya); ctx.lineTo(x2, yb); }
      ctx.stroke();
    }
    ctx.restore();
  }

  function archPath(ctx, a) {
    var cx = a.cx + OX, hw = a.w / 2, hh = Math.max(6, a.spring - a.top);
    var spring = a.spring, bot = Math.max(a.floor, a.spring + 4);
    ctx.beginPath();
    ctx.moveTo(cx - hw, bot + 2);
    ctx.lineTo(cx - hw, spring);
    ctx.ellipse(cx, spring, hw, hh, 0, Math.PI, 0, false);
    ctx.lineTo(cx + hw, bot + 2);
    ctx.closePath();
  }

  function drawArch(ctx, a, col, unit, hy) {
    var cx = a.cx + OX, hw = a.w / 2, hh = Math.max(6, a.spring - a.top);
    // 洞内：暗顶 → 暖砖 → 底部地面暖光（连续渐变）
    ctx.save(); archPath(ctx, a); ctx.clip();
    var g = ctx.createLinearGradient(0, a.top, 0, a.floor);
    g.addColorStop(0, css(mix(col.warmC, [5, 8, 26], 0.9)));
    g.addColorStop(0.2, css(mix(col.warmC, [8, 12, 34], 0.68)));
    g.addColorStop(0.45, css(mix(col.warmC, [26, 20, 32], 0.16)));
    g.addColorStop(0.75, css(col.warmC));
    g.addColorStop(1, css(mix(col.warmC, [255, 222, 170], 0.55)));
    ctx.fillStyle = g; ctx.fillRect(cx - hw - 2, a.top - 4, a.w + 4, a.floor - a.top + 8);
    // 洞内砖纹（透视横缝 + 错缝竖缝）
    var y = a.top + 0.36 * (a.floor - a.top), step = Math.max(4, 0.04 * (a.floor - a.top)), row = 0;
    ctx.strokeStyle = css(sh(col.warmC, 0.55), 0.32); ctx.lineWidth = 1;
    while (y < a.floor) {
      ctx.beginPath(); ctx.moveTo(cx - hw, y); ctx.lineTo(cx + hw, y); ctx.stroke();
      var bw = Math.max(12, 0.16 * a.w), off = (row % 2) * bw * 0.5;
      ctx.beginPath();
      for (var x = cx - hw - off; x < cx + hw; x += bw) { ctx.moveTo(x, y); ctx.lineTo(x, y + step * 1.05); }
      ctx.stroke();
      y += step; step *= 1.14; row++;
    }
    // 洞内顶部暗影 / 两侧暗边 / 底部亮光
    var ig = ctx.createLinearGradient(cx - hw, 0, cx + hw, 0);
    ig.addColorStop(0, 'rgba(4,8,28,0.62)'); ig.addColorStop(0.18, 'rgba(4,8,28,0)');
    ig.addColorStop(0.82, 'rgba(4,8,28,0)'); ig.addColorStop(1, 'rgba(4,8,28,0.5)');
    ctx.fillStyle = ig; ctx.fillRect(cx - hw, a.top, a.w, a.floor - a.top + 6);
    var sg = ctx.createLinearGradient(0, a.floor - 0.28 * (a.floor - a.top), 0, a.floor + 8);
    sg.addColorStop(0, 'rgba(255,214,150,0)'); sg.addColorStop(1, 'rgba(255,228,176,0.68)');
    ctx.fillStyle = sg; ctx.fillRect(cx - hw, a.floor - 0.28 * (a.floor - a.top), a.w, 0.28 * (a.floor - a.top) + 10);
    ctx.restore();
    // 2b) 洞口石阶沿（实测亮石色）：一条被照亮的平台边 + 阶下接触暗线
    var sh2 = Math.max(5, 0.045 * a.w);
    var sillG = ctx.createLinearGradient(0, a.floor - sh2, 0, a.floor + sh2 * 0.9);
    sillG.addColorStop(0, css(mix(col.rimC, [236, 240, 255], 0.55), 0.92));
    sillG.addColorStop(0.55, css(mix(col.rimC, [176, 186, 216], 0.4), 0.9));
    sillG.addColorStop(1, css(sh(col.rimC, 0.35), 0.85));
    ctx.save(); archPath(ctx, a); ctx.clip();
    ctx.fillStyle = sillG; ctx.fillRect(cx - hw, a.floor - sh2, a.w, sh2 * 1.9);
    ctx.fillStyle = 'rgba(4,7,22,0.55)'; ctx.fillRect(cx - hw, a.floor + sh2 * 0.9, a.w, 3);
    // 阶沿顶面高光
    ctx.fillStyle = 'rgba(226,236,255,0.5)'; ctx.fillRect(cx - hw * 0.92, a.floor - sh2, a.w * 0.92, 1.6);
    ctx.restore();
    // 拱券石边（实测 rim 色）+ 内外暗线
    ctx.lineJoin = 'round';
    archPath(ctx, a); ctx.strokeStyle = css(mix(col.rimC, [214, 222, 246], 0.3), 0.95); ctx.lineWidth = a.rim; ctx.stroke();
    archPath(ctx, a); ctx.strokeStyle = 'rgba(6,9,28,0.6)'; ctx.lineWidth = 2; ctx.stroke();
  }

  function draw(ctx, sh_, t) {
    var r = rec(sh_.n);
    if (!r || !r.ok) return false;
    var col = sample(r, t);
    var main = col.list[0], hy = col.horizon ? col.horizon[0] : main.floor;
    var unit = main.w / 420;
    ctx.save();
    ctx.beginPath(); ctx.rect(OX, 0, SW, SH); ctx.clip();
    // 1) 底墙：实测蓝砖墙色，上亮下暗
    var wg = ctx.createLinearGradient(0, 0, 0, SH);
    wg.addColorStop(0, css(sh(col.wallC, 1.06))); wg.addColorStop(0.5, css(col.wallC)); wg.addColorStop(1, css(sh(col.wallC, 0.5)));
    ctx.fillStyle = wg; ctx.fillRect(OX, 0, SW, SH);
    brickWall(ctx, col.wallC, hy, unit);
    // 1b) 天花板：最矮拱顶之上的暗吊顶（横向微斜，带受光边梁）
    var minTop = Math.min.apply(null, col.list.map(function (a) { return a.top; }));
    if (minTop > 70) {
      var yc0 = Math.max(12, minTop * 0.42), yc1 = Math.max(8, minTop * 0.24);
      var cg = ctx.createLinearGradient(0, 126, 0, yc0);
      cg.addColorStop(0, css(mix(col.wallC, [3, 5, 18], 0.72)));
      cg.addColorStop(1, css(mix(col.wallC, [8, 12, 34], 0.5)));
      ctx.fillStyle = cg;
      ctx.beginPath(); ctx.moveTo(OX, yc0);
      ctx.lineTo(OX + SW, yc1); ctx.lineTo(OX + SW, 0); ctx.lineTo(OX, 0); ctx.closePath(); ctx.fill();
      // 吊顶下沿受光梁线（源片顶部亮边）
      ctx.strokeStyle = css(mix(col.wallC, [196, 212, 255], 0.5), 0.55); ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(OX, yc0); ctx.lineTo(OX + SW, yc1); ctx.stroke();
      ctx.strokeStyle = 'rgba(3,5,18,0.5)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(OX, yc0 + 4); ctx.lineTo(OX + SW, yc1 + 4); ctx.stroke();
    }
    // 2) 拱洞远→近（小→大）
    var list = col.list.slice().sort(function (p, q) { return p.w - q.w; });
    list.forEach(function (a) { drawArch(ctx, a, col, unit, hy); });
    // 3) 地面：拱底以下暗地面 + 洞口暖色倒影
    var gy = Math.min(SH - 2, Math.max(hy, main.floor));
    if (gy < SH - 4) {
      var fg = ctx.createLinearGradient(0, gy, 0, SH);
      fg.addColorStop(0, css(sh(col.wallC, 0.34))); fg.addColorStop(1, css(sh(col.wallC, 0.12)));
      ctx.fillStyle = fg; ctx.fillRect(OX, gy, SW, SH - gy);
      ctx.fillStyle = 'rgba(150,170,235,0.16)'; ctx.fillRect(OX, gy, SW, 2);
      list.forEach(function (a) {
        var hw = a.w / 2;
        ctx.save(); ctx.translate(a.cx + OX, a.floor + 14); ctx.scale(1, 0.26);
        var pg = ctx.createRadialGradient(0, 0, 4, 0, 0, hw * 1.1);
        pg.addColorStop(0, css(mix(col.warmC, [255, 222, 174], 0.55), 0.5)); pg.addColorStop(1, 'rgba(255,200,140,0)');
        ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(0, 0, hw * 1.1, 0, 6.2832); ctx.fill();
        ctx.restore();
      });
    }
    // 4) 墙脚环境遮蔽 + 顶部压暗（与源片一致的暗角方向）
    var ao = ctx.createLinearGradient(0, SH - 110, 0, SH);
    ao.addColorStop(0, 'rgba(0,0,10,0)'); ao.addColorStop(1, 'rgba(0,0,10,0.5)');
    ctx.fillStyle = ao; ctx.fillRect(OX, SH - 110, SW, 110);
    var tg = ctx.createLinearGradient(0, 0, 0, 130);
    tg.addColorStop(0, 'rgba(2,4,16,0.5)'); tg.addColorStop(1, 'rgba(2,4,16,0)');
    ctx.fillStyle = tg; ctx.fillRect(OX, 0, SW, 130);
    ctx.restore();
    return true;
  }

  H.bgSceneDraw = { draw: draw, isOk: isOk, sample: sample, rec: rec };
})(typeof window !== 'undefined' ? window : globalThis);
