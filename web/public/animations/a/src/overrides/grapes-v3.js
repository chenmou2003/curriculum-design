/* 禾集动画 · 奔驰版 S05 葡萄藤多果实场景 · v3 金线照片雕刻版 · 亮度/线层级提升
 * 1280×720 · 纯黑底 · 细香槟金(左上受光) → 暗铜(右下退后)
 * 完整保留 v1 的果实几何、透视、遮挡、枝叶与绝对时间动画；
 * 去掉大面积实心亮铜填充，仅留极暗遮挡体，以细密金色轮廓、顺球面透视的
 * 疏密刻线、局部极细高光与果皮点刻呈现立体真实照片金线描绘。
 * 纯 Canvas2D 矢量，无嵌入图片 / 逐帧位图 / MP4 / 累加时钟。
 * v3 仅提升金线、轮廓、高光与主脉亮度约 1.5–2 倍；暗底遮挡、位置、景深与绝对时钟不变。
 * 接口：drawGrapes(ctx, t) —— t 为绝对时间(秒)，主区间 10.067–14.2。
 */
(function (global) {
  'use strict';

  var W = 1280, H = 720, T0 = 10.067, T1 = 14.2;

  /* ---------- 确定性工具 ---------- */
  function hash(n) {
    var x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return x - Math.floor(x);
  }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function mix(a, b, u) { return a + (b - a) * u; }
  function mixC(a, b, u) {
    return [Math.round(mix(a[0], b[0], u)), Math.round(mix(a[1], b[1], u)), Math.round(mix(a[2], b[2], u))];
  }
  function rgba(c, a) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + clamp(a, 0, 1).toFixed(4) + ')'; }
  function smooth(a, b, x) { var u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); }
  function angDiff(a, b) { return Math.atan2(Math.sin(a - b), Math.cos(a - b)); }

  var GOLD = [255, 241, 209];     // 细香槟金高光
  var CHAMP = [232, 199, 140];    // 香槟金主调
  var BRONZE = [158, 112, 62];    // 暖铜中间调
  var COPPER = [82, 48, 25];      // 暗铜
  var DEEP = [22, 12, 7];         // 深退暗铜
  var BLACK = [0, 0, 0];

  function closedSmooth(ctx, pts) {
    var n = pts.length, i, p0, p1, p2, p3;
    ctx.beginPath();
    for (i = 0; i < n; i++) {
      p0 = pts[(i - 1 + n) % n]; p1 = pts[i]; p2 = pts[(i + 1) % n]; p3 = pts[(i + 2) % n];
      if (i === 0) ctx.moveTo(p1[0], p1[1]);
      ctx.bezierCurveTo(
        p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6,
        p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6,
        p2[0], p2[1]
      );
    }
    ctx.closePath();
  }

  /* ---------- 主果串：CC0 照片逐果描摹 [u,v,r,照片实测亮度] ---------- */
  var PHOTO_BERRIES = [
    [252,82,47,0.389],[368,82,50,0.781],[330,140,34,0.660],[210,175,44,0.287],
    [262,195,48,0.856],[355,205,47,0.602],[442,196,46,0.329],[180,258,47,0.771],
    [256,276,49,0.952],[342,250,45,0.839],[426,270,44,0.803],[482,250,42,0.228],
    [310,312,39,0.271],[390,322,42,0.612],[462,332,41,0.345],[163,370,45,0.532],
    [254,380,52,0.927],[350,374,42,0.640],[428,390,45,0.551],[488,392,40,0.238],
    [134,435,42,0.264],[200,455,43,0.391],[282,458,42,0.362],[362,460,42,0.518],
    [440,458,43,0.423],[488,452,38,0.202],[148,520,44,0.434],[220,542,42,0.530],
    [300,520,43,0.468],[370,535,43,0.567],[438,520,44,0.772],[488,552,39,0.257],
    [190,590,41,0.287],[266,588,47,0.880],[350,600,42,0.371],[418,598,44,0.618],
    [478,610,40,0.224],[132,678,38,0.228],[196,668,42,0.486],[276,678,43,0.316],
    [354,688,43,0.523],[422,678,42,0.315],[470,688,39,0.190],[160,735,40,0.290],
    [222,742,41,0.465],[300,738,42,0.512],[376,752,42,0.341],[438,742,39,0.212],
    [120,800,42,0.236],[196,804,48,0.796],[284,812,46,0.626],[364,812,43,0.542],
    [436,808,40,0.311],[122,880,42,0.263],[210,890,45,0.611],[290,888,44,0.637],
    [364,884,44,0.569],[428,878,40,0.282],[112,958,42,0.219],[186,958,42,0.463],
    [270,958,43,0.495],[344,955,42,0.514],[408,948,40,0.277],[160,1024,40,0.230],
    [240,1028,40,0.308],[320,1020,40,0.289],
    [142,300,36,0.280],[398,276,36,0.404],[128,500,36,0.240],[470,488,36,0.204],
    [155,640,36,0.265],[455,638,36,0.229],[145,770,36,0.241],[462,770,36,0.205],
    [140,920,36,0.235],[450,920,36,0.208],[282,140,36,0.332],[400,142,36,0.430]
  ];

  /* 主串肩部侧果（取自同一张 CC0 照片相邻的左右果串，补足圆锥轮廓与自然遮挡） */
  var SHOULDER_BERRIES = [
    [72,286,40,0.16],[52,360,42,0.13],[94,430,38,0.19],[58,512,40,0.14],
    [86,592,38,0.17],[508,272,40,0.20],[542,340,42,0.16],[512,412,38,0.22],
    [556,486,40,0.15],[520,562,38,0.18],[550,640,36,0.14],[118,232,36,0.21]
  ];

  var MS = 0.63, MX = 612, MY = 370, CU = 282, CV = 540;
  function mapMain(u, v) { return [MX + (u - CU) * MS, MY + (v - CV) * MS]; }

  /* 预计算稳定形态：不规则果体、照片亮度对比、前置果实遮挡 */
  var MAIN = PHOTO_BERRIES.concat(SHOULDER_BERRIES).map(function (b, i) {
    var p = mapMain(b[0], b[1]), r = b[2] * MS * (1.10 - 0.22 * clamp(b[1] / 1090, 0, 1));
    /* 拉大真实明暗对比：暗果近黑铜，亮果细香槟金 */
    var tone = Math.pow(clamp((b[3] - 0.20) / 0.72, 0, 1), 1.12);
    var h1 = hash(i * 3 + 1), h2 = hash(i * 3 + 2), h3 = hash(i * 3 + 3);
    var sx = 0.89 + 0.22 * h1, sy = 0.89 + 0.22 * h2, rot = (h3 - 0.5) * 0.75;
    var ph1 = h1 * 6.283, ph2 = h2 * 6.283, ph3 = h3 * 6.283;
    var pts = [], k, a, rr;
    for (k = 0; k < 12; k++) {
      a = k * Math.PI / 6;
      rr = r * (1 + 0.062 * Math.sin(3 * a + ph1) + 0.044 * Math.cos(2 * a + ph2) + 0.020 * Math.sin(5 * a + ph3));
      var lx = Math.cos(a) * rr * sx, ly = Math.sin(a) * rr * sy;
      pts.push([lx * Math.cos(rot) - ly * Math.sin(rot), lx * Math.sin(rot) + ly * Math.cos(rot)]);
    }
    var central = 1 - clamp(Math.abs(b[0] - 282) / 235, 0, 1);
    var z = 0.52 * tone + 0.30 * central + 0.18 * hash(i * 7 + 11);
    var spots = [], ns = 2 + Math.floor(hash(i * 13 + 5) * 5);
    for (k = 0; k < ns; k++) {
      var sa = hash(i * 31 + k * 5 + 2) * 6.283;
      var sr = Math.sqrt(hash(i * 31 + k * 5 + 3)) * 0.70 * r;
      spots.push([Math.cos(sa) * sr, Math.sin(sa) * sr, 0.7 + hash(i * 31 + k * 5 + 4) * 1.9]);
    }
    return {
      x: p[0], y: p[1], r: r, tone: tone, z: z, pts: pts, spots: spots,
      seed: i, scar: hash(i * 17 + 9) > 0.74, groove: hash(i * 19 + 4) > 0.62,
      bloom: 0.3 + 0.7 * hash(i * 29 + 3)
    };
  });

  /* 前置果实对后方果实的真实遮挡压暗（左上光源） */
  for (var mi = 0; mi < MAIN.length; mi++) {
    var A = MAIN[mi], occ = 0;
    for (var mj = 0; mj < MAIN.length; mj++) {
      if (mi === mj) continue;
      var B = MAIN[mj];
      if (B.z <= A.z + 0.02) continue;
      var dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy);
      if (d < A.r + B.r * 0.85 && dx < A.r * 0.35 && dy < A.r * 0.4) {
        occ += (1 - d / (A.r + B.r * 0.85)) * (dx < 0 && dy < 0 ? 1.0 : 0.45);
      }
    }
    A.tone = clamp(A.tone * (1 - 0.46 * clamp(occ, 0, 1.5)), 0.02, 1);
    /* 整体光向：左上细香槟金 → 右下暗铜退后 */
    var grad = clamp(((A.x - 420) / 420 + (A.y - 60) / 660) * 0.5, 0, 1);
    A.tone = clamp(A.tone * (1.16 - 0.30 * grad), 0.02, 1);
  }
  MAIN.sort(function (a, b) { return a.z - b.z; });

  /* ---------- 虚焦果串：锥形密排 + 不规则抖动，消除机械网格 ---------- */
  function buildCluster(cfg) {
    var arr = [], row, j, i, n, u, x, y, r, tone, s, pts, k, a, h1, h2;
    for (row = 0; row < cfg.rows; row++) {
      var v = row / (cfg.rows - 1);
      var taper = 1 - 0.42 * v * v;                       /* 上宽下窄的圆锥果串 */
      n = Math.max(2, Math.round(cfg.cols * taper));
      for (i = 0; i < n; i++) {
        s = cfg.seed + row * 57.7 + i * 31.3;
        u = (i + 0.5 * (row % 2) - (n - 1) * 0.5) / Math.max(1, n - 1);
        x = cfg.cx + u * cfg.rx * taper + (hash(s) - 0.5) * cfg.rx * 0.62;
        y = cfg.cy + (v - 0.5) * cfg.ry * 2 + (hash(s + 1) - 0.5) * cfg.ry * 0.38;
        if (hash(s + 9) < 0.12) continue;   /* 随机缺口，打散机械排布 */
        r = mix(cfg.rMin, cfg.rMax, hash(s + 2)) * (0.82 + 0.30 * (1 - v));
        tone = mix(cfg.toneMin, cfg.toneMax, hash(s + 3)) * (1 - 0.45 * v);
        h1 = hash(s + 4); h2 = hash(s + 5); pts = [];
        for (k = 0; k < 10; k++) {
          a = k * Math.PI / 5;
          var rr = r * (1 + 0.06 * Math.sin(3 * a + h1 * 6.28) + 0.04 * Math.cos(2 * a + h2 * 6.28));
          pts.push([Math.cos(a) * rr * (0.90 + 0.18 * h1), Math.sin(a) * rr * (0.90 + 0.18 * h2)]);
        }
        arr.push({ x: x, y: y, r: r, tone: tone, pts: pts, z: hash(s + 6), seed: Math.floor(s * 10) });
      }
    }
    arr.sort(function (a, b) { return a.z - b.z; });
    return { berries: arr, alpha: cfg.alpha, blur: cfg.blur };
  }

  var BG_CLUSTERS = [
    buildCluster({ cx: 82, cy: 92, rx: 124, ry: 120, cols: 5, rows: 5, rMin: 20, rMax: 31, toneMin: 0.01, toneMax: 0.09, seed: 11, alpha: 0.38, blur: 11 }),
    buildCluster({ cx: 1094, cy: 148, rx: 176, ry: 158, cols: 7, rows: 6, rMin: 22, rMax: 35, toneMin: 0.02, toneMax: 0.14, seed: 71, alpha: 0.44, blur: 9 }),
    buildCluster({ cx: 862, cy: 372, rx: 100, ry: 132, cols: 5, rows: 6, rMin: 19, rMax: 28, toneMin: 0.05, toneMax: 0.38, seed: 131, alpha: 0.72, blur: 3.2 }),
    buildCluster({ cx: 142, cy: 542, rx: 170, ry: 194, cols: 6, rows: 7, rMin: 22, rMax: 35, toneMin: 0.01, toneMax: 0.12, seed: 211, alpha: 0.46, blur: 8 })
  ];

  /* ---------- 单颗果实：极暗遮挡体 + 顺球面透视的疏密金线雕刻 ---------- */
  var HANG_X=612,HANG_Y=96;
  function windEnvelope(t){if(global.HejiGrapeMotionOff||!(t>T0&&t<T1))return 0;return smooth(T0,T0+.36,t)*(1-smooth(T1-.4,T1,t));}
  function localWind(t,phase,amp){var z=t-T0;return windEnvelope(t)*amp*(Math.sin(z*1.72+phase)+.23*Math.sin(z*3.49+phase*.71));}
  function mainWind(t){return localWind(t,.18,.0155);}
  function hinge(ctx,x,y,angle){if(angle){ctx.translate(x,y);ctx.rotate(angle);ctx.translate(-x,-y);}}
  function followMain(x,y,weight,angle){if(!angle)return[x,y];var dx=x-HANG_X,dy=y-HANG_Y,c=Math.cos(angle),sn=Math.sin(angle);return[mix(x,HANG_X+c*dx-sn*dy,weight),mix(y,HANG_Y+sn*dx+c*dy,weight)];}
  var LX = -0.68, LY = -0.73;          /* 指向左上光源的单位向量 */
  var PX = 0.73, PY = -0.68;           /* 与之垂直的球面纬线方向 */

  function drawBerry(ctx, b, soft, globalAlpha) {
    var r = b.r, t = b.tone, g, k;

    ctx.save();
    ctx.globalAlpha = globalAlpha;
    ctx.lineCap = 'round';

    /* 接触阴影：右下沉降，保留原有遮挡关系 */
    g = ctx.createRadialGradient(b.x + r * 0.25, b.y + r * 0.32, r * 0.10, b.x + r * 0.25, b.y + r * 0.32, r * 1.32);
    g.addColorStop(0, 'rgba(0,0,0,0.92)');
    g.addColorStop(0.55, 'rgba(6,3,2,0.50)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(b.x + r * 0.22, b.y + r * 0.28, r * 1.30, r * 1.22, 0.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(b.x, b.y);
    closedSmooth(ctx, b.pts);

    /* 极暗体积底：几乎纯黑，仅遮住后方刻线 + 左上极淡香槟金雾，无实心亮铜 */
    g = ctx.createRadialGradient(-r * 0.34, -r * 0.38, r * 0.02, -r * 0.05, -r * 0.05, r * 1.30);
    g.addColorStop(0.00, rgba(mixC(DEEP, CHAMP, 0.22 * t), 0.30 + 0.26 * t));
    g.addColorStop(0.38, 'rgba(12,7,4,0.72)');
    g.addColorStop(0.76, 'rgba(4,2,1,0.94)');
    g.addColorStop(1.00, 'rgba(0,0,0,0.98)');
    ctx.fillStyle = g;
    ctx.fill();

    /* 轮廓线：暗铜细边 + 亮果左上香槟金细轮廓（不规则轮廓，非统一圆圈） */
    ctx.strokeStyle = rgba(mixC(BRONZE, CHAMP, 0.62 * t), 0.50 + 0.48 * t);
    ctx.lineWidth = 0.78;
    ctx.stroke();

    ctx.save();
    ctx.clip();

    /* 顺球面透视的疏密刻线：受光面细密香槟金，背光面稀疏暗铜 */
    var N = soft ? 5 : (14 + Math.round(6 * t));
    for (k = 0; k < N; k++) {
      var s = -0.88 + 1.76 * Math.pow(k / (N - 1), 0.52);   /* 亮侧密、暗侧疏 */
      var rho = r * Math.sqrt(Math.max(0.01, 1 - s * s)) * 0.99;
      var cx0 = s * r * LX * 0.92, cy0 = s * r * LY * 0.92;
      var litF = clamp((s + 0.42) / 1.32, 0, 1);
      var bump = r * 0.28 * (1 - s * s);
      ctx.strokeStyle = rgba(
        mixC(BRONZE, mixC(CHAMP, GOLD, 0.58), 0.42 + 0.58 * litF),
        (0.40 + 0.90 * t) * (0.42 + 0.58 * litF)
      );
      ctx.lineWidth = soft ? 0.62 : (0.62 + 0.38 * litF);
      ctx.beginPath();
      ctx.moveTo(cx0 - PX * rho, cy0 - PY * rho);
      ctx.quadraticCurveTo(cx0 + LX * bump, cy0 + LY * bump, cx0 + PX * rho, cy0 + PY * rho);
      ctx.stroke();
    }

    if (!soft) {
      /* 明暗交界处少量短经线，交叉刻出球面转折（克制，不堆线） */
      if (t > 0.36 && b.groove) {
        for (k = 0; k < 4; k++) {
          var mp = (k - 1.5) * 0.42;
          var mx0 = (mp * PX - 0.16 * LX) * r, my0 = (mp * PY - 0.16 * LY) * r;
          var mx1 = (mp * PX + 0.34 * LX) * r, my1 = (mp * PY + 0.34 * LY) * r;
          ctx.strokeStyle = rgba(mixC(COPPER, BRONZE, 0.6 * t), 0.32 + 0.30 * t);
          ctx.lineWidth = 0.62;
          ctx.beginPath(); ctx.moveTo(mx0, my0);
          ctx.quadraticCurveTo((mx0 + mx1) * 0.5 + PX * r * 0.08, (my0 + my1) * 0.5 + PY * r * 0.08, mx1, my1);
          ctx.stroke();
        }
      }

      /* 局部极细高光：短弧 + 微点，不做大面积亮斑 */
      if (t > 0.30) {
        ctx.strokeStyle = rgba(GOLD, 0.68 + 0.32 * t);
        ctx.lineWidth = 1.15;
        ctx.beginPath();
        ctx.arc(-r * 0.30, -r * 0.34, r * 0.24, 3.35, 4.55);
        ctx.stroke();
        ctx.fillStyle = rgba(GOLD, 0.72 + 0.28 * t);
        ctx.beginPath(); ctx.arc(-r * 0.42, -r * 0.44, 0.85, 0, Math.PI * 2); ctx.fill();
        if (t > 0.60) {
          ctx.fillStyle = rgba(GOLD, 0.52 * t);
          ctx.beginPath(); ctx.arc(-r * 0.24, -r * 0.48, 0.6, 0, Math.PI * 2); ctx.fill();
        }
      }

      /* 果皮纹理：细密点刻、果粉微丝与照片里的自然伤痕细圈 */
      for (k = 0; k < 10; k++) {
        var da = hash(b.seed * 71 + k * 5 + 1) * 6.283;
        var dr = Math.sqrt(hash(b.seed * 71 + k * 5 + 2)) * 0.86 * r;
        var dx0 = Math.cos(da) * dr, dy0 = Math.sin(da) * dr;
        var dl = clamp((-(dx0 * LX + dy0 * LY) / r + 0.5), 0, 1);
        ctx.fillStyle = rgba(mixC(BRONZE, CHAMP, dl * t), (0.20 + 0.52 * dl * t));
        ctx.beginPath(); ctx.arc(dx0, dy0, 0.45 + 0.35 * hash(b.seed * 71 + k * 5 + 3), 0, Math.PI * 2); ctx.fill();
      }
      var sp = b.spots || [], si;
      for (si = 0; si < sp.length; si++) {
        var s0 = sp[si];
        ctx.strokeStyle = rgba(COPPER, 0.30 + 0.20 * hash(b.seed * 41 + si));
        ctx.lineWidth = 0.5;
        ctx.beginPath(); ctx.arc(s0[0], s0[1], s0[2] * 0.85, 0, Math.PI * 1.65); ctx.stroke();
      }
      if (b.scar) {
        var sx = -r * 0.18, sy = -r * 0.02, sr = r * 0.22;
        ctx.strokeStyle = rgba(COPPER, 0.40); ctx.lineWidth = 0.62;
        ctx.beginPath();
        ctx.moveTo(sx - sr, sy - sr * 0.2);
        ctx.quadraticCurveTo(sx - sr * 0.2, sy - sr * 0.9, sx + sr * 0.8, sy - sr * 0.1);
        ctx.quadraticCurveTo(sx + sr * 0.3, sy + sr * 0.8, sx - sr, sy - sr * 0.2);
        ctx.stroke();
      }
    }
    ctx.restore();

    /* 左上细香槟金受光轮廓 + 内侧极细副边（双线金边，强化立体而非平圆） */
    if (!soft && t > 0.22) {
      var n = b.pts.length, st = 6, en = 11, kk;
      ctx.lineCap = 'round';
      var lg = ctx.createLinearGradient(-r, -r, r * 0.15, r * 0.15);
      lg.addColorStop(0, rgba(GOLD, 0.64 + 0.36 * t));
      lg.addColorStop(0.65, rgba(CHAMP, 0.40 + 0.50 * t));
      lg.addColorStop(1, rgba(COPPER, 0));
      ctx.strokeStyle = lg;
      ctx.lineWidth = 1.05 + 0.45 * t;
      ctx.beginPath();
      ctx.moveTo((b.pts[st][0] + b.pts[st + 1][0]) / 2, (b.pts[st][1] + b.pts[st + 1][1]) / 2);
      for (kk = st; kk < en; kk++) {
        var p1 = b.pts[kk], p2 = b.pts[(kk + 1) % n];
        ctx.quadraticCurveTo(p1[0], p1[1], (p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2);
      }
      ctx.stroke();

      if (t > 0.50) {
        ctx.strokeStyle = rgba(CHAMP, 0.38 + 0.50 * t);
        ctx.lineWidth = 0.65;
        ctx.beginPath();
        ctx.moveTo((b.pts[st][0] * 0.86 + b.pts[st + 1][0] * 0.86) / 2, (b.pts[st][1] * 0.86 + b.pts[st + 1][1] * 0.86) / 2);
        for (kk = st; kk < en; kk++) {
          var q1 = b.pts[kk], q2 = b.pts[(kk + 1) % n];
          ctx.quadraticCurveTo(q1[0] * 0.86, q1[1] * 0.86, (q1[0] + q2[0]) * 0.43, (q1[1] + q2[1]) * 0.43);
        }
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawSoftCluster(ctx, C, dx, dy, parallax) {
    ctx.save();
    ctx.translate(dx * parallax, dy * parallax);
    /* 越远越暗 */
    ctx.globalAlpha = C.alpha * clamp(1 - C.blur * 0.014, 0.55, 1);
    if ('filter' in ctx) ctx.filter = 'blur(' + C.blur + 'px)';
    for (var i = 0; i < C.berries.length; i++) drawBerry(ctx, C.berries[i], true, 1);
    if ('filter' in ctx) ctx.filter = 'none';
    ctx.restore();
  }

  /* S05 performance candidate: source paths remain identical. These are bounded,
     runtime-created transparent compositing surfaces; no file/image assets, no frame sequence.
     Each static fruit group is painted exactly once, retaining per-primitive original blur.
     Per-frame source camera/actor transform remains exact. Unbuilt/unsupported groups use original vectors. */
  var perfGroups = BG_CLUSTERS.map(function(group){return {group:group,berries:group.berries,blur:group.blur,index:0,canvas:null,ctx:null,complete:false};});
  perfGroups.push({group:null,berries:MAIN,blur:0,index:0,canvas:null,ctx:null,complete:false});
  var perfFault=null, perfBytes=0, perfWarmCalls=0, perfCacheHits=0, perfFallbacks=0;
  var MAX_CACHE_BYTES=8*1024*1024;
  function clearPerfCache(){
    for(var i=0;i<perfGroups.length;i++){var p=perfGroups[i];if(p.canvas){p.canvas.width=0;p.canvas.height=0;}p.canvas=null;p.ctx=null;p.index=0;p.complete=false;}
    for(var j=0;j<leafCache.length;j++){var q=leafCache[j];if(q.canvas){q.canvas.width=0;q.canvas.height=0;}q.canvas=null;q.ctx=null;q.step=0;q.complete=false;}
    perfBytes=0;
  }
  function allocatePerf(p){
    var x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
    p.berries.forEach(function(b){var margin=b.r*1.8+p.blur*4+6;x0=Math.min(x0,b.x-margin);y0=Math.min(y0,b.y-margin);x1=Math.max(x1,b.x+margin);y1=Math.max(y1,b.y+margin);});
    p.x=Math.floor(x0);p.y=Math.floor(y0);var w=Math.ceil(x1)-p.x,h=Math.ceil(y1)-p.y;
    if(w<=0||h<=0||perfBytes+w*h*4>MAX_CACHE_BYTES)throw Error('grape runtime cache budget');
    var cv;
    if(typeof global.OffscreenCanvas==='function')cv=new global.OffscreenCanvas(w,h);
    else if(global.document&&global.document.createElement){cv=global.document.createElement('canvas');cv.width=w;cv.height=h;}
    else throw Error('grape cache context unavailable');
    var cx=cv.getContext('2d',{alpha:true});if(!cx)throw Error('grape cache Canvas2D unavailable');
    p.canvas=cv;p.ctx=cx;perfBytes+=w*h*4;
    cx.setTransform(1,0,0,1,-p.x,-p.y);
    if(p.group&&'filter' in cx)cx.filter='blur('+p.blur+'px)';
  }
  function warmPerfStep(limit){
    if(perfFault)return true;limit=Math.max(1,Math.min(8,limit|0));perfWarmCalls++;
    try{
      while(limit-->0){var p=perfGroups.find(function(g){return !g.complete;});if(!p){var lc=leafCache.find(function(q){return !q.complete;});if(!lc)return true;warmLeafStep(lc);continue;}
        if(!p.canvas)allocatePerf(p);
        drawBerry(p.ctx,p.berries[p.index++],!!p.group,1);
        if(p.index===p.berries.length){p.complete=true;if('filter'in p.ctx)p.ctx.filter='none';p.ctx=null;}
      }
      return perfGroups.every(function(g){return g.complete;})&&leafCache.every(function(g){return g.complete;});
    }catch(e){perfFault=String(e&&e.message||e);clearPerfCache();return true;}
  }
  function perfReady(){return !!perfFault||(perfGroups.every(function(g){return g.complete;})&&leafCache.every(function(g){return g.complete;}));}
  function perfStatus(){return{fault:perfFault,rgbaBytes:perfBytes,warmCalls:perfWarmCalls,cacheHits:perfCacheHits,fallbacks:perfFallbacks,leafCacheHits:leafCacheHits,leafFallbacks:leafFallbacks,leafGroups:leafCache.map(function(p){return{phase:p.cfg.phase,steps:p.step,total:11,complete:p.complete,width:p.canvas?p.canvas.width:0,height:p.canvas?p.canvas.height:0};}),groups:perfGroups.map(function(p){return{built:p.index,total:p.berries.length,complete:p.complete,width:p.canvas?p.canvas.width:0,height:p.canvas?p.canvas.height:0};})};}
  function drawCachedSoftCluster(ctx,C,dx,dy,parallax,tNow){
    var i=BG_CLUSTERS.indexOf(C),p=perfGroups[i],angle=localWind(tNow,[1.4,3.1,4.8,5.7][i],[.013,.014,.021,.016][i]);
    if(angle){ctx.save();var ax=0,ay=Infinity;for(var j=0;j<C.berries.length;j++){ax+=C.berries[j].x;ay=Math.min(ay,C.berries[j].y-C.berries[j].r);}hinge(ctx,ax/C.berries.length+dx*parallax,ay+dy*parallax,angle);}
    try{
      if(global.HejiGrapePerfOff||!p||!p.complete||perfFault){perfFallbacks++;drawSoftCluster(ctx,C,dx,dy,parallax);}
      else{ctx.save();ctx.translate(dx*parallax,dy*parallax);ctx.globalAlpha=1;ctx.drawImage(p.canvas,p.x,p.y);ctx.restore();perfCacheHits++;}
    }finally{if(angle)ctx.restore();}
  }
  function drawCachedMain(ctx){
    var p=perfGroups[perfGroups.length-1];
    if(global.HejiGrapePerfOff||!p.complete||perfFault){perfFallbacks++;for(var i=0;i<MAIN.length;i++)drawBerry(ctx,MAIN[i],false,1);return;}
    ctx.drawImage(p.canvas,p.x,p.y);perfCacheHits++;
  }

  /* ---------- 葡萄叶：五裂掌状宽叶、锯齿缘、掌状叶脉 ---------- */
  /* 葡萄叶五裂：宽裂片 + 浅缺刻 + 尖裂端 + 锯齿缘 */
  var LOBES = [
    { a: -Math.PI / 2, amp: 0.52, w: 0.46 },
    { a: -Math.PI / 2 - 1.00, amp: 0.44, w: 0.44 },
    { a: -Math.PI / 2 + 1.00, amp: 0.44, w: 0.44 },
    { a: -Math.PI / 2 - 2.02, amp: 0.30, w: 0.42 },
    { a: -Math.PI / 2 + 2.02, amp: 0.30, w: 0.42 }
  ];
  function leafOutline(ctx, sc, sway) {
    var pts = [], n = 240, i, a, r, k, d;
    for (i = 0; i < n; i++) {
      a = i / n * Math.PI * 2 - Math.PI / 2;
      r = 0.40;
      for (k = 0; k < LOBES.length; k++) {
        d = angDiff(a, LOBES[k].a) / LOBES[k].w;
        r += LOBES[k].amp * Math.exp(-d * d * 0.95);
        /* 裂片尖端略收尖 */
        r += 0.075 * Math.exp(-(d * d) / 0.030);
      }
      /* 叶柄基部心形缺口 */
      d = angDiff(a, Math.PI / 2);
      if (Math.abs(d) < 0.36) r -= 0.24 * (1 - Math.abs(d) / 0.36);
      /* 缘部细锯齿 */
      r += 0.034 * Math.pow(Math.abs(Math.sin(34 * a)), 0.60) * (0.40 + 0.60 * (r - 0.40));
      r *= 1 + sway * 0.035 * Math.sin(a * 3);
      pts.push([Math.cos(a) * r * sc * 0.98, Math.sin(a) * r * sc * 1.03]);
    }
    closedSmooth(ctx, pts);
  }

  function drawLeafHatches(ctx,cfg,first,last){var sc=cfg.sc;
    /* 叶面细密顺脉刻线：受光侧密而亮，背光侧疏而暗 */
    for (var m = first; m < last; m++) {
      var t0 = (m / 26) * 2 - 1;
      var lx = -sc * 0.55 + t0 * sc * 0.90;
      var ly = -sc * 0.62 - t0 * sc * 0.18;
      var litF = clamp(0.75 - (t0 + 1) * 0.36, 0, 1);
      ctx.strokeStyle = rgba(mixC(COPPER, CHAMP, litF * cfg.lit), (0.26 + 0.54 * litF) * cfg.lit);
      ctx.lineWidth = 0.55;
      ctx.beginPath(); ctx.moveTo(lx, ly);
      ctx.quadraticCurveTo(lx + sc * 0.22, ly + sc * 0.34, lx + sc * 0.34, ly + sc * 0.78);
      ctx.stroke();
    }

  }
  function drawLeafVeins(ctx,cfg,first,last){var sc=cfg.sc;
    /* 掌状主脉：暗铜压影 + 细香槟金受光边，方向严格对应五裂片 */
    var base = [0, sc * 0.56], k, j, u, px, py, ex, ey, tx, ty, cx, cy;
    for (k = first; k < last; k++) {
      tx = Math.cos(LOBES[k].a) * sc * 0.88;
      ty = Math.sin(LOBES[k].a) * sc * 0.92;
      cx = mix(base[0], tx, 0.5) + Math.sin(LOBES[k].a) * sc * 0.05;
      cy = mix(base[1], ty, 0.5) - Math.cos(LOBES[k].a) * sc * 0.05;
      ctx.strokeStyle = rgba(DEEP, 0.40 * cfg.lit);
      ctx.lineWidth = Math.max(1.0, sc * 0.014);
      ctx.beginPath(); ctx.moveTo(base[0] + 1.5, base[1] + 1.5);
      ctx.quadraticCurveTo(cx + 1.5, cy + 1.5, tx + 1.0, ty + 1.0); ctx.stroke();
      ctx.strokeStyle = rgba(mixC(CHAMP, GOLD, 0.30), (0.94 - k * 0.035) * cfg.lit);
      ctx.lineWidth = Math.max(0.88, sc * 0.008);
      ctx.beginPath(); ctx.moveTo(base[0], base[1]);
      ctx.quadraticCurveTo(cx, cy, tx, ty); ctx.stroke();

      /* 羽状侧脉 */
      for (j = 1; j <= 5; j++) {
        u = j / 6;
        px = mix(base[0], tx, u); py = mix(base[1], ty, u);
        for (var side = -1; side <= 1; side += 2) {
          var na = LOBES[k].a + side * 0.46;
          ex = px + Math.cos(na) * sc * (0.12 + 0.08 * u);
          ey = py + Math.sin(na) * sc * (0.12 + 0.08 * u);
          ctx.strokeStyle = rgba(CHAMP, 0.38 * cfg.lit);
          ctx.lineWidth = Math.max(0.52, sc * 0.0042);
          ctx.beginPath(); ctx.moveTo(px, py);
          ctx.quadraticCurveTo((px + ex) * 0.5, (py + ey) * 0.5 - sc * 0.015, ex, ey);
          ctx.stroke();
        }
      }
    }
  }
  // Cache only stationary interior etching. The exact time-varying 240-point
  // outline, deformation, gradient body, current clip, hinge, and rim remain live.
  var LEAF_CONFIGS=[
    {x:214,y:168,sc:132,rot:-.38,phase:.3,alpha:.38,lit:.62,blur:3},
    {x:1146,y:62,sc:124,rot:.50,phase:2.1,alpha:.32,lit:.48,blur:4},
    {x:966,y:598,sc:178,rot:.42,phase:1.7,alpha:.84,lit:.86,blur:0},
    {x:1170,y:458,sc:132,rot:-.32,phase:4.0,alpha:.56,lit:.58,blur:2.5}
  ];
  var leafCache=LEAF_CONFIGS.map(function(cfg){return{cfg:cfg,canvas:null,ctx:null,step:0,complete:false};}),leafCacheHits=0,leafFallbacks=0;
  function allocateLeaf(p){
    // The dynamic outline is entirely inside +/-1.15 scale. Leave a 4-sigma
    // filter guard, then clip at actual display time; no transparent cut edge.
    var bound=Math.ceil(p.cfg.sc*1.15+4*p.cfg.blur+8),w=bound*2,h=w,bytes=w*h*4;
    if(perfBytes+bytes>MAX_CACHE_BYTES)throw Error('grape leaf cache budget');
    p.x=-bound;p.y=-bound;var cv;
    if(typeof global.OffscreenCanvas==='function')cv=new global.OffscreenCanvas(w,h);
    else if(global.document&&global.document.createElement){cv=global.document.createElement('canvas');cv.width=w;cv.height=h;}
    else throw Error('grape leaf cache unavailable');
    var cx=cv.getContext('2d',{alpha:true});if(!cx)throw Error('grape leaf context unavailable');
    p.canvas=cv;p.ctx=cx;perfBytes+=bytes;cx.setTransform(1,0,0,1,bound,bound);
    cx.globalAlpha=p.cfg.alpha;if(p.cfg.blur&&'filter'in cx)cx.filter='blur('+p.cfg.blur+'px)';
  }
  function warmLeafStep(p){
    if(!p.canvas)allocateLeaf(p);
    if(p.step<6)drawLeafHatches(p.ctx,p.cfg,p.step*5,Math.min(26,p.step*5+5));
    else drawLeafVeins(p.ctx,p.cfg,p.step-6,p.step-5);
    p.step++;
    if(p.step===11){p.complete=true;if('filter'in p.ctx)p.ctx.filter='none';p.ctx=null;}
  }
  function drawLeaf(ctx, cfg, t) {
    var sw = 0.018 * Math.sin(t * 0.95 + cfg.phase) + 0.007 * Math.sin(t * 2.05 + cfg.phase * 1.7);
    ctx.save();
    ctx.translate(cfg.x, cfg.y);
    ctx.rotate(cfg.rot + sw);
    ctx.transform(1, 0, sw * 0.7, 1, 0, 0);
    hinge(ctx,0,cfg.sc*.56,localWind(t,cfg.phase,cfg.blur?.027:.038));
    ctx.globalAlpha = cfg.alpha;
    if (cfg.blur && 'filter' in ctx) ctx.filter = 'blur(' + cfg.blur + 'px)';

    var sc = cfg.sc, g, m;
    leafOutline(ctx, sc, sw);
    /* 仅极暗遮挡体，不上实心铜金；枝叶全由细金线刻画 */
    g = ctx.createLinearGradient(-sc * 0.9, -sc * 1.0, sc * 0.9, sc * 1.0);
    g.addColorStop(0.00, 'rgba(14,9,5,0.62)');
    g.addColorStop(0.55, 'rgba(6,4,2,0.74)');
    g.addColorStop(1.00, 'rgba(0,0,0,0.86)');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = rgba(COPPER, 0.46 * cfg.lit);
    ctx.lineWidth = 0.75;
    ctx.stroke();

    ctx.save();
    ctx.clip();

    var lc=leafCache.find(function(p){return p.cfg.phase===cfg.phase;});
    if(!global.HejiGrapeLeafCacheOff&&!global.HejiGrapePerfOff&&!perfFault&&lc&&lc.complete){
      ctx.save();ctx.globalAlpha=1;if('filter' in ctx)ctx.filter='none';
      ctx.drawImage(lc.canvas,lc.x,lc.y);ctx.restore();leafCacheHits++;
    }else{drawLeafHatches(ctx,cfg,0,26);drawLeafVeins(ctx,cfg,0,LOBES.length);leafFallbacks++;}
    ctx.restore();

    /* 受光叶缘细香槟金线 */
    ctx.strokeStyle = rgba(GOLD, 0.88 * cfg.lit);
    ctx.lineWidth = 0.95;
    leafOutline(ctx, sc, sw);
    ctx.stroke();
    if (cfg.blur && 'filter' in ctx) ctx.filter = 'none';
    ctx.restore();
  }

  /* ---------- 木质藤枝、果梗、卷须 ---------- */
  function drawCane(ctx, t, P, w0, w1, alpha) {
    var sway = 0.010 * Math.sin(t * 0.85 + P[0][0] * 0.01);
    var top = [], bot = [], i, u, x, y, w, dx, dy, len, nx, ny, breeze=localWind(t,P[0][0]*.019,.052);
    for (i = 0; i <= 40; i++) {
      u = i / 40;
      var omt = 1 - u;
      x = omt*omt*omt*P[0][0] + 3*omt*omt*u*P[1][0] + 3*omt*u*u*P[2][0] + u*u*u*P[3][0];
      y = omt*omt*omt*P[0][1] + 3*omt*omt*u*P[1][1] + 3*omt*u*u*P[2][1] + u*u*u*P[3][1]
          + sway * 20 * Math.sin(u * Math.PI) + breeze * 20 * Math.sin(u*Math.PI);
      dx = 3*omt*omt*(P[1][0]-P[0][0]) + 6*omt*u*(P[2][0]-P[1][0]) + 3*u*u*(P[3][0]-P[2][0]);
      dy = 3*omt*omt*(P[1][1]-P[0][1]) + 6*omt*u*(P[2][1]-P[1][1]) + 3*u*u*(P[3][1]-P[2][1]);
      len = Math.hypot(dx, dy) || 1; nx = -dy / len; ny = dx / len;
      w = mix(w0, w1, u) * (1 + 0.08 * Math.sin(u * 17 + 0.7) + 0.04 * Math.sin(u * 39));
      top.push([x + nx * w, y + ny * w]);
      bot.push([x - nx * w, y - ny * w]);
    }
    ctx.save();
    ctx.globalAlpha = alpha;

    /* 枝下暗金矢量投影（先画在枝体之后方） */
    ctx.save(); ctx.translate(3, 7);
    ctx.beginPath(); ctx.moveTo(top[0][0], top[0][1]);
    for (i = 1; i < top.length; i++) ctx.lineTo(top[i][0], top[i][1]);
    for (i = bot.length - 1; i >= 0; i--) ctx.lineTo(bot[i][0], bot[i][1]);
    ctx.closePath();
    ctx.fillStyle = 'rgba(24,12,6,0.55)'; ctx.fill();
    ctx.restore();

    ctx.beginPath();
    ctx.moveTo(top[0][0], top[0][1]);
    for (i = 1; i < top.length; i++) ctx.lineTo(top[i][0], top[i][1]);
    for (i = bot.length - 1; i >= 0; i--) ctx.lineTo(bot[i][0], bot[i][1]);
    ctx.closePath();
    /* 枝体仅极暗遮挡底，木纹以细金线刻画 */
    var g = ctx.createLinearGradient(P[0][0], P[0][1] - 40, P[3][0], P[3][1] + 60);
    g.addColorStop(0.00, 'rgba(16,10,6,0.82)');
    g.addColorStop(0.50, 'rgba(8,5,3,0.88)');
    g.addColorStop(1.00, 'rgba(2,1,1,0.94)');
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = rgba(COPPER, 0.54 * alpha); ctx.lineWidth = 0.75; ctx.stroke();

    /* 受光上缘细香槟金 */
    ctx.strokeStyle = rgba(GOLD, 0.96 * alpha); ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(top[0][0], top[0][1]);
    for (i = 1; i < top.length; i++) ctx.lineTo(top[i][0], top[i][1]);
    ctx.stroke();

    /* 不规则纵向木纹与节疤（细线为主） */
    for (var q = 1; q <= 6; q++) {
      var off = q / 7 + 0.04 * Math.sin(q * 2.1);
      ctx.strokeStyle = rgba(q < 3 ? CHAMP : COPPER, 0.54 + 0.34 * (1 - off));
      ctx.lineWidth = 0.70;
      ctx.beginPath();
      for (i = 0; i < top.length; i++) {
        if (i > 6 && i < 13 && q === 2) { ctx.moveTo(mix(top[i][0], bot[i][0], off), mix(top[i][1], bot[i][1], off)); continue; }
        x = mix(top[i][0], bot[i][0], off); y = mix(top[i][1], bot[i][1], off);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    for (var k = 0; k < 2; k++) {
      var ii = k === 0 ? 12 : 27;
      ctx.strokeStyle = rgba(DEEP, 0.48); ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(top[ii][0], top[ii][1]);
      ctx.quadraticCurveTo((top[ii][0] + bot[ii][0]) / 2 + 6, (top[ii][1] + bot[ii][1]) / 2 + 3, bot[ii][0], bot[ii][1]);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawStems(ctx, t) {
    var sw = 0.016 * Math.sin(t * 1.2 + 1.1), angle=mainWind(t);
    ctx.save();
    ctx.lineCap = 'round';
    var stems = [
      [[568, 108], [560, 190], [585, 245], [595, 300], 4.6, 0.78],
      [[610, 96], [648, 170], [665, 240], [650, 305], 3.2, 0.60],
      [[530, 125], [478, 205], [470, 275], [495, 340], 2.6, 0.48],
      [[690, 78], [742, 150], [750, 235], [720, 295], 2.4, 0.42]
    ];
    for (var i = 0; i < stems.length; i++) {
      var S = stems[i],p1=followMain(S[1][0],S[1][1],.35,angle),p2=followMain(S[2][0],S[2][1],.7,angle),p3=followMain(S[3][0],S[3][1],1,angle);
      ctx.strokeStyle = rgba(mixC(COPPER, CHAMP, S[5] * 0.72), 0.82);
      ctx.lineWidth = S[4] * 0.60;
      ctx.beginPath(); ctx.moveTo(S[0][0], S[0][1]);
      ctx.bezierCurveTo(p1[0] + sw * 24, p1[1], p2[0] + sw * 40, p2[1], p3[0] + sw * 55, p3[1]);
      ctx.stroke();
      ctx.strokeStyle = rgba(GOLD, 0.46 * S[5]); ctx.lineWidth = 1.0;
      ctx.beginPath(); ctx.moveTo(S[0][0] - 1.4, S[0][1]);
      ctx.bezierCurveTo(p1[0] - 1.4 + sw * 24, p1[1], p2[0] - 1.4 + sw * 40, p2[1], p3[0] + sw * 55, p3[1]);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawTendril(ctx, x0, y0, x1, y1, phase, t, alpha) {
    var sw = 0.030 * Math.sin(t * 1.30 + phase)+localWind(t,phase,.025);
    ctx.save();
    ctx.lineCap = 'round';
    var g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, rgba(CHAMP, 0.80 * alpha));
    g.addColorStop(0.55, rgba(BRONZE, 0.58 * alpha));
    g.addColorStop(1, rgba(COPPER, 0.30 * alpha));
    ctx.strokeStyle = g; ctx.lineWidth = 1.55;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo((x0 + x1) * 0.5 + 48 + sw * 70, (y0 + y1) * 0.5 - 26, x1, y1);
    ctx.stroke();
    var r = 10, ang = phase;
    ctx.beginPath();
    for (var i = 0; i <= 32; i++) {
      var u = i / 32, a = ang + u * Math.PI * 3.1, rr = r * (1 - u * 0.78);
      var px = x1 + Math.cos(a) * rr + sw * 12, py = y1 + Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();
  }

  /* ---------- 主入口：绝对时间 t（秒），纯函数无累加时钟 ---------- */
  function drawGrapes(ctx, t) {
    if (typeof t !== 'number' || !isFinite(t)) t = T0;
    var u = smooth(T0, T1, clamp(t, T0, T1));
    var scale = mix(1.0, 1.052, u);
    var tx = mix(0, -28, u), ty = mix(0, -15, u);

    ctx.save();
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, W, H);

    ctx.translate(W / 2 + tx, H / 2 + ty);
    ctx.scale(scale, scale);
    ctx.translate(-W / 2, -H / 2);

    /* 1. 远景叶与虚焦果串 */
    drawLeaf(ctx, { x: 214, y: 168, sc: 132, rot: -0.38, phase: 0.3, alpha: 0.38, lit: 0.62, blur: 3 }, t);
    drawLeaf(ctx, { x: 1146, y: 62, sc: 124, rot: 0.50, phase: 2.1, alpha: 0.32, lit: 0.48, blur: 4 }, t);
    drawCachedSoftCluster(ctx, BG_CLUSTERS[0], tx, ty, 0.55, t);
    drawCachedSoftCluster(ctx, BG_CLUSTERS[1], tx, ty, 0.70, t);
    drawCachedSoftCluster(ctx, BG_CLUSTERS[2], tx, ty, 0.85, t);

    /* 2. 斜向木质主枝 + 交叉细枝（原构图左上 → 右上） */
    drawCane(ctx, t, [[-60, 258], [180, 214], [430, 122], [790, 52]], 23, 11, 0.92);
    drawCane(ctx, t, [[440, 34], [660, 42], [890, 132], [1180, 204]], 9, 4, 0.34);
    drawTendril(ctx, 420, 138, 605, 260, 1.2, t, 0.75);
    drawTendril(ctx, 690, 84, 880, 190, 3.4, t, 0.55);

    /* 3. 主果串后方果梗 */
    drawStems(ctx, t);

    /* 4. 主果串：照片逐果几何 + 真实明暗雕刻（自后向前自然遮挡） */
    ctx.save();
    var sway = 0.012 * Math.sin(t * 1.05 + 0.4) + 0.004 * Math.sin(t * 2.2);
    ctx.translate(MX + sway * 20, MY + sway * 9);
    ctx.translate(-MX, -MY);
    hinge(ctx,HANG_X,HANG_Y,mainWind(t));
    drawCachedMain(ctx);
    ctx.restore();

    /* 5. 搭在肩部的红铜弧梗（照片中的果梗） */
    ctx.save();
    ctx.lineCap = 'round';
    var ps = 0.016 * Math.sin(t * 1.1 + 0.8),th=mainWind(t),sh1=followMain(552,180,.35,th),sh2=followMain(566,258,.7,th),sh3=followMain(534,310,1,th);
    ctx.strokeStyle = rgba(mixC(COPPER, CHAMP, 0.58), 0.80);
    ctx.lineWidth = 2.1;
    ctx.beginPath(); ctx.moveTo(592, 98);
    ctx.bezierCurveTo(sh1[0] + ps * 26, sh1[1], sh2[0] + ps * 36, sh2[1], sh3[0] + ps * 42, sh3[1]);
    ctx.stroke();
    ctx.strokeStyle = rgba(GOLD, 0.48); ctx.lineWidth = 1.05;
    ctx.beginPath(); ctx.moveTo(590, 98);
    ctx.bezierCurveTo(sh1[0]-2 + ps * 26, sh1[1], sh2[0]-2 + ps * 36, sh2[1], sh3[0]-2 + ps * 42, sh3[1]);
    ctx.stroke();
    ctx.restore();

    /* 6. 左下近虚焦果串 + 右下前景葡萄叶（景深层次） */
    drawCachedSoftCluster(ctx, BG_CLUSTERS[3], tx, ty, 1.15, t);
    drawLeaf(ctx, { x: 966, y: 598, sc: 178, rot: 0.42, phase: 1.7, alpha: 0.84, lit: 0.86, blur: 0 }, t);
    drawLeaf(ctx, { x: 1170, y: 458, sc: 132, rot: -0.32, phase: 4.0, alpha: 0.56, lit: 0.58, blur: 2.5 }, t);
    drawTendril(ctx, 824, 470, 996, 590, 2.5, t, 0.80);

    /* 7. 极轻暗角，收拢至纯黑 */
    var vg = ctx.createRadialGradient(620, 350, 300, 640, 360, 760);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(0.70, 'rgba(0,0,0,0.10)');
    vg.addColorStop(1, 'rgba(0,0,0,0.72)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);

    ctx.restore();
  }

  global.drawGrapes = drawGrapes;
  global.GrapesS05 = global.GrapesS05V3 = global.GrapesS05V2 = {
    draw: drawGrapes, W: W, H: H, t0: T0, t1: T1, version: 3, warmStep:warmPerfStep, warmReady:perfReady, cacheStatus:perfStatus, clearCache:clearPerfCache, motionState:function(t){var th=mainWind(t);return{time:t,envelope:windEnvelope(t),pivot:[HANG_X,HANG_Y],mainAngle:th,tip:followMain(612,675,1,th),background:[1.4,3.1,4.8,5.7].map(function(ph,i){return localWind(t,ph,[.013,.014,.021,.016][i]);}),leaves:[.3,2.1,1.7,4].map(function(ph,i){return localWind(t,ph,i===2?.038:.027);})};},
    berryCount: MAIN.length + BG_CLUSTERS.reduce(function (s, c) { return s + c.berries.length; }, 0)
  };
})(typeof window !== 'undefined' ? window : globalThis);
