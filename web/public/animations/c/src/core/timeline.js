/* 绝对时间轴：render(t) 只依赖 t，不做帧间累加。
 * 主时钟 = 本地 audio-original.m4a 的 audio.currentTime；音频不可用时退回墙钟（静音）。
 * clock 取值：'audio'（音频主时钟）/ 'seek'（音频定位中，画面按墙钟继续） / 'wall'（音频不可用，墙钟静音回退）。 */
(function (global) {
  'use strict';
  var U = global.Heji.util;
  var SEEK_WAIT = 600;   // seek 之后等待音频完成定位的最长时间（ms）
  var DRIFT_MAX = 0.35;  // 音频与墙钟允许的最大偏差（秒），超过则视为音频未就绪

  function Timeline(opts) {
    this.duration = opts.duration;
    this.audio = opts.audio || null;
    this.onUpdate = opts.onUpdate || function () {};
    this.onState = opts.onState || function () {};
    this.time = 0;
    this.playing = false;
    this.ended = false;
    this.clock = 'wall';
    this.audioOk = false;
    this._origin = 0;
    this._startedAt = 0;
    this._raf = 0;
    this._audioWanted = false;
    this._seekAt = 0;      // 最近一次 seek 的时间戳（ms），0 表示没有未决 seek
    this._resyncAt = 0;
    this._tick = this._tick.bind(this);
    this._now = (global.performance && global.performance.now)
      ? function () { return global.performance.now(); }
      : function () { return Date.now(); };
    var self = this;
    if (this.audio) {
      this.audio.addEventListener('ended', function () {
        if (!self.playing) return;
        self.time = self.duration; self.playing = false; self.ended = true;
        if (self._raf) global.cancelAnimationFrame(self._raf);
        self._raf = 0;
        self.onState(self); self.onUpdate(self.time, self);
      });
      this.audio.addEventListener('loadedmetadata', function () { self.audioOk = true; self.onState(self); });
      // 元数据可能在本对象构造之前就已就绪（例如 preload="auto" 且脚本在页面末尾加载）
      if (this.audio.readyState >= 1) this.audioOk = true;
      this.audio.addEventListener('canplay', function () { if (!self.audioOk) { self.audioOk = true; self.onState(self); } });
      this.audio.addEventListener('seeked', function () { self._seekAt = 0; });
    }
  }

  Timeline.prototype._audioLive = function () {
    var a = this.audio;
    return !!(a && this.audioOk && this._audioWanted && !a.paused && !a.ended && a.readyState >= 2);
  };

  /* 主时钟 = audio.currentTime。
   * 若浏览器暂时无法定位音频（seek 未完成 / 不支持 Range），偏差会超过阈值：
   * 此时用墙钟继续走，避免画面跳回 0，并周期性尝试把音频重新对齐。 */
  Timeline.prototype._sample = function () {
    var now = this._now(), wall = this._origin + (now - this._startedAt) / 1000, t;
    if (this._seekAt && now - this._seekAt > SEEK_WAIT) this._seekAt = 0;
    if (this._audioLive() && !this._seekAt) {
      var at = this.audio.currentTime;
      if (Math.abs(at - wall) <= DRIFT_MAX) {
        t = at; this.clock = 'audio';
        this._origin = at; this._startedAt = now;
      } else {
        t = wall; this.clock = 'wall';
        if (!this._resyncAt || now - this._resyncAt > 500) {
          this._resyncAt = now; this._seekAt = now;
          try { this.audio.currentTime = Math.min(Math.max(0, wall), isFinite(this.audio.duration) ? this.audio.duration : wall); } catch (e) { this._seekAt = 0; }
        }
      }
    } else if (this._audioLive() && this._seekAt) {
      t = wall; this.clock = 'seek';   // 音频正在定位：画面按墙钟继续，避免跳回 0
    } else {
      t = wall; this.clock = 'wall';
    }
    if (t < 0) t = 0;
    if (t > this.duration) t = this.duration;
    this.time = t;
    return t;
  };

  Timeline.prototype._tick = function () {
    if (!this.playing) return;
    var t = this._sample();
    this.onUpdate(t, this);
    if (!this.playing) return;
    if (this.clock === 'wall' && t >= this.duration) {
      this.playing = false; this.ended = true; this._raf = 0;
      this.onState(this); this.onUpdate(this.duration, this);
      return;
    }
    this._raf = global.requestAnimationFrame(this._tick);
  };

  Timeline.prototype.play = function () {
    var self = this;
    if (this.playing) return;
    if (this.ended || this.time >= this.duration - 0.001) { this.time = 0; this.ended = false; }
    this._origin = this.time;
    this._startedAt = this._now();
    this.playing = true;
    this._audioWanted = true;
    var a = this.audio, p = null;
    if (a && this.audioOk) {
      try {
        if (Math.abs(a.currentTime - this.time) > 0.03) { a.currentTime = this.time; this._seekAt = this._now(); }
      } catch (e) {}
      try { p = a.play(); } catch (e) { p = null; }
    }
    if (p && p.catch) {
      p.catch(function () {
        // 音频被浏览器拒绝或解码失败：退回墙钟继续静音播放，不中断动画。
        self._audioWanted = false;
        self._origin = self.time; self._startedAt = self._now();
      });
    }
    this.onState(this);
    this._raf = global.requestAnimationFrame(this._tick);
  };

  Timeline.prototype.pause = function () {
    if (!this.playing) return;
    this._sample();
    this.playing = false;
    if (this._raf) global.cancelAnimationFrame(this._raf);
    this._raf = 0;
    var a = this.audio;
    if (a) { try { a.pause(); } catch (e) {} }
    this.onState(this);
    this.onUpdate(this.time, this);
  };

  Timeline.prototype.seek = function (t) {
    t = U.clamp(Number(t) || 0, 0, this.duration);
    this.time = t;
    this._origin = t;
    this._startedAt = this._now();
    this.ended = t >= this.duration;
    this._resyncAt = 0;
    var a = this.audio;
    if (a && this.audioOk) {
      this._seekAt = this._now();
      try { a.currentTime = Math.min(t, isFinite(a.duration) ? a.duration : t); } catch (e) { this._seekAt = 0; }
    }
    this.onState(this);
    this.onUpdate(this.time, this);
  };

  Timeline.prototype.replay = function () {
    this.seek(0);
    this.play();
  };

  global.Heji.Timeline = Timeline;
})(typeof window !== 'undefined' ? window : globalThis);
