/* 禾集 A · 核心：绝对时间工具 + 音频主时钟 Timeline。
 * render(t) 是 t 的纯函数，不累积帧间误差。
 * 音频存在且可播时，唯一时间来源 = audio.currentTime；
 * 音频 ended（AAC 24.357506s）后以墙钟补足尾段至 24.366s（画面保持，自然静音）。 */
(function (global) {
  'use strict';

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smoothstep(a, b, x) {
    if (b <= a) return x >= b ? 1 : 0;
    var t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function easeOutCubic(t) { t = clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); }
  function easeInOutCubic(t) {
    t = clamp(t, 0, 1);
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }
  function easeOutQuint(t) { t = clamp(t, 0, 1); return 1 - Math.pow(1 - t, 5); }

  /* Timeline：主时钟 audio.currentTime；无音频/未就绪时 performance.now 单调采样。
   * 结束边界：有音频时 audio.ended 触发尾段墙钟延伸（duration - audio.duration ≈ 8.5ms），
   * 延伸至 duration 后 ended=true 并冻结最后画面。 */
  function Timeline(opts) {
    this.duration = opts.duration;
    this.audioDuration = opts.audioDuration || opts.duration;
    this.onUpdate = opts.onUpdate || function () {};
    this.onState = opts.onState || function () {};
    this.getAudio = opts.getAudio || function () { return null; };
    this.time = 0;
    this.playing = false;
    this.ended = false;
    this.clockSource = 'wall';
    this._origin = 0;
    this._startedAt = 0;
    this._tailBase = 0;   // audio ended 时刻对应的墙钟基准
    this._raf = 0;
    this._now = (global.performance && global.performance.now)
      ? function () { return global.performance.now(); }
      : function () { return Date.now(); };
    this._tick = this._tick.bind(this);
  }

  Timeline.prototype._audioReady = function () {
    var a = this.getAudio();
    // 只要求已绑定 src：seek 到末尾后部分内核会把 readyState 降回 1，
    // 若以 readyState>=2 为门槛会导致重播/跳转后音频永久失联。
    return (a && a.src) ? a : null;
  };

  Timeline.prototype._sample = function () {
    var a = this._audioReady();
    var t;
    /* 音频真正可作主时钟的条件: 在播/未结束/未处于 seek 且已有数据。
     * 长播放后部分内核会卡在 seeking 状态(currentTime 归 0), 此时不能把 0 当时间,
     * 退到以 _origin 为基准的墙钟继续走, 待音频恢复后自动回到音频主时钟。 */
    var live = !!(a && this.playing && !a.paused && !a.ended && !a.seeking && a.readyState >= 2);
    if (live) {
      this.clockSource = 'audio';
      t = a.currentTime;
      this._origin = t;
      this._startedAt = this._now();
      this._tailBase = 0;
    } else if (a && this.playing && a.ended && this.duration > this.audioDuration) {
      // AAC 比视频短 ~8.5ms：自然静音，画面按墙钟走完最后一小段
      this.clockSource = 'audio-tail';
      if (!this._tailBase) { this._tailBase = this._now(); this._origin = this.audioDuration; }
      t = this._origin + (this._now() - this._tailBase) / 1000;
    } else {
      this.clockSource = !a ? 'wall' : (a.seeking ? 'audio-seek' : 'audio-held');
      t = this.playing ? this._origin + (this._now() - this._startedAt) / 1000 : this.time;
    }
    t = clamp(t, 0, this.duration);
    this.time = t;
    if (this.playing && t >= this.duration) {
      this.playing = false;
      this.ended = true;
      if (this._raf) global.cancelAnimationFrame(this._raf);
      this._raf = 0;
      this.onState(this);
    }
    return t;
  };

  Timeline.prototype._tick = function () {
    if (!this.playing) return;
    this._sample();
    this.onUpdate(this.time, this);
    if (this.playing) this._raf = global.requestAnimationFrame(this._tick);
  };

  Timeline.prototype.play = function () {
    if (this.playing) return;
    if (this.ended || this.time >= this.duration) { this.time = 0; this.ended = false; }
    this._origin = this.time;
    this._startedAt = this._now();
    this._tailBase = 0;
    this.playing = true;
    var a = this._audioReady();
    if (a) {
      if (this.time >= this.audioDuration) {
        // 从尾段静音区播放：音频置末尾（ended），画面走墙钟尾段
        try { a.currentTime = this.audioDuration; } catch (e) {}
        this._tailBase = this._now();
        this._origin = this.time;
      } else {
        this._startAudio(a, this.time);
      }
    }
    this.onState(this);
    this._raf = global.requestAnimationFrame(this._tick);
  };

  Timeline.prototype.pause = function () {
    if (!this.playing) return;
    this._cancelPending();
    this.time = this._sample();
    this.playing = false;
    var a = this._audioReady();
    if (a && !a.paused) { try { a.pause(); } catch (e) {} }
    if (this._raf) global.cancelAnimationFrame(this._raf);
    this._raf = 0;
    this.onState(this);
    this.onUpdate(this.time, this);
  };

  /* 音频启动序列（可取消）：必须等 pending seek 完成（seeked）再 play()，
   * Chrome 会静默吞掉 seeking 期间的 play()。每次 seek/play 先取消上一序列。 */
  Timeline.prototype._cancelPending = function () {
    var p = this._pending;
    if (!p) return;
    this._pending = null;
    if (p.onSeeked) p.a.removeEventListener('seeked', p.onSeeked);
    if (p.timer) clearTimeout(p.timer);
  };

  Timeline.prototype._startAudio = function (a, target) {
    this._cancelPending();
    var self = this;
    var pending = { a: a, onSeeked: null, timer: 0 };
    this._pending = pending;
    function go() {
      if (self._pending !== pending || !self.playing) return;
      if (a.seeking) { wait(); return; } // 仍在 seek：继续等，绝不在 seeking 中 play
      self._pending = null;
      if (Math.abs(a.currentTime - target) > 0.05) {
        try { a.currentTime = target; } catch (e) {}
        if (a.seeking) { self._pending = pending; wait(); return; }
      }
      var pr = a.play();
      if (pr && pr.catch) pr.catch(function () {});
    }
    function wait() {
      pending.onSeeked = function () {
        a.removeEventListener('seeked', pending.onSeeked);
        pending.onSeeked = null;
        if (pending.timer) { clearTimeout(pending.timer); pending.timer = 0; }
        go();
      };
      a.addEventListener('seeked', pending.onSeeked);
      pending.timer = setTimeout(function () {
        pending.timer = 0;
        if (pending.onSeeked) { a.removeEventListener('seeked', pending.onSeeked); pending.onSeeked = null; }
        go(); // 兜底：seek 事件丢失时重查状态（仍 seeking 则再等）
      }, 300);
    }
    if (a.seeking) wait(); else go();
  };

  Timeline.prototype.seek = function (t) {
    t = clamp(Number(t) || 0, 0, this.duration);
    /* 音轨后 ≤8.5ms 的静音尾段等同终帧：直接落到 duration 并置 ended，
     * 避免 seek 到 24.36 后靠墙钟补 6ms 造成的偶发边界抖动。 */
    if (t > this.audioDuration) { t = this.duration; }
    this.time = t;
    this.ended = t >= this.duration;
    this._origin = t;
    this._startedAt = this._now();
    this._tailBase = 0;
    this._cancelPending();
    var a = this._audioReady();
    if (a) {
      var at = Math.min(t, this.audioDuration);
      if (t >= this.audioDuration) { try { a.pause(); } catch (e) {} }
      if (Math.abs(a.currentTime - at) > 1e-4 || a.ended) {
        try { a.currentTime = at; } catch (e) {}
      }
      if (this.playing && t < this.audioDuration) this._startAudio(a, at);
      if (this.playing && t >= this.audioDuration) this._tailBase = this._now();
    }
    this.onState(this);
    this.onUpdate(this.time, this);
    if (this.playing && !this._raf) this._raf = global.requestAnimationFrame(this._tick);
    if (!this.playing && this._raf) { global.cancelAnimationFrame(this._raf); this._raf = 0; }
  };

  Timeline.prototype.replay = function () {
    this.ended = false;
    this.seek(0);
    this.play();
  };

  Timeline.prototype.destroy = function () {
    this._cancelPending();
    if (this._raf) global.cancelAnimationFrame(this._raf);
    this._raf = 0;
    this.playing = false;
    var a = this._audioReady();
    if (a) { try { a.pause(); } catch (e) {} }
  };

  global.HejiA = global.HejiA || {};
  global.HejiA.core = {
    clamp: clamp, lerp: lerp, smoothstep: smoothstep,
    easeOutCubic: easeOutCubic, easeInOutCubic: easeInOutCubic, easeOutQuint: easeOutQuint,
    Timeline: Timeline
  };
})(typeof window !== 'undefined' ? window : globalThis);
