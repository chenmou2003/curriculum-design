/* 头部几何 / 头部轮廓 / 表情通道（运行时纯矢量，无位图）。
 * 数据来源：真实 PTS 锚帧上 MediaPipe Face Landmarker 实测（tools/extract/headfit.py → tools/headfit.json，
 * 由 tools/build-overrides.js 打包为 pose-overrides.headfit）。
 * 每个锚帧记录：头框中心(cx,cy)、半宽高(hw,hh)、头轴(ax)、52 个局部归一化脸部锚点、眼开合、
 * 嘴开合/宽度、yaw、以及同帧实测的肤色/发色。仅「三重门槛」通过的锚帧入库
 * （脸高/耳距、框宽/耳距、鼻尖偏差），因此低置信/多人误绑的镜头不会进入本通道。
 * 运行时：镜内线性插值（绝不跨切点/跨镜头），锚帧外按 0.55s 衰减回退到「耳距几何模型」，
 * 不做任何放大或按肩宽推头；耳距关键点低置信时直接不接管（保留 figure 旧几何，避免漂移）。 */
(function (global) {
  'use strict';
  var H = global.Heji || (global.Heji = {});
  var OX = 160;
  var IDS = [127,162,21,54,103,67,109,10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,33,133,263,362,159,145,386,374,105,334,70,63,66,107,300,293,296,336,1,6,98,327,2,61,291,13,14,0,17];
  var OVAL_N = 36;  // 前 36 点是闭合脸轮廓（127→…→234→127）
  var SCALARS = ['cx', 'cy', 'hw', 'hh', 'ax0', 'ax1', 'tilt', 'eye', 'mouth', 'mw', 'yaw'];

  var IDX = {};
  for (var _i = 0; _i < IDS.length; _i++) IDX[IDS[_i]] = _i;
  function unpack(a) {
    var o = { t: a.t, skin: a.skin, hair: a.hair, lm: new Float32Array(a.lm.length), idx: IDX };
    o.cx = a.cx || 0; o.cy = a.cy || 0; o.hw = a.hw || 1; o.hh = a.hh || 1;
    o.ax0 = a.ax ? a.ax[0] : 0; o.ax1 = a.ax ? a.ax[1] : -1; o.tilt = a.tilt || 0;
    o.eye = a.eye || 0.2; o.mouth = a.mouth || 0.1; o.mw = a.mw || 0.32; o.yaw = a.yaw || 0;
    for (var i = 0; i < a.lm.length; i++) o.lm[i] = a.lm[i] / 1000;
    return o;
  }
  var _cache = {};
  function rawMap() { return H.poseOverrides && H.poseOverrides.headfit; }
  function anchorsOf(n) {
    var O = rawMap();
    var A = O && O[String(n)];
    if (!A || !A.length) return null;
    if (!_cache[n]) {
      var L = [];
      for (var i = 0; i < A.length; i++) L.push(unpack(A[i]));
      _cache[n] = L;
    }
    return _cache[n];
  }
  /* 全片 439 个可靠锚帧的中位轮廓/五官：仅用于「本镜无可信锚帧」时的回退几何，
   * 尺寸/中心/轴向仍由同帧耳距与鼻尖实测决定（不是模板脸贴图）。 */
  var _tpl = null;
  function template() {
    if (_tpl) return _tpl;
    var O = rawMap(), M = O && O._median;
    if (!M) return null;
    _tpl = unpack(M);
    return _tpl;
  }
  function lerpRec(a, b, f) {
    var o = { t: a.t + (b.t - a.t) * f, skin: f < 0.5 ? a.skin : b.skin, hair: f < 0.5 ? a.hair : b.hair,
      lm: new Float32Array(a.lm.length), idx: IDX };
    for (var i = 0; i < SCALARS.length; i++) {
      var k = SCALARS[i];
      o[k] = a[k] + (b[k] - a[k]) * f;
    }
    var d = o.ax0 * o.ax0 + o.ax1 * o.ax1;
    if (d > 1e-6) { var s = 1 / Math.sqrt(d); o.ax0 *= s; o.ax1 *= s; }
    for (var j = 0; j < o.lm.length; j++) o.lm[j] = a.lm[j] + (b.lm[j] - a.lm[j]) * f;
    return o;
  }
  /* 返回当前时刻的头部实测模型（1280x720 画布坐标），或 null（回退耳距几何） */
  function model(t, k) {
    var tr = H.tracks && H.tracks.shotTrack && H.tracks.shotTrack(t);
    if (!tr) return null;
    var A = anchorsOf(tr.n);
    if (!A || !A.length) return null;
    if (!k || !(k.lear[2] >= 0.35 && k.rear[2] >= 0.35)) return null;
    var n = A.length, r, w;
    if (t <= A[0].t) { r = A[0]; w = 1 - (A[0].t - t) / 0.55; }
    else if (t >= A[n - 1].t) { r = A[n - 1]; w = 1 - (t - A[n - 1].t) / 0.55; }
    else {
      var i = 0;
      while (i < n - 2 && A[i + 1].t <= t) i++;
      var a = A[i], b = A[i + 1];
      r = lerpRec(a, b, b.t > a.t ? (t - a.t) / (b.t - a.t) : 0);
      w = 1;
    }
    w = Math.max(0, Math.min(1, w));
    if (w <= 0.02) return null;
    var o = { w: w, t: r.t, cx: r.cx + OX, cy: r.cy, hw: r.hw, hh: r.hh, ax0: r.ax0, ax1: r.ax1,
      tilt: r.tilt, eye: r.eye, mouth: r.mouth, mw: r.mw, yaw: r.yaw, skin: r.skin, hair: r.hair,
      lm: r.lm, idx: r.idx, IDS: IDS, OVAL_N: OVAL_N };
    return o;
  }
  /* 局部分量 (u 右, v 下; 单位 = hw/hh) → 1280x720 画布坐标 */
  function local(hm, u, v) {
    return [hm.cx - u * hm.hw * hm.ax1 - v * hm.hh * hm.ax0,
            hm.cy + u * hm.hw * hm.ax0 - v * hm.hh * hm.ax1];
  }
  /* 脸部锚点（MediaPipe Face Mesh 索引）→ 画布坐标 */
  function lm(hm, id) {
    var i = hm.idx[id];
    if (i === undefined) return null;
    return local(hm, hm.lm[i * 2], hm.lm[i * 2 + 1]);
  }
  /* 闭合脸轮廓（OVAL_N 个点）→ 画布坐标数组 */
  function oval(hm) {
    var out = [];
    for (var i = 0; i < OVAL_N; i++) out.push(local(hm, hm.lm[i * 2], hm.lm[i * 2 + 1]));
    return out;
  }
  /* 无锚帧镜头的回退头部记录：耳距实测几何 + 全片中位轮廓（尺寸仍由耳距决定）
   * 注意：k（tracks.sample 输出）已是 1280x720 画布坐标（x = 归一化*960 + 160），
   * 耳点已含 OX，此处不得再加 OX，否则头整体右移 160px。 */
  function fallbackModel(k) {
    if (!k || !(k.lear && k.rear && Math.min(k.lear[2], k.rear[2]) >= 0.3)) return null;
    var earD = Math.hypot(k.lear[0] - k.rear[0], k.lear[1] - k.rear[1]);
    if (!(earD > 8)) return null;
    var T = template();
    if (!T) return null;
    var em = [(k.lear[0] + k.rear[0]) / 2, (k.lear[1] + k.rear[1]) / 2];
    var ear = [k.lear[0] - k.rear[0], k.lear[1] - k.rear[1]];
    var up = [ear[1] / earD, -ear[0] / earD];
    if (up[1] > 0) up = [-up[0], -up[1]];
    return { w: 1, measured: false, t: 0, cx: em[0] + up[0] * earD * 0.17, cy: em[1] + up[1] * earD * 0.17,
      hw: earD * 0.81, hh: earD * 1.085, ax0: up[0], ax1: up[1], tilt: Math.atan2(ear[1], ear[0]) * 0.5,
      eye: T.eye, mouth: T.mouth, mw: T.mw, yaw: 0, skin: T.skin, hair: T.hair,
      lm: T.lm, idx: T.idx, IDS: IDS, OVAL_N: OVAL_N };
  }
  H.headfit = { model: model, local: local, lm: lm, oval: oval, fallback: fallbackModel, IDS: IDS, OVAL_N: OVAL_N };
})(typeof window !== 'undefined' ? window : globalThis);
