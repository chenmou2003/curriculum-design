/* 人物矢量骨架与造型（全部代码绘制）。
 * 局部坐标：脚底中心为原点，y 向下为正；站立时骨盆在 y=-200，头顶约 y=-412。
 * 姿势 pose：{ px, py, lean, head:{rot,turn}, armL:{a,b}, armR:{a,b}, footL:[x,y], footR:[x,y], ... }
 * 手臂角度：0=自然下垂，90=水平向外，180=举过头顶（b 为前臂绝对角度）。 */
(function (global) {
  'use strict';
  var U = global.Heji.util, PI = Math.PI, C = U.clamp;

  var CAST = {
    rick: { skin: '#f3c9a8', skinSh: '#dba282', hair: '#b9481f', hairHi: '#e8742e', hairLo: '#7c2c12',
      top: 'blazer', col: '#19191e', col2: '#2c2c35', pants: '#ece5d4', pantsSh: '#cfc6b2', shoes: '#141416', brow: '#8d3a1b', eye: '#566c8a', female: false },
    trench: { skin: '#f3c9a8', skinSh: '#dba282', hair: '#b9481f', hairHi: '#e8742e', hairLo: '#7c2c12',
      top: 'trench', col: '#f0e7d3', col2: '#d9ceb6', pants: '#1c1c22', pantsSh: '#101014', shoes: '#141416', brow: '#8d3a1b', eye: '#566c8a', female: false },
    shades: { skin: '#f3c9a8', skinSh: '#dba282', hair: '#b9481f', hairHi: '#e8742e', hairLo: '#7c2c12',
      top: 'shirt', col: '#9abcea', col2: '#7ea2d6', pants: '#b7c5d8', pantsSh: '#9aabc2', shoes: '#2a2a30', brow: '#8d3a1b', eye: '#566c8a', shades: true, female: false },
    blond: { skin: '#f2cdb0', skinSh: '#d9a587', hair: '#e9d792', hairHi: '#fbf0c0', hairLo: '#b9a45c',
      top: 'tee', col: '#f6f5f1', col2: '#dedcd4', pants: '#a8bdd4', pantsSh: '#8aa1bb', shoes: '#f2f2f0', brow: '#a8924e', eye: '#5b7896', shades: true, female: false },
    blonde: { skin: '#f7d6bd', skinSh: '#e0ae90', hair: '#ecdcae', hairHi: '#fff6d4', hairLo: '#bfa869',
      top: 'sleeveless', col: '#17171d', col2: '#2a2a34', pants: '#17171d', pantsSh: '#0d0d12', shoes: '#17171d', brow: '#a8924e', eye: '#5b7896', female: true },
    wblonde: { skin: '#f7d6bd', skinSh: '#e0ae90', hair: '#ecdcae', hairHi: '#fff6d4', hairLo: '#bfa869',
      top: 'whitedress', col: '#f8f6f0', col2: '#dedacf', pants: '#f8f6f0', pantsSh: '#dedacf', shoes: '#f4f2ec', brow: '#a8924e', eye: '#5b7896', female: true },
    guy: { skin: '#f2cdb0', skinSh: '#d9a587', hair: '#e9d792', hairHi: '#fbf0c0', hairLo: '#b9a45c',
      top: 'tee', col: '#f6f5f1', col2: '#dedcd4', pants: '#a8bdd4', pantsSh: '#8aa1bb', shoes: '#f2f2f0', brow: '#a8924e', eye: '#5b7896', shades: true, female: false },
    guy2: { skin: '#f2cdb0', skinSh: '#d9a587', hair: '#e9d792', hairHi: '#fbf0c0', hairLo: '#b9a45c',
      top: 'tee', col: '#f6f5f1', col2: '#dedcd4', pants: '#a8bdd4', pantsSh: '#8aa1bb', shoes: '#f2f2f0', brow: '#a8924e', eye: '#5b7896', female: false },
    wshades: { skin: '#f7d6bd', skinSh: '#e0ae90', hair: '#ecdcae', hairHi: '#fff6d4', hairLo: '#bfa869',
      top: 'whitedress', col: '#f8f6f0', col2: '#dedacf', pants: '#f8f6f0', pantsSh: '#dedacf', shoes: '#f4f2ec', brow: '#a8924e', eye: '#5b7896', shades: true, female: true },
    dancer: { skin: '#8f5f40', skinSh: '#6d432b', hair: '#1b1411', hairHi: '#3a2b22', hairLo: '#0d0908',
      top: 'tee', col: '#f1f2f5', col2: '#c9ccd4', pants: '#23232a', pantsSh: '#141418', shoes: '#f4f4f2', brow: '#1b1411', eye: '#2a1c14',
      longSleeve: true, shorts: true, stripes: true, shortHair: true, female: false },
    barkeep: { skin: '#8f5f40', skinSh: '#6d432b', hair: '#1b1411', hairHi: '#3a2b22', hairLo: '#0d0908',
      top: 'bartender', col: '#f5f3ef', col2: '#dcd8cf', pants: '#24211f', pantsSh: '#151312', shoes: '#101010', brow: '#1b1411', eye: '#2a1c14', female: false }
  };

  function limb(ctx, x0, y0, x1, y1, w0, w1, col) {
    var dx = x1 - x0, dy = y1 - y0, L = Math.sqrt(dx * dx + dy * dy) || 1, nx = -dy / L, ny = dx / L;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(x0 + nx * w0 / 2, y0 + ny * w0 / 2);
    ctx.lineTo(x1 + nx * w1 / 2, y1 + ny * w1 / 2);
    ctx.lineTo(x1 - nx * w1 / 2, y1 - ny * w1 / 2);
    ctx.lineTo(x0 - nx * w0 / 2, y0 - ny * w0 / 2);
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(x0, y0, w0 / 2, 0, 6.2832); ctx.fill();
    ctx.beginPath(); ctx.arc(x1, y1, w1 / 2, 0, 6.2832); ctx.fill();
  }

  var DEF = {
    px: 0, py: 0, lean: 0, headRot: 0, turn: 0, nod: 0,
    armL: { a: 8, b: 4 }, armR: { a: 8, b: 4 },
    footL: [-18, 0], footR: [18, 0], knee: 1, smile: 0.3, brow: 0, blink: 0, hair: 0, hairLift: 0
  };
  function mk(over) {
    var p = {}, k;
    for (k in DEF) p[k] = DEF[k];
    for (k in over) p[k] = over[k];
    return p;
  }

  function skeleton(p) {
    var lean = U.rad(p.lean), ux = Math.sin(lean), uy = -Math.cos(lean), rx = Math.cos(lean), ry = Math.sin(lean);
    var pel = { x: p.px, y: -200 + p.py };
    var chest = { x: pel.x + ux * 126, y: pel.y + uy * 126 };
    var neck = { x: pel.x + ux * 138, y: pel.y + uy * 138 };
    var ha = lean + U.rad(p.headRot), hx = Math.sin(ha), hy = -Math.cos(ha);
    var head = { x: neck.x + hx * 42, y: neck.y + hy * 42, rot: ha };
    var sw = 40;
    var sL = { x: chest.x - rx * sw, y: chest.y - ry * sw }, sR = { x: chest.x + rx * sw, y: chest.y + ry * sw };
    function arm(s, d, side) {
      var a = U.rad(d.a), b = U.rad(d.b);
      var e = { x: s.x + side * Math.sin(a) * 64, y: s.y + Math.cos(a) * 64 };
      var h = { x: e.x + side * Math.sin(b) * 60, y: e.y + Math.cos(b) * 60 };
      return { e: e, h: h, a: a, b: b };
    }
    var aL = arm(sL, p.armL, -1), aR = arm(sR, p.armR, 1);
    function leg(f, side) {
      var hx0 = pel.x + side * 15, hy0 = pel.y + 4;
      var dx = f[0] - hx0, dy = f[1] - hy0, d = Math.sqrt(dx * dx + dy * dy) || 1, max = 198;
      if (d > max) { dx *= max / d; dy *= max / d; d = max; }
      var a = 100, b = 100, k = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - k * k));
      var mx = hx0 + dx * k / d, my = hy0 + dy * k / d, dir = (p.knee || 1) * side;
      var kn = { x: mx + (dy / d) * h * dir, y: my - (dx / d) * h * dir };
      return { h: { x: hx0, y: hy0 }, k: kn, f: { x: hx0 + dx, y: hy0 + dy } };
    }
    return { pel: pel, chest: chest, neck: neck, head: head, sL: sL, sR: sR, aL: aL, aR: aR,
      lL: leg(p.footL, -1), lR: leg(p.footR, 1), ux: ux, uy: uy, rx: rx, ry: ry, lean: lean };
  }

  /* ---------- 头部 ---------- */
  function hairBack(ctx, ch, p) {
    if (ch.top !== 'sleeveless' && ch.top !== 'whitedress') return;
    var sw = p.hair || 0;
    ctx.fillStyle = ch.hairLo;
    ctx.beginPath();
    ctx.moveTo(-34, -18);
    ctx.bezierCurveTo(-40, 30, -44 + sw * 30, 70, -38 + sw * 46, 118);
    ctx.bezierCurveTo(-10 + sw * 46, 132, 20 + sw * 46, 130, 40 + sw * 46, 112);
    ctx.bezierCurveTo(46 + sw * 30, 66, 40, 26, 34, -18);
    ctx.closePath(); ctx.fill();
  }
  function hairFront(ctx, ch, p, tx) {
    var sw = p.hair || 0, lift = p.hairLift || 0;
    if (ch.shortHair) {
      ctx.fillStyle = ch.hair;
      ctx.beginPath();
      ctx.moveTo(-31, -2);
      ctx.bezierCurveTo(-36, -38, 36, -38, 31, -2);
      ctx.bezierCurveTo(28, -16, 20, -24, 0, -26);
      ctx.bezierCurveTo(-20, -24, -28, -16, -31, -2);
      ctx.closePath(); ctx.fill();
      return;
    }
    if (ch.top === 'sleeveless' || ch.top === 'whitedress') {
      // 中分长发：两侧垂到胸前
      ctx.fillStyle = ch.hair;
      ctx.beginPath();
      ctx.moveTo(-33, -6);
      ctx.bezierCurveTo(-38, -40, 0, -52, 0, -44);
      ctx.bezierCurveTo(8, -52, 38, -40, 33, -6);
      ctx.bezierCurveTo(36, 22, 36 + sw * 30, 60, 30 + sw * 44, 96);
      ctx.bezierCurveTo(24 + sw * 44, 60, 22, 26, 20, 4);
      ctx.bezierCurveTo(12, -14, 4, -22, 0, -26);
      ctx.bezierCurveTo(-4, -22, -12, -14, -20, 4);
      ctx.bezierCurveTo(-22, 26, -24 + sw * 30, 60, -30 + sw * 44, 96);
      ctx.bezierCurveTo(-36 + sw * 30, 60, -36, 22, -33, -6);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = ch.hairHi; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-26, -20); ctx.bezierCurveTo(-32, 20, -30 + sw * 30, 50, -28 + sw * 44, 84);
      ctx.moveTo(26, -20); ctx.bezierCurveTo(32, 20, 30 + sw * 30, 50, 28 + sw * 44, 84);
      ctx.moveTo(-10, -40); ctx.bezierCurveTo(-20, -30, -24, -16, -24, -4);
      ctx.moveTo(10, -40); ctx.bezierCurveTo(20, -30, 24, -16, 24, -4);
      ctx.stroke();
      return;
    }
    if (ch.top === 'bartender') {
      ctx.fillStyle = ch.hair;
      ctx.beginPath();
      ctx.moveTo(-31, -4);
      ctx.bezierCurveTo(-36, -38, 36, -38, 31, -4);
      ctx.bezierCurveTo(28, -18, 20, -26, 0, -28);
      ctx.bezierCurveTo(-20, -26, -28, -18, -31, -4);
      ctx.closePath(); ctx.fill();
      return;
    }
    if (ch.top === 'tee') {
      // 金色短发，向上抓起的刘海
      ctx.fillStyle = ch.hair;
      ctx.beginPath();
      ctx.moveTo(-32, 0);
      ctx.bezierCurveTo(-38, -30, -30, -50, -8, -56 - lift * 8);
      ctx.bezierCurveTo(10, -62 - lift * 10, 36, -54 - lift * 6, 34, -24);
      ctx.bezierCurveTo(34, -14, 33, -6, 31, 0);
      ctx.bezierCurveTo(30, -14, 24, -24, 14, -28);
      ctx.bezierCurveTo(2, -22, -12, -24, -22, -26);
      ctx.bezierCurveTo(-28, -18, -30, -10, -32, 0);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = ch.hairHi; ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-18, -40); ctx.bezierCurveTo(-4, -52, 12, -54, 26, -40);
      ctx.moveTo(-26, -30); ctx.bezierCurveTo(-18, -42, -6, -46, 4, -44);
      ctx.stroke();
      ctx.strokeStyle = ch.hairLo; ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-22, -26); ctx.bezierCurveTo(-10, -24, 0, -22, 12, -28);
      ctx.stroke();
      return;
    }
    // 姜黄色飞机头
    ctx.fillStyle = ch.hair;
    ctx.beginPath();
    ctx.moveTo(-32, -2);
    ctx.bezierCurveTo(-38, -30, -32, -54 - lift * 8, -6, -62 - lift * 12);
    ctx.bezierCurveTo(16, -68 - lift * 12, 40, -54 - lift * 6, 37, -26);
    ctx.bezierCurveTo(37, -16, 35, -8, 32, -2);
    ctx.bezierCurveTo(31, -14, 27, -22, 18, -27);
    ctx.bezierCurveTo(4, -31, -14, -29, -24, -22);
    ctx.bezierCurveTo(-28, -16, -30, -8, -32, -2);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = ch.hairHi; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-22, -44 - lift * 8); ctx.bezierCurveTo(-6, -58 - lift * 12, 14, -60 - lift * 12, 30, -44 - lift * 6);
    ctx.moveTo(-28, -32); ctx.bezierCurveTo(-20, -46, -6, -52, 8, -50);
    ctx.stroke();
    ctx.strokeStyle = ch.hairLo; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-24, -22); ctx.bezierCurveTo(-12, -30, 6, -32, 20, -27);
    ctx.moveTo(20, -27); ctx.bezierCurveTo(26, -40, 22, -50, 10, -56);
    ctx.stroke();
  }

  function head(ctx, ch, p, o) {
    var tx = C(p.turn || 0, -1, 1), at = Math.abs(tx), far = tx > 0 ? -1 : 1;
    if (o.back) {
      // 背面：整头头发
      ctx.fillStyle = ch.hair;
      if (ch.shortHair) {
        ctx.beginPath();
        ctx.moveTo(-31, 6);
        ctx.bezierCurveTo(-36, -38, 36, -38, 31, 6);
        ctx.bezierCurveTo(24, 26, -24, 26, -31, 6);
        ctx.closePath(); ctx.fill();
        return;
      }
      ctx.beginPath();
      ctx.moveTo(-32, 8);
      ctx.bezierCurveTo(-38, -30, -32, -56, -6, -62);
      ctx.bezierCurveTo(16, -68, 40, -54, 37, -26);
      ctx.bezierCurveTo(37, -8, 34, 4, 32, 8);
      ctx.bezierCurveTo(26, 30, -26, 30, -32, 8);
      ctx.closePath(); ctx.fill();
      if (ch.female) {
        var sw = p.hair || 0;
        ctx.fillStyle = ch.hair;
        ctx.beginPath();
        ctx.moveTo(-34, -18);
        ctx.bezierCurveTo(-42, 30, -44 + sw * 30, 76, -36 + sw * 46, 126);
        ctx.bezierCurveTo(-8 + sw * 46, 140, 22 + sw * 46, 138, 40 + sw * 46, 120);
        ctx.bezierCurveTo(46 + sw * 30, 72, 42, 28, 34, -18);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = ch.hairHi; ctx.lineWidth = 2.4;
        ctx.beginPath();
        for (var i = -2; i <= 2; i++) {
          ctx.moveTo(i * 11, -30);
          ctx.bezierCurveTo(i * 13, 20, i * 13 + sw * 30, 70, i * 12 + sw * 46, 118);
        }
        ctx.stroke();
        ctx.strokeStyle = ch.hairLo; ctx.lineWidth = 1.6;
        ctx.beginPath();
        for (var j = -1; j <= 1; j++) {
          ctx.moveTo(j * 16 + 6, -20);
          ctx.bezierCurveTo(j * 17 + 6, 30, j * 17 + 6 + sw * 30, 70, j * 16 + 6 + sw * 46, 112);
        }
        ctx.stroke();
      } else {
        ctx.strokeStyle = ch.hairHi; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(-20, -42); ctx.bezierCurveTo(-4, -56, 14, -58, 28, -44); ctx.stroke();
        ctx.strokeStyle = ch.hairLo; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-26, 4); ctx.bezierCurveTo(-10, 20, 12, 20, 26, 4); ctx.stroke();
      }
      return;
    }
    // 耳朵
    if (at < 0.75) { ctx.fillStyle = ch.skinSh; ctx.beginPath(); ctx.ellipse(-30, 4, 6, 11, 0, 0, 6.2832); ctx.fill(); }
    if (at < 0.75) { ctx.fillStyle = ch.skinSh; ctx.beginPath(); ctx.ellipse(30, 4, 6, 11, 0, 0, 6.2832); ctx.fill(); }
    if (at >= 0.75) { ctx.fillStyle = ch.skinSh; ctx.beginPath(); ctx.ellipse(-tx * 20, 4, 6, 11, 0, 0, 6.2832); ctx.fill(); }
    // 脸
    var cx = tx * 7;
    ctx.fillStyle = ch.skin;
    ctx.beginPath();
    ctx.moveTo(-30, -4);
    ctx.bezierCurveTo(-30, -42, 30, -42, 30, -4);
    ctx.bezierCurveTo(30, 16, 16 + cx, 34, cx, 38);
    ctx.bezierCurveTo(-16 + cx, 34, -30, 16, -30, -4);
    ctx.closePath(); ctx.fill();
    // 侧脸阴影
    ctx.save();
    ctx.clip();
    ctx.fillStyle = U.rgba(ch.skinSh, 0.55);
    ctx.beginPath();
    ctx.ellipse(-tx * 34 + (tx >= 0 ? -26 : 26), 6, 14, 34, 0, 0, 6.2832);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,150,130,0.16)';
    ctx.beginPath(); ctx.ellipse(tx * 10 - 15, 12, 9, 6, 0, 0, 6.2832); ctx.fill();
    ctx.beginPath(); ctx.ellipse(tx * 10 + 15, 12, 9, 6, 0, 0, 6.2832); ctx.fill();
    ctx.restore();
    var fx = tx * 11, eo = 1 - 0.5 * at;
    // 眼睛
    var blink = p.blink || 0;
    for (var s = -1; s <= 1; s += 2) {
      var ex = fx + s * 14, ey = -1, w = (s === far ? eo : 1) * 6.6;
      if (ch.shades) {
        ctx.fillStyle = '#0e0e13';
        U.rrect(ctx, ex - w - 3.5, ey - 8.5, (w + 3.5) * 2, 17, 6); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.20)';
        ctx.beginPath(); ctx.moveTo(ex - w, ey - 6); ctx.lineTo(ex - w + 5, ey - 6); ctx.lineTo(ex - w + 1, ey + 4); ctx.lineTo(ex - w - 3, ey + 4); ctx.closePath(); ctx.fill();
      } else if (blink > 0.5) {
        ctx.strokeStyle = '#3a221a'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(ex - w, ey + 1); ctx.quadraticCurveTo(ex, ey + 4, ex + w, ey + 1); ctx.stroke();
      } else {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.ellipse(ex, ey, w, 4.4, 0, 0, 6.2832); ctx.fill();
        ctx.fillStyle = ch.eye;
        ctx.beginPath(); ctx.ellipse(ex + tx * 1.6, ey + (p.nod || 0) * 1.5, 3.3 * (s === far ? eo : 1), 3.5, 0, 0, 6.2832); ctx.fill();
        ctx.fillStyle = '#14100e';
        ctx.beginPath(); ctx.ellipse(ex + tx * 1.6, ey + (p.nod || 0) * 1.5, 1.6 * (s === far ? eo : 1), 1.8, 0, 0, 6.2832); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.9)';
        ctx.beginPath(); ctx.arc(ex + tx * 1.6 - 1.2, ey - 1.4, 0.9, 0, 6.2832); ctx.fill();
        ctx.strokeStyle = '#3a221a'; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(ex - w, ey - 0.6); ctx.quadraticCurveTo(ex, ey - 6.2, ex + w, ey - 0.6); ctx.stroke();
      }
      // 眉毛
      if (!ch.shades) {
        var bw = (s === far ? eo : 1) * 8, by = -11 - (p.brow || 0) * 3;
        ctx.strokeStyle = ch.brow; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(ex - s * bw, by + 1.4 - (p.brow || 0) * 1.5);
        ctx.quadraticCurveTo(ex, by - 2, ex + s * bw, by + 1);
        ctx.stroke();
      }
    }
    if (ch.shades) {
      ctx.strokeStyle = '#0e0e13'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(fx - 6, -2); ctx.lineTo(fx + 6, -2); ctx.stroke();
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(fx - 14 - 6.6 - 3.5, -3); ctx.lineTo(-30, -1); ctx.moveTo(fx + 14 + 6.6 + 3.5, -3); ctx.lineTo(30, -1); ctx.stroke();
    }
    // 鼻
    ctx.strokeStyle = ch.skinSh; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (at > 0.45) {
      ctx.fillStyle = ch.skin;
      ctx.beginPath();
      ctx.moveTo(fx + tx * 2, -6); ctx.lineTo(fx + tx * 13, 10); ctx.lineTo(fx + tx * 3, 14); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(fx + tx * 2, -6); ctx.lineTo(fx + tx * 13, 10); ctx.lineTo(fx + tx * 3, 14); ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(fx + 1, -3); ctx.lineTo(fx + 3.5, 9); ctx.quadraticCurveTo(fx, 13, fx - 3, 10.5);
      ctx.stroke();
    }
    // 嘴
    var m = C(o.mouth || 0, 0, 1), mx = fx + tx * 1, my = 23, sm = p.smile === undefined ? 0.3 : p.smile;
    if (m < 0.12) {
      ctx.strokeStyle = '#8a3b34'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(mx - 9, my - sm * 2); ctx.quadraticCurveTo(mx, my + sm * 5, mx + 9, my - sm * 2); ctx.stroke();
    } else {
      var mw = 8.5 + m * 2.5, mh = 2 + m * 8;
      ctx.fillStyle = '#4a1518';
      ctx.beginPath(); ctx.ellipse(mx, my + mh * 0.3, mw, mh, 0, 0, 6.2832); ctx.fill();
      ctx.save(); ctx.clip();
      ctx.fillStyle = '#ffffff'; ctx.fillRect(mx - mw, my + mh * 0.3 - mh, mw * 2, mh * 0.75);
      ctx.fillStyle = '#c8605c'; ctx.beginPath(); ctx.ellipse(mx, my + mh * 1.25, mw * 0.7, mh * 0.6, 0, 0, 6.2832); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = '#8a3b34'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.ellipse(mx, my + mh * 0.3, mw, mh, 0, 0, 6.2832); ctx.stroke();
    }
    hairFront(ctx, ch, p, tx);
  }

  /* ---------- 身体 ---------- */
  function torsoPoly(ctx, k, wS, wW, wH, ext) {
    var up = ext || 0;
    ctx.beginPath();
    ctx.moveTo(k.sL.x - k.rx * 4, k.sL.y - k.ry * 4 - 4);
    ctx.quadraticCurveTo(k.chest.x - k.rx * 6, k.chest.y - k.uy * 14, k.neck.x, k.neck.y - 2);
    ctx.quadraticCurveTo(k.chest.x + k.rx * 6, k.chest.y - k.uy * 14, k.sR.x + k.rx * 4, k.sR.y + k.ry * 4 - 4);
    ctx.lineTo(k.pel.x + k.rx * wW, k.pel.y + k.ry * wW - k.uy * 30);
    ctx.lineTo(k.pel.x + k.rx * wH, k.pel.y + k.ry * wH + up);
    ctx.lineTo(k.pel.x - k.rx * wH, k.pel.y - k.ry * wH + up);
    ctx.lineTo(k.pel.x - k.rx * wW, k.pel.y - k.ry * wW - k.uy * 30);
    ctx.closePath();
  }

  function shoe(ctx, f, col, dir) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(f.x - 9 * dir, f.y - 12);
    ctx.lineTo(f.x + 8 * dir, f.y - 12);
    ctx.quadraticCurveTo(f.x + 30 * dir, f.y - 8, f.x + 30 * dir, f.y + 1);
    ctx.lineTo(f.x - 10 * dir, f.y + 1);
    ctx.closePath(); ctx.fill();
  }

  function drawMic(ctx, h, ang) {
    ctx.save();
    ctx.translate(h.x, h.y);
    ctx.rotate(ang);
    ctx.fillStyle = '#1b1b20'; U.rrect(ctx, -5, -6, 10, 40, 4); ctx.fill();
    ctx.fillStyle = '#2e2e36'; ctx.fillRect(-5, 8, 10, 4);
    var g = ctx.createRadialGradient(-3, -16, 1, 0, -14, 13);
    g.addColorStop(0, '#f2f2f6'); g.addColorStop(0.5, '#a9aab4'); g.addColorStop(1, '#5a5b66');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -14, 12, 0, 6.2832); ctx.fill();
    ctx.strokeStyle = 'rgba(30,30,40,0.55)'; ctx.lineWidth = 1;
    ctx.beginPath();
    for (var i = -2; i <= 2; i++) { ctx.moveTo(-11, -14 + i * 4); ctx.lineTo(11, -14 + i * 4); }
    ctx.stroke();
    ctx.restore();
  }

  function shadowCast(who) {
    var c = CAST[who], o = {}, k;
    for (k in c) o[k] = (typeof c[k] === 'string' && k !== 'top') ? '#15151d' : c[k];
    return o;
  }

  function draw(ctx, who, o) {
    var ch = o.shadow ? shadowCast(who) : CAST[who], p = mk(o.pose || {}), s = o.s || 1, k = skeleton(p);
    ctx.save();
    ctx.translate(o.x || 0, o.y || 0);
    ctx.scale((o.flip ? -1 : 1) * s, s);
    if (o.alpha !== undefined) ctx.globalAlpha = o.alpha;
    var sleeve = ch.top === 'sleeveless' || ch.top === 'whitedress' ? ch.skin
      : ch.top === 'tee' ? ch.col : ch.col;
    var fore = (ch.top === 'sleeveless' || ch.top === 'whitedress' || ch.top === 'bartender') ? ch.skin : ch.col;
    if (ch.longSleeve) { sleeve = ch.col; fore = ch.col; }
    var female = ch.female;
    var wS = 40, wW = female ? 27 : 33, wH = female ? 34 : 36;

    // 腿
    var legCol = (ch.top === 'sleeveless' || ch.top === 'whitedress') ? ch.skin : ch.pants;
    var lowCol = ch.shorts ? ch.skin : legCol;
    [k.lL, k.lR].forEach(function (L, i) {
      var w = female ? 17 : 23;
      limb(ctx, L.h.x, L.h.y, L.k.x, L.k.y, w + 3, w, legCol);
      limb(ctx, L.k.x, L.k.y, L.f.x, L.f.y - 8, w, w - 5, lowCol);
      if (ch.top === 'sleeveless' || ch.top === 'whitedress') {
        limb(ctx, L.k.x, L.k.y, L.f.x, L.f.y - 8, w, w - 5, ch.skinSh);
        ctx.globalAlpha = (o.alpha === undefined ? 1 : o.alpha) * 0.35;
        limb(ctx, L.k.x + 4, L.k.y, L.f.x + 4, L.f.y - 8, w * 0.5, w * 0.3, ch.skin);
        ctx.globalAlpha = o.alpha === undefined ? 1 : o.alpha;
      }
      shoe(ctx, L.f, ch.shoes, i ? 1 : -1);
    });

    // 躯干
    if (ch.top === 'trench') {
      ctx.fillStyle = ch.pants;
      torsoPoly(ctx, k, wS, wW, wH, 0); ctx.fill();
      ctx.fillStyle = ch.col;
      ctx.beginPath();
      ctx.moveTo(k.sL.x - k.rx * 6, k.sL.y - k.ry * 6 - 4);
      ctx.quadraticCurveTo(k.chest.x - k.rx * 6, k.chest.y - k.uy * 14, k.neck.x, k.neck.y - 2);
      ctx.quadraticCurveTo(k.chest.x + k.rx * 6, k.chest.y - k.uy * 14, k.sR.x + k.rx * 6, k.sR.y + k.ry * 6 - 4);
      ctx.lineTo(k.pel.x + k.rx * 38, k.pel.y + k.ry * 38 - k.uy * 30);
      ctx.lineTo(k.pel.x + 48, k.pel.y + 92);
      ctx.lineTo(k.pel.x - 48, k.pel.y + 92);
      ctx.lineTo(k.pel.x - k.rx * 38, k.pel.y - k.ry * 38 - k.uy * 30);
      ctx.closePath(); ctx.fill();
      // 阴影
      ctx.save(); ctx.clip();
      ctx.fillStyle = U.rgba(ch.col2, 0.85);
      ctx.beginPath();
      ctx.moveTo(k.chest.x + 10, k.chest.y - 30); ctx.lineTo(k.sR.x + 30, k.sR.y - 10);
      ctx.lineTo(k.pel.x + 60, k.pel.y + 100); ctx.lineTo(k.pel.x + 14, k.pel.y + 100); ctx.closePath(); ctx.fill();
      ctx.restore();
      // 黑色高领内搭
      ctx.fillStyle = '#15151a';
      ctx.beginPath();
      ctx.moveTo(k.neck.x - 12, k.neck.y - 6);
      ctx.lineTo(k.neck.x + 12, k.neck.y - 6);
      ctx.lineTo(k.chest.x + 13, k.chest.y + 26);
      ctx.lineTo(k.pel.x + 9, k.pel.y + 10);
      ctx.lineTo(k.pel.x - 9, k.pel.y + 10);
      ctx.lineTo(k.chest.x - 13, k.chest.y + 26);
      ctx.closePath(); ctx.fill();
      // 翻领
      ctx.fillStyle = '#f8f1e0';
      ctx.beginPath();
      ctx.moveTo(k.neck.x - 10, k.neck.y - 4); ctx.lineTo(k.chest.x - 30, k.chest.y + 6);
      ctx.lineTo(k.chest.x - 13, k.chest.y + 30); ctx.lineTo(k.chest.x - 12, k.chest.y + 2); ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(k.neck.x + 10, k.neck.y - 4); ctx.lineTo(k.chest.x + 30, k.chest.y + 6);
      ctx.lineTo(k.chest.x + 13, k.chest.y + 30); ctx.lineTo(k.chest.x + 12, k.chest.y + 2); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = U.rgba(ch.col2, 1); ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(k.chest.x - 13, k.chest.y + 30); ctx.lineTo(k.pel.x - 12, k.pel.y + 90);
      ctx.moveTo(k.chest.x + 13, k.chest.y + 30); ctx.lineTo(k.pel.x + 12, k.pel.y + 90);
      ctx.stroke();
    } else if (ch.top === 'blazer') {
      ctx.fillStyle = ch.col; torsoPoly(ctx, k, wS, wW, wH, 6); ctx.fill();
      ctx.save(); ctx.clip();
      // 条纹衬衫
      ctx.fillStyle = '#f4f1ea';
      ctx.beginPath();
      ctx.moveTo(k.neck.x - 11, k.neck.y - 4); ctx.lineTo(k.neck.x + 11, k.neck.y - 4);
      ctx.lineTo(k.chest.x + 15, k.chest.y + 30); ctx.lineTo(k.pel.x + 14, k.pel.y + 20);
      ctx.lineTo(k.pel.x - 14, k.pel.y + 20); ctx.lineTo(k.chest.x - 15, k.chest.y + 30); ctx.closePath(); ctx.fill();
      ctx.save(); ctx.clip();
      ctx.strokeStyle = '#1d1d22'; ctx.lineWidth = 4.2;
      ctx.beginPath();
      for (var sy = -12; sy < 260; sy += 10.5) {
        ctx.moveTo(k.neck.x - 40, k.neck.y + sy); ctx.lineTo(k.neck.x + 40, k.neck.y + sy);
      }
      ctx.stroke(); ctx.restore();
      ctx.restore();
      ctx.fillStyle = ch.col2;
      ctx.beginPath();
      ctx.moveTo(k.neck.x - 11, k.neck.y - 4); ctx.lineTo(k.chest.x - 28, k.chest.y + 4);
      ctx.lineTo(k.chest.x - 15, k.chest.y + 32); ctx.lineTo(k.chest.x - 10, k.chest.y + 2); ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(k.neck.x + 11, k.neck.y - 4); ctx.lineTo(k.chest.x + 28, k.chest.y + 4);
      ctx.lineTo(k.chest.x + 15, k.chest.y + 32); ctx.lineTo(k.chest.x + 10, k.chest.y + 2); ctx.closePath(); ctx.fill();
    } else if (ch.top === 'shirt' || ch.top === 'bartender' || ch.top === 'tee') {
      ctx.fillStyle = ch.col; torsoPoly(ctx, k, wS, wW, wH, 4); ctx.fill();
      ctx.save(); ctx.clip();
      ctx.fillStyle = U.rgba(ch.col2, 0.9);
      ctx.beginPath();
      ctx.moveTo(k.chest.x + 12, k.chest.y - 30); ctx.lineTo(k.sR.x + 30, k.sR.y - 10);
      ctx.lineTo(k.pel.x + 60, k.pel.y + 30); ctx.lineTo(k.pel.x + 12, k.pel.y + 30); ctx.closePath(); ctx.fill();
      ctx.restore();
      if (ch.stripes) {
        torsoPoly(ctx, k, wS, wW, wH, 4);
        ctx.save(); ctx.clip();
        ctx.strokeStyle = '#2a2c36'; ctx.lineWidth = 6;
        ctx.beginPath();
        for (var sy2 = -10; sy2 < 260; sy2 += 15) {
          ctx.moveTo(k.neck.x - 90, k.neck.y + sy2); ctx.lineTo(k.neck.x + 90, k.neck.y + sy2);
        }
        ctx.stroke(); ctx.restore();
      }
      if (ch.top === 'shirt') {
        ctx.strokeStyle = U.rgba(ch.col2, 1); ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(k.neck.x, k.neck.y); ctx.lineTo(k.pel.x, k.pel.y + 8); ctx.stroke();
        ctx.fillStyle = ch.col2;
        ctx.beginPath();
        ctx.moveTo(k.neck.x - 12, k.neck.y - 6); ctx.lineTo(k.neck.x - 2, k.neck.y + 12); ctx.lineTo(k.neck.x - 20, k.chest.y + 2); ctx.closePath(); ctx.fill();
        ctx.beginPath();
        ctx.moveTo(k.neck.x + 12, k.neck.y - 6); ctx.lineTo(k.neck.x + 2, k.neck.y + 12); ctx.lineTo(k.neck.x + 20, k.chest.y + 2); ctx.closePath(); ctx.fill();
        ctx.strokeRect(k.chest.x + 12, k.chest.y + 22, 16, 18);
      } else if (ch.top === 'bartender') {
        ctx.strokeStyle = '#c8202a'; ctx.lineWidth = 6; ctx.lineCap = 'butt';
        ctx.beginPath();
        ctx.moveTo(k.neck.x - 17, k.neck.y + 2); ctx.lineTo(k.chest.x - 16, k.chest.y + 40); ctx.lineTo(k.pel.x - 13, k.pel.y + 8);
        ctx.moveTo(k.neck.x + 17, k.neck.y + 2); ctx.lineTo(k.chest.x + 16, k.chest.y + 40); ctx.lineTo(k.pel.x + 13, k.pel.y + 8);
        ctx.stroke();
        ctx.fillStyle = ch.col2;
        ctx.beginPath();
        ctx.moveTo(k.neck.x - 12, k.neck.y - 6); ctx.lineTo(k.neck.x - 2, k.neck.y + 12); ctx.lineTo(k.neck.x - 20, k.chest.y + 2); ctx.closePath(); ctx.fill();
        ctx.beginPath();
        ctx.moveTo(k.neck.x + 12, k.neck.y - 6); ctx.lineTo(k.neck.x + 2, k.neck.y + 12); ctx.lineTo(k.neck.x + 20, k.chest.y + 2); ctx.closePath(); ctx.fill();
      }
    } else {
      // 连衣裙
      var long = ch.top === 'whitedress' ? 118 : 100;
      ctx.fillStyle = ch.col;
      ctx.beginPath();
      ctx.moveTo(k.sL.x - k.rx * 2, k.sL.y - k.ry * 2 - 4);
      ctx.quadraticCurveTo(k.chest.x - k.rx * 6, k.chest.y - k.uy * 16, k.neck.x, k.neck.y + 4);
      ctx.quadraticCurveTo(k.chest.x + k.rx * 6, k.chest.y - k.uy * 16, k.sR.x + k.rx * 2, k.sR.y + k.ry * 2 - 4);
      ctx.lineTo(k.pel.x + k.rx * wW, k.pel.y + k.ry * wW - k.uy * 30);
      ctx.lineTo(k.pel.x + 50, k.pel.y + long);
      ctx.lineTo(k.pel.x - 50, k.pel.y + long);
      ctx.lineTo(k.pel.x - k.rx * wW, k.pel.y - k.ry * wW - k.uy * 30);
      ctx.closePath(); ctx.fill();
      ctx.save(); ctx.clip();
      ctx.fillStyle = U.rgba(ch.col2, 0.9);
      ctx.beginPath();
      ctx.moveTo(k.chest.x + 10, k.chest.y - 30); ctx.lineTo(k.sR.x + 30, k.sR.y - 10);
      ctx.lineTo(k.pel.x + 70, k.pel.y + long + 10); ctx.lineTo(k.pel.x + 16, k.pel.y + long + 10); ctx.closePath(); ctx.fill();
      ctx.restore();
      if (ch.top === 'whitedress') {
        ctx.strokeStyle = U.rgba(ch.col2, 1); ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(k.pel.x - 30, k.pel.y + 10); ctx.lineTo(k.pel.x - 44, k.pel.y + long);
        ctx.moveTo(k.pel.x - 8, k.pel.y + 10); ctx.lineTo(k.pel.x - 14, k.pel.y + long);
        ctx.moveTo(k.pel.x + 14, k.pel.y + 10); ctx.lineTo(k.pel.x + 20, k.pel.y + long);
        ctx.stroke();
      }
    }

    // 颈
    ctx.fillStyle = ch.top === 'trench' ? '#15151a' : ch.skinSh;
    limb(ctx, k.neck.x, k.neck.y + 6, k.head.x, k.head.y + 26, 22, 20, ctx.fillStyle);

    // 头
    ctx.save();
    ctx.translate(k.head.x, k.head.y);
    ctx.rotate(k.head.rot);
    if (!o.back) hairBack(ctx, ch, p);
    head(ctx, ch, p, o);
    ctx.restore();

    // 手臂
    [[k.sL, k.aL, -1], [k.sR, k.aR, 1]].forEach(function (A) {
      var s0 = A[0], ar = A[1];
      var upCol = sleeve, w = female ? 15 : 21;
      if (ch.top === 'tee' && !ch.longSleeve) {
        limb(ctx, s0.x, s0.y, U.lerp(s0.x, ar.e.x, 0.55), U.lerp(s0.y, ar.e.y, 0.55), w + 4, w + 2, upCol);
        limb(ctx, U.lerp(s0.x, ar.e.x, 0.5), U.lerp(s0.y, ar.e.y, 0.5), ar.e.x, ar.e.y, w - 5, w - 6, ch.skin);
      } else {
        limb(ctx, s0.x, s0.y, ar.e.x, ar.e.y, w, w - 3, upCol);
      }
      limb(ctx, ar.e.x, ar.e.y, ar.h.x, ar.h.y, w - 3, w - 6, fore);
      if (ch.top === 'blazer') {
        ctx.fillStyle = '#f4f1ea';
        limb(ctx, U.lerp(ar.e.x, ar.h.x, 0.86), U.lerp(ar.e.y, ar.h.y, 0.86), ar.h.x, ar.h.y, w - 5, w - 5, '#f4f1ea');
      }
      // 手
      ctx.fillStyle = ch.skin;
      ctx.beginPath(); ctx.arc(ar.h.x, ar.h.y, female ? 8.5 : 10, 0, 6.2832); ctx.fill();
      if (o.mic && o.mic === (A[2] < 0 ? 'L' : 'R') && !o.shadow) {
        var tx = k.head.x - ar.h.x, ty = (k.head.y + 20) - ar.h.y;
        drawMic(ctx, ar.h, Math.atan2(tx, -ty) + (o.micTilt || 0));
      }
    });
    ctx.restore();
    return k;
  }

  global.Heji.person = { draw: draw, CAST: CAST, skeleton: skeleton, mk: mk };
})(typeof window !== 'undefined' ? window : globalThis);
