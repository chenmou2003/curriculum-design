/* 禾集 A · 场景层：kind → 离线提取的真实图像矢量资产。
 * 资产几何来自授权A源片逐场提取(去水印/圆环)与CC0真实摄影描摹(tools/extract.py)，
 * 运行时仅路径变换+分层描边，无位图/视频。锚点由资产元数据提供(morph.js 溯源用)。 */
/* ═══════════════════════════════════════════════════════════════════
 * [V3 候选] 本文件 = 正式 src/scenes.js（84 行）的逐字只读复制 + 仅一处修订：
 * drawStorm 整体替换（[V3-C]）——只走 S11V3 金线闪电，显式 return，
 * 旧 A.draw('storm'/'flash1'/'flash2'/'flash3') 零调用、零二次叠画。
 * 其余场景（hands/bamboo/harvest/…共 14 kind）与 api 装配逐字节一致；
 * 正式文件零改动；回滚 = 弃用本候选、恢复正式 scenes.js。
 * ═══════════════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';
  var A = global.HejiA.assets;

  var MAP = {
    hands: 'hands', bamboo: 'bamboo', harvest: 'harvest', leafVeins: 'leaf',
    grapes: 'grapes', petalSpiral: 'petal', dandelion: 'dandelion',
    tearows: 'tearows', citrus: 'citrus', onion: 'onion',
    irrigation: 'irrigation', wheathead: 'wheathead', storm: 'storm',
    caustics: 'caustics', strawberry: 'strawberry'
  };
  /* 麦田资产(wheatfield)用于 S07 中远景层叠: 蒲公英绒球前景 + 麦田中景 */
  var UNDER = { dandelion: 'wheatfield' };

  /* HIFI-A 金属雕刻矢量（仅 12s 葡萄 S05 与 6.5s 麦穗 S03 长镜；蒙太奇/闪回/结尾仍用原资产，
   * 保证 17 笔溯源边与既有路径索引完全不变）。HejiA.hifiOff=true 可整镜回退旧资产。 */
  var HIFI = { grapes: { name: 'grapes', t0: 10.067, t1: 14.2 }, harvest: { name: 'wheat', t0: 5.333, t1: 7.6 },
               dandelion: { name: 'dandelion', t0: 15.433, t1: 16.8, solo: true },
               bamboo: { name: 'bamboo', t0: 3.0, t1: 5.333 },
               leafVeins: { name: 'leaf', t0: 7.6, t1: 10.067 },
               hands: { name: 'hands', t0: 0.0, t1: 3.0 },
               petalSpiral: { name: 'petalSpiral', t0: 14.2, t1: 15.433 },
               tearows: { name: 'tearows', t0: 16.8, t1: 17.833 },
               citrus: { name: 'citrus', t0: 17.833, t1: 19.067 },
               onion: { name: 'onion', t0: 19.067, t1: 20.2 } };
  function hifiFor(kind, t) {
    if (global.HejiA.hifiOff) return null;
    var H = HIFI[kind], hf = global.HejiA.hifi;
    if (!H || !hf || typeof hf.draw !== 'function' || !hf.ready(H.name)) return null;
    if (t < H.t0 - 0.20 || t > H.t1 + 0.20) return null;
    return H.name;
  }

  /* S08/S09/S10: paths.js 真实外轮廓/果实/叶脉 作为结构底, hifi 资产为同坐标细刻线叠加层 */
  var OVERLAY = { tearows: 1, citrus: 1, onion: 1 };

  function drawKind(ctx, kind, t, alpha, boost) {
    var name = MAP[kind];
    if (!name) return;
    var hn = hifiFor(kind, t);
    /* 新版 S07 资产(meta.groups)已含实测麦田前后景层, 不再叠旧竖线 wheatfield */
    if (hn && HIFI[kind].solo) { global.HejiA.hifi.draw(ctx, hn, t, alpha, boost); return; }
    if (UNDER[kind]) A.draw(ctx, UNDER[kind], t, alpha * 0.72, boost * 0.5);
    if (hn && OVERLAY[kind]) {
      A.draw(ctx, name, t, alpha, boost);
      global.HejiA.hifi.draw(ctx, hn, t, alpha, boost);
      return;
    }
    if (hn) { global.HejiA.hifi.draw(ctx, hn, t, alpha, boost); return; }
    A.draw(ctx, name, t, alpha, boost);
  }

  /* ── [V3-C] drawStorm 整体替换（原实现 4 行主体+闪击循环全部删除）──
   * 仅走 S11V3 金线闪电（内含三闪时点 21.567/21.95/22.3）；显式 return。
   * 旧 storm/flash1/2/3 资产零调用 —— 无原闪电二次叠画。
   * 模块缺失时兜底为不绘制任何闪电（纯黑底），绝不回退旧蓝色资产；
   * 回滚方案见 v3-patch-notes.md。 */
  function drawStorm(ctx, t, alpha, boost, flashes) {
    if (global.HejiA.S11V3 && typeof global.HejiA.S11V3.drawStormV3 === 'function') {
      global.HejiA.S11V3.drawStormV3(ctx, t, alpha, boost, flashes);
      return;
    }
  }

  /* 兼容旧接口: scenes[kind](ctx,t,alpha,u,flashes) */
  var api = {};
  Object.keys(MAP).forEach(function (kind) {
    api[kind] = function (ctx, t, alpha, u, flashes) {
      var boost = global.HejiA.scene ? global.HejiA.scene.beatPulse(t) : 0;
      if (kind === 'storm') drawStorm(ctx, t, alpha, boost, flashes);
      else drawKind(ctx, kind, t, alpha, boost);
    };
  });
  api.wheatfield = function (ctx, t, alpha) { A.draw(ctx, 'wheatfield', t, alpha, 0); };
  api.anchors = null;   // 锚点改由 assets.anchor 提供

  global.HejiA.scenes = api;
  global.HejiA.sceneMap = MAP;
})(typeof window !== 'undefined' ? window : globalThis);
