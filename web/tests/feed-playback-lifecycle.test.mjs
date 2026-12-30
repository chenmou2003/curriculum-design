import test from 'node:test';
import assert from 'node:assert/strict';
import {clampFeedIndex,feedCounter,appendRecommendationSeeds,createLazyAnimationSession} from '../src/feedLifecycle.js';
import {animations,animationForSeed} from '../src/animationCatalog.js';

const tick=()=>new Promise(setImmediate);
const ranges=(...r)=>({length:r.length,start:i=>r[i][0],end:i=>r[i][1]});
test('follow shrink and empty lists use one bounded current index and truthful counter',()=>{
  assert.equal(clampFeedIndex(8,3),2);assert.equal(feedCounter(8,3),3);
  assert.equal(clampFeedIndex(8,0),0);assert.equal(feedCounter(8,0),0);
  assert.equal(clampFeedIndex(-3,8),0);assert.equal(clampFeedIndex(NaN,8),0);
});
test('brand-only recommendation append is finite unique and never collides with reserved animation seeds',()=>{
  const brands=Object.values(animations).map(a=>a.seed);
  assert.deepEqual(appendRecommendationSeeds(brands),[...brands,1,2,3]);
  assert.deepEqual(appendRecommendationSeeds([]),[1,2,3]);
  assert.deepEqual(appendRecommendationSeeds([1,brands[0],2]),[1,brands[0],2,3,4,5]);
  for(const previous of [[Math.min(...brands)-1,...brands],[Number.MAX_SAFE_INTEGER,1,...brands]]){
    const result=appendRecommendationSeeds(previous);
    assert.equal(new Set(result).size,result.length);
    assert.ok(result.slice(previous.length).every(x=>Number.isSafeInteger(x)&&!animationForSeed(x)));
  }
});
test('real lazy owner never creates inactive neighbors; covers and resumes same session; dispose once',()=>{
  let created=0,destroyed=0;const active=[];
  const session={setActive(v){active.push(v)},destroy(){destroyed++}};
  const owner=createLazyAnimationSession(()=>{created++;return session});
  owner.setActive(false);owner.setActive(false);assert.equal(created,0);
  owner.setActive(true);assert.equal(owner.current,session);assert.equal(created,1);
  owner.setActive(false);owner.setActive(true);assert.deepEqual(active,[false,true]);assert.equal(owner.current,session);
  owner.destroy();owner.destroy();owner.setActive(true);assert.equal(destroyed,1);assert.equal(created,1);assert.equal(owner.current,null);
});

