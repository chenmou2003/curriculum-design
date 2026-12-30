/* 播放控制：画布自适应、播放/暂停、重播、拖动、镜头号显示、静音。
 * 适配本地浏览器与 Android WebView；所有状态都由绝对时间决定，可任意 seek。 */
(function (global) {
  'use strict';
  var H = global.Heji, U = H.util;

  function fmt(t) {
    var m = Math.floor(t / 60), s = t - m * 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s.toFixed(2);
  }

  function create(opts) {
    var canvas = opts.canvas, audio = opts.audio, dur = H.storyboard.duration;
    var ctx = canvas.getContext('2d');
    var btnPlay = opts.btnPlay, btnReplay = opts.btnReplay, bar = opts.seek,
      lblTime = opts.time, lblShot = opts.shot, lblState = opts.state;

    function draw(t) {
      var sh = H.renderer.render(ctx, t);
      lblShot.textContent = '镜头 ' + sh.n + ' / ' + H.storyboard.shots.length + ' · ' + (sh.o.sz || '') + ' · ' + sh.set;
      lblTime.textContent = fmt(t) + ' / ' + fmt(dur);
      if (document.activeElement !== bar) bar.value = String(Math.round(t * 1000));
    }

    var tl = new H.Timeline({
      duration: dur, audio: audio,
      onUpdate: function (t) { draw(t); },
      onState: function (tl2) {
        btnPlay.textContent = tl2.playing ? '暂停' : (tl2.ended ? '重播' : '播放');
        lblState.textContent = (tl2.playing ? '播放中' : (tl2.ended ? '已结束（保持末帧）' : '已暂停')) +
          ' · 时钟=' + (tl2.clock === 'audio' ? 'audio.currentTime'
            : (tl2.clock === 'seek' ? '音频定位中（画面按墙钟继续）' : '墙钟静音回退'));
      }
    });

    btnPlay.addEventListener('click', function () {
      if (tl.playing) tl.pause(); else tl.play();
    });
    btnReplay.addEventListener('click', function () { tl.replay(); });
    bar.max = String(Math.round(dur * 1000));
    bar.addEventListener('input', function () { tl.seek(Number(bar.value) / 1000); });
    if (opts.btnMute) {
      opts.btnMute.addEventListener('click', function () {
        audio.muted = !audio.muted;
        opts.btnMute.textContent = audio.muted ? '取消静音' : '静音';
      });
    }
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden && tl.playing) draw(tl._sample());
    });
    canvas.addEventListener('click', function () { if (tl.playing) tl.pause(); else tl.play(); });

    draw(0);
    return { timeline: tl, draw: draw, canvas: canvas };
  }

  H.player = { create: create };
})(typeof window !== 'undefined' ? window : globalThis);
