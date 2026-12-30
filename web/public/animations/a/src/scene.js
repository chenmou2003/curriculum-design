/* 禾集 A · 渲染器：render(ctx, t) 纯函数。
 * 黑底固定机位；左上香槟金最亮锐利，右下深棕古铜。
 * 无贯穿圆圈/圆弧进度条：45 个音轨 onset 变为场景线条高光脉冲；
 * 结尾由 morph.js 以场景真实轮廓逐笔接合“禾→集”（17 笔，规范笔顺）。 */
/* ═══════════════════════════════════════════════════════════════════
 * [V3 候选] 本文件 = 正式 src/scene.js（87 行）的逐字只读复制 + 仅两处最小修订
 * （[V3-A] 门控严格化 / [V3-B] flashThrough 挂点），其余字节一致。
 * 正式文件零改动；回滚 = 弃用本候选、恢复正式 scene.js（见 v3-patch-notes.md）。
 * ═══════════════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';
  var C = global.HejiA.core, V = global.HejiA.vec, S = global.HejiA.storyboard;
  var SC = global.HejiA.scenes, M = global.HejiA.morph;
  var W = 1280, H = 720;

  /* 节拍脉冲：最近 onset 后 0.22s 内衰减（驱动场景高光，不再驱动圆弧） */
  function beatPulse(t) {
    var p = 0;
    for (var i = 0; i < S.BEATS.length; i++) {
      var dt = t - S.BEATS[i];
      if (dt >= 0 && dt < 0.22) p = Math.max(p, 1 - dt / 0.22);
      if (S.BEATS[i] > t) break;
    }
    return p;
  }

  /* 镜头权重：长镜之间以切点为中心 ±0.15s 对称叠化；蒙太奇硬切与源片一致 */
  function shotAlpha(shot, t) {
    var hf = 0.15;
    var idx = S.SHOTS.indexOf(shot);
    var prev = idx > 0 ? S.SHOTS[idx - 1] : null;
    var next = S.SHOTS[idx + 1];
    var hardIn = shot.start === 0 || shot.hard || (prev && prev.hard);
    var hardOut = shot.end >= S.DURATION || (next && next.hard);
    /* 22.8 源事件: 末次叠化可见 50% 点前移 66.7ms 对齐 22.800（其他 21 切不变） */
    var se = shot.kind === 'storm' ? shot.end + 0.0667 : shot.end;
    var lo = hardIn ? shot.start : shot.start - hf;
    var hi = hardOut ? se : se + hf;
    if (t < lo || t > hi) return 0;
    var inA = hardIn ? 1 : C.smoothstep(shot.start - hf, shot.start + hf, t);
    var outA = hardOut ? 1 : 1 - C.smoothstep(se - hf, se + hf, t);
    return Math.min(inA, outA);
  }

  /* 场景高光：onset 时沿画面左上→右下的细金线扫亮（摄影光斑感，非圆环） */
  function drawBeatSheen(ctx, t, pulse) {
    if (pulse <= 0.02) return;
    var g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, 'rgba(244,217,160,' + (0.05 * pulse) + ')');
    g.addColorStop(0.5, 'rgba(196,154,82,' + (0.02 * pulse) + ')');
    g.addColorStop(1, 'rgba(80,51,30,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  function render(ctx, t) {
    t = C.clamp(t, 0, S.DURATION);
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, W, H);

    /* 场景整体亮度：21.5 起渐暗（雷雨压暗），22.8 后仅余暗底衬托笔画；
     * 来源轮廓由 morph.drawKeeps 持续保留，不整体淡出重显。 */
    var sceneDim = 1 - 0.78 * C.smoothstep(21.5, 22.5, t);
    sceneDim *= 1 - 0.70 * C.smoothstep(22.8333, 23.1333, t);

    /* 21.6–22.3 结尾闪回节拍：整帧交给 morph.drawFlash（当前节拍的真实资产完整物体
     * + 其选中原曲线），雷雨场景在此窗口不参与，避免两套线稿混成一团。 */
    var ES = global.HejiA.endsrc;
    var flashOwned = ES && t >= ES.FLASH_T0 && t < ES.FLASH_T1;
    /* ── [V3-A] 门控严格化（原句: if (sceneDim > 0.28 && !flashOwned) {）──
     * gateOpen 保持原判定逐字不变；stormTailOnly 仅放行 storm 软尾窗
     * [22.3, 22.8667)（S11 半开窗 [21.5,22.8) + shotAlpha 特例 se=end+0.0667）。
     * 不扩大到 V2 的整段 [21.5,22.8667)：循环内另有 kind!=='storm' 双保险，
     * 其余 shot / drawBeatSheen 门控行为与原版完全一致。 */
    var gateOpen = sceneDim > 0.28 && !flashOwned;
    var stormTailOnly = global.HejiA.S11V3
      ? global.HejiA.S11V3.stormTailPass(t, flashOwned) : false;
    if (gateOpen || stormTailOnly) {
      for (var i = 0; i < S.SHOTS.length; i++) {
        var shot = S.SHOTS[i];
        if (shot.kind === 'morph') continue;
        /* ── [V3-A] 双保险：尾窗放行只对 storm 生效，其余 kind 严格走原 0.28 门 ── */
        if (!gateOpen && shot.kind !== 'storm') continue;
        if (t < shot.start - 0.32 || t > shot.end + 0.32) continue;
        var alpha = shotAlpha(shot, t) * sceneDim;
        if (alpha <= 0.005) continue;
        var u = C.clamp((Math.min(t, shot.end) - shot.start) / (shot.end - shot.start), 0, 1);
        ctx.save();
        SC[shot.kind](ctx, t, alpha, u, shot.kind === 'storm' ? S.FLASHES : undefined);
        ctx.restore();
      }
      /* sheen 仍只在原 gateOpen 下绘制（与原版一致，尾窗不放行 sheen） */
      if (gateOpen) drawBeatSheen(ctx, t, beatPulse(t) * sceneDim);
    }

    /* ── [V3-B] flashThrough 挂点：画在 M.render 之前 ──
     * 17 笔源轮廓/接合/成字（M.render）保持最上层，透出的短亮线永不盖住它们；
     * 无 S11V3 模块时此行为为空，正式渲染逐字节不变。 */
    if (global.HejiA.S11V3) global.HejiA.S11V3.flashThrough(ctx, t);

    /* 结尾 17 笔：保留轮廓 → 逐笔接合 → 禾集定格 */
    M.render(ctx, t);
    ctx.globalAlpha = 1;
  }

  global.HejiA.scene = { render: render, beatPulse: beatPulse };
})(typeof window !== 'undefined' ? window : globalThis);
