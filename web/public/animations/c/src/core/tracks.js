/* 源帧驱动姿态采样：从 pose-tracks.js 数据按绝对时间插值出骨架/面部/手部。
 * 数据坐标归一化到有效 4:3 画面（宽960 高720）；此处输出 1280x720 画布像素坐标
 * （x*960+160, y*720），两侧黑边由渲染器绘制。
 * 采样不跨镜头：先定位镜头，再在该镜头自己的帧序列内插值。 */
(function (global) {
  'use strict';
  var H = global.Heji = global.Heji || {};
  var OX = 160, SW = 960, SH = 720;

  /* 反量化：raw.q=10000, v 0-9 */
  function dequant() {
    var R = H.poseTracksRaw;
    if (!R || H.poseTracks) return;
    var Q = R.q, shots = [];
    for (var si = 0; si < R.shots.length; si++) {
      var s = R.shots[si], acts = [];
      for (var ai = 0; ai < s.actors.length; ai++) {
        var a = s.actors[ai], k = [], n = R.order.length;
        for (var i = 0; i < a.k.length; i += n * 3) {
          var f = [];
          for (var c = 0; c < n; c++) {
            f.push([a.k[i + c * 3] / Q, a.k[i + c * 3 + 1] / Q, a.k[i + c * 3 + 2] / 9]);
          }
          k.push(f);
        }
        acts.push({ k: k, f: a.f, h: a.h });
      }
      shots.push({ n: s.n, a: s.a, b: s.b, i0: s.i0, fps: R.fps, actors: acts, cam: s.cam || [], note: s.note });
    }
    H.poseTracks = { fps: R.fps, order: R.order, shots: shots };
  }

  function shotTrack(t) {
    dequant();
    var T = H.poseTracks;
    if (!T) return null;
    var s = T.shots, lo = 0, hi = s.length - 1;
    if (t < s[0].a) return null;
    if (t >= s[hi].b) return s[hi];
    while (hi - lo > 1) { var m = (lo + hi) >> 1; if (s[m].a <= t) lo = m; else hi = m; }
    return s[lo];
  }

  /* actor.k: 每帧 21 通道 [x,y,v]。返回像素坐标骨架 {nose:[x,y,v],...} */
  function sampleActor(tr, actor, t) {
    var fps = tr.fps, x = (t - tr.a) * fps + (tr.i0 * (1 / fps) - tr.a) * fps;
    // 帧 i 的标称时间是 i/fps；镜头首帧 i0
    x = t * fps - tr.i0;
    var n = actor.k.length;
    if (n === 0) return null;
    var i = Math.floor(x), f = x - i;
    if (i < 0) { i = 0; f = 0; }
    if (i >= n - 1) { i = n - 1; f = 0; }
    var A = actor.k[i], B = actor.k[Math.min(i + 1, n - 1)], out = {};
    var names = H.poseTracks.order;
    for (var c = 0; c < names.length; c++) {
      var a = A[c], b = B[c];
      out[names[c]] = [
        (a[0] + (b[0] - a[0]) * f) * SW + OX,
        (a[1] + (b[1] - a[1]) * f) * SH,
        Math.max(a[2], b[2])
      ];
    }
    // 面部：找最近两条记录插值
    out.face = null;
    var fs = actor.f;
    if (fs && fs.length) {
      var fi = nearest(fs, x);
      var fa = fs[fi], fb = fs[Math.min(fi + 1, fs.length - 1)];
      var span = fb[0] - fa[0], ff = span > 0 ? Math.max(0, Math.min(1, (x - fa[0]) / span)) : 0;
      var face = [];
      for (var k = 1; k < fa.length; k++) face.push(fa[k] + (fb[k] - fa[k]) * ff);
      // face: [eyeL,eyeR,mouth,mw,cx,cy,ew,fh,yaw,tilt]
      face[4] = face[4] * SW + OX; face[5] = face[5] * SH;
      face[6] *= SW; face[7] *= SH;
      out.face = face;
    }
    // 手部
    out.hands = [];
    var hs = actor.h;
    if (hs && hs.length) {
      var hi2 = nearest(hs, x);
      var h = hs[hi2];
      if (Math.abs(h[0] - x) < 4) {  // 0.27s 内才采信，避免陈旧手部
        var list = Array.isArray(h[1]) ? h.slice(1) : [h.slice(1)];
        // h 结构 [fi, side,wx,wy,tx,ty,spread] 或 [fi,[...],[...]]
        if (typeof h[1] === 'number') list = [h.slice(1)];
        else list = h.slice(1);
        list.forEach(function (q) {
          out.hands.push({ side: q[0], x: q[1] * SW + OX, y: q[2] * SH, tx: q[3] * SW + OX, ty: q[4] * SH, spread: q[5] * SW });
        });
      }
    }
    return out;
  }
  function nearest(arr, x) {
    var lo = 0, hi = arr.length - 1;
    while (hi - lo > 1) { var m = (lo + hi) >> 1; if (arr[m][0] <= x) lo = m; else hi = m; }
    return (x - arr[lo][0] <= arr[hi][0] - x) ? lo : hi;
  }

  /* 多检测消歧：单人镜里检测器有时会多出一个假/重复 actor（双头、悬空人形）。
   * 这里按整条 actor 流打分并加硬门槛：只有当最佳流本身合理（肩/可见度/头身几何正常）
   * 且其余流明显退化（冻结、头身关系崩坏、可见度过低、几何错误占比高）时才指定唯一主 actor；
   * 否则返回 -1，保持基线（绘制全部检测）。纯数据、确定性、无随机。 */
  var PICK_MARGIN = 0.5;
  function streamMetrics(actor) {
    var k = actor.k, nf = k.length, order = H.poseTracks.order;
    if (!nf) return null;
    var ix = {};
    for (var c = 0; c < order.length; c++) ix[order[c]] = c;
    var sh = 0, hip = 0, nose = 0, vis = 0, good = 0, bad = 0, stall = 0, edge = 0, jumps = [];
    for (var f = 0; f < nf; f++) {
      var g = k[f];
      var S = Math.min(g[ix.shl][2], g[ix.shr][2]);
      var Hp = Math.min(g[ix.hipl][2], g[ix.hipr][2]);
      var Nz = g[ix.nose][2];
      sh += S; hip += Hp; nose += Nz;
      var vc = 0, cl = 0;
      for (c = 0; c < order.length; c++) {
        var q = g[c];
        if (q[2] >= 0.5) vc++;
        if (q[2] >= 0.4 && (q[1] >= 0.985 || q[1] <= 0.015 || q[0] <= 0.02 || q[0] >= 0.98)) cl++;
      }
      vis += vc / order.length;
      if (cl / order.length > 0.2) edge++;
      if (S >= 0.4) {
        var sw = Math.hypot(g[ix.shl][0] - g[ix.shr][0], g[ix.shl][1] - g[ix.shr][1]) * SW;
        var smy = (g[ix.shl][1] + g[ix.shr][1]) / 2 * SH;
        var smx = (g[ix.shl][0] + g[ix.shr][0]) / 2 * SW + OX;
        var ok = true, checked = false;
        if (Nz >= 0.4) { // 头-肩几何：鼻在肩上方合理距离内
          checked = true;
          var dy = smy - g[ix.nose][1] * SH, dx = Math.abs(smx - (g[ix.nose][0] * SW + OX));
          if (!(sw > 8 && dy > sw * 0.12 && dy < sw * 1.35 && dx < sw * 0.95)) ok = false;
        }
        if (Hp >= 0.4) { // 肩-髋上下关系
          checked = true;
          var hmy = (g[ix.hipl][1] + g[ix.hipr][1]) / 2 * SH;
          var tr2 = (hmy - smy) / Math.max(sw, 1);
          if (!(tr2 >= 0.5 && tr2 <= 1.95)) ok = false;
        }
        if (checked) { if (ok) good++; else bad++; }
      }
      if (f && sameFrame(k[f - 1], g)) stall++; // 连续帧完全重复 = 检测冻结
      if (f && Nz >= 0.4 && k[f - 1][ix.nose][2] >= 0.4) {
        jumps.push(Math.hypot((g[ix.nose][0] - k[f - 1][ix.nose][0]) * SW,
                              (g[ix.nose][1] - k[f - 1][ix.nose][1]) * SH));
      }
    }
    jumps.sort(function (a, b) { return a - b; });
    var jit = jumps.length ? jumps[jumps.length >> 1] : 0;
    var f2 = {
      sh: sh / nf, hip: hip / nf, nose: nose / nf, vis: vis / nf,
      good: good / nf, bad: bad / nf, stall: stall / nf, edge: edge / nf, jit: jit
    };
    f2.s = 1.0 * f2.sh + 0.8 * f2.hip + 0.6 * f2.nose + 0.5 * f2.vis + 0.8 * f2.good
      - 1.4 * f2.bad - 0.9 * f2.stall - 0.4 * f2.edge - Math.min(f2.jit, 60) / 200;
    return f2;
  }

  function sameFrame(a, b) {
    for (var i = 0; i < a.length; i++) {
      var p = a[i], q = b[i];
      if (p[0] !== q[0] || p[1] !== q[1] || p[2] !== q[2]) return false;
    }
    return true;
  }

  function sane(m) { return !!m && m.sh >= 0.8 && m.vis >= 0.3 && m.bad <= 0.35; }
  function degenerate(m) { return !!m && (m.stall >= 0.4 || m.good <= 0.05 || m.vis <= 0.2 || m.bad >= 0.5); }

  /* 自定义绘制/阴影镜（不走 figure 逐 actor 路径）不做消歧 */
  var NO_PICK = { 1: 1, 4: 1, 9: 1, 17: 1, 83: 1, 106: 1, 118: 1 };
  function singleCastShot(tr) {
    var S = H.storyboard && H.storyboard.shots;
    if (!S) return false;
    for (var i = 0; i < S.length; i++) {
      if (S[i].n !== tr.n) continue;
      if (!S[i].cast || S[i].cast.length !== 1) return false;
      if (NO_PICK[tr.n]) return false;
      var c0 = S[i].cast[0];
      if (c0 && c0[5] && c0[5].sil) return false;   // 影子镜
      return true;
    }
    return false;
  }

  /* 返回主 actor 的原始流下标；不满足门槛返回 -1（保持基线：绘制全部检测） */
  function pickPrimary(tr) {
    if (tr.pick !== undefined) return tr.pick;
    if (tr.actors.length < 2 || !singleCastShot(tr)) return (tr.pick = -1);
    var ms = tr.actors.map(streamMetrics);
    var best = 0;
    for (var i = 1; i < ms.length; i++) if (ms[i] && ms[i].s > ms[best].s) best = i;
    if (!sane(ms[best])) return (tr.pick = -1);
    for (i = 0; i < ms.length; i++) {
      if (i === best) continue;
      if (ms[best].s - ms[i].s < PICK_MARGIN || !degenerate(ms[i])) return (tr.pick = -1);
    }
    return (tr.pick = best);
  }

  /* 主入口：t → {shot:n, actors:[骨架…], primary:主 actor 在 actors 里的下标或 -1}；无数据镜头返回 null */
  function sample(t) {
    var tr = shotTrack(t);
    if (!tr || !tr.actors.length) return null;
    var actors = [], src = [];
    var pi = pickPrimary(tr);
    for (var i = 0; i < tr.actors.length; i++) {
      var s = sampleActor(tr, tr.actors[i], t);
      if (s) { actors.push(s); src.push(i); }
    }
    // 多人：按画面 x 排序，与 storyboard cast（左→右）对应
    var idx = actors.map(function (a, j) { return j; });
    idx.sort(function (a, b) {
      return (actors[a].shl[0] + actors[a].shr[0]) - (actors[b].shl[0] + actors[b].shr[0]);
    });
    var sorted = idx.map(function (j) { return actors[j]; });
    // primary 只在「分差足够大」时给出（pi>=0）；单流镜由 renderer 按全量路径处理
    var primary = -1;
    for (i = 0; pi >= 0 && i < idx.length; i++) if (src[idx[i]] === pi) primary = i;
    return sorted.length ? { shot: tr.n, actors: sorted, primary: primary } : null;
  }

  H.tracks = { sample: sample, shotTrack: shotTrack, pickPrimary: pickPrimary, OX: OX, SW: SW, SH: SH };
})(typeof window !== 'undefined' ? window : globalThis);
