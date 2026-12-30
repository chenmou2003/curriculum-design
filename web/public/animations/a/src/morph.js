/* 禾集 A · 结尾 17 笔溯源形变（八轮：真实资产闪回 → 保形汇聚 → 连续弧长成笔）。
 * 变更要点（针对 46e9acc8 用户意见）：
 * 1) 21.6–22.3 闪回节拍：逐拍显示“完整可辨的真实描线物体”（麦穗/叶脉/葡萄/草莓）
 *    + 其所属的真实选中原曲线，曲线用与物体完全相同的 camAt 变换（同帧坐标一致）；
 *    不属于当前节拍的资产不浮画。
 * 2) 22.3–22.9 逐组汇聚：只做整体相似变换（平移+等比缩放+小角度旋转），
 *    曲线保持真实弯曲细节并与其周围轮廓（同一资产邻近折线）一起可辨；
 *    不再把曲线线性化成直棒。
 * 3) 各笔起笔后：源曲线与目标笔画均按弧长等距采样，先做弦对齐相似变换，
 *    再沿弧长逐点插值 → 全程是曲线（平滑、连续），宽度由细金线渐变到笔形宽度。
 * 保留：17 笔顺序/字形不变、无圆环、无字体替换、23.65 起定格。
 * render(ctx,t) 为纯函数。 */
