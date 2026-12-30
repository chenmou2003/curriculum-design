import { animations } from './animationCatalog.js';
const loaded = new Map();
let focus = null;
let nativeSuspended=false;
if(typeof window!=='undefined'){
  window.addEventListener('heji:nativepause',()=>{nativeSuspended=true});
  window.addEventListener('heji:nativeresume',()=>{nativeSuspended=false});
}
export const canPlayMedia=()=>!nativeSuspended&&!document.hidden;
export function claimMedia(owner, revoke) {
  if (focus?.owner !== owner) { const previous = focus; focus = { owner, revoke }; previous?.revoke(); }
}
export function releaseMedia(owner) { if (focus?.owner === owner) focus = null; }
export function ownsMedia(owner) { return focus?.owner === owner; }
const url = (asset, path) => new URL('animations/' + asset.key + '/' + path, document.baseURI).href;
function script(src) {
  if (!loaded.has(src)) {
    const p = new Promise((resolve, reject) => {
      const el = document.createElement('script');
      el.src = src; el.onload = resolve;
      el.onerror = () => { el.remove(); reject(new Error('动画资源读取失败')); };
      document.head.append(el);
    });
    loaded.set(src, p);
    p.catch(() => loaded.delete(src));
  }
  return loaded.get(src);
}
async function renderer(asset, host, waitForActive, mayLoad) {
  for (const path of asset.scripts) {
    do { if(!await waitForActive())return null; } while(!mayLoad());
    await script(url(asset, path));
  }
  do { if(!await waitForActive())return null; } while(!mayLoad());
  if (asset.key === 'b') {
    const stage = window.HejiB.scene.build(host);
    return t => stage.update(window.HejiB.timeline.stateAt(t));
  }
  const canvas = document.createElement('canvas');
  canvas.width = 1280; canvas.height = 720; host.append(canvas);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw Error('无法初始化动画画布');
  if (asset.key === 'a') return t => { ctx.setTransform(1,0,0,1,0,0); window.HejiA.scene.render(ctx, t); };
  const r = window.Heji.renderer;
  canvas.width = r.W; canvas.height = r.H;
  return t => r.render(ctx, t);
}
export function coveredPlayback(played, duration, seeked) {
  return !seeked && Number.isFinite(duration) && played.length === 1 &&
    played.start(0) <= 0.08 && played.end(0) >= duration - 0.12;
}
export function createAnimation(id, host, { autoplay = true, reward = false, onState = () => {}, onComplete = () => {} } = {}) {
  const asset = animations[id];
  let alive = true, raf = 0, draw, failed = false, seeked = false, complete = false, active = true;
  const owner = {};
  let wantsPlayback=autoplay, replayRequested=false, attempt=0;
  let teaIdle=null,teaWarmDisabled=false,teaIdleGeneration=0;
  function cancelTeaIdle(){teaIdleGeneration++;if(teaIdle!==null){window.cancelIdleCallback?.(teaIdle);teaIdle=null;}}
  function mayWarmTea(){return asset.key==='a'&&alive&&active&&!failed&&!teaWarmDisabled&&wantsPlayback&&canPlayMedia()&&ownsMedia(owner)&&!audio.paused&&audio.currentTime>=7.5&&audio.currentTime<16.6&&!window.HejiA?.teaSemanticOff&&!window.HejiA?.hifiOff&&window.HejiA?.teaS08Adapter?.status?.()?.active!==false;}
  function scheduleTeaWarm(){
    const tea=window.HejiA?.teaSemantic;
    if(teaIdle!==null||!mayWarmTea()||typeof window.requestIdleCallback!=='function'||typeof window.cancelIdleCallback!=='function'||typeof tea?.warmStep!=='function'||typeof tea?.warmReady!=='function'||tea.warmReady())return;
    const generation=++teaIdleGeneration;
    try{teaIdle=window.requestIdleCallback(deadline=>{
      if(generation!==teaIdleGeneration)return;
      teaIdle=null; if(!mayWarmTea())return;
      try{for(let i=0;i<8&&deadline.timeRemaining()>3;i++){if(tea.warmStep(1))break;}}catch{teaWarmDisabled=true;tea.resetPartial?.();}
      // No recursive idle scheduling, timeout or eager first frame. The next
      // actual audio-driven RAF may request another bounded slice if still active.
    });}catch{teaWarmDisabled=true;teaIdle=null;}
  }
  // S05 vector-generated static surfaces. Pre-warm only while the active A
  // ad's original audio is playing, not during startup, feed neighbours, or paused.
  let grapeIdle=null,grapeGeneration=0,grapeWarmDisabled=false;
  function cancelGrapeIdle(){grapeGeneration++;if(grapeIdle!==null){window.cancelIdleCallback?.(grapeIdle);grapeIdle=null;}}
  function mayWarmGrapes(){return asset.key==='a'&&alive&&active&&!failed&&!grapeWarmDisabled&&wantsPlayback&&canPlayMedia()&&ownsMedia(owner)&&!audio.paused&&audio.currentTime>=2.5&&audio.currentTime<14.35&&!window.HejiGrapePerfOff&&!window.HejiA?.grapesV3Off&&!window.HejiA?.hifiOff;}
  function scheduleGrapeWarm(){
    const grape=window.GrapesS05V3;
    if(grapeIdle!==null||!mayWarmGrapes()||typeof window.requestIdleCallback!=='function'||typeof window.cancelIdleCallback!=='function'||typeof grape?.warmStep!=='function'||typeof grape?.warmReady!=='function'||grape.warmReady())return;
    const generation=++grapeGeneration;
    try{grapeIdle=window.requestIdleCallback(deadline=>{
      if(generation!==grapeGeneration)return;grapeIdle=null;if(!mayWarmGrapes())return;
      try{for(let i=0;i<2&&deadline.timeRemaining()>4;i++){if(grape.warmStep(1))break;}}
      catch{grapeWarmDisabled=true;grape.clearCache?.();}
    });}catch{grapeWarmDisabled=true;grapeIdle=null;}
  }
  const loadWaiters=new Set();
  function waitForActive(){
    if(!alive)return Promise.resolve(false);
    if(active)return Promise.resolve(true);
    return new Promise(resolve=>loadWaiters.add(resolve));
  }
  function releaseLoadWaiters(value){for(const resolve of loadWaiters)resolve(value);loadWaiters.clear();}
  const audio = new Audio();
  audio.preload = 'auto'; audio.src = url(asset, 'audio/source.m4a'); audio.playbackRate = 1;
  let state = { status:'loading', duration: asset.duration, time: 0 };
  function notify(next) { if (!alive) return; state = {...state, ...next}; onState(state); }
  function stopFrame() { if (raf) cancelAnimationFrame(raf); raf = 0; }
  function pauseInternal() { ++attempt; cancelTeaIdle(); cancelGrapeIdle(); audio.pause(); stopFrame(); releaseMedia(owner); }
  function fail(message) { if(!alive)return; failed = true; wantsPlayback=false; pauseInternal(); notify({status:'error', message}); }
  function render(t) { try { draw?.(Math.min(asset.duration, Math.max(0, t))); } catch(e) { fail('动画渲染失败：'+e.message); } }
  let lastNotify = -1;
  function loop() {
    raf = 0;
    if (!alive || failed || audio.paused || !active) return;
    render(audio.currentTime);
    if(!failed){scheduleTeaWarm();scheduleGrapeWarm();}
    if (Math.abs(audio.currentTime-lastNotify) >= 0.1) { lastNotify = audio.currentTime; notify({status:'playing', time:audio.currentTime}); }
    if (!failed) raf = requestAnimationFrame(loop);
  }
  async function resumePlayback() {
    if (!alive || !draw || !active || failed || !wantsPlayback || !canPlayMedia() || (audio.ended&&!replayRequested)) return;
    if(ownsMedia(owner)&&!audio.paused)return;
    claimMedia(owner, pauseInternal);
    const ticket=++attempt;
    try { await audio.play(); if(ticket===attempt&&(!alive||!active||!wantsPlayback||!canPlayMedia())) pauseInternal(); }
    catch(e) { if(ticket!==attempt||!alive)return; wantsPlayback=false; releaseMedia(owner); notify({status:'blocked', message:'点击播放以继续'}); }
  }
  function play() {
    if(!alive||!draw||!active||failed)return;
    wantsPlayback=true;
    if(audio.ended){replayRequested=true;complete=false;seeked=false;audio.currentTime=0;}
    return resumePlayback();
  }
  function onPause() { if(!audio.paused)return; cancelTeaIdle(); cancelGrapeIdle(); stopFrame(); if (!failed && !audio.ended) notify({status:'paused', time:audio.currentTime}); releaseMedia(owner); }
  function onPlaying() {
    if (!canPlayMedia() || !active || failed || !wantsPlayback || focus?.owner !== owner) { pauseInternal(); return; }
    replayRequested=false; notify({status:'playing',time:audio.currentTime}); stopFrame(); raf = requestAnimationFrame(loop);
  }
  function onEnded() {
    cancelTeaIdle();cancelGrapeIdle();stopFrame(); releaseMedia(owner);
    const natural = coveredPlayback(audio.played, audio.duration, seeked) &&
      Math.abs(audio.duration - asset.duration) < 0.15;
    if (failed || !alive) return;
    wantsPlayback=false; replayRequested=false;
    const foreground=active&&canPlayMedia();
    // An ended event delivered after suspension must never grant a reward,
    // but still expose a replay control instead of leaving a stale pause UI.
    if(foreground)render(natural ? asset.duration : audio.currentTime);
    if(failed)return;
    notify({status:'ended', time: asset.duration, rewardEligible:foreground&&natural});
    if (foreground && !complete && (!reward || natural)) { complete = true; onComplete({natural}); }
  }
  function onSeek() { if (audio.currentTime > .12) seeked = true; if(active)render(audio.currentTime); notify({time:audio.currentTime}); }
  function validate() { if (Math.abs(audio.duration - asset.duration) > 0.15) fail('原声音轨时长校验不通过'); }
  const listeners = {pause:onPause, playing:onPlaying, ended:onEnded, seeking:onSeek, loadedmetadata:validate,
    error:()=>fail('原声音轨读取失败'), waiting:()=>{if(active&&wantsPlayback&&!audio.paused)notify({status:'buffering'})}};
  Object.entries(listeners).forEach(([name, fn])=>audio.addEventListener(name,fn));
  const suspend=()=>pauseInternal();
  const resume=()=>resumePlayback();
  const hide=()=>document.hidden?suspend():resume();
  document.addEventListener('visibilitychange',hide);
  window.addEventListener('heji:nativepause',suspend);
  window.addEventListener('heji:nativeresume',resume);
  renderer(asset, host, waitForActive, ()=>alive&&active).then(fn => {
    if (!alive || !fn) return;
    draw=fn; render(0);
    if (!failed) { notify({status:'ready'}); resumePlayback(); }
  }).catch(e => fail(e.message));
  return {
    play, pause(){wantsPlayback=false;replayRequested=false;pauseInternal();},
    setActive(v) {
      if(!alive||active===v)return; active=v;
      audio.preload=v?'auto':'none';
      if(!v)pauseInternal();
      else {releaseLoadWaiters(true);resumePlayback();}
    },
    restart() { if (!alive || !active || !draw || failed) return; pauseInternal(); complete=false; seeked=false; replayRequested=true; audio.currentTime=0; render(0); play(); },
    seek(t) { if (!active || reward || !draw || failed || !Number.isFinite(audio.duration)) return; seeked=true; audio.currentTime=Math.max(0,Math.min(t,audio.duration)); },
    destroy() {
      if(!alive)return;
      alive=false; wantsPlayback=false; releaseLoadWaiters(false); pauseInternal();
      Object.entries(listeners).forEach(([name, fn])=>audio.removeEventListener(name,fn));
      document.removeEventListener('visibilitychange',hide); window.removeEventListener('heji:nativepause',suspend);window.removeEventListener('heji:nativeresume',resume);
      audio.removeAttribute('src'); audio.load(); host.replaceChildren();
    }
  };
}
