/* B 正式参考版（凯迪拉克 11–21s → 禾集金线 10s）· 绝对时间轴
 * 纯函数 stateAt(t)：由绝对播放时间直接算出全部帧参数，不累积帧间误差。
 * 分段/卡点全部来自 FFmpeg 实测（docs/storyboard.md）。
 * 挂载 globalThis.HejiB.timeline；Node 下可 require 复用测试。
 */
(function (root) {
  'use strict';

  var DURATION = 10;

  var SEGMENTS = [
    { id: 'grid',    start: 0.00, end: 1.35, label: '对称分格徽标展开' },
    { id: 'arch',    start: 1.35, end: 3.10, label: '拱形延展→V形→压缩' },
    { id: 'embrace', start: 3.10, end: 5.35, label: '桂枝环抱→宽幅定格' },
    { id: 'dark',    start: 5.35, end: 6.25, label: '暗场微弱轮廓' },
    { id: 'sweep',   start: 6.25, end: 8.35, label: '左上至右下扫光' },
    { id: 'logo',    start: 8.35, end: 9.31, label: '禾集字标逐笔生成' },
    { id: 'hold',    start: 9.31, end: 10.0, label: '终点定格' }
  ];

  // 实测音轨 onset（output_t 秒）
  var BEATS = [0.25, 0.42, 0.65, 0.85, 1.09, 1.48, 1.69, 2.10, 2.31,
    2.96, 3.16, 6.27, 6.76, 7.76, 8.03, 8.20, 8.35, 8.62, 8.87, 9.11, 9.31, 9.93];

  var GEO = {
    W: 1600, H: 900,
    cx: 800, cy: 470,
    gridHalf: 250,       // 3×3 分格区半边长
    wreathRx: 500, wreathRy: 340,
    wideHalfW: 360, wideHalfH: 130,
    logoCy: 450,
    N: 96                // 外轮廓统一采样点数（同拓扑插值）
  };

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function clamp01(v) { return clamp(v, 0, 1); }
  function seg(t, a, b) { return clamp01((t - a) / (b - a)); }
  function lerp(a, b, x) { return a + (b - a) * x; }
  function eoC(x) { return 1 - Math.pow(1 - x, 3); }
  function eioC(x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function eioS(x) { return -(Math.cos(Math.PI * x) - 1) / 2; }

  // 卡点脉冲：每个 onset 后 0.22s 内指数衰减，用于高光呼吸
  function beatPulse(t) {
    var p = 0;
    for (var i = 0; i < BEATS.length; i++) {
      var d = t - BEATS[i];
      if (d >= 0 && d < 0.22) p = Math.max(p, Math.exp(-d * 18));
    }
    return p;
  }

  // 九格物品：手工样条植物细镌（src/plants.js，ed0a101f 主轮廓+真实结构精修）
  var CELL_ITEMS = ['citrus', 'rice', 'pomegranate', 'leaf', 'sprout', 'strawberry', 'wheat', 'tomato', 'pod'];
  var ALL_ITEMS = CELL_ITEMS.concat(['tomatoSlice']);

  function stateAt(time) {
    var t;
    if (typeof time !== 'number' || time !== time) t = 0;           // 非数/NaN → 0
    else t = clamp(time, 0, DURATION);                               // ±Infinity → 边界
    var s = { t: t, segment: 'hold', pulse: beatPulse(t) };
    for (var i = 0; i < SEGMENTS.length; i++) {
      if (t >= SEGMENTS[i].start && t < SEGMENTS[i].end) { s.segment = SEGMENTS[i].id; break; }
    }

    // ── 分格徽标 0–1.35 ──
    s.frameP = eoC(seg(t, 0.02, 0.24));           // 外框生长（0.25 源片已完整分格，外框即刻完整）
    s.crossP = eoC(seg(t, 0.04, 0.24));           // 十字分格（0.25 完整）
    s.cellP = [];                                  // 九格内容逐个显影（0.25 已有首格，0.9 九格齐）
    for (var c = 0; c < 9; c++) s.cellP.push(eoC(seg(t, 0.02 + c * 0.022, 0.15 + c * 0.022)));
    s.laurelP = eoC(seg(t, 0.02, 0.50));          // 外侧桂枝对弧（0.25 已成弧，0.50 满弧）
    s.ringRot = t < 1.35 ? t * 26 : 1.35 * 26;    // 外圈缓旋（参考文字环运动）
    s.gridDetail = eoC(seg(t, 0.35, 1.30));       // 纹理加密（0.35 起逐层刻深，1.30 满密度）

    // ── 拱形变形 1.35–3.10：分格框→拱顶→V 翼→压缩 ──
    s.archP = eioC(seg(t, 1.35, 1.80));           // 拱顶升起（1.48 卡点加速显影）
    s.vP = eioC(seg(t, 1.80, 2.31));              // 收拢为倒 V（2.10 卡点）
    s.vCompress = eioC(seg(t, 2.31, 3.10));       // V 压扁收束
    s.gridFade = 1 - eioS(seg(t, 2.10, 3.00));    // 九格内容渐隐（沿路径滑移）
    s.frameMorph = eioC(seg(t, 1.35, 2.31));      // 外框→拱/V 连续变形参数
    // 外轮廓同拓扑插值权重：盾→翼→拱→尖V→浅V（chevron）
    s.wingP = eioS(seg(t, 1.30, 1.45)) * (1 - eioS(seg(t, 1.50, 1.70)));
    s.mArch = eioC(seg(t, 1.43, 1.69));  // K3: 源 12.700s (t=1.69) 细长拱门峰值
    s.mV = eioC(seg(t, 1.85, 2.25));
    s.mChev = eioC(seg(t, 2.31, 2.79));  // K5: 源 13.31s (t=2.31) 浅V 压扁起点
    // K6（源七帧真实 PTS 描摹驱动 scene：14.100黑场→14.167底部小芽→14.233/250并肩大穗→14.333尖交椭圆→14.400编织闭合环）
    s.plantP = eioS(seg(t, 3.10, 3.25)) * (1 - eioS(seg(t, 3.42, 3.62)));  // 3.250 onset 高光 crest（原节拍），保持可见至环闭合后
    s.k6Rise = eoC(seg(t, 2.96, 3.333));          // 双穗独立几何生长上升（14.167→14.250 持续上升）
    s.k6Cross = eioS(seg(t, 3.25, 3.40));         // 穗尖倾角参数：首次可见交叉 3.333（scene 几何标定）
    s.reshield = eoC(seg(t, 3.40, 3.47)) * (1 - eioS(seg(t, 4.55, 5.10))); // 环抱期紧凑盾徽回归（源 14.45 环内已有完整徽体，3.400 闭合后立即承接）
    s.gridReturn = eoC(seg(t, 3.40, 3.49));      // 九格内容随盾徽回归（源 14.45–14.55 环内九格已显影，非空白）

    // ── 环抱 3.10–5.35 ──
    s.wreathGrow = eoC(seg(t, 3.41, 3.55));      // 桂枝环抱承接 K6 编织环（源 14.45 桂冠已成环；闭合后旧环先退、新环即接，避免双环重影）
    s.wreathClose = eioC(seg(t, 3.30, 3.40));     // 编织外环 3.400 闭合（源 14.400）
    s.metalP = eioS(seg(t, 3.90, 4.55));          // 线稿→金属分层显影
    s.wideMorph = eioC(seg(t, 4.55, 5.10));       // 徽体→宽幅横徽（15.55 源卡点）
    s.wreathFade = 1 - eioS(seg(t, 4.55, 5.30));  // 花环退场
    s.wideGlow = seg(t, 4.90, 5.35);              // 宽幅高光呼吸

    // ── 暗场 5.35–6.25 ──
    s.dim = eioS(seg(t, 5.35, 5.60));             // 压暗进程（仅原片暗场段；5.5 源已近黑，5.60 达底）
    s.bright = t < 2.96 ? 1 :
      t < 3.16 ? lerp(1, 0.70, eioS(seg(t, 2.96, 3.16))) :   // 萌芽段轻压暗，底线 70%
      t < 3.75 ? lerp(0.70, 1, eioS(seg(t, 3.16, 3.75))) :
      t < 5.35 ? 1 :
      t < 6.25 ? lerp(1, 0.08, s.dim) :
      t < 8.35 ? lerp(0.08, 1, eioS(seg(t, 6.25, 7.90))) : 1;

    // ── 扫光 6.25–8.35：光带中心沿左上→右下对角推进 ──
    s.sweepP = eioS(seg(t, 6.25, 8.10));
    s.sweepOn = t >= 6.25 && t < 8.60 ? 1 : 0;
    s.flash = Math.max(                            // 7.76/8.03 强卡点闪光
      t >= 7.76 && t < 8.10 ? Math.exp(-(t - 7.76) * 9) : 0,
      t >= 8.03 && t < 8.35 ? Math.exp(-(t - 8.03) * 9) * 0.9 : 0);

    // ── 字标 8.35–9.31：禾 5 笔 + 集 12 笔 逐笔 ──
    s.strokeP = [];
    var n = 17;
    for (var k = 0; k < n; k++) {
      var a = 8.35 + k * (0.90 / n);
      s.strokeP.push(eoC(seg(t, a, a + 0.10)));
    }
    s.logoGlow = eioS(seg(t, 9.11, 9.31));
    s.logoSweep = eioS(seg(t, 9.11, 9.31));       // 金光扫过字标本身，9.31 收笔定格
    s.emblemUp = eoC(seg(t, 8.30, 8.78));         // 宽徽快速缩小上移让位字标
    s.emblemFade = 1 - eioS(seg(t, 8.45, 8.95));  // 终点仅留统一字标，无徽标框/下划线/印章

    // ── 定格：9.31 后除 t/segment 外全部字段冻结 ──
    if (t >= 9.31) {
      var f = stateAt(9.31 - 1e-6);
      for (var key in f) if (key !== 't' && key !== 'segment') s[key] = f[key];
      s.pulse = 0; s.segment = 'hold';
    }
    return s;
  }

  var api = { DURATION: DURATION, SEGMENTS: SEGMENTS, BEATS: BEATS, GEO: GEO, CELL_ITEMS: CELL_ITEMS, ALL_ITEMS: ALL_ITEMS, stateAt: stateAt };
  root.HejiB = root.HejiB || {};
  root.HejiB.timeline = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
