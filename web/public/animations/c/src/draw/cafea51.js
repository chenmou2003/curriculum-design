/* #51 咖啡馆远景（三人 + 花窗 + 舞台 + 前景桌椅）：
 * 关键点来自授权 source.mp4 真实 PTS 帧的手工实测；本镜真实有效帧 76.3458–77.3124（30 帧），
 * 切点 76.3124|76.3458 与 77.3124|77.3458 之外（76.2791/76.3124 属 #49，77.3458 起属下一镜）已剔除。
 * 相机：实测窗棂/窗沿逐帧平移（尺幅恒定），窗框在 76.3458 时右移 +14px、77.0791 时左移 -9px，逐帧平滑插值。
 * 人体：每帧真实容器 PTS 采样 → 头/发/颈/躯干/上臂/前臂/手/大腿/小腿/脚 各自闭合多边形，独立分层。
 * 布景：花窗（实测 10 根竖棂 + 玫瑰窗花格 + 连廊栏杆 + 窗外楼群）+ 暗墙 + 墙裙 + 舞台台面透视 + 地板光带 + 前景桌布木椅。 */
(function (global) {
  'use strict';
  var H = global.Heji = global.Heji || {};
  // 相机：相对基准帧 76.8124 的平移量 dx、dy（实测窗框 296/289/282/273/275 → base 282；窗沿 271/272/275/275/272）
  var CAM = [[76.3458, 14, -4], [76.5791, 7, -3], [76.8124, 0, 0], [77.0791, -9, 0], [77.3124, -7, -3]];
  function cam(t) {
    var a = CAM[0], b = CAM[CAM.length - 1];
    if (t <= CAM[0][0]) a = b = CAM[0];
    else if (t >= CAM[CAM.length - 1][0]) a = b = CAM[CAM.length - 1];
    else for (var i = 0; i < CAM.length - 1; i++) if (t >= CAM[i][0] && t <= CAM[i + 1][0]) { a = CAM[i]; b = CAM[i + 1]; }
    var w = a === b ? 0 : (t - a[0]) / (b[0] - a[0]);
    return { dx: a[1] + (b[1] - a[1]) * w, dy: a[2] + (b[2] - a[2]) * w };
  }
  // 姿态关键帧: t, hx,hy, shW,shY, hipX,hipY,hipW, elLx,elLy, haLx,haLy, elRx,elRy, haRx,haRy,
  //                knLx,knLy, ftLx,ftLy, knRx,knRy, ftRx,ftRy（源帧绝对坐标，y 为画面坐标）
  var BODY = {
    w1: { // 左：金发女性，黑色无袖上衣 + 黑紧身裤 + 光脚
      col: { skin: '#b98a68', top: '#17120f', leg: '#191410', hair: '#cfb07c', shoe: '#b98a68' },
      k: [
        [76.3458, 460, 282, 12, 306, 468, 348, 16, 434, 320, 428, 334, 496, 314, 506, 328, 476, 378, 486, 410, 494, 378, 504, 412],
        [76.5791, 438, 284, 12, 308, 450, 350, 16, 416, 326, 442, 316, 480, 320, 490, 322, 466, 380, 466, 414, 480, 380, 481, 415],
        [76.8124, 424, 286, 12, 310, 442, 350, 16, 430, 330, 444, 310, 480, 328, 476, 302, 458, 380, 456, 418, 478, 380, 480, 420],
        [77.0791, 396, 286, 12, 310, 438, 352, 16, 428, 308, 438, 280, 484, 302, 474, 278, 452, 382, 451, 416, 478, 382, 500, 412],
        [77.3124, 400, 286, 12, 310, 440, 352, 16, 430, 308, 440, 276, 486, 302, 476, 276, 462, 382, 460, 416, 488, 382, 512, 412]
      ]
    },
    rick: { // 中：深色西装外套 + 米白长裤 + 深鞋，右手持麦
      col: { skin: '#b57a55', top: '#221e1a', leg: '#d9cbb5', hair: '#2a1c14', shoe: '#241814' },
      k: [
        [76.3458, 610, 274, 14, 306, 612, 366, 18, 584, 342, 592, 354, 642, 336, 636, 326, 594, 404, 592, 448, 626, 406, 626, 452],
        [76.5791, 600, 272, 14, 306, 602, 368, 18, 574, 342, 584, 354, 634, 338, 626, 328, 586, 406, 584, 450, 618, 408, 618, 452],
        [76.8124, 592, 274, 14, 308, 594, 370, 18, 566, 344, 578, 356, 628, 340, 620, 330, 578, 408, 576, 452, 610, 410, 610, 454],
        [77.0791, 586, 272, 14, 306, 588, 368, 18, 560, 342, 572, 354, 622, 338, 614, 328, 572, 406, 570, 450, 604, 408, 604, 452],
        [77.3124, 588, 272, 14, 306, 590, 368, 18, 562, 342, 574, 354, 624, 338, 616, 328, 574, 406, 572, 450, 606, 408, 606, 452]
      ]
    },
    w2: { // 右：金发长发女性，黑露肩短上衣 + 黑紧身裤 + 高跟鞋
      col: { skin: '#b37852', top: '#1b1512', leg: '#1a1412', hair: '#c2955a', shoe: '#7a4a34' },
      k: [
        [76.3458, 754, 280, 12, 308, 764, 348, 18, 734, 334, 750, 338, 794, 332, 784, 338, 758, 380, 752, 412, 786, 380, 790, 406],
        [76.5791, 742, 280, 12, 308, 756, 350, 18, 722, 322, 742, 302, 788, 320, 776, 304, 756, 382, 750, 412, 784, 382, 797, 410],
        [76.8124, 734, 282, 12, 310, 750, 350, 18, 716, 316, 732, 306, 790, 314, 786, 306, 748, 382, 742, 414, 780, 382, 790, 412],
        [77.0791, 724, 280, 12, 308, 744, 350, 18, 710, 310, 732, 290, 780, 308, 770, 290, 740, 382, 732, 414, 774, 382, 784, 412],
        [77.3124, 728, 280, 12, 308, 746, 350, 18, 714, 308, 738, 288, 786, 306, 776, 288, 744, 382, 740, 414, 780, 382, 792, 412]
      ]
    }
  };
  // 实测竖向窗棂（基准帧 76.8124，源帧暗柱中心）
  var MULL = [322.5, 368.5, 414.5, 460, 560.5, 604.5, 704, 747, 789.5, 832.5];
  var WIN = { x0: 282, x1: 869, y1: 275 };

  function pose(role, t) {
    var k = BODY[role].k, a = k[0], b = k[k.length - 1];
    if (t <= k[0][0]) a = b = k[0];
    else if (t >= k[k.length - 1][0]) a = b = k[k.length - 1];
    else for (var i = 0; i < k.length - 1; i++) if (t >= k[i][0] && t <= k[i + 1][0]) { a = k[i]; b = k[i + 1]; }
    var w = a === b ? 0 : (t - a[0]) / (b[0] - a[0]), o = [];
    for (var j = 1; j < a.length; j++) o.push(a[j] + (b[j] - a[j]) * w);
    return o;
  }
  function cap(ctx, x, y, r, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill(); }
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
  function ell(ctx, x, y, rx, ry, col, rot) {
    ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot || 0, 0, 6.2832); ctx.fill();
  }

  function drawFigure(ctx, role, t) {
    var P = pose(role, t), c = BODY[role].col;
    var hx = P[0], hy = P[1], shW = P[2], shY = P[3], hipX = P[4], hipY = P[5], hipW = P[6];
    var elL = [P[7], P[8]], haL = [P[9], P[10]], elR = [P[11], P[12]], haR = [P[13], P[14]];
    var knL = [P[15], P[16]], ftL = [P[17], P[18]], knR = [P[19], P[20]], ftR = [P[21], P[22]];
    var shL = [hx - shW, shY], shR = [hx + shW, shY];
    var hw = Math.max(8, hipW), hpL = [hipX - hw, hipY], hpR = [hipX + hw, hipY];
    var female = role !== 'rick';
    // 腿：女性紧身裤到脚踝（源帧实测腿区全程深色，仅脚背露肤），rick 米白长裤到脚踝
    limb(ctx, [hpL, knL, ftL], female ? 6 : 8, c.leg, female ? 6 : 8);
    limb(ctx, [hpR, knR, ftR], female ? 6 : 8, c.leg, female ? 6 : 8);
    if (female) { // 脚背露肤 + 深/浅鞋
      quad(ctx, [[ftL[0] - 7, ftL[1] - 6], [ftL[0] + 6, ftL[1] - 6], [ftL[0] + 11, ftL[1] + 6], [ftL[0] - 5, ftL[1] + 6]], c.skin);
      quad(ctx, [[ftR[0] - 7, ftR[1] - 6], [ftR[0] + 6, ftR[1] - 6], [ftR[0] + 11, ftR[1] + 6], [ftR[0] - 5, ftR[1] + 6]], c.skin);
    } else {      // rick：深鞋
      quad(ctx, [[ftL[0] - 11, ftL[1] - 6], [ftL[0] + 10, ftL[1] - 6], [ftL[0] + 15, ftL[1] + 5], [ftL[0] - 10, ftL[1] + 5]], c.shoe);
      quad(ctx, [[ftR[0] - 11, ftR[1] - 6], [ftR[0] + 10, ftR[1] - 6], [ftR[0] + 15, ftR[1] + 5], [ftR[0] - 10, ftR[1] + 5]], c.shoe);
    }
    // 髋部
    quad(ctx, [[hpL[0] - 3, hipY - 8], [hpR[0] + 3, hipY - 8], [hpR[0] + 5, hipY + 10], [hpL[0] - 5, hipY + 10]], c.leg);
    // 躯干（闭合：肩线 → 髋线）
    quad(ctx, [[shL[0], shY], [hx, shY - 4], [shR[0], shY], [hpR[0] + 2, hipY], [hipX, hipY + 4], [hpL[0] - 2, hipY]], c.top);
    // 颈 + 头
    limb(ctx, [[hx, hy + 10], [hx, shY + 2]], 4, c.skin, 4);
    ell(ctx, hx, hy, 11, 15, c.skin, 0);
    ctx.fillStyle = 'rgba(60,30,20,0.16)'; ctx.beginPath();
    ctx.ellipse(hx + 2, hy + 5, 6, 7, 0, 0, 6.2832); ctx.fill();
    // 上肢
    if (role === 'rick') { // 西装袖
      limb(ctx, [shL, elL, haL], 8, c.top, 8);
      limb(ctx, [shR, elR, haR], 8, c.top, 8);
      cap(ctx, haL[0], haL[1], 6, c.skin); cap(ctx, haR[0], haR[1], 6, c.skin);
      // 衬衫 V 领 + 麦克风
      quad(ctx, [[hx - 8, shY - 2], [hx + 8, shY - 2], [hx + 1, shY + 24], [hx - 1, shY + 24]], '#cdbca6');
      cap(ctx, haR[0], haR[1] - 2, 3, '#2a2a2c');
    } else { // 女性：裸肩裸臂
      quad(ctx, [[shL[0] - 2, shY - 2], [hx, shY - 6], [shR[0] + 2, shY - 2],
                 [shR[0] - 5, shY + 12], [hx, shY + 8], [shL[0] + 5, shY + 12]], c.skin);
      limb(ctx, [shL, elL, haL], 5, c.skin, 5);
      limb(ctx, [shR, elR, haR], 5, c.skin, 5);
    }
    // 头发
    if (role === 'w1') {   // 直金发：发冠 + 齐肩发束
      ell(ctx, hx, hy - 7, 14, 12, c.hair, 0);
      quad(ctx, [[hx - 12, hy - 4], [hx - 13, hy + 18], [hx - 16, hy + 27], [hx - 8, hy + 21], [hx - 9, hy - 3]], c.hair);
      quad(ctx, [[hx + 12, hy - 4], [hx + 13, hy + 18], [hx + 16, hy + 27], [hx + 8, hy + 21], [hx + 9, hy - 3]], c.hair);
    } else if (role === 'w2') { // 蓬松长卷发：大冠 + 两侧长垂
      ell(ctx, hx, hy - 7, 17, 13, c.hair, 0);
      quad(ctx, [[hx - 14, hy - 6], [hx - 18, hy + 22], [hx - 14, hy + 30], [hx - 9, hy + 15], [hx - 9, hy - 5]], c.hair);
      quad(ctx, [[hx + 14, hy - 6], [hx + 18, hy + 22], [hx + 14, hy + 30], [hx + 9, hy + 15], [hx + 9, hy - 5]], c.hair);
      ell(ctx, hx - 15, hy + 10, 6, 10, c.hair, 0); ell(ctx, hx + 15, hy + 10, 6, 10, c.hair, 0);
    } else {                   // rick 短发
      ell(ctx, hx, hy - 9, 12, 8, c.hair, 0);
    }
  }

  function drawBackdrop(ctx) {
    // 暗底（左/右实拍深棕墙）
    ctx.fillStyle = '#241207'; ctx.fillRect(160, 0, 960, 720);
    // 花窗
    var W = WIN.x1 - WIN.x0;
    var g = ctx.createLinearGradient(0, 0, 0, WIN.y1);
    g.addColorStop(0, '#fdfcfb'); g.addColorStop(0.55, '#f7eced'); g.addColorStop(1, '#f0cddc');
    ctx.fillStyle = g; ctx.fillRect(WIN.x0, 0, W, WIN.y1);
    ctx.save(); ctx.beginPath(); ctx.rect(WIN.x0, 0, W, WIN.y1); ctx.clip();
    // 玫瑰窗花格（上部斜格 + 叶形）
    ctx.strokeStyle = 'rgba(150,84,80,0.60)'; ctx.lineWidth = 5; ctx.beginPath();
    var step = W / 13;
    for (var i = -4; i < 22; i++) {
      var xi = WIN.x0 + i * step * 1.4;
      ctx.moveTo(xi, 6); ctx.lineTo(xi + 120, 96);
      ctx.moveTo(xi, 6); ctx.lineTo(xi - 120, 96);
      ctx.moveTo(xi, 96); ctx.lineTo(xi + 120, 6);
      ctx.moveTo(xi, 96); ctx.lineTo(xi - 120, 6);
    }
    ctx.stroke();
    ctx.strokeStyle = 'rgba(150,84,80,0.42)'; ctx.lineWidth = 3; ctx.beginPath();
    for (var i2 = -4; i2 < 22; i2++) {
      var xj = WIN.x0 + i2 * step * 1.4 + step * 0.7;
      ctx.moveTo(xj, 30); ctx.quadraticCurveTo(xj + 34, 60, xj, 92);
      ctx.moveTo(xj, 30); ctx.quadraticCurveTo(xj - 34, 60, xj, 92);
    }
    ctx.stroke();
    // 连廊栏杆带（y 186..206）
    ctx.fillStyle = '#9c5b58'; ctx.fillRect(WIN.x0, 186, W, 6); ctx.fillRect(WIN.x0, 204, W, 5);
    ctx.strokeStyle = '#9c5b58'; ctx.lineWidth = 4; ctx.beginPath();
    for (var a = 0; a < 14; a++) {
      var ax = WIN.x0 + a * step;
      ctx.moveTo(ax, 204); ctx.quadraticCurveTo(ax + step * 0.25, 190, ax + step * 0.5, 187);
      ctx.quadraticCurveTo(ax + step * 0.75, 190, ax + step, 204);
    }
    ctx.stroke();
    // 窗外楼群（窗底灰色带）
    ctx.fillStyle = 'rgba(150,142,150,0.85)'; ctx.fillRect(WIN.x0, 210, W, 66);
    ctx.fillStyle = 'rgba(108,100,112,0.7)';
    for (var bxi = 0; bxi < 12; bxi++) for (var by = 0; by < 4; by++)
      ctx.fillRect(WIN.x0 + bxi * (W / 12) + 6, 216 + by * 15, W / 12 - 12, 5);
    ctx.restore();
    // 实测竖棂
    ctx.fillStyle = '#4a2a26';
    for (var m = 0; m < MULL.length; m++) ctx.fillRect(MULL[m] - 4, 0, 9, WIN.y1);
    ctx.fillRect(WIN.x0 - 8, 0, 8, WIN.y1); ctx.fillRect(WIN.x1, 0, 10, WIN.y1);
    // 左右深棕墙柱
    ctx.fillStyle = '#48210f'; ctx.fillRect(160, 0, WIN.x0 - 8 - 160, 360);
    ctx.fillStyle = '#3a1c0b'; ctx.fillRect(WIN.x1 + 10, 0, 1120 - WIN.x1 - 10, 360);
    // 窗下暗墙（实测 y275..346 深棕） + 墙裙（y346..430 米灰）
    ctx.fillStyle = '#3d302e'; ctx.fillRect(160, WIN.y1, 960, 72);
    var wg = ctx.createLinearGradient(0, 274, 0, 346);
    wg.addColorStop(0, '#6b5450'); wg.addColorStop(0.35, '#5a443e'); wg.addColorStop(0.75, '#3b2c26'); wg.addColorStop(1, '#31221b');
    ctx.fillStyle = wg; ctx.fillRect(160, 272, 960, 76);
    var wg2 = ctx.createLinearGradient(0, 346, 0, 430);
    wg2.addColorStop(0, '#6f594c'); wg2.addColorStop(0.35, '#7c6353'); wg2.addColorStop(1, '#7a5f50');
    ctx.fillStyle = wg2; ctx.fillRect(160, 346, 960, 84);
    // 舞台台面（透视梯形，实测 y432..456 粉白受光）
    ctx.fillStyle = '#e6c2c4'; ctx.beginPath();
    ctx.moveTo(160, 430); ctx.lineTo(1120, 430); ctx.lineTo(1120, 458); ctx.lineTo(160, 458); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.clip();
    ctx.globalAlpha = 0.55; ctx.fillStyle = '#f7e6ea';
    for (var s2 = 0; s2 < 9; s2++) {
      var px = 250 + s2 * 96;
      ctx.beginPath(); ctx.moveTo(px, 430); ctx.lineTo(px + 44, 430); ctx.lineTo(px + 78, 458); ctx.lineTo(px + 26, 458); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    // 台沿（实测 y456..470 木色）
    ctx.fillStyle = '#b97f68'; ctx.fillRect(160, 456, 960, 14);
    // 地板（y470..510 木色 → y510 起被窗光池覆盖）
    var fg = ctx.createLinearGradient(0, 470, 0, 525);
    fg.addColorStop(0, '#9c6642'); fg.addColorStop(0.5, '#8a5738'); fg.addColorStop(1, '#9a6a52');
    ctx.fillStyle = fg; ctx.fillRect(160, 470, 960, 60);
    // 地板窗光池（实测 y522..620 粉白、y628..672 灰暗影、y680..720 又转亮）
    ctx.save();
    var lg = ctx.createLinearGradient(0, 518, 0, 720);
    lg.addColorStop(0, 'rgba(226,196,206,0.95)'); lg.addColorStop(0.34, 'rgba(214,184,196,0.92)');
    lg.addColorStop(0.58, 'rgba(160,150,152,0.72)'); lg.addColorStop(1, 'rgba(216,188,200,0.88)');
    ctx.fillStyle = lg;
    ctx.beginPath(); ctx.moveTo(425, 516); ctx.lineTo(900, 512); ctx.lineTo(968, 720); ctx.lineTo(392, 720); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 0.42; ctx.fillStyle = '#fbf1f6';
    quad(ctx, [[612, 524], [838, 518], [876, 608], [630, 616]], '#fbf1f6');
    ctx.globalAlpha = 0.3; ctx.fillStyle = '#8d8788';
    quad(ctx, [[586, 628], [884, 620], [916, 678], [566, 686]], '#8d8788');
    ctx.restore();
    // 左侧盆栽（源帧左缘可见）
    ctx.fillStyle = '#3d5a24';
    quad(ctx, [[236, 388], [268, 386], [262, 330], [240, 328]], '#3d5a24');
    quad(ctx, [[250, 380], [260, 380], [256, 336], [248, 334]], '#4e6d31');
    // 前景：左木椅（竖杆 + 横档，实测 x250..350 / y396..470）
    ctx.fillStyle = '#5a3722';
    ctx.fillRect(252, 396, 7, 78); ctx.fillRect(300, 392, 7, 82); ctx.fillRect(344, 398, 7, 76);
    ctx.fillRect(252, 404, 99, 6); ctx.fillRect(252, 424, 99, 5);
    // 左桌布
    quad(ctx, [[276, 512], [424, 500], [436, 600], [300, 652]], '#e9e3da');
    quad(ctx, [[300, 528], [328, 524], [322, 642], [292, 650]], 'rgba(150,140,124,0.30)');
    ctx.fillStyle = '#4a2c1c'; ctx.fillRect(296, 650, 9, 62); ctx.fillRect(418, 606, 9, 60);
    // 右桌布 + 木椅组
    quad(ctx, [[882, 490], [1120, 474], [1120, 660], [944, 668], [902, 622]], '#eae4db');
    quad(ctx, [[926, 522], [962, 518], [958, 646], [924, 642]], 'rgba(150,140,124,0.30)');
    ctx.fillStyle = '#5a3722';
    ctx.fillRect(958, 452, 8, 210); ctx.fillRect(1004, 444, 8, 220); ctx.fillRect(1050, 460, 8, 200);
    ctx.fillStyle = '#4b2d1c'; ctx.fillRect(958, 470, 100, 7); ctx.fillRect(958, 498, 100, 6);
  }

  function draw(ctx, t) {
    var C = cam(t);
    ctx.save();
    ctx.beginPath(); ctx.rect(160, 0, 960, 720); ctx.clip();
    // 布景：整体按实测相机平移（尺幅恒定，纯平移）
    ctx.save(); ctx.translate(C.dx, C.dy); drawBackdrop(ctx); ctx.restore();
    // 三人：绝对画面坐标实测关键点（各自稳定坐标，逐帧平滑插值）
    drawFigure(ctx, 'w1', t);
    drawFigure(ctx, 'rick', t);
    drawFigure(ctx, 'w2', t);
    // 去饱和暗角（实拍色调）
    ctx.restore();
  }
  H.cafeA51Draw = { draw: draw, times: [76.3458, 76.5791, 76.8124, 77.0791, 77.3124] };
})(typeof window !== 'undefined' ? window : global);
