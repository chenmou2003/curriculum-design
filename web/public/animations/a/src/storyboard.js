/* 禾集 A · 分镜表（FFmpeg 实测源片切点，原速 24.366s）。
 * 22 镜头：时间骨架与原片一致；视觉按用户 22:34 意见改为写实农业摄影构图，
 * 无贯穿圆圈/圆弧进度条；45 个音轨 onset 驱动场景线条高光。
 * 结尾 17 笔（禾5 + 集12）由前面场景真实轮廓逐笔接合成字（见 morph.js）。 */
(function (global) {
  'use strict';
  var DURATION = 24.366;          // 视频全长（与源片 format.duration 完全一致）
  var AUDIO_DURATION = 24.357506; // 原始 AAC 实测时长，末尾 ~8.5ms 保持画面/自然静音

  /* kind: 场景函数名（scenes.js）；hard: 硬切；carry: 本镜头保留的轮廓锚点数（提示） */
  var SHOTS = [
    { id: 'S01', kind: 'hands',       start: 0,      end: 3.0,    hard: false, note: '掌纹双手捧土与种子（源:掌纹捧土）' },
    { id: 'S02', kind: 'bamboo',       start: 3.0,    end: 5.333,  hard: false, note: '竹林节环与纤维（CC0竹, 替龙舌兰）' },
    { id: 'S03', kind: 'harvest',     start: 5.333,  end: 7.6,    hard: false, note: '麦穗前景+田野远景（CC0大麦穗微距, 替火山）' },
    { id: 'S04', kind: 'leafVeins',   start: 7.6,    end: 10.067, hard: false, note: '叶脉微距推近（源:绿叶脉）' },
    { id: 'S05', kind: 'grapes',  start: 10.067, end: 14.2,   hard: false, note: '葡萄藤多果实挂枝（CC0葡萄, 替白虎）' },
    { id: 'S06', kind: 'petalSpiral', start: 14.2,   end: 15.433, hard: false, note: '种伞/花瓣微距旋涡（源:种伞过渡）' },
    { id: 'S07', kind: 'dandelion',   start: 15.433, end: 16.8,   hard: false, note: '蒲公英与麦田，种子飘离（源:蒲公英）' },
    { id: 'S08', kind: 'tearows',   start: 16.8,   end: 17.833, hard: false, note: '茶园梯田垄行（CC0茶垄, 替蜂巢）' },
    { id: 'S09', kind: 'citrus',      start: 17.833, end: 19.067, hard: false, note: '柑橘园枝头多果（CC0橙树, 替峡湾）' },
    { id: 'S10', kind: 'onion',        start: 19.067, end: 20.2,   hard: false, note: '菜园紫洋葱剖面（CC0, 替玫瑰）' },
    /* 快切蒙太奇：与源片一致全部硬切 */
    { id: 'M01', kind: 'caustics',    start: 20.2,   end: 20.3,   hard: true, note: '闪回:灌溉水面波光（源:焦散）' },
    { id: 'M02', kind: 'leafVeins',   start: 20.3,   end: 20.433, hard: true, note: '闪回:叶脉' },
    { id: 'M03', kind: 'citrus',      start: 20.433, end: 20.567, hard: true, note: '闪回:柑橘园' },
    { id: 'M04', kind: 'hands',       start: 20.567, end: 20.7,   hard: true, note: '闪回:捧土' },
    { id: 'M05', kind: 'irrigation',   start: 20.7,   end: 20.8,   hard: true, note: '灌溉渠系（源:水流, 替瀑布）' },
    { id: 'M06', kind: 'strawberry',  start: 20.8,   end: 20.967, hard: true, note: '闪回:草莓微距(正确命名)' },
    { id: 'M07', kind: 'hands',       start: 20.967, end: 21.033, hard: true, note: '闪回:捧土' },
    { id: 'M08', kind: 'bamboo',       start: 21.033, end: 21.2,   hard: true, note: '闪回:竹林' },
    { id: 'M09', kind: 'harvest',     start: 21.2,   end: 21.3,   hard: true, note: '闪回:麦穗田野' },
    { id: 'M10', kind: 'wheathead',     start: 21.3,   end: 21.5,   hard: true, note: '麦穗特写+田野远景（CC0青麦, 替狮面）' },
    /* 雷暴：三次闪击卡点 21.567 / 21.95 / 22.3（音轨 onset 实测） */
    { id: 'S11', kind: 'storm',       start: 21.5,   end: 22.8,   hard: false, note: '雷雨金闪电，雨落麦田（源:雷暴）' },
    /* 收束：场景轮廓逐笔接合 → 禾5笔 → 集12笔 → 定格（无圆环、无字体替换） */
    { id: 'S12', kind: 'morph',       start: 22.8,   end: DURATION, hard: false, note: '17笔溯源成字：禾→集（源:品牌收尾）' }
  ];

  /* 音轨卡点（ffmpeg RMS onset 实测，45 个；驱动场景线条高光/闪击，不再驱动圆弧） */
  var BEATS = [0.35, 0.9, 1.4, 1.95, 2.5, 3.0, 3.55, 4.1, 4.65, 5.15, 5.7, 6.25,
    6.75, 7.3, 7.85, 8.4, 8.9, 9.45, 9.95, 10.5, 11.05, 11.6, 12.1, 12.65, 13.2,
    13.75, 14.25, 14.8, 15.35, 15.9, 16.4, 16.95, 17.45, 18.0, 18.55, 19.1, 19.6,
    20.15, 20.7, 21.2, 21.4, 21.75, 21.95, 22.3, 22.85];
  var FLASHES = [21.567, 21.95, 22.3];

  /* 17 笔时间表（规范笔顺：禾 撇横竖撇捺；集 隹8笔+木4笔）。
   * 每笔 src=来源场景真实轮廓锚点。三阶段：
   *   20.2-21.5 蒙太奇：来源轮廓以金色高亮“保留”在画面中（场景照常硬切）；
   *   21.5-22.8 雷雨：场景渐暗，17 条来源轮廓原位保留、轻微向字区聚拢（不淡出重显）；
   *   22.8-24.366 S12：按 t0→t1 逐笔迁移接合成笔画，23.614 全部成形，23.65 起完整定格≥0.7s。 */
  var STROKE_PLAN = [
    /* 禾（5笔） */
    { ch: 'HE', i: 0, name: '禾·撇',   src: ['bamboo', 'leafEdge'],      t0: 22.80, t1: 22.91 },
    { ch: 'HE', i: 1, name: '禾·横',   src: ['grapes', 'branchLine'],  t0: 22.84, t1: 22.95 },
    { ch: 'HE', i: 2, name: '禾·竖',   src: ['dandelion', 'stalk'],    t0: 22.89, t1: 23.00 },
    { ch: 'HE', i: 3, name: '禾·撇2',  src: ['leaf', 'vein'],     t0: 22.93, t1: 23.04 },
    { ch: 'HE', i: 4, name: '禾·捺',   src: ['petal', 'pappus'],    t0: 22.98, t1: 23.09 },
    /* 集（12笔，规范笔顺） */
    { ch: 'JI', i: 0,  name: '集·撇',   src: ['bamboo', 'leafTip'],      t0: 23.02, t1: 23.13 },
    { ch: 'JI', i: 1,  name: '集·竖',   src: ['dandelion', 'stem'],     t0: 23.06, t1: 23.17 },
    { ch: 'JI', i: 2,  name: '集·点',   src: ['hands', 'sprout'],       t0: 23.11, t1: 23.22 },
    { ch: 'JI', i: 3,  name: '集·横1',  src: ['grapes', 'stripe'],  t0: 23.15, t1: 23.26 },
    { ch: 'JI', i: 4,  name: '集·横2',  src: ['leaf', 'midrib'],    t0: 23.20, t1: 23.31 },
    { ch: 'JI', i: 5,  name: '集·横3',  src: ['caustics', 'stream'],      t0: 23.24, t1: 23.35 },
    { ch: 'JI', i: 6,  name: '集·竖2',  src: ['irrigation', 'fallLine'], t0: 23.28, t1: 23.39 },
    { ch: 'JI', i: 7,  name: '集·横4',  src: ['tearows', 'cellEdge'], t0: 23.33, t1: 23.44 },
    { ch: 'JI', i: 8,  name: '集·木横', src: ['harvest', 'ridge'],      t0: 23.37, t1: 23.48 },
    { ch: 'JI', i: 9,  name: '集·木竖', src: ['harvest', 'flow'],       t0: 23.42, t1: 23.53 },
    { ch: 'JI', i: 10, name: '集·木撇', src: ['onion', 'petalEdge'],     t0: 23.46, t1: 23.57 },
    { ch: 'JI', i: 11, name: '集·木捺', src: ['wheathead', 'petalRay'],   t0: 23.50, t1: 23.61 }
  ];
  var SETTLE_T = 23.62;   // 23.614 全部成形；23.65 起完整清晰定格 ≥0.7s 至 24.366
  /* 轮廓“保留”高亮窗（蒙太奇段，硬切场景中来源轮廓持续可见） */
  var KEEP_WINDOWS = {
    'bamboo':      [21.033, 21.2],
    'grapes':      [20.8, 20.967],
    'dandelion':  [15.433, 16.8],
    'petal':      [14.2, 15.433],
    'leaf':       [20.3, 20.433],
    'hands':      [20.567, 20.7],
    'caustics':   [20.2, 20.3],
    'irrigation':  [20.7, 20.8],
    'tearows':  [16.8, 17.833],
    'harvest':    [21.2, 21.3],
    'onion':       [19.9, 20.2],
    'wheathead':  [21.3, 21.5]
  };

  function shotAt(t) {
    for (var i = 0; i < SHOTS.length; i++) {
      if (t >= SHOTS[i].start && t < SHOTS[i].end) return SHOTS[i];
    }
    return SHOTS[SHOTS.length - 1];
  }

  global.HejiA.storyboard = {
    DURATION: DURATION, AUDIO_DURATION: AUDIO_DURATION,
    SHOTS: SHOTS, BEATS: BEATS, FLASHES: FLASHES,
    STROKE_PLAN: STROKE_PLAN, SETTLE_T: SETTLE_T, KEEP_WINDOWS: KEEP_WINDOWS, shotAt: shotAt
  };
})(typeof window !== 'undefined' ? window : globalThis);
