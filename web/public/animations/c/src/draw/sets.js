/* 场景布景：全部由 Canvas 2D 代码实时绘制（砖拱廊、白色花窗、铁丝网、白砖墙、餐厅、吧台、地面）。
 * 世界坐标以 1280x720 画面中心为原点，z=1 时世界与屏幕 1:1。 */
(function (global) {
  'use strict';
  var U = global.Heji.util, PI = Math.PI;

  function withCam(ctx, c, fn) {
    ctx.save();
    ctx.translate(640, 360);
    ctx.scale(c.z, c.z);
    if (c.r) ctx.rotate(c.r);
    ctx.translate(-c.x, -c.y);
    var hw = 640 / c.z * 1.06, hh = 360 / c.z * 1.06, m = Math.abs(c.r || 0) * Math.max(hw, hh);
    fn({ x0: c.x - hw - m, x1: c.x + hw + m, y0: c.y - hh - m, y1: c.y + hh + m });
    ctx.restore();
  }

  /* 砖墙：逐块色差 + 灰缝，按视口裁剪。 */
  function brickWall(ctx, vb, o) {
    var x0 = o.x0, x1 = o.x1, y0 = o.y0, y1 = o.y1, bw = o.bw, ch = o.ch;
    ctx.fillStyle = o.base;
    ctx.fillRect(Math.max(vb.x0, x0), Math.max(vb.y0, y0),
      Math.min(vb.x1, x1) - Math.max(vb.x0, x0), Math.min(vb.y1, y1) - Math.max(vb.y0, y0));
    var r0 = Math.max(0, Math.floor((vb.y0 - y0) / ch)), r1 = Math.min(Math.ceil((y1 - y0) / ch), Math.ceil((vb.y1 - y0) / ch));
    var c0 = Math.floor((vb.x0 - x0) / bw) - 1, c1 = Math.ceil((vb.x1 - x0) / bw) + 1;
    var detail = o.detail === undefined ? 1 : o.detail;
    if (detail > 0.05) {
      for (var r = r0; r < r1; r++) {
        var yy = y0 + r * ch, off = (r % 2) * bw * 0.5;
        for (var c = c0; c < c1; c++) {
          var h = U.hash(r * 57.3 + c * 13.7 + (o.seed || 0));
          if (h > 0.72) continue;
          var xx = x0 + c * bw + off;
          if (xx + bw < x0 || xx > x1) continue;
          ctx.fillStyle = h < 0.34 ? o.light : o.dark;
          ctx.globalAlpha = (0.10 + 0.22 * U.hash(h * 91)) * detail;
          ctx.fillRect(xx + 1.5, yy + 1.5, bw - 3, ch - 3);
        }
      }
      ctx.globalAlpha = 1;
    }
    ctx.strokeStyle = o.mortar; ctx.lineWidth = o.mw || 2.2; ctx.lineCap = 'butt';
    ctx.globalAlpha = detail;
    ctx.beginPath();
    for (var r2 = r0; r2 <= r1; r2++) {
      var y2 = y0 + r2 * ch;
      if (y2 < y0 || y2 > y1) continue;
      ctx.moveTo(Math.max(vb.x0, x0), y2); ctx.lineTo(Math.min(vb.x1, x1), y2);
    }
    for (var r3 = r0; r3 < r1; r3++) {
      var off3 = (r3 % 2) * bw * 0.5, y3 = y0 + r3 * ch;
      for (var c3 = c0; c3 < c1; c3++) {
        var x3 = x0 + c3 * bw + off3;
        if (x3 < x0 || x3 > x1) continue;
        ctx.moveTo(x3, y3); ctx.lineTo(x3, y3 + ch);
      }
    }
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  function archPath(ctx, cx, spring, floor, hw, dx) {
    dx = dx || 0;
    ctx.beginPath();
    ctx.moveTo(cx - hw + dx, floor);
    ctx.lineTo(cx - hw + dx, spring);
    ctx.arc(cx + dx, spring, hw, PI, 0);
    ctx.lineTo(cx + hw + dx, floor);
    ctx.closePath();
  }

  /* 砖拱廊（蓝色砖墙 + 拱洞里的暖色夕照）。floor=250
   * o.persp={vpx,vpy,s} 时启用斜透视：砖缝向灭点汇聚，拱洞沿墙按深度缩放（源片 19s 机位）。 */
  var ARCH = { spacing: 560, hw: 172, spring: -110, floor: 250 };
  function archesPersp(ctx, c, t, o) {
    var P = o.persp, vpx = (P.vpx - 640) / c.z + c.x, vpy = (P.vpy - 360) / c.z + c.y;
    withCam(ctx, c, function (vb) {
      // 墙面基色（源片蓝砖，左上亮右下暗）
      var g = ctx.createLinearGradient(vb.x0, vb.y0, vb.x1, vb.y1);
      g.addColorStop(0, '#4a5aa8'); g.addColorStop(0.5, '#33418c'); g.addColorStop(1, '#1c2456');
      ctx.fillStyle = g; ctx.fillRect(vb.x0, vb.y0, vb.x1 - vb.x0, vb.y1 - vb.y0);
      // 砖缝：水平缝向灭点汇聚（近水平 -2°），竖缝近垂直
      ctx.strokeStyle = 'rgba(14,18,50,0.5)'; ctx.lineWidth = 2.4;
      ctx.beginPath();
      var rowH = 24 / c.z;
      for (var r = -40; r < 40; r++) {
        var yR = vpy + r * rowH;
        var yL = vpy + r * rowH * 1.12;  // 近水平，左端略低（源片 -2°）
        ctx.moveTo(vb.x0, yL); ctx.lineTo(vb.x1, yR);
      }
      ctx.stroke();
      // 竖缝（近垂直，间距向灭点收窄）
      ctx.strokeStyle = 'rgba(14,18,50,0.32)'; ctx.lineWidth = 2;
      ctx.beginPath();
      for (var q = -14; q <= 14; q++) {
        var f = q / 14;
        var xB = vpx + f * 1400 / c.z, xT = vpx + f * 1320 / c.z;
        ctx.moveTo(xB, vb.y1); ctx.lineTo(xT, vb.y0);
      }
      ctx.stroke();
      // 砖块色差
      for (var i = 0; i < 90; i++) {
        var hx = U.hash(i * 7.3), hy = U.hash(i * 3.1);
        var bx = vb.x0 + hx * (vb.x1 - vb.x0), by = vb.y0 + hy * (vb.y1 - vb.y0);
        ctx.fillStyle = hx > 0.5 ? 'rgba(120,140,220,0.14)' : 'rgba(10,14,40,0.16)';
        ctx.fillRect(bx, by, 60 + hx * 40, 18);
      }
      // 拱洞：沿墙从近到远（左大右小），暖色夕照
      // 拱洞参数为屏幕坐标(1280x720)，逆变换到世界坐标（源片 19s 实测几何）
      function scr(a) {
        return { x: (a.x - 640) / c.z + c.x, w: a.w / c.z,
                 top: (a.top - 360) / c.z + c.y, bot: (a.bot - 360) / c.z + c.y };
      }
      // 源片 19s 实测：左侧大面积蓝砖实墙(x<500)，大拱在人物后右(x≈645)，远拱贴右缘(x≈1050)
      var arches = (P.arches || [
        { x: 645, w: 290, top: 74, bot: 650 },
        { x: 1050, w: 122, top: 128, bot: 530 }
      ]).map(scr);
      arches.forEach(function (a, idx) {
        var hw = a.w / 2, spring = a.top + hw;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(a.x - hw, a.bot);
        ctx.lineTo(a.x - hw, spring);
        ctx.arc(a.x, spring, hw, PI, 0);
        ctx.lineTo(a.x + hw, a.bot);
        ctx.closePath();
        ctx.clip();
        var rg = ctx.createLinearGradient(0, a.top, 0, a.bot);
        rg.addColorStop(0, '#1a1626'); rg.addColorStop(0.3, '#2a2030'); rg.addColorStop(0.5, '#8a5a48'); rg.addColorStop(0.78, '#d99a5e'); rg.addColorStop(1, '#f4c078');
        ctx.fillStyle = rg; ctx.fillRect(a.x - hw - 2, a.top - 2, a.w + 4, a.bot - a.top + 4);
        // 洞内砖纹（水平）
        ctx.strokeStyle = 'rgba(90,44,30,0.4)'; ctx.lineWidth = 2;
        ctx.beginPath();
        for (var yy = a.top + 14; yy < a.bot; yy += 22) { ctx.moveTo(a.x - hw, yy); ctx.lineTo(a.x + hw, yy); }
        ctx.stroke();
        // 远端天空亮带
        var sg = ctx.createLinearGradient(0, a.bot - 120, 0, a.bot);
        sg.addColorStop(0, 'rgba(255,214,140,0)'); sg.addColorStop(1, 'rgba(255,224,160,0.75)');
        ctx.fillStyle = sg; ctx.fillRect(a.x - hw, a.bot - 120, a.w, 120);
        ctx.restore();
        // 拱券描边（白色灰缝）
        ctx.strokeStyle = 'rgba(210,220,250,0.7)'; ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(a.x - hw, a.bot); ctx.lineTo(a.x - hw, spring);
        ctx.arc(a.x, spring, hw, PI, 0); ctx.lineTo(a.x + hw, a.bot);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(10,12,40,0.55)'; ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(a.x - hw - 6, a.bot); ctx.lineTo(a.x - hw - 6, spring);
        ctx.arc(a.x, spring, hw + 6, PI, 0); ctx.lineTo(a.x + hw + 6, a.bot);
        ctx.stroke();
      });
      // 地面（深色水泥，向灭点收窄）
      var floorY = (640 - 360) / c.z + c.y;
      var fg = ctx.createLinearGradient(0, floorY, 0, vb.y1);
      fg.addColorStop(0, '#2a2c3e'); fg.addColorStop(1, '#101220');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.moveTo(vb.x0, floorY + 40 / c.z); ctx.lineTo(vb.x1, floorY - 20 / c.z);
      ctx.lineTo(vb.x1, vb.y1); ctx.lineTo(vb.x0, vb.y1); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(160,175,240,0.3)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(vb.x0, floorY + 40 / c.z); ctx.lineTo(vb.x1, floorY - 20 / c.z); ctx.stroke();
      // 左侧墙脚亮带（源片左下白光）
      var lg = ctx.createLinearGradient(vb.x0, 0, vb.x0 + 300, 0);
      lg.addColorStop(0, 'rgba(200,215,255,0.35)'); lg.addColorStop(1, 'rgba(200,215,255,0)');
      ctx.fillStyle = lg; ctx.fillRect(vb.x0, 100, 300, 500);
    });
  }
  function arches(ctx, c, t, o) {
    o = o || {};
    if (o.persp) { archesPersp(ctx, c, t, o); return; }
    var A = ARCH, wallTop = -760, floor = A.floor;
    withCam(ctx, c, function (vb) {
      var g = ctx.createLinearGradient(0, wallTop, 0, floor);
      g.addColorStop(0, '#1a2152'); g.addColorStop(0.45, '#34438f'); g.addColorStop(1, '#283474');
      ctx.fillStyle = g; ctx.fillRect(vb.x0, vb.y0, vb.x1 - vb.x0, vb.y1 - vb.y0);
      brickWall(ctx, vb, {
        x0: -3000, x1: 3000, y0: wallTop, y1: floor, bw: 78, ch: 30, seed: 3,
        base: '#34438f', light: '#6c7fd6', dark: '#141a44', mortar: 'rgba(12,16,46,0.55)', mw: 2.6,
        detail: o.detail
      });
      // 顶部压顶线
      ctx.fillStyle = '#1b2250'; ctx.fillRect(vb.x0, -600, vb.x1 - vb.x0, 26);
      ctx.fillStyle = 'rgba(130,150,230,0.25)'; ctx.fillRect(vb.x0, -574, vb.x1 - vb.x0, 3);
      var k0 = Math.floor((vb.x0 - 600) / A.spacing), k1 = Math.ceil((vb.x1 + 600) / A.spacing);
      for (var k = k0; k <= k1; k++) {
        var cx = k * A.spacing + 280;
        // 拱洞
        ctx.save();
        archPath(ctx, cx, A.spring, floor, A.hw);
        ctx.clip();
        var rg = ctx.createLinearGradient(0, A.spring - A.hw, 0, floor);
        rg.addColorStop(0, '#a85a52'); rg.addColorStop(0.45, '#d9895a'); rg.addColorStop(1, '#f4b468');
        ctx.fillStyle = rg; ctx.fillRect(cx - A.hw - 2, A.spring - A.hw - 2, A.hw * 2 + 4, floor - A.spring + A.hw + 4);
        brickWall(ctx, vb, {
          x0: cx - A.hw, x1: cx + A.hw, y0: A.spring - A.hw, y1: floor, bw: 70, ch: 28, seed: 11 + k,
          base: '#c9805a', light: '#f0b070', dark: '#8a4a3c', mortar: 'rgba(80,34,26,0.45)', mw: 2, detail: 0.7
        });
        // 远端天空
        ctx.save();
        archPath(ctx, cx, A.spring + 14, floor, A.hw - 30, 34);
        ctx.clip();
        var sg = ctx.createLinearGradient(0, A.spring - A.hw, 0, floor);
        sg.addColorStop(0, '#2b3a80'); sg.addColorStop(0.4, '#9c6478'); sg.addColorStop(0.72, '#e99a5e'); sg.addColorStop(1, '#ffd08a');
        ctx.fillStyle = sg; ctx.fillRect(cx - A.hw, A.spring - A.hw, A.hw * 2, floor - A.spring + A.hw);
        ctx.restore();
        ctx.restore();
        // 拱券描边
        ctx.strokeStyle = 'rgba(150,170,240,0.55)'; ctx.lineWidth = 9;
        archPath(ctx, cx, A.spring, floor, A.hw + 5); ctx.stroke();
        ctx.strokeStyle = 'rgba(8,10,34,0.6)'; ctx.lineWidth = 3;
        archPath(ctx, cx, A.spring, floor, A.hw + 11); ctx.stroke();
      }
      // 地面
      var fg = ctx.createLinearGradient(0, floor, 0, floor + 420);
      fg.addColorStop(0, '#2a3160'); fg.addColorStop(0.3, '#1a1f42'); fg.addColorStop(1, '#0a0c1c');
      ctx.fillStyle = fg; ctx.fillRect(vb.x0, floor, vb.x1 - vb.x0, vb.y1 - floor + 10);
      ctx.fillStyle = 'rgba(160,175,240,0.28)'; ctx.fillRect(vb.x0, floor - 2, vb.x1 - vb.x0, 3);
      for (var k2 = k0; k2 <= k1; k2++) {
        var cx2 = k2 * A.spacing + 280;
        var lg = ctx.createRadialGradient(cx2 + 20, floor + 40, 10, cx2 + 20, floor + 40, 300);
        lg.addColorStop(0, 'rgba(255,170,90,0.42)'); lg.addColorStop(1, 'rgba(255,170,90,0)');
        ctx.save(); ctx.translate(0, (floor + 40) * 0.62); ctx.scale(1, 0.38);
        ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(cx2 + 20, floor + 40, 300, 0, 6.2832); ctx.fill();
        ctx.restore();
      }
      if (o.lamp) {
        var lx = o.lamp.x, ly = o.lamp.y;
        var hg = ctx.createRadialGradient(lx, ly, 2, lx, ly, 190);
        hg.addColorStop(0, 'rgba(255,210,150,0.95)'); hg.addColorStop(0.18, 'rgba(255,170,90,0.45)'); hg.addColorStop(1, 'rgba(255,150,60,0)');
        ctx.fillStyle = hg; ctx.fillRect(lx - 200, ly - 200, 400, 400);
        ctx.fillStyle = '#1a1c2c'; ctx.fillRect(lx - 16, ly - 30, 32, 10); ctx.fillRect(lx - 3, ly - 60, 6, 32);
      }
    });
  }

  /* 白色花窗棚（浅紫白背景 + 哥特花格窗）。 */
  function white(ctx, c, t) {
    withCam(ctx, c, function (vb) {
      var g = ctx.createRadialGradient(0, -80, 60, 0, -80, 1100);
      g.addColorStop(0, '#fbfaff'); g.addColorStop(0.5, '#e6e4f4'); g.addColorStop(1, '#c4c6e2');
      ctx.fillStyle = g; ctx.fillRect(vb.x0, vb.y0, vb.x1 - vb.x0, vb.y1 - vb.y0);
      // 细格窗棂
      ctx.strokeStyle = 'rgba(150,160,210,0.42)'; ctx.lineWidth = 3;
      ctx.beginPath();
      var gx, gy;
      for (gx = Math.floor(vb.x0 / 46) * 46; gx < vb.x1; gx += 46) { ctx.moveTo(gx, vb.y0); ctx.lineTo(gx, vb.y1); }
      for (gy = Math.floor(vb.y0 / 46) * 46; gy < vb.y1; gy += 46) { ctx.moveTo(vb.x0, gy); ctx.lineTo(vb.x1, gy); }
      ctx.stroke();
      // 尖拱花格
      var cw = 190, chh = 230;
      ctx.strokeStyle = 'rgba(128,138,196,0.62)'; ctx.lineWidth = 7; ctx.lineJoin = 'round';
      for (var r = Math.floor(vb.y0 / chh) - 1; r * chh < vb.y1 + chh; r++) {
        for (var q = Math.floor(vb.x0 / cw) - 1; q * cw < vb.x1 + cw; q++) {
          var x = q * cw + (r % 2 ? cw / 2 : 0), y = r * chh;
          ctx.beginPath();
          ctx.moveTo(x + 14, y + chh);
          ctx.lineTo(x + 14, y + 95);
          ctx.quadraticCurveTo(x + 18, y + 30, x + cw / 2, y + 10);
          ctx.quadraticCurveTo(x + cw - 18, y + 30, x + cw - 14, y + 95);
          ctx.lineTo(x + cw - 14, y + chh);
          ctx.stroke();
          ctx.beginPath(); ctx.arc(x + cw / 2, y + 92, 26, 0, 6.2832); ctx.stroke();
          ctx.beginPath();
          for (var a = 0; a < 4; a++) {
            var an = a * PI / 2 + PI / 4;
            ctx.moveTo(x + cw / 2 + Math.cos(an) * 6, y + 92 + Math.sin(an) * 6);
            ctx.arc(x + cw / 2 + Math.cos(an) * 14, y + 92 + Math.sin(an) * 14, 8, 0, 6.2832);
          }
          ctx.stroke();
        }
      }
      // 柔光
      var bl = ctx.createRadialGradient(-120, -140, 20, -120, -140, 520);
      bl.addColorStop(0, 'rgba(255,255,255,0.75)'); bl.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = bl; ctx.fillRect(vb.x0, vb.y0, vb.x1 - vb.x0, vb.y1 - vb.y0);
    });
  }

  /* 铁丝网（浅灰背景 + 树影 + 菱形网）。 */
  function fence(ctx, c, t) {
    withCam(ctx, c, function (vb) {
      var g = ctx.createLinearGradient(vb.x0, vb.y0, vb.x1, vb.y1);
      g.addColorStop(0, '#f1f1f2'); g.addColorStop(0.6, '#dfe1e4'); g.addColorStop(1, '#b9bdc2');
      ctx.fillStyle = g; ctx.fillRect(vb.x0, vb.y0, vb.x1 - vb.x0, vb.y1 - vb.y0);
      // 右侧绿植
      ctx.fillStyle = '#2c4634';
      ctx.beginPath();
      for (var i = 0; i < 16; i++) {
        var px = 760 + U.hash(i * 3.1) * 520, py = -620 + U.hash(i * 7.7) * 1000, pr = 110 + U.hash(i * 1.9) * 120;
        ctx.moveTo(px + pr, py); ctx.arc(px, py, pr, 0, 6.2832);
      }
      ctx.fill();
      // 斑驳树影
      ctx.fillStyle = 'rgba(60,66,78,0.30)';
      ctx.beginPath();
      for (var j = 0; j < 46; j++) {
        var sx = -900 + U.hash(j * 5.3) * 1900 + Math.sin(t * 0.5 + j) * 14,
          sy = -560 + U.hash(j * 9.1) * 1100 + Math.cos(t * 0.4 + j * 1.7) * 9,
          sr = 22 + U.hash(j * 2.3) * 60;
        ctx.moveTo(sx + sr, sy); ctx.ellipse(sx, sy, sr, sr * 0.55, U.hash(j) * 3, 0, 6.2832);
      }
      ctx.fill();
      // 网
      ctx.save();
      ctx.beginPath(); ctx.rect(vb.x0, -520, vb.x1 - vb.x0, vb.y1 + 520); ctx.clip();
      ctx.strokeStyle = 'rgba(112,118,130,0.80)'; ctx.lineWidth = 2.6;
      var sp = 44, w = vb.x1 - vb.x0 + (vb.y1 - vb.y0);
      ctx.beginPath();
      for (var d = -w; d < w; d += sp) {
        ctx.moveTo(vb.x0 + d, vb.y0); ctx.lineTo(vb.x0 + d + (vb.y1 - vb.y0), vb.y1);
        ctx.moveTo(vb.x0 + d, vb.y1); ctx.lineTo(vb.x0 + d + (vb.y1 - vb.y0), vb.y0);
      }
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = '#6d727c'; ctx.fillRect(vb.x0, -524, vb.x1 - vb.x0, 10);
      ctx.fillStyle = '#5a5f69';
      for (var p = Math.floor(vb.x0 / 620) * 620; p < vb.x1; p += 620) ctx.fillRect(p, -524, 14, vb.y1 + 524);
    });
  }

  /* 白砖墙（灰白砖 + 右上角窗框）。 */
  function brick(ctx, c, t) {
    withCam(ctx, c, function (vb) {
      brickWall(ctx, vb, {
        x0: -3000, x1: 3000, y0: -900, y1: 900, bw: 96, ch: 34, seed: 21,
        base: '#d5d2cd', light: '#f4f2ee', dark: '#9d9992', mortar: 'rgba(104,98,90,0.55)', mw: 3
      });
      // 窗框
      ctx.fillStyle = '#2a2622'; ctx.fillRect(250, -640, 420, 330);
      ctx.fillStyle = '#cfc8bc'; ctx.fillRect(250, -310, 440, 26);
      ctx.fillStyle = '#3b352f'; ctx.fillRect(270, -620, 380, 290);
      var lg = ctx.createLinearGradient(vb.x0, vb.y0, vb.x1, vb.y1);
      lg.addColorStop(0, 'rgba(255,236,200,0.34)'); lg.addColorStop(0.55, 'rgba(255,236,200,0)');
      lg.addColorStop(1, 'rgba(40,40,60,0.22)');
      ctx.fillStyle = lg; ctx.fillRect(vb.x0, vb.y0, vb.x1 - vb.x0, vb.y1 - vb.y0);
    });
  }

  function chair(ctx, x, y, s, flip) {
    ctx.save(); ctx.translate(x, y); ctx.scale((flip ? -1 : 1) * s, s);
    ctx.strokeStyle = '#2b1a14'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-26, 0); ctx.lineTo(-26, -120); ctx.lineTo(26, -120); ctx.lineTo(26, 0);
    ctx.moveTo(-30, -62); ctx.lineTo(30, -62);
    ctx.moveTo(-26, -120); ctx.lineTo(-30, -62); ctx.moveTo(26, -120); ctx.lineTo(30, -62);
    ctx.stroke();
    ctx.fillStyle = '#3a231a'; ctx.fillRect(-32, -128, 64, 12); ctx.fillRect(-32, -70, 64, 9);
    ctx.restore();
  }

  function table(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = '#2b1a14'; ctx.fillRect(-7, -90, 14, 92);
    ctx.fillStyle = '#3a231a'; ctx.beginPath(); ctx.ellipse(0, 4, 44, 9, 0, 0, 6.2832); ctx.fill();
    var g = ctx.createLinearGradient(-120, 0, 120, 0);
    g.addColorStop(0, '#cfc8be'); g.addColorStop(0.45, '#fbf8f1'); g.addColorStop(1, '#d9d1c4');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-118, -98); ctx.lineTo(118, -98); ctx.lineTo(128, -18);
    ctx.quadraticCurveTo(96, -4, 78, -22); ctx.quadraticCurveTo(52, -6, 30, -24);
    ctx.quadraticCurveTo(0, -4, -30, -24); ctx.quadraticCurveTo(-54, -6, -80, -22);
    ctx.quadraticCurveTo(-100, -6, -128, -18); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f6f2ea'; ctx.beginPath(); ctx.ellipse(0, -98, 118, 16, 0, 0, 6.2832); ctx.fill();
    ctx.strokeStyle = 'rgba(150,140,125,0.5)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(0, -98, 118, 16, 0, 0, 6.2832); ctx.stroke();
    // 桌上玻璃杯
    ctx.fillStyle = 'rgba(230,240,250,0.55)';
    ctx.fillRect(-52, -124, 16, 26); ctx.fillRect(30, -120, 14, 22);
    ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.fillRect(-52, -124, 4, 26); ctx.fillRect(30, -120, 4, 22);
    ctx.restore();
  }

  /* 餐厅内景（哥特花窗 + 餐桌椅）。floor=250 */
  function cafe(ctx, c, t, o) {
    o = o || {};
    var floor = 250;
    withCam(ctx, c, function (vb) {
      var g = ctx.createLinearGradient(0, -700, 0, floor);
      g.addColorStop(0, '#1c1210'); g.addColorStop(1, '#3a2620');
      ctx.fillStyle = g; ctx.fillRect(vb.x0, vb.y0, vb.x1 - vb.x0, vb.y1 - vb.y0);
      // 木墙板
      ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 3; ctx.beginPath();
      for (var x = Math.floor(vb.x0 / 120) * 120; x < vb.x1; x += 120) { ctx.moveTo(x, vb.y0); ctx.lineTo(x, floor); }
      ctx.stroke();
      // 大花窗
      var wx = o.winX === undefined ? 0 : o.winX, ww = 520, wy0 = -520, wy1 = 130;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(wx - ww / 2, wy1); ctx.lineTo(wx - ww / 2, wy0 + 190);
      ctx.quadraticCurveTo(wx - ww / 2, wy0 + 30, wx, wy0);
      ctx.quadraticCurveTo(wx + ww / 2, wy0 + 30, wx + ww / 2, wy0 + 190);
      ctx.lineTo(wx + ww / 2, wy1); ctx.closePath();
      var wg = ctx.createLinearGradient(0, wy0, 0, wy1);
      wg.addColorStop(0, '#ffd9b0'); wg.addColorStop(0.5, '#f6a9a0'); wg.addColorStop(1, '#e8809a');
      ctx.fillStyle = wg; ctx.fill();
      ctx.clip();
      // 窗棂
      ctx.strokeStyle = '#3a2420'; ctx.lineWidth = 12;
      ctx.beginPath();
      for (var i = -2; i <= 2; i++) { ctx.moveTo(wx + i * 104, wy1); ctx.lineTo(wx + i * 104, wy0); }
      for (var j = 0; j < 6; j++) { ctx.moveTo(wx - ww / 2, wy0 + 120 + j * 100); ctx.lineTo(wx + ww / 2, wy0 + 120 + j * 100); }
      ctx.stroke();
      ctx.lineWidth = 8;
      for (var q = -2; q <= 2; q++) {
        ctx.beginPath(); ctx.arc(wx + q * 104, wy0 + 70, 34, 0, 6.2832); ctx.stroke();
      }
      ctx.restore();
      ctx.strokeStyle = '#241614'; ctx.lineWidth = 16;
      ctx.beginPath();
      ctx.moveTo(wx - ww / 2, wy1); ctx.lineTo(wx - ww / 2, wy0 + 190);
      ctx.quadraticCurveTo(wx - ww / 2, wy0 + 30, wx, wy0);
      ctx.quadraticCurveTo(wx + ww / 2, wy0 + 30, wx + ww / 2, wy0 + 190);
      ctx.lineTo(wx + ww / 2, wy1); ctx.stroke();
      // 地面
      var fg = ctx.createLinearGradient(0, floor, 0, floor + 500);
      fg.addColorStop(0, '#b9a48e'); fg.addColorStop(1, '#6a5648');
      ctx.fillStyle = fg; ctx.fillRect(vb.x0, floor, vb.x1 - vb.x0, vb.y1 - floor + 10);
      ctx.fillStyle = 'rgba(255,214,190,0.40)';
      for (var k = -2; k <= 2; k++) {
        ctx.beginPath();
        ctx.moveTo(wx + k * 104 - 40, floor + 20); ctx.lineTo(wx + k * 104 + 40, floor + 20);
        ctx.lineTo(wx + k * 104 + 150, floor + 520); ctx.lineTo(wx + k * 104 + 20, floor + 520);
        ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = '#2a1a14'; ctx.fillRect(vb.x0, floor - 6, vb.x1 - vb.x0, 8);
      // 绿植
      ctx.fillStyle = '#27402c';
      ctx.beginPath();
      for (var p = 0; p < 14; p++) {
        var px = -760 + U.hash(p * 4.1) * 130, py = -60 + U.hash(p * 6.3) * 240, pr = 34 + U.hash(p * 2.7) * 40;
        ctx.moveTo(px + pr, py); ctx.arc(px, py, pr, 0, 6.2832);
      }
      ctx.fill();
      ctx.fillStyle = '#3b2318'; ctx.fillRect(-722, 130, 62, 122);
    });
  }

  /* 吧台（深色木墙 + 酒架 + 吧台面 + 咖啡机）。counterTop=120 */
  function bar(ctx, c, t, o) {
    o = o || {};
    var top = 120, layer = o.layer || 'all';
    if (layer === 'front') { barFront(ctx, c, top); return; }
    withCam(ctx, c, function (vb) {
      var g = ctx.createLinearGradient(0, -700, 0, top);
      g.addColorStop(0, '#120b09'); g.addColorStop(1, '#3a2219');
      ctx.fillStyle = g; ctx.fillRect(vb.x0, vb.y0, vb.x1 - vb.x0, vb.y1 - vb.y0);
      // 酒架
      for (var s = 0; s < 3; s++) {
        var sy = -430 + s * 130;
        ctx.fillStyle = '#4c2c1e'; ctx.fillRect(vb.x0, sy, vb.x1 - vb.x0, 14);
        ctx.fillStyle = 'rgba(255,220,190,0.14)'; ctx.fillRect(vb.x0, sy, vb.x1 - vb.x0, 3);
        for (var x = Math.floor(vb.x0 / 62) * 62; x < vb.x1; x += 62) {
          var h = U.hash(x * 0.37 + s * 11.1);
          if (h < 0.25) continue;
          var gh = 40 + h * 46, gw = 16 + U.hash(x + s) * 14;
          ctx.fillStyle = h > 0.7 ? 'rgba(255,230,200,0.50)' : 'rgba(210,225,240,0.34)';
          ctx.fillRect(x + 20, sy - gh, gw, gh);
          ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(x + 20, sy - gh, 3, gh);
        }
      }
      if (layer === 'back') return;
      // 咖啡机
      var mx = 430;
      ctx.fillStyle = '#9aa0a8'; ctx.fillRect(mx - 110, top - 250, 220, 250);
      var cg = ctx.createLinearGradient(mx - 110, 0, mx + 110, 0);
      cg.addColorStop(0, '#5c626b'); cg.addColorStop(0.35, '#eef1f5'); cg.addColorStop(0.6, '#9aa0a8'); cg.addColorStop(1, '#4a4f57');
      ctx.fillStyle = cg; ctx.fillRect(mx - 110, top - 250, 220, 250);
      ctx.fillStyle = '#2a2d33'; ctx.fillRect(mx - 84, top - 210, 168, 80);
      ctx.fillStyle = '#c8202a'; ctx.beginPath(); ctx.arc(mx - 44, top - 170, 15, 0, 6.2832); ctx.fill();
      ctx.fillStyle = '#d7dbe0'; ctx.beginPath(); ctx.arc(mx + 44, top - 170, 15, 0, 6.2832); ctx.fill();
      ctx.fillStyle = '#3a3e45'; ctx.fillRect(mx - 60, top - 110, 120, 110);
      ctx.fillStyle = '#b9bec6'; ctx.fillRect(mx - 30, top - 90, 60, 70);
      // 酒柱
      for (var k = 0; k < 2; k++) {
        var tx = -330 + k * 92;
        ctx.fillStyle = '#c9cdd3'; ctx.fillRect(tx - 12, top - 150, 24, 150);
        ctx.fillStyle = '#eef1f5'; ctx.fillRect(tx - 12, top - 150, 6, 150);
        ctx.fillStyle = '#c8202a'; ctx.beginPath(); ctx.arc(tx, top - 158, 17, 0, 6.2832); ctx.fill();
        ctx.fillStyle = '#8e141c'; ctx.fillRect(tx - 14, top - 52, 28, 10);
      }
    });
  }

  function barFront(ctx, c, top) {
    withCam(ctx, c, function (vb) {
      var tg = ctx.createLinearGradient(0, top, 0, top + 60);
      tg.addColorStop(0, '#8a5a3c'); tg.addColorStop(0.25, '#6a4029'); tg.addColorStop(1, '#3a2116');
      ctx.fillStyle = tg; ctx.fillRect(vb.x0, top, vb.x1 - vb.x0, 640);
      ctx.fillStyle = 'rgba(255,225,190,0.35)'; ctx.fillRect(vb.x0, top, vb.x1 - vb.x0, 5);
      for (var x2 = Math.floor(vb.x0 / 150) * 150; x2 < vb.x1; x2 += 150) {
        var hh = U.hash(x2 * 0.71);
        if (hh < 0.3) continue;
        ctx.fillStyle = 'rgba(235,242,250,0.42)'; ctx.fillRect(x2 + 40, top - 58, 30, 58);
        ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fillRect(x2 + 40, top - 58, 5, 58);
        ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.beginPath(); ctx.ellipse(x2 + 55, top - 58, 15, 5, 0, 0, 6.2832); ctx.fill();
      }
    });
  }

  /* 水泥地面（影子镜头）。 */
  /* 水泥地面：灰色水泥 + 粗颗粒 + 细碎裂纹（俯拍影子镜头的底）。 */
  function ground(ctx, c, t) {
    withCam(ctx, c, function (vb) {
      var g = ctx.createLinearGradient(vb.x0, vb.y0, vb.x1, vb.y1);
      g.addColorStop(0, '#e6e3dd'); g.addColorStop(0.55, '#d2cfc8'); g.addColorStop(1, '#b4b0a8');
      ctx.fillStyle = g; ctx.fillRect(vb.x0, vb.y0, vb.x1 - vb.x0, vb.y1 - vb.y0);
      var w = vb.x1 - vb.x0, h = vb.y1 - vb.y0;
      // 粗颗粒（水泥碎石）
      ctx.fillStyle = 'rgba(118,114,106,0.34)';
      ctx.beginPath();
      var n = 190, i;
      for (i = 0; i < n; i++) {
        var px = vb.x0 + U.hash(i * 3.7) * w, py = vb.y0 + U.hash(i * 8.3) * h;
        var pr = 4 + U.hash(i * 1.3) * 15;
        ctx.moveTo(px + pr, py); ctx.ellipse(px, py, pr, pr * (0.45 + U.hash(i * 2.9) * 0.4), U.hash(i) * 3, 0, 6.2832);
      }
      ctx.fill();
      // 深色小坑
      ctx.fillStyle = 'rgba(70,66,60,0.40)';
      ctx.beginPath();
      for (i = 0; i < 90; i++) {
        var qx = vb.x0 + U.hash(i * 6.1 + 11) * w, qy = vb.y0 + U.hash(i * 4.7 + 5) * h, qr = 1.5 + U.hash(i * 9.3) * 3.5;
        ctx.moveTo(qx + qr, qy); ctx.arc(qx, qy, qr, 0, 6.2832);
      }
      ctx.fill();
      // 细碎裂纹
      ctx.strokeStyle = 'rgba(86,82,76,0.30)'; ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (i = 0; i < 26; i++) {
        var cx = vb.x0 + U.hash(i * 5.9 + 3) * w, cy = vb.y0 + U.hash(i * 7.3 + 9) * h;
        ctx.moveTo(cx, cy);
        for (var k = 0; k < 4; k++) {
          cx += (U.hash(i * 3.3 + k * 1.7) - 0.5) * 90; cy += (U.hash(i * 2.1 + k * 4.3) - 0.5) * 70;
          ctx.lineTo(cx, cy);
        }
      }
      ctx.stroke();
      // 轻微暗角，使影子更立体
      var vg = ctx.createRadialGradient(0, 0, 200, 0, 0, 900);
      vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(40,38,34,0.28)');
      ctx.fillStyle = vg; ctx.fillRect(vb.x0, vb.y0, w, h);
    });
  }

  var SETS = { arches: arches, white: white, fence: fence, brick: brick, cafe: cafe, bar: bar, ground: ground };
  global.Heji.sets = { props: { chair: chair, table: table }, draw: function (name, ctx, c, t, o) { SETS[name](ctx, c, t, o); }, list: SETS, ARCH: ARCH };
})(typeof window !== 'undefined' ? window : globalThis);
