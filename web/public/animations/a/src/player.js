/* 禾集 A · 播放器：音频主时钟 + 控制条 + 边界处理。
 * - audio-original.m4a 原速完整音轨（24.357506s），currentTime 唯一主时间
 * - 视频时长 24.366s：audio ended 后墙钟补足 ~8.5ms，画面保持/自然静音
 * - 暂停/seek/重播/后台切换：全部以绝对时间重建，无累积误差 */
(function (global) {
  'use strict';
  var C = global.HejiA.core, S = global.HejiA.storyboard, scene = global.HejiA.scene;

  var CSS = '*{box-sizing:border-box}html,body{margin:0;height:100%;background:#000;color:#e8dfd2;' +
    'font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,sans-serif}' +
    '.hp{display:flex;flex-direction:column;height:100%;overflow:hidden}' +
    '.hp-stage{position:relative;flex:1 1 auto;min-height:180px;background:#000;display:flex;align-items:center;justify-content:center}' +
    '.hp-stage canvas{display:block;width:100%;height:100%;object-fit:contain}' +
    '.hp-bar{flex:0 0 auto;background:#111;border-top:1px solid #2a2419;padding:10px 14px 12px;display:flex;flex-direction:column;gap:8px}' +
    '.hp-row{display:flex;align-items:center;gap:10px;flex-wrap:wrap}' +
    '.hp-btn{appearance:none;border:1px solid #3a3222;background:#1c1812;color:#f4d9a0;border-radius:6px;padding:6px 14px;font-size:13px;cursor:pointer;min-height:32px}' +
    '.hp-btn:active{background:#2a2418}' +
    '.hp-time{font-variant-numeric:tabular-nums;font-size:12px;color:#cfc6b8;min-width:120px;text-align:center}' +
    '.hp-title{font-size:13px;font-weight:600;letter-spacing:.04em;color:#f4d9a0}' +
    '.hp-note{font-size:11px;color:#8f887e;margin-left:auto}' +
    '.hp-seek{width:100%;accent-color:#c49a52;height:22px;cursor:pointer}' +
    '.hp-state{font-size:11px;color:#8f887e;display:flex;gap:14px;flex-wrap:wrap}' +
    '@media(max-width:520px){.hp-note{display:none}.hp-bar{padding:8px 10px}}';

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }

  function createPlayer(opts) {
    var root = opts.root || document.getElementById('app');
    root.innerHTML = '';
    var style = document.createElement('style');
    style.textContent = CSS;
    document.head.appendChild(style);

    var wrap = el('div', 'hp');
    var stage = el('div', 'hp-stage');
    var canvas = document.createElement('canvas');
    stage.appendChild(canvas);
    var bar = el('div', 'hp-bar');
    var row = el('div', 'hp-row');
    var btnPlay = el('button', 'hp-btn', '播放');
    var btnReplay = el('button', 'hp-btn', '重播');
    var timeEl = el('div', 'hp-time', '0.000 / ' + S.DURATION.toFixed(3) + 's');
    var titleEl = el('div', 'hp-title', opts.title || '禾集 A · 24.366s 原速全长');
    var noteEl = el('div', 'hp-note', '原速完整音轨 · audio.currentTime 主时钟');
    row.appendChild(btnPlay); row.appendChild(btnReplay); row.appendChild(timeEl);
    row.appendChild(titleEl); row.appendChild(noteEl);
    var seek = document.createElement('input');
    seek.type = 'range'; seek.className = 'hp-seek';
    seek.min = '0'; seek.max = String(S.DURATION); seek.step = '0.001'; seek.value = '0';
    var state = el('div', 'hp-state');
    var clockEl = el('span', '', '时钟: --');
    var fpsEl = el('span', '', 'FPS: --');
    var shotEl = el('span', '', '镜头: --');
    var audioStateEl = el('span', '', '音频: 加载中');
    state.appendChild(clockEl); state.appendChild(fpsEl); state.appendChild(shotEl); state.appendChild(audioStateEl);
    bar.appendChild(row); bar.appendChild(seek); bar.appendChild(state);
    wrap.appendChild(stage); wrap.appendChild(bar);
    root.appendChild(wrap);

    // 授权原速音轨（独立 AAC/M4A 文件，未加速未裁剪）
    var audio = new Audio();
    audio.preload = 'auto';
    audio.src = opts.audioSrc || 'audio-original.m4a';
    var audioReady = false, audioFailed = false;
    audio.addEventListener('canplaythrough', function () { audioReady = true; audioStateEl.textContent = '音频: 就绪 ' + (audio.duration || 0).toFixed(3) + 's'; });
    audio.addEventListener('error', function () { audioFailed = true; audioStateEl.textContent = '音频: 不可用（静音墙钟模式）'; });

    var view = { w: 1280, h: 720, dpr: 1 };
    var ctx = null;
    function measure() {
      var r = stage.getBoundingClientRect();
      view.w = Math.max(320, Math.round(r.width || 1280));
      view.h = Math.max(180, Math.round(r.height || 720));
      view.dpr = Math.min(global.devicePixelRatio || 1, 2);
      // 16:9 letterbox
      var scale = Math.min(view.w / 1280, view.h / 720);
      var cw = Math.round(1280 * scale), ch = Math.round(720 * scale);
      canvas.style.width = cw + 'px'; canvas.style.height = ch + 'px';
      var pw = Math.max(1, Math.round(cw * view.dpr)), ph = Math.max(1, Math.round(ch * view.dpr));
      if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; }
      ctx = canvas.getContext('2d');
    }

    var frameCount = 0, fpsStart = 0, lastFps = 0;
    function draw(t) {
      if (!ctx) measure();
      ctx.setTransform(canvas.width / 1280, 0, 0, canvas.height / 720, 0, 0);
      scene.render(ctx, t);
      if (document.activeElement !== seek) seek.value = t.toFixed(3);
      timeEl.textContent = t.toFixed(3) + ' / ' + S.DURATION.toFixed(3) + 's';
      clockEl.textContent = '时钟: ' + timeline.clockSource;
      shotEl.textContent = '镜头: ' + S.shotAt(t).id;
      frameCount++;
      var now = performance.now();
      if (!fpsStart) fpsStart = now;
      if (now - fpsStart >= 500) {
        lastFps = Math.round(frameCount * 1000 / (now - fpsStart));
        fpsEl.textContent = 'FPS: ' + lastFps;
        frameCount = 0; fpsStart = now;
      }
    }

    var timeline = new C.Timeline({
      duration: S.DURATION,
      audioDuration: S.AUDIO_DURATION,
      getAudio: function () { return audioFailed ? null : audio; },
      onUpdate: draw,
      onState: function (tl) {
        btnPlay.textContent = tl.playing ? '暂停' : (tl.ended ? '重播' : '播放');
      }
    });

    var userStarted = false;
    btnPlay.addEventListener('click', function () {
      userStarted = true;
      if (timeline.playing) timeline.pause();
      else if (timeline.ended) timeline.replay();
      else timeline.play();
    });
    btnReplay.addEventListener('click', function () { userStarted = true; timeline.replay(); });
    seek.addEventListener('input', function () { timeline.seek(parseFloat(seek.value)); });
    // 点击画面播放/暂停（WebView 友好，首个手势解锁音频）
    stage.addEventListener('click', function () {
      userStarted = true;
      if (timeline.playing) timeline.pause();
      else if (timeline.ended) timeline.replay();
      else timeline.play();
    });

    // 后台/前台切换：隐藏时暂停音频防漂移，回前台按音频 currentTime 重对齐
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        if (timeline.playing) { timeline.pause(); timeline._resumeOnVisible = true; }
      } else if (timeline._resumeOnVisible) {
        timeline._resumeOnVisible = false;
        timeline.play();
      }
    });
    // 音频意外停顿（如系统打断）时同步视觉状态
    audio.addEventListener('pause', function () {
      if (timeline.playing && !audio.ended && timeline.clockSource === 'audio') timeline.pause();
    });

    window.addEventListener('resize', function () { measure(); draw(timeline.time); });
    window.addEventListener('orientationchange', function () { measure(); draw(timeline.time); });
    measure();
    timeline.seek(0);

    global.__hejiA = {
      timeline: timeline, audio: audio, render: draw, measure: measure,
      seek: function (t) { timeline.seek(t); },
      play: function () { userStarted = true; timeline.play(); },
      pause: function () { timeline.pause(); },
      replay: function () { userStarted = true; timeline.replay(); },
      state: function () {
        return {
          time: timeline.time, playing: timeline.playing, ended: timeline.ended,
          duration: timeline.duration, audioDuration: S.AUDIO_DURATION,
          audioTime: audio.currentTime, audioEnded: audio.ended, audioReady: audioReady,
          audioFailed: audioFailed, clock: timeline.clockSource, fps: lastFps,
          shot: S.shotAt(timeline.time).id, userStarted: userStarted
        };
      }
    };
    return global.__hejiA;
  }

  global.HejiA.player = { createPlayer: createPlayer };
})(window);
