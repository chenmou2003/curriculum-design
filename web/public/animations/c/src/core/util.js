/* 通用数学 / 颜色 / 节拍工具（无外部依赖）。 */
(function (global) {
  'use strict';
  var H = global.Heji = global.Heji || {};

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smooth(a, b, x) {
    if (b <= a) return x >= b ? 1 : 0;
    var t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function rad(d) { return d * Math.PI / 180; }
  function hash(n) { var s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
  function noise(x) {
    var i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
    return lerp(hash(i), hash(i + 1), u);
  }
  function hex(c) {
    if (c.charAt(0) === '#') {
      var n = parseInt(c.slice(1), 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    var m = c.match(/\d+(\.\d+)?/g);
    return [+m[0], +m[1], +m[2]];
  }
  function mix(a, b, t) {
    var x = hex(a), y = hex(b);
    return 'rgb(' + Math.round(lerp(x[0], y[0], t)) + ',' + Math.round(lerp(x[1], y[1], t)) + ',' +
      Math.round(lerp(x[2], y[2], t)) + ')';
  }
  function rgba(c, al) {
    var x = hex(c);
    return 'rgba(' + x[0] + ',' + x[1] + ',' + x[2] + ',' + al + ')';
  }
  function poly(ctx, pts) {
    ctx.beginPath();
    ctx.moveTo(pts[0], pts[1]);
    for (var i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
    ctx.closePath();
  }
  function seg(ctx, x0, y0, x1, y1, w, color) {
    ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  }
  function disc(ctx, x, y, r, color) {
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill();
  }
  function ell(ctx, x, y, rx, ry, rot, color) {
    ctx.fillStyle = color; ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, rot || 0, 0, 6.2832); ctx.fill();
  }
  function rrect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y); ctx.arcTo(x + w, y, x + w, y + r, r);
    ctx.lineTo(x + w, y + h - r); ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
    ctx.lineTo(x + r, y + h); ctx.arcTo(x, y + h, x, y + h - r, r);
    ctx.lineTo(x, y + r); ctx.arcTo(x, y, x + r, y, r);
    ctx.closePath();
  }

  /* ---- 节拍 / 口型（数据来自授权音轨的本地分析） ---- */
  var AD = H.audioData;
  function beatIndex(t) {
    var b = AD && AD.beats;
    if (!b || b.length < 2) return t / 0.529;
    var lo = 0, hi = b.length - 1;
    if (t <= b[0]) return (t - b[0]) / (b[1] - b[0]);
    if (t >= b[hi]) return hi + (t - b[hi]) / (b[hi] - b[hi - 1]);
    while (hi - lo > 1) { var mid = (lo + hi) >> 1; if (b[mid] <= t) lo = mid; else hi = mid; }
    return lo + (t - b[lo]) / (b[hi] - b[lo]);
  }
  function beatPhase(t) { var b = beatIndex(t); return b - Math.floor(b); }
  function pulse(t, k) { return Math.exp(-(k || 4) * beatPhase(t)); }
  function mouth(t) {
    if (!AD || !AD.mouth) return 0.25 + 0.25 * Math.sin(t * 9);
    var x = t * AD.fps, i = Math.floor(x), f = x - i, s = AD.mouth, n = s.length;
    var a = +s[clamp(i, 0, n - 1)] / 9, b = +s[clamp(i + 1, 0, n - 1)] / 9;
    return lerp(a, b, f);
  }

  H.util = {
    clamp: clamp, lerp: lerp, smooth: smooth, rad: rad, hash: hash, noise: noise,
    hex: hex, mix: mix, rgba: rgba, poly: poly, seg: seg, disc: disc, ell: ell, rrect: rrect,
    beatIndex: beatIndex, beatPhase: beatPhase, pulse: pulse, mouth: mouth
  };
})(typeof window !== 'undefined' ? window : globalThis);
