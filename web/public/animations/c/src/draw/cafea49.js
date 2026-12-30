/* #49 咖啡馆舞台全景（三人 + 花窗 + 舞台 + 前景桌椅）：
 * 关键点来自授权 source.mp4 真实 PTS 帧的手工实测（5 个真实时刻，见 docs/pose/CAFEA.md）；
 * 每帧用真实容器 PTS 采样，切点 72.6458–74.5458（74.579 起是下一镜，已剔除）。
 * 纯 Canvas 2D 闭合矢量：人体 = 头/发/躯干/上肢/下肢/鞋 分别闭合多边形；
 * 布景 = 暗墙 + 花窗（实测窗棂）+ 墙裙 + 舞台透视梯形 + 地板光线 + 前景桌布/木椅。 */
(function (global) {
  'use strict';
  var H = global.Heji = global.Heji || {};
  var OX = 160;
  // 相机：以 t=73.5458 场景坐标 (wx 286..935, 窗底 255) 为基准，实测窗框/窗底随帧移动
  var CAM = [[72.645, 274, 959, 225], [73.545, 286, 935, 255], [74.545, 248, 857, 236]];
  function cam(t) {
    var a = CAM[0], b = CAM[CAM.length - 1];
    for (var i = 0; i < CAM.length - 1; i++) if (t >= CAM[i][0] && t <= CAM[i + 1][0]) { a = CAM[i]; b = CAM[i + 1]; }
    if (t <= CAM[0][0]) { a = b = CAM[0]; } if (t >= CAM[CAM.length - 1][0]) { a = b = CAM[CAM.length - 1]; }
    var w = a === b ? 0 : (t - a[0]) / (b[0] - a[0]);
    var x0 = a[1] + (b[1] - a[1]) * w, x1 = a[2] + (b[2] - a[2]) * w, y1 = a[3] + (b[3] - a[3]) * w;
    var s = (x1 - x0) / (935 - 286);
    return { x0: x0, y1: y1, s: s };
  }
  // 姿态关键帧: t, hx,hy, shW,shY, hipX,hipY,hipW, elLx,elLy, haLx,haLy, elRx,elRy, haRx,haRy,
  //                knLx,knLy, ftLx,ftLy, knRx,knRy, ftRx,ftRy
  var BODY = {
    w1: { // 左：金发女性，黑色无袖上衣 + 黑紧身裤 + 白鞋
      col: { skin: '#c68d6b', top: '#130f0e', leg: '#171211', hair: '#d8b47c', shoe: '#e6e1d4' },
      k: [
        [72.645, 344, 252, 26, 278, 344, 332, 14, 326, 300, 322, 332, 372, 300, 378, 336, 334, 382, 326, 428, 358, 384, 370, 430],
        [73.085, 344, 266, 26, 292, 344, 346, 14, 326, 314, 322, 348, 372, 314, 378, 352, 336, 396, 328, 440, 358, 398, 372, 442],
        [73.545, 350, 282, 26, 306, 352, 360, 14, 332, 330, 328, 364, 376, 330, 382, 366, 342, 412, 334, 452, 366, 414, 378, 452],
        [74.005, 350, 266, 26, 292, 348, 344, 14, 330, 314, 326, 346, 370, 314, 376, 348, 338, 394, 330, 436, 362, 396, 374, 438],
        [74.545, 350, 254, 26, 280, 350, 336, 14, 332, 300, 328, 330, 370, 300, 376, 334, 340, 384, 332, 424, 366, 386, 378, 428]
      ]
    },
    rick: { // 中：黑夹克 + 米白长裤 + 深鞋
      col: { skin: '#c08055', top: '#141013', leg: '#e0d5c8', hair: '#241814', shoe: '#2a1a14' },
      k: [
        [72.645, 490, 244, 28, 272, 490, 344, 17, 466, 296, 462, 322, 514, 296, 518, 318, 478, 396, 474, 442, 506, 398, 512, 444],
        [73.085, 470, 250, 28, 278, 472, 352, 17, 448, 300, 444, 326, 496, 300, 500, 322, 460, 404, 456, 452, 486, 406, 492, 454],
        [73.545, 490, 268, 28, 296, 492, 368, 17, 468, 322, 464, 348, 516, 322, 520, 346, 480, 418, 476, 462, 506, 420, 512, 464],
        [74.005, 492, 266, 28, 294, 492, 364, 17, 468, 318, 464, 344, 516, 318, 520, 342, 480, 414, 476, 458, 506, 416, 512, 460],
        [74.545, 478, 256, 28, 284, 480, 352, 17, 456, 308, 452, 334, 504, 308, 508, 332, 468, 402, 464, 444, 494, 404, 500, 446]
      ]
    },
    w2: { // 右：金发卷发女性，深色短上衣 + 深紧身裤（肤色深）
      col: { skin: '#b0714a', top: '#150f0d', leg: '#171211', hair: '#8f4b26', shoe: '#b0714a' },
      k: [
        [72.645, 702, 258, 30, 286, 700, 352, 16, 672, 318, 666, 344, 732, 318, 742, 340, 686, 406, 680, 452, 720, 408, 732, 454],
        [73.085, 694, 272, 30, 298, 694, 364, 16, 664, 332, 658, 358, 726, 332, 736, 354, 680, 418, 672, 464, 712, 420, 724, 466],
        [73.545, 692, 282, 30, 308, 694, 374, 16, 664, 342, 658, 368, 726, 342, 738, 362, 678, 428, 670, 472, 716, 428, 734, 468],
        [74.005, 682, 272, 30, 296, 682, 364, 16, 654, 330, 648, 356, 714, 330, 724, 354, 668, 418, 660, 462, 702, 418, 716, 464],
        [74.545, 672, 262, 30, 286, 672, 354, 16, 644, 320, 638, 346, 704, 320, 714, 342, 658, 406, 650, 448, 692, 408, 706, 450]
      ]
    }
  };
  // 花窗窗棂（源帧实测，按窗宽归一化）
  var MULL = [[0.037, 0.012], [0.105, 0.010], [0.174, 0.012], [0.243, 0.012], [0.316, 0.032], [0.410, 0.012],
              [0.487, 0.010], [0.564, 0.032], [0.663, 0.013], [0.744, 0.012], [0.831, 0.010], [0.914, 0.013]];

  function pose(role, t) {
    var k = BODY[role].k, a = k[0], b = k[k.length - 1];
    for (var i = 0; i < k.length - 1; i++) if (t >= k[i][0] && t <= k[i + 1][0]) { a = k[i]; b = k[i + 1]; }
    if (t <= k[0][0]) { a = b = k[0]; } if (t >= k[k.length - 1][0]) { a = b = k[k.length - 1]; }
    var w = a === b ? 0 : (t - a[0]) / (b[0] - a[0]), o = [];
    for (var j = 1; j < a.length; j++) o.push(a[j] + (b[j] - a[j]) * w);
    return o;
  }
  function cap(ctx, x, y, r, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill(); }
  // 关节链 → 闭合多边形（每段为闭合四边形 + 关节圆，整体闭合矢量）
  function limb(ctx, pts, w, col, r) {
    ctx.fillStyle = col;
    for (var i = 0; i < pts.length - 1; i++) {
      var a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.sqrt(dx * dx + dy * dy) || 1;
      var nx = -dy / L * w, ny = dx / L * w;
      ctx.beginPath();
      ctx.moveTo(a[0] + nx, a[1] + ny); ctx.lineTo(b[0] + nx, b[1] + ny);
      ctx.lineTo(b[0] - nx, b[1] - ny); ctx.lineTo(a[0] - nx, a[1] - ny);
      ctx.closePath(); ctx.fill();
    }
    for (var j = 0; j < pts.length; j++) cap(ctx, pts[j][0], pts[j][1], r || w, col);
  }
  function quad(ctx, p, col) {
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(p[0][0], p[0][1]);
    for (var i = 1; i < p.length; i++) ctx.lineTo(p[i][0], p[i][1]);
    ctx.closePath(); ctx.fill();
  }

  function drawFigure(ctx, role, t) {
    var P = pose(role, t), c = BODY[role].col, r = role;
    var hx = P[0], hy = P[1], shW = P[2], shY = P[3], hipX = P[4], hipY = P[5], hipW = P[6];
    var elL = [P[7], P[8]], haL = [P[9], P[10]], elR = [P[11], P[12]], haR = [P[13], P[14]];
    var knL = [P[15], P[16]], ftL = [P[17], P[18]], knR = [P[19], P[20]], ftR = [P[21], P[22]];
    var shL = [hx - shW, shY + 4], shR = [hx + shW, shY + 4];
    // 手臂略外展，避免与躯干重叠成一块
    var out = r === 'rick' ? 6 : 12;
    elL = [Math.min(elL[0], shL[0] - out), elL[1]]; elR = [Math.max(elR[0], shR[0] + out), elR[1]];
    haL = [Math.min(haL[0], elL[0] - 2), haL[1]]; haR = [Math.max(haR[0], elR[0] + 2), haR[1]];
    var hw = Math.max(5, hipW * 0.55);
    var hpL = [hipX - hw, hipY], hpR = [hipX + hw, hipY];
    var lean = (hipX - hx) || 0;
    quad(ctx, [[hpL[0] - 4, hipY - 6], [hpR[0] + 4, hipY - 6], [hpR[0] + 6, hipY + 12], [hpL[0] - 6, hipY + 12]], c.leg);
    // 腿：先画下肢（裤/袜 → 小腿肤色 → 鞋）
    limb(ctx, [hpL, knL, ftL], 9, c.leg, 9);
    limb(ctx, [hpR, knR, ftR], 9, c.leg, 9);
    if (r === 'rick') { // 米白长裤到脚踝，深鞋
      limb(ctx, [hpL, knL, [ftL[0], ftL[1] - 4]], 10, c.leg, 10);
      limb(ctx, [hpR, knR, [ftR[0], ftR[1] - 4]], 10, c.leg, 10);
      quad(ctx, [[ftL[0] - 12, ftL[1] - 6], [ftL[0] + 12, ftL[1] - 6], [ftL[0] + 16, ftL[1] + 4], [ftL[0] - 10, ftL[1] + 4]], c.shoe);
      quad(ctx, [[ftR[0] - 12, ftR[1] - 6], [ftR[0] + 12, ftR[1] - 6], [ftR[0] + 16, ftR[1] + 4], [ftR[0] - 10, ftR[1] + 4]], c.shoe);
    } else { // 女性：紧身裤到膝下，小腿肤色，脚
      limb(ctx, [hpL, [knL[0] + (ftL[0] - knL[0]) * 0.45, knL[1] + (ftL[1] - knL[1]) * 0.45]], 8, c.leg, 8);
      limb(ctx, [hpR, [knR[0] + (ftR[0] - knR[0]) * 0.45, knR[1] + (ftR[1] - knR[1]) * 0.45]], 8, c.leg, 8);
      limb(ctx, [knL, ftL], 5, c.skin, 5);
      limb(ctx, [knR, ftR], 5, c.skin, 5);
      if (r === 'w1') {
        quad(ctx, [[ftL[0] - 10, ftL[1] - 4], [ftL[0] + 10, ftL[1] - 4], [ftL[0] + 14, ftL[1] + 4], [ftL[0] - 8, ftL[1] + 4]], c.shoe);
        quad(ctx, [[ftR[0] - 10, ftR[1] - 4], [ftR[0] + 10, ftR[1] - 4], [ftR[0] + 14, ftR[1] + 4], [ftR[0] - 8, ftR[1] + 4]], c.shoe);
      } else {
        quad(ctx, [[ftL[0] - 8, ftL[1] - 3], [ftL[0] + 8, ftL[1] - 3], [ftL[0] + 12, ftL[1] + 4], [ftL[0] - 6, ftL[1] + 4]], c.skin);
        quad(ctx, [[ftR[0] - 8, ftR[1] - 3], [ftR[0] + 8, ftR[1] - 3], [ftR[0] + 12, ftR[1] + 4], [ftR[0] - 6, ftR[1] + 4]], c.skin);
      }
    }
    // 躯干（闭合：肩线 → 髋线）
    var tors = [[shL[0], shL[1]], [hx, shY - 2], [shR[0], shR[1]], [hpR[0], hipY], [hipX, hipY + 4], [hpL[0], hipY]];
    quad(ctx, tors, c.top);
    // 女性肩/上胸肤色（无袖）
    if (r !== 'rick') {
      quad(ctx, [[shL[0] - 2, shY + 2], [hx, shY - 3], [shR[0] + 2, shY + 2],
                 [shR[0] - 6, shY + 14], [hx, shY + 10], [shL[0] + 6, shY + 14]], c.skin);
    } else { // rick 衬衫 V 领
      quad(ctx, [[hx - 7, shY + 1], [hx + 7, shY + 1], [hx, shY + 26]], '#cfc4b4');
    }
    // 上肢
    if (r === 'rick') {
      limb(ctx, [shL, elL, haL], 11, c.top, 11);
      limb(ctx, [shR, elR, haR], 11, c.top, 11);
      cap(ctx, haL[0], haL[1], 7, c.skin); cap(ctx, haR[0], haR[1], 7, c.skin);
    } else {
      limb(ctx, [shL, elL, haL], 7, c.skin, 7);
      limb(ctx, [shR, elR, haR], 7, c.skin, 7);
    }
    // 颈 + 头
    limb(ctx, [[hx, hy + 12], [hx + lean * 0.2, shY + 2]], 7, c.skin, 7);
    ctx.fillStyle = c.skin; ctx.beginPath();
    ctx.ellipse(hx, hy, 14, 18, 0, 0, 6.2832); ctx.fill();
    // 面部暗影（五官不刻画，仅留面部朝向的体积感）
    ctx.fillStyle = 'rgba(60,30,20,0.18)'; ctx.beginPath();
    ctx.ellipse(hx + lean * 0.25, hy + 5, 8, 9, 0, 0, 6.2832); ctx.fill();
    // 头发
    if (r === 'w1') {   // 直金发：发冠 + 两束长发垂到肩下
      ctx.fillStyle = c.hair; ctx.beginPath();
      ctx.ellipse(hx, hy - 6, 17, 14, 0, 0, 6.2832); ctx.fill();
      quad(ctx, [[hx - 17, hy - 8], [hx - 15, hy + 26], [hx - 20, hy + 44], [hx - 26, hy + 40], [hx - 22, hy - 6]], c.hair);
      quad(ctx, [[hx + 17, hy - 8], [hx + 15, hy + 26], [hx + 20, hy + 44], [hx + 26, hy + 40], [hx + 22, hy - 6]], c.hair);
    } else if (r === 'w2') {   // 蓬松卷发：大椭圆 + 两侧蓬发
      ctx.fillStyle = c.hair; ctx.beginPath();
      ctx.ellipse(hx, hy - 4, 22, 17, 0, 0, 6.2832); ctx.fill();
      ctx.beginPath(); ctx.ellipse(hx - 20, hy + 8, 9, 14, 0, 0, 6.2832); ctx.fill();
      ctx.beginPath(); ctx.ellipse(hx + 20, hy + 8, 9, 14, 0, 0, 6.2832); ctx.fill();
    } else {                   // rick 短发
      ctx.fillStyle = c.hair; ctx.beginPath();
      ctx.ellipse(hx, hy - 9, 14, 9, 0, 0, 6.2832); ctx.fill();
    }
  }

  function draw(ctx, t) {
    var C = cam(t);
    var wx0 = 286, wx1 = 935, wy1 = 255;           // 场景基准
    ctx.save();
    ctx.translate(OX, 0);
    ctx.beginPath(); ctx.rect(0, 0, 960, 720); ctx.clip();
    ctx.save();
    ctx.translate(C.x0, C.y1); ctx.scale(C.s, C.s); ctx.translate(-wx0, -wy1);
    // 暗墙
    ctx.fillStyle = '#150d0b'; ctx.fillRect(-260, -260, 1600, 1120);
    // 花窗
    var W = wx1 - wx0;
    var g = ctx.createLinearGradient(0, -60, 0, wy1);
    g.addColorStop(0, '#f8dfe8'); g.addColorStop(0.62, '#f0d2de'); g.addColorStop(1, '#e2bfd0');
    ctx.fillStyle = g; ctx.fillRect(wx0, -60, W, wy1 + 60);
    ctx.save(); ctx.beginPath(); ctx.rect(wx0, -60, W, wy1 + 60); ctx.clip();
    // 窗外建筑（下部冷灰带）
    ctx.fillStyle = 'rgba(150,152,168,0.55)'; ctx.fillRect(wx0, 196, W, 60);
    ctx.fillStyle = 'rgba(96,98,116,0.45)';
    for (var bx = 0; bx < 14; bx++) for (var by = 0; by < 3; by++)
      ctx.fillRect(wx0 + bx * (W / 14) + 8, 200 + by * 16, W / 14 - 14, 5);
    // 菱形花窗格（上部）
    ctx.strokeStyle = 'rgba(58,30,24,0.62)'; ctx.lineWidth = 6; ctx.beginPath();
    var step = W / 14;
    for (var i = -10; i < 26; i++) {
      var xi = wx0 + i * step * 2;
      ctx.moveTo(xi, -60); ctx.lineTo(xi + 118, 100);
      ctx.moveTo(xi, -60); ctx.lineTo(xi - 118, 100);
      ctx.moveTo(xi, 100); ctx.lineTo(xi + 118, -60);
      ctx.moveTo(xi, 100); ctx.lineTo(xi - 118, -60);
      ctx.moveTo(xi + step, 190); ctx.lineTo(xi + step + 52, 255);
      ctx.moveTo(xi + step, 190); ctx.lineTo(xi + step - 52, 255);
    }
    ctx.stroke();
    ctx.fillStyle = 'rgba(58,30,24,0.62)';
    for (var i2 = -10; i2 < 26; i2++) ctx.fillRect(wx0 + i2 * step * 2 - 4, 96, 8, 8);
    // 尖拱连廊带（y 145..185）
    ctx.fillStyle = '#3a1c1a'; ctx.fillRect(wx0, 143, W, 8); ctx.fillRect(wx0, 181, W, 7);
    ctx.strokeStyle = '#3a1c1a'; ctx.lineWidth = 7; ctx.beginPath();
    for (var a = 0; a < 15; a++) {
      var ax = wx0 + a * step;
      ctx.moveTo(ax, 185); ctx.quadraticCurveTo(ax + step * 0.25, 152, ax + step * 0.5, 148);
      ctx.quadraticCurveTo(ax + step * 0.75, 152, ax + step, 185);
    }
    ctx.stroke();
    // 下排百叶
    ctx.fillStyle = 'rgba(46,24,20,0.45)';
    for (var k = 0; k < 4; k++) ctx.fillRect(wx0, 190 + k * 16, W, 4);
    ctx.restore();
    // 实测竖向窗棂 + 窗框
    ctx.fillStyle = '#2a1512';
    for (var m = 0; m < MULL.length; m++)
      ctx.fillRect(wx0 + MULL[m][0] * W, -60, Math.max(5, MULL[m][1] * W), wy1 + 60);
    ctx.fillRect(wx0 - 16, -60, 16, wy1 + 60); ctx.fillRect(wx1, -60, 20, wy1 + 60);
    // 窗下暗墙 + 墙裙
    ctx.fillStyle = '#1d1210'; ctx.fillRect(wx0 - 16, wy1, W + 36, 350 - wy1);
    ctx.fillStyle = '#241614'; ctx.fillRect(wx0 - 16, wy1, W + 36, 6);
    // 左侧暗柱（实拍左端深棕墙）
    ctx.fillStyle = '#170f0d'; ctx.fillRect(-260, -260, wx0 + 244, 610);
    ctx.fillStyle = 'rgba(90,52,34,0.29)'; ctx.fillRect(120, 0, 96, 350);
    // 左侧盆栽（源帧可见，深绿）
    ctx.fillStyle = '#2c4a22';
    quad(ctx, [[150, 372], [200, 372], [194, 300], [160, 296]], '#2c4a22');
    quad(ctx, [[168, 360], [182, 360], [178, 306], [170, 304]], '#3d6230');
    // 墙裙（米色下墙）
    var bg2 = ctx.createLinearGradient(0, 350, 0, 436);
    bg2.addColorStop(0, '#a5846b'); bg2.addColorStop(1, '#8e6c55');
    ctx.fillStyle = bg2; ctx.fillRect(-260, 350, 1600, 86);
    // 舞台台面（透视梯形）+ 台面窗光
    var st = [[-260, 436], [1010, 436], [1010, 472], [-260, 472]];
    ctx.fillStyle = '#e3c1ab'; ctx.beginPath();
    ctx.moveTo(st[0][0], st[0][1]);
    for (var q = 1; q < 4; q++) ctx.lineTo(st[q][0], st[q][1]);
    ctx.closePath(); ctx.fill();
    ctx.save(); ctx.clip();
    ctx.globalAlpha = 0.55; ctx.fillStyle = '#fdf0e2';
    for (var s2 = 0; s2 < 10; s2++) {
      var px = 60 + s2 * 98;
      ctx.beginPath(); ctx.moveTo(px, 436); ctx.lineTo(px + 40, 436);
      ctx.lineTo(px + 96, 472); ctx.lineTo(px + 30, 472); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    // 台沿 + 地板
    ctx.fillStyle = '#b1836f'; ctx.fillRect(-260, 472, 1270, 14);
    var fg = ctx.createLinearGradient(0, 486, 0, 720);
    fg.addColorStop(0, '#9c6742'); fg.addColorStop(1, '#734a2e');
    ctx.fillStyle = fg; ctx.fillRect(-260, 486, 1600, 240);
    ctx.save(); ctx.globalAlpha = 0.22; ctx.fillStyle = '#f6dcc6';
    quad(ctx, [[600, 660], [900, 640], [960, 716], [560, 716]], '#f6dcc6');
    ctx.restore();
    ctx.restore();
    // 三人：屏幕坐标实测关键点（各自稳定坐标，独立人体层，逐帧平滑插值）
    drawFigure(ctx, 'w2', t);
    drawFigure(ctx, 'rick', t);
    drawFigure(ctx, 'w1', t);
    // 前景：左桌布 + 木椅 + 中大桌布 + 右桌布
    ctx.save();
    ctx.translate(C.x0, C.y1); ctx.scale(C.s, C.s); ctx.translate(-wx0, -wy1);
    quad(ctx, [[-260, 470], [120, 462], [140, 472], [142, 552], [96, 566], [40, 558], [-260, 566]], '#f1ece2');
    ctx.fillStyle = 'rgba(160,150,132,0.35)';
    quad(ctx, [[20, 470], [46, 470], [40, 560], [14, 560]], 'rgba(160,150,132,0.35)');
    // 木椅（左中）
    ctx.fillStyle = '#4a2c1c';
    ctx.fillRect(150, 452, 10, 118); ctx.fillRect(240, 448, 10, 122);
    ctx.fillRect(150, 460, 100, 8); ctx.fillRect(150, 488, 100, 7);
    quad(ctx, [[144, 552], [256, 548], [262, 574], [138, 578]], '#5a3620');
    ctx.fillStyle = '#3a2214'; ctx.fillRect(152, 578, 9, 60); ctx.fillRect(245, 576, 9, 62);
    // 中大桌布
    quad(ctx, [[612, 546], [840, 538], [846, 592], [796, 612], [700, 620], [640, 608]], '#efeae0');
    quad(ctx, [[660, 560], [690, 560], [680, 616], [652, 610]], 'rgba(160,150,132,0.32)');
    // 圆背木椅（前景，遮住中桌布）
    ctx.fillStyle = '#402618';
    ctx.fillRect(596, 468, 12, 176); ctx.fillRect(694, 458, 12, 186);
    ctx.fillRect(742, 486, 11, 158);
    ctx.fillStyle = '#4d2e1c'; ctx.fillRect(596, 480, 158, 9); ctx.fillRect(596, 500, 158, 8);
    ctx.fillStyle = '#5a3620'; ctx.beginPath();
    ctx.ellipse(668, 640, 78, 22, 0, 0, 6.2832); ctx.fill();
    ctx.fillStyle = '#3a2214';
    ctx.fillRect(600, 654, 11, 66); ctx.fillRect(736, 652, 11, 68);
    // 右侧桌布
    quad(ctx, [[850, 502], [985, 494], [985, 656], [900, 660], [862, 640], [848, 560]], '#f2eee4');
    quad(ctx, [[878, 540], [908, 538], [906, 652], [876, 646]], 'rgba(160,150,132,0.32)');
    ctx.restore();
    ctx.restore();
  }
  H.cafeA49Draw = { draw: draw };
})(typeof window !== 'undefined' ? window : global);