async function fixture(name,{manual=false}={}){
  const win=new EventTarget();win.HejiA={scene:{render(){}}};win.HejiB={scene:{build(){return {update(){}}}},timeline:{stateAt:t=>t}};
  win.Heji={renderer:{W:1280,H:960,render(){}}};
  const doc=new EventTarget();doc.hidden=false;doc.baseURI='https://test.invalid/';
  const scripts=[],audios=[];
  doc.head={append(el){scripts.push(el);if(!manual)queueMicrotask(()=>el.onload())}};
  doc.createElement=type=>type==='canvas'?{getContext:()=>({setTransform(){}})}:{remove(){}};
  class AudioMock extends EventTarget {
    constructor(){super();audios.push(this);this.paused=true;this.ended=false;this._time=0;this.duration=24.357506;this.played=ranges();this.plays=0;}
    set src(x){this._src=x;if(x.includes('/b/'))this.duration=10;else if(x.includes('/c/'))this.duration=212.183288;}
    get src(){return this._src;}
    set currentTime(v){this._time=v;if(v===0)this.ended=false;this.dispatchEvent(new Event('seeking'));}
    get currentTime(){return this._time;}
    play(){this.plays++;if(this.rejectPlay)return Promise.reject(Error('blocked'));this.paused=false;this.ended=false;this.dispatchEvent(new Event('playing'));return Promise.resolve();}
    pause(){if(!this.paused){this.paused=true;this.dispatchEvent(new Event('pause'));}}
    finish(){this.played=ranges([0,this.duration]);this._time=this.duration;this.paused=true;this.ended=true;this.dispatchEvent(new Event('ended'));}
    removeAttribute(k){if(k==='src')this._src='';}
    load(){this.released=(this.released||0)+1;}
  }
  const saved={window:globalThis.window,document:globalThis.document,Audio:globalThis.Audio,requestAnimationFrame:globalThis.requestAnimationFrame,cancelAnimationFrame:globalThis.cancelAnimationFrame};
  Object.assign(globalThis,{window:win,document:doc,Audio:AudioMock,requestAnimationFrame:()=>1,cancelAnimationFrame:()=>{}});
  const {createAnimation}=await import('../src/animationPlayer.js?feed-'+name);
  const players=[];
  const create=(id,opt={})=>{const host={append(){},replaceChildren(){this.cleared=true}};const states=[];const p=createAnimation(id,host,{onState:s=>states.push(s),...opt});players.push(p);return {p,host,states,audio:audios.at(-1)};};
  return {win,doc,scripts,audios,create,cleanup(){players.forEach(p=>p.destroy());for(const [k,v]of Object.entries(saved)){if(v===undefined)delete globalThis[k];else globalThis[k]=v;}}};
}
test('inactive loading stops before new scripts, retained stage resumes, destroy releases suspended loader',async()=>{
  const f=await fixture('loading',{manual:true});
  try{
    const {p,audio,host}=f.create('mercedes');
    p.setActive(false);await tick();assert.equal(f.scripts.length,0);assert.equal(audio.plays,0);
    p.setActive(true);await tick();assert.equal(f.scripts.length,1);
    p.setActive(false);f.scripts[0].onload();await tick();assert.equal(f.scripts.length,1,'covered card must not start next script');
    p.setActive(true);
    for(let i=1;i<animations.mercedes.scripts.length;i++){await tick();assert.equal(f.scripts.length,i+1);f.scripts[i].onload();}
    await tick();assert.equal(audio.paused,false);assert.equal(audio.plays,1);
    p.setActive(false);p.destroy();p.destroy();assert.equal(audio.released,1);assert.equal(host.cleared,true);
    const other=f.create('cadillac');other.p.setActive(false);await tick();const count=f.scripts.length;other.p.destroy();await tick();assert.equal(f.scripts.length,count);
  }finally{f.cleanup();}
});
test('all three real player sessions maintain clock, pause manually, arbitrate focus and do not replay ended cards',async()=>{
  const f=await fixture('three');
  try{
    const a=f.create('mercedes');await tick();assert.equal(a.audio.paused,false);
    a.audio.currentTime=7.25;a.p.setActive(false);
    assert.equal(a.audio.paused,true);assert.equal(a.audio.currentTime,7.25);
    const b=f.create('cadillac');await tick();assert.equal(b.audio.paused,false);assert.equal(a.audio.paused,true);
    b.audio.currentTime=2;b.p.setActive(false);a.p.setActive(true);
    assert.equal(a.audio.currentTime,7.25);assert.equal(a.audio.paused,false);assert.equal(b.audio.paused,true);
    a.p.pause();a.p.setActive(false);a.p.setActive(true);assert.equal(a.audio.paused,true,'user-pause survives cover');
    a.p.play();assert.equal(a.audio.paused,false);
    const c=f.create('mv');await tick();assert.equal(c.audio.paused,false);assert.equal(a.audio.paused,true,'new focus revokes previous');
    a.p.setActive(false);f.win.dispatchEvent(new Event('heji:nativepause'));assert.ok(f.audios.every(x=>x.paused));
    f.win.dispatchEvent(new Event('heji:nativeresume'));assert.equal(c.audio.paused,false);assert.equal(a.audio.paused,true);assert.equal(b.audio.paused,true);
    c.p.setActive(false);b.p.setActive(true);assert.equal(b.audio.currentTime,2);assert.equal(b.audio.paused,false);
    b.p.setActive(false);b.audio.finish();b.p.setActive(true);assert.equal(b.audio.paused,true,'covered ended card does not restart');assert.equal(b.states.at(-1).status,'ended');
    b.p.restart();assert.equal(b.audio.currentTime,0);assert.equal(b.audio.paused,false);
    b.p.destroy();assert.equal(b.audio.released,1);
  }finally{f.cleanup();}
});
test('blocked autoplay requires explicit retry; covering and foreground do not auto play',async()=>{
  const f=await fixture('blocked');
  try{const a=f.create('mercedes');a.audio.rejectPlay=true;await tick();
    assert.equal(a.states.at(-1).status,'blocked');const calls=a.audio.plays;
    a.p.setActive(false);a.p.setActive(true);f.win.dispatchEvent(new Event('heji:nativepause'));f.win.dispatchEvent(new Event('heji:nativeresume'));
    assert.equal(a.audio.plays,calls);
    a.audio.rejectPlay=false;await a.p.play();assert.equal(a.audio.paused,false);
  }finally{f.cleanup();}
});