(function (global) {
  'use strict';
  var C = global.HejiA.core, V = global.HejiA.vec, S = global.HejiA.storyboard;
  var G = global.HejiA.glyphs, A = global.HejiA.assets, ES = global.HejiA.endsrc;
  var HI = V.HI, MID = V.MID, BOX = 300;
  var HE_OX = 640 - BOX + 28, JI_OX = 640 - 28, OY = 360 - BOX / 2 - 20;
  var N = 64;                       // 弧长等距采样点数（源曲线与目标笔画一致）
  var FLASH_T0 = ES.FLASH_T0, FLASH_T1 = ES.FLASH_T1;
  var GATHER_T0 = ES.GATHER_T0, GATHER_T1 = ES.GATHER_T1;
  var PLAN = null, CLUSTERS = null, GRAD = null;

  function logoGrad(ctx) {
    if (GRAD) return GRAD;
    var g = ctx.createLinearGradient(HE_OX, OY, JI_OX + BOX, OY + BOX);
    g.addColorStop(0, '#FBEAC6');
    g.addColorStop(0.32, '#F4D9A0');
    g.addColorStop(0.62, '#C49A52');
    g.addColorStop(1, '#7A5834');
    GRAD = g;
    return g;
  }
  function medianWidth(pts, u) {
    var f = u * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)), q = f - i;
    return C.lerp(pts[i][2], pts[i + 1][2], q);
  }
  function resample1D(v, n) {
    var out = [];
    for (var i = 0; i < n; i++) {
      var f = i / (n - 1) * (v.length - 1), j = Math.min(v.length - 2, Math.floor(f));
      out.push(C.lerp(v[j], v[j + 1], f - j));
    }
    return out;
  }
  function arcLen(pts) {
    var L = 0;
    for (var i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    return L;
  }
  function centroid(pts) {
    var sx = 0, sy = 0;
    for (var i = 0; i < pts.length; i++) { sx += pts[i][0]; sy += pts[i][1]; }
    return [sx / pts.length, sy / pts.length];
  }

  /* 相似变换：[s, th, tx, ty, c0x, c0y] 把 c0 平移到 (tx,ty) 并缩放旋转 */
  function applyXf(xf, p) {
    var dx = p[0] - xf.c0[0], dy = p[1] - xf.c0[1];
    var cs = Math.cos(xf.th), sn = Math.sin(xf.th);
    return [xf.tx + xf.s * (cs * dx - sn * dy), xf.ty + xf.s * (sn * dx + cs * dy)];
  }

  function buildPlan() {
    if (PLAN) return PLAN;
    A.init && A.init();
    var k, e, sp;
    /* ---- 第一步：17 笔源曲线（节拍中点冻结屏幕坐标）与目标笔画 ---- */
    PLAN = [];
    for (k = 0; k < S.STROKE_PLAN.length; k++) {
      sp = S.STROKE_PLAN[k]; e = ES.EDGES[k];
      var glyph = sp.ch === 'HE' ? G.HE : G.JI;
      var ox = sp.ch === 'HE' ? HE_OX : JI_OX;
      var dRaw = glyph.medians[sp.i].map(function (p) { return [p[0] + ox, p[1] + OY]; });
      // Smooth original handwritten controls through Catmull-Rom; same stroke topology.
      var smooth=[];
      for(var j=0;j<dRaw.length-1;j++){var a=dRaw[Math.max(0,j-1)],b=dRaw[j],c=dRaw[j+1],d=dRaw[Math.min(dRaw.length-1,j+2)];
        for(var n=0;n<8;n++){var u=n/8,u2=u*u,u3=u2*u;
        smooth.push([0.5*((2*b[0])+(-a[0]+c[0])*u+(2*a[0]-5*b[0]+4*c[0]-d[0])*u2+(-a[0]+3*b[0]-3*c[0]+d[0])*u3),0.5*((2*b[1])+(-a[1]+c[1])*u+(2*a[1]-5*b[1]+4*c[1]-d[1])*u2+(-a[1]+3*b[1]-3*c[1]+d[1])*u3)]);}
      }smooth.push(dRaw[dRaw.length-1]);var dpts = V.resample(smooth, N);
      var widths = dRaw.map(function (p, i) { return medianWidth(glyph.raw[sp.i], i / (dRaw.length - 1)); });
      var cm = ES.flashCam(A, e.asset, e.tWin[1]);
      var rawScr = ES.decodeEdge(A, e).map(function (q) {
        return [cm[0] * q[0] + cm[2] * q[1] + cm[4], cm[1] * q[0] + cm[3] * q[1] + cm[5]];
      });
      var srcN = V.resample(rawScr, N);
      var mid = dpts[Math.floor(N / 2)];
      PLAN.push({
        spec: sp, edge: e, asset: e.asset, dst: dpts, src: srcN, srcRaw: rawScr,
        dstWidths: resample1D(widths, N), dstArc: arcLen(dpts), srcArc: arcLen(srcN),
        srcMid: centroid(srcN), dstMid: centroid(dpts),
        tone: V.litTone(mid[0], mid[1])
      });
    }
    /* ---- 第二步：4 个真实资产簇（成员 = 归属该资产的边） ---- */
    CLUSTERS = [];
    var beats = ES.BEATS;
    for (var ci = 0; ci < beats.length; ci++) {
      var b = beats[ci], members = [];
      for (k = 0; k < PLAN.length; k++) if (PLAN[k].asset === b.asset) { members.push(k); PLAN[k].cluster = ci; }
      var c0 = [0, 0], an = [0, 0];
      for (var mi = 0; mi < members.length; mi++) {
        var pp = PLAN[members[mi]];
        c0[0] += pp.srcMid[0]; c0[1] += pp.srcMid[1];
        an[0] += pp.dstMid[0]; an[1] += pp.dstMid[1];
      }
      c0[0] /= members.length; c0[1] /= members.length;
      an[0] /= members.length; an[1] /= members.length;
      /* 成员边包围盒（用于挑选周围轮廓） */
      var bx0 = 1e9, bx1 = -1e9, by0 = 1e9, by1 = -1e9;
      for (mi = 0; mi < members.length; mi++) {
        var lg = PLAN[members[mi]].srcRaw;
        for (var q = 0; q < lg.length; q++) {
          bx0 = Math.min(bx0, lg[q][0]); bx1 = Math.max(bx1, lg[q][0]);
          by0 = Math.min(by0, lg[q][1]); by1 = Math.max(by1, lg[q][1]);
        }
      }
      /* 汇聚方位：四簇分列字区四象限，彼此不重叠（各自完整植物局部可辨） */
      var QUAD = [[418, 244], [862, 244], [418, 476], [862, 476]];
      var anchor = QUAD[ci % 4];
      var vx = anchor[0] - 640, vy = anchor[1] - 360, vl = Math.hypot(vx, vy) || 1;
      var startPos = [anchor[0] + vx / vl * 46, anchor[1] + vy / vl * 40];
      CLUSTERS.push({
        asset: b.asset, label: b.label, members: members,
        g0: GATHER_T0 + 0.045 * (beats.length - 1 - ci), g1: GATHER_T0 + 0.045 * (beats.length - 1 - ci) + 0.34,
        c0: c0, anchor: anchor, startPos: startPos, s0: 0.34, sT: 0.50,
        thT: (ci % 2 ? -1 : 1) * (0.05 + 0.015 * ci),
        tEnd: b.t1
      });
    }
    return PLAN;
  }

  function clusterXf(ci, t) {
    var cl = CLUSTERS[ci];
    var k = C.easeInOutCubic(C.smoothstep(cl.g0, cl.g1, t));
    return {
      s: C.lerp(cl.s0, cl.sT, k), th: cl.thT * k,
      tx: C.lerp(cl.startPos[0], cl.anchor[0], k), ty: C.lerp(cl.startPos[1], cl.anchor[1], k),
      c0: cl.c0, k: k
    };
  }

  /* 源曲线在 t 时刻的屏幕折线：
   * 闪回段用与物体相同的 camAt(t)（完全重合）；汇聚段 = 冻结曲线 + 簇相似变换（保形）。 */
  function srcPts(p, t) {
    if (t < GATHER_T0) {
      var cm = ES.flashCam(A, p.asset, t);
      var raw = ES.decodeEdge(A, p.edge).map(function (q) {
        return [cm[0] * q[0] + cm[2] * q[1] + cm[4], cm[1] * q[0] + cm[3] * q[1] + cm[5]];
      });
      return V.resample(raw, N);
    }
    var xf = clusterXf(p.cluster, t), out = [];
    for (var i = 0; i < N; i++) out.push(applyXf(xf, p.src[i]));
    return out;
  }

  /* 弦对齐：把源曲线按相似变换（平移+等比缩放+旋转）对齐到目标笔画首尾，
   * 保留源曲线全部真实弯曲细节（不是直线近似）。 */
  function chordAlign(src, dst) {
    var s0 = src[0], s1 = src[N - 1], d0 = dst[0], d1 = dst[N - 1];
    var svx = s1[0] - s0[0], svy = s1[1] - s0[1];
    var dvx = d1[0] - d0[0], dvy = d1[1] - d0[1];
    var sl = Math.hypot(svx, svy) || 1, dl = Math.hypot(dvx, dvy) || 1;
    var sc = C.clamp(dl / sl, 0.08, 6);
    var ang = Math.atan2(dvy, dvx) - Math.atan2(svy, svx);
    var cs = Math.cos(ang), sn = Math.sin(ang);
    var out = [];
    for (var i = 0; i < N; i++) {
      var dx = (src[i][0] - s0[0]) * sc, dy = (src[i][1] - s0[1]) * sc;
      out.push([d0[0] + cs * dx - sn * dy, d0[1] + sn * dx + cs * dy]);
    }
    return out;
  }

  /* 连续曲线形变：弦对齐后的真实曲线 → 字形笔画中心线（沿弧长逐点插值，无直棒中间态） */
  // Isolated candidate: interpolate the similarity transform continuously from
  // identity, then the arc-length shape. No instantaneous alignment jump.
  function morphPts(p, t, src) {
    var m = C.smoothstep(p.spec.t0, p.spec.t1, t);
    if (m <= 0.0001) return src;
    if (m >= 0.9999) return p.dst;
    var s0 = src[0], s1 = src[N-1], d0 = p.dst[0], d1 = p.dst[N-1];
    var svx=s1[0]-s0[0], svy=s1[1]-s0[1], dvx=d1[0]-d0[0], dvy=d1[1]-d0[1];
    var sourceSpan=Math.hypot(svx,svy), ratio=sourceSpan/Math.max(p.srcArc,1);
    var sc=C.clamp(p.dstArc/Math.max(p.srcArc,1),0.08,2.5);
    var angle=Math.atan2(dvy,dvx)-Math.atan2(svy,svx);
    while(angle>Math.PI)angle-=2*Math.PI;
    while(angle<-Math.PI)angle+=2*Math.PI;
    if(ratio<0.45)angle=C.clamp(angle,-Math.PI/3,Math.PI/3);
    s0=centroid(src);d0=centroid(p.dst);
    // Gradually turn, scale and translate the selected genuine source contour.
    var travel=C.smoothstep(0,0.78,m);
    var scale=Math.exp(Math.log(sc)*travel), ca=Math.cos(angle*travel), sa=Math.sin(angle*travel);
    var tx=C.lerp(s0[0],d0[0],travel), ty=C.lerp(s0[1],d0[1],travel);
    var shape=C.smoothstep(0.22,1,m),lag=0.16,out=[];
    for(var i=0;i<N;i++){
      var x=(src[i][0]-s0[0])*scale,y=(src[i][1]-s0[1])*scale;
      var px=tx+ca*x-sa*y,py=ty+sa*x+ca*y;
      var u=i/(N-1),q=C.clamp((shape-u*lag)/(1-lag),0,1);
      out.push([C.lerp(px,p.dst[i][0],q),C.lerp(py,p.dst[i][1],q)]);
    }
    return out;
  }

  /* 变化宽度笔刷轮廓（细金线宽 → 目标笔形宽，连续） */
  function brushOutline(pts, widths, smooth) {
    var left = [], right = [];
    for (var k = 0; k < pts.length; k++) {
      var a = pts[Math.max(0, k - 1)], b = pts[Math.min(pts.length - 1, k + 1)];
      var dx = b[0] - a[0], dy = b[1] - a[1];
      var dl = Math.hypot(dx, dy) || 1;
      var nx = -dy / dl, ny = dx / dl, hw = widths[k] / 2;
      left.push([pts[k][0] + nx * hw, pts[k][1] + ny * hw]);
      right.push([pts[k][0] - nx * hw, pts[k][1] - ny * hw]);
    }
    if(smooth){
      var border=left.concat(right.slice().reverse()),d='';
      function xy(p){return p[0].toFixed(2)+' '+p[1].toFixed(2);}
      function mixP(a,b){var u=.5*smooth;return [a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u];}
      d='M'+xy(mixP(border[0],border[1]));
      for(var j=1;j<=border.length;j++){var k=j%border.length,p=border[k],prev=border[(k+border.length-1)%border.length],next=border[(k+1)%border.length];d+='L'+xy(mixP(p,prev))+'Q'+xy(p)+' '+xy(mixP(p,next));}
      return d+'Z';
    }
    var d = 'M' + left[0][0].toFixed(1) + ' ' + left[0][1].toFixed(1);
    for (var i = 1; i < left.length; i++) d += 'L' + left[i][0].toFixed(1) + ' ' + left[i][1].toFixed(1);
    for (var j = right.length - 1; j >= 0; j--) d += 'L' + right[j][0].toFixed(1) + ' ' + right[j][1].toFixed(1);
    return d + 'Z';
  }

  /* ---------- 可见性曲线 ---------- */
  /* 闪回段：只有当前节拍资产（完整物体）及其所属曲线亮起 */
  function beatOf(asset, t) {
    var bs = ES.BEATS;
    for (var i = 0; i < bs.length; i++) if (bs[i].asset === asset && t >= bs[i].t0 && t < bs[i].t1) return bs[i];
    return null;
  }
  function keepAlpha(p, t) {
    if (t < FLASH_T0 || t >= p.spec.t1) return 0;
    if (t < FLASH_T1) {
      var b = beatOf(p.asset, t);
      if (!b) return 0;
      return C.smoothstep(b.t0, b.t0 + 0.016, t) * (1 - C.smoothstep(b.t1 - 0.016, b.t1, t));
    }
    /* 汇聚段：全部 4 簇在 22.30 起同时可见（逐组汇聚），并与其周围轮廓一起可辨 */
    var a = C.smoothstep(GATHER_T0 - 0.03, GATHER_T0 + 0.03, t);
    return 0.94 * a;
  }
  function contourAlpha(t) {
    if (t < GATHER_T0 - 0.02) return 0;
    return 0.52 * C.smoothstep(GATHER_T0 - 0.02, GATHER_T0 + 0.06, t) * (1 - C.smoothstep(22.94, 23.16, t));
  }

  /* ---------- 绘制 ---------- */
  /* 闪回节拍：完整可辨的真实描线物体（当前节拍，硬切） */
  function drawFlash(ctx, t) {
    if (t < FLASH_T0 || t >= FLASH_T1) return;
    var bs = ES.BEATS;
    for (var i = 0; i < bs.length; i++) {
      var b = bs[i];
      if (t < b.t0 || t >= b.t1) continue;
      var a = C.smoothstep(b.t0, b.t0 + 0.012, t) * (1 - C.smoothstep(b.t1 - 0.012, b.t1, t));
      /* 资产本体按同帧 camAt 绘制（与选中曲线同一变换） */
      A.draw(ctx, b.asset, t, C.clamp(0.92 * a, 0, 1), 0.35 * a, ES.flashCam(A, b.asset, t));
    }
  }

  /* 汇聚段：把该簇所属的真实资产（完整植物描线物体：麦穗/叶脉/葡萄/草莓）
   * 与它的选中曲线一起，按同一个簇相似变换（平移+缩放+小旋转）逐组汇聚。
   * 复合仿射 = 簇相似变换 ∘ 闪回镜头仿射，所以物体与其选中曲线始终逐像素重合。 */
  function compositeCam(ci, t) {
    var cl = CLUSTERS[ci], xf = clusterXf(ci, t);
    var cm = ES.flashCam(A, cl.asset, cl.tEnd);
    var cs = Math.cos(xf.th) * xf.s, sn = Math.sin(xf.th) * xf.s;
    var a1 = cm[0], b1 = cm[2], c1 = cm[1], d1 = cm[3];
    var out = [
      cs * a1 - sn * c1, sn * a1 + cs * c1,
      cs * b1 - sn * d1, sn * b1 + cs * d1,
      xf.tx + cs * (cm[4] - xf.c0[0]) - sn * (cm[5] - xf.c0[1]),
      xf.ty + sn * (cm[4] - xf.c0[0]) + cs * (cm[5] - xf.c0[1])
    ];
    return out;
  }
  function ghostAlpha(t) {
    if (t < GATHER_T0 - 0.04 || t > 23.30) return 0;
    var a = C.smoothstep(GATHER_T0 - 0.04, GATHER_T0 + 0.06, t);     // 22.26 起与闪回衔接
    a *= 0.42;
    a *= 1 - 0.55 * C.smoothstep(22.86, 23.10, t);                   // 成笔时退为暗底
    a *= 1 - C.smoothstep(23.10, 23.30, t);
    return a;
  }
  function drawContours(ctx, t) {
    var ga = ghostAlpha(t);
    if (ga <= 0.01) return;
    var plan = buildPlan();
    for (var ci = 0; ci < CLUSTERS.length; ci++) {
      var cl = CLUSTERS[ci], xf = clusterXf(ci, t);
      var fade = 1 - 0.30 * C.smoothstep(0.75, 1.0, xf.k);
      fade *= C.smoothstep(cl.g0, cl.g0 + 0.11, t);
      /* 只在该簇选中曲线附近开窗：物体本体仍是完整真实资产，但只露出选中曲线
       * 周围的一片（含相邻轮廓），避免四包线叠成一团噪点。 */
      ctx.save();
      ctx.beginPath();
      if (t < cl.g1 + 0.06) {
        for (var mi = 0; mi < cl.members.length; mi++) {
          var pts = srcPts(plan[cl.members[mi]], t);
          for (var q = 0; q < N; q += 6) {
            var R = 125;
            ctx.moveTo(pts[q][0] + R, pts[q][1]);
            ctx.arc(pts[q][0], pts[q][1], R, 0, 6.2832, true);
          }
        }
      } else {
        ctx.rect(0, 0, 1280, 720);
      }
      ctx.clip();
      A.draw(ctx, cl.asset, cl.tEnd, ga * fade, 0, compositeCam(ci, t));
      ctx.restore();
    }
  }

  // Same visual phase for source-outline and solid stroke. The existing
  // authored 116.7ms visual phase lead is retained, but no double geometry.
  function strokeVisualClock(actualT) {
    return actualT >= GATHER_T0 ? actualT + 0.1167 : actualT;
  }
  function visualGeometry(p, actualT) {
    var vt=strokeVisualClock(actualT), source=srcPts(p,actualT);
    return { visualT:vt, mig:C.smoothstep(p.spec.t0,p.spec.t1,vt), pts:morphPts(p,vt,source) };
  }
  function drawEdges(ctx, t) {
    if (t < FLASH_T0) return;
    var plan = buildPlan();
    for (var k = 0; k < plan.length; k++) {
      var p = plan[k];
      var geom = visualGeometry(p,t), aIn = keepAlpha(p, geom.visualT);
      if (aIn <= 0.01) continue;
      var m=geom.mig, pts=geom.pts;
      var widen = C.easeInOutCubic(m);
      var widths = [], base = C.lerp(3.0, 4.2, widen);
      for (var i = 0; i < N; i++) widths.push(C.lerp(base, p.dstWidths[i], widen));
      var d = brushOutline(pts, widths, m);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.translate(0, 0);
      ctx.fillStyle = 'rgba(196,154,82,' + (aIn * 0.30) + ')';
      ctx.fill(new Path2D(brushOutline(pts, widths.map(function (w) { return w + 5.0; }),m)));
      ctx.restore();
      ctx.save();
      /* 选中真实曲线的金色金线本体（细而清晰，不整屏提亮） */
      var g = ctx.createLinearGradient(640 - 420, 120, 640 + 420, 620);
      g.addColorStop(0, '#FFF6DE');
      g.addColorStop(0.4, '#F4D9A0');
      g.addColorStop(0.75, '#D8B478');
      g.addColorStop(1, '#B08A4E');
      ctx.fillStyle = g; ctx.globalAlpha = aIn;
      ctx.fill(new Path2D(d));
      ctx.restore();
    }
  }

  /* 逐笔成笔：23.65 起 17 笔完整定格的定制笔刷轮廓（沿用 glyphs 原设计） */
  function drawStrokes(ctx, t) {
    /* 22.8 源事件: 成笔可见 50% 混合点前移 66.7ms 对齐 22.800 */
    var actualT=t; t=strokeVisualClock(actualT);
    if (t < 22.80) return;
    var plan = buildPlan();
    for (var k = 0; k < plan.length; k++) {
      var p = plan[k], sp = p.spec;
      if (t < sp.t0) continue;
      var geom=visualGeometry(p,actualT), mig=geom.mig, pts=geom.pts;
      var wScale = C.lerp(0.0, 1.0, C.easeInOutCubic(mig));
      var widths = p.dstWidths.map(function (w) { return w * wScale; });
      var d = brushOutline(pts, widths.map(function (w) { return Math.max(w, 0.01); }),mig);
      ctx.save();
      ctx.globalAlpha = 0.26 * mig;
      ctx.translate(1.3, 1.55); ctx.fillStyle = '#382510'; ctx.fill(new Path2D(d));
      ctx.restore();
      ctx.globalAlpha = 1;
      // Gold rounded brush, subtle warm centre + local directional edge.
      // Avoid the old hard bright polygon perimeter; use a narrow offset glint only.
      var mIndex=Math.floor(N*.53),q0=pts[Math.max(0,mIndex-3)],q1=pts[Math.min(N-1,mIndex+3)],qm=pts[mIndex];
      var dx=q1[0]-q0[0],dy=q1[1]-q0[1],len=Math.hypot(dx,dy)||1,nx=-dy/len,ny=dx/len;
      if(nx+ny>0){nx=-nx;ny=-ny;}var radius=Math.max(2,widths[mIndex]*.65);
      var metal=ctx.createLinearGradient(qm[0]+nx*radius,qm[1]+ny*radius,qm[0]-nx*radius,qm[1]-ny*radius);
      var light=C.clamp(1-(qm[0]*.6+qm[1]*.4)/1000,.38,.84);
      metal.addColorStop(0,light>.60?'#FFF1CF':'#E9C78A');
      metal.addColorStop(.25,'#E4BC78');metal.addColorStop(.48,'#B38548');
      metal.addColorStop(.74,'#DAB06C');metal.addColorStop(1,'#77512E');
      ctx.fillStyle = mig>.22?metal:logoGrad(ctx);
      if (mig > 0.02) ctx.fill(new Path2D(d));
      if(mig>.3){ctx.save();ctx.clip(new Path2D(d));ctx.globalAlpha=.24*mig;
       var hp=new Path2D();for(var h=1;h<N-1;h++){var aa=pts[h-1],bb=pts[h+1],xx=bb[0]-aa[0],yy=bb[1]-aa[1],ll=Math.hypot(xx,yy)||1,nnx=-yy/ll,nny=xx/ll;if(nnx+nny>0){nnx=-nnx;nny=-nny;}
       var gx=pts[h][0]+nnx*widths[h]*.28,gy=pts[h][1]+nny*widths[h]*.28;if(h===1)hp.moveTo(gx,gy);else hp.lineTo(gx,gy);}
       ctx.strokeStyle='#FFE9BB';ctx.lineWidth=.8;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke(hp);ctx.restore();}
      ctx.globalAlpha = 1;
      if (sp.ch === 'HE' && sp.i === 0 && G.GRAIN_INLAY && mig > 0.2) {
        var gi = (G.GRAIN_INLAY + ' ' + G.AWN).replace(/(-?\d+\.?\d*) (-?\d+\.?\d*)/g, function (mm, x, y) {
          return (parseFloat(x) + HE_OX).toFixed(1) + ' ' + (parseFloat(y) + OY).toFixed(1);
        });
        ctx.globalAlpha = C.smoothstep(0.2, 1, mig);
        ctx.fillStyle = logoGrad(ctx);
        ctx.fill(new Path2D(gi));
        ctx.globalAlpha = 1;
      }
    }
  }

  function render(ctx, t) {
    if (t < FLASH_T0 - 1.55) return;    // 17.833 之后才涉及结尾（其余交由场景层）
    if (t < GATHER_T0) drawFlash(ctx, t);
    else drawContours(ctx, t);
    drawEdges(ctx, t);
    drawStrokes(ctx, t);
  }

  function strokeStates(t) {
    var plan = buildPlan(), out = [];
    for (var k = 0; k < plan.length; k++) {
      var p = plan[k], sp = p.spec;
      var mig = C.smoothstep(sp.t0, sp.t1, t);
      out.push({ name: sp.name, asset: p.asset, src: sp.src.join('.'), t0: sp.t0, t1: sp.t1,
        phase: t < sp.t0 ? 'kept' : mig >= 1 ? 'formed' : 'morphing',
        mig: +mig.toFixed(3), keepAlpha: +keepAlpha(p, t).toFixed(3) });
    }
    return out;
  }

  global.HejiA.morph = { render: render, strokeStates: strokeStates, buildPlan: buildPlan,
    srcPts: srcPts, morphPts: morphPts, visualGeometry:visualGeometry, strokeVisualClock:strokeVisualClock, keepAlpha: keepAlpha, chordAlign: chordAlign,
    clusterXf: clusterXf, clusters: function () { buildPlan(); return CLUSTERS; } };
})(typeof window !== 'undefined' ? window : globalThis);
