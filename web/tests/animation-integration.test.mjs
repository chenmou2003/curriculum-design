import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {animations,animationForSeed} from '../src/animationCatalog.js';
import {coveredPlayback,claimMedia,releaseMedia,ownsMedia} from '../src/animationPlayer.js';
import {createStartupGate} from '../src/startup.js';
const ranges=(...r)=>({length:r.length,start:i=>r[i][0],end:i=>r[i][1]});
test('reward requires exact original full playback, no seek or gaps',()=>{
  const d=24.357506;
  assert.equal(coveredPlayback(ranges([0,d]),d,false),true);
  assert.equal(coveredPlayback(ranges([0,d-1]),d,false),false);
  assert.equal(coveredPlayback(ranges([1,d]),d,false),false);
  assert.equal(coveredPlayback(ranges([0,8],[9,d]),d,false),false);
  assert.equal(coveredPlayback(ranges([0,d]),d,true),false);
  assert.equal(coveredPlayback(ranges(),d,false),false);
});
test('exclusive media focus revokes previous, not current owner',()=>{
  const a={},b={};let revoked=0;
  claimMedia(a,()=>{revoked++;releaseMedia(a)});
  claimMedia(b,()=>{revoked+=10});
  assert.equal(revoked,1);
  assert.equal(ownsMedia(a),false);assert.equal(ownsMedia(b),true);
  claimMedia(b,()=>{revoked+=10});
  assert.equal(revoked,1);
  releaseMedia(a);claimMedia(a,()=>{});
  assert.equal(revoked,11);
  releaseMedia(a);
});
test('startup awaits actual ready and natural advertisement, stale generation cannot exit, cleanup runs only once',()=>{
  let exits=0;const gate=createStartupGate(()=>exits++);
  const first=gate.begin();gate.completed(first,true);assert.equal(exits,0,'ad ending alone must not exit');
  const second=gate.begin();gate.ready();gate.completed(first,true);assert.equal(exits,0,'late previous session callback must not exit');
  assert.equal(gate.current(first),false);gate.completed(second,false);assert.equal(exits,0,'incomplete 10-second exposure must not auto-enter');
  gate.completed(second,true);assert.equal(exits,1);assert.equal(gate.active,false);
  gate.ready();gate.completed(second,true);gate.exit();assert.equal(exits,1);assert.equal(gate.begin(),0);
  const manual=createStartupGate(()=>exits++);const m=manual.begin();manual.exit();manual.completed(m,true);manual.ready();assert.equal(exits,2,'late readiness after manual escape cannot redispatch');
});
test('all candidate code and local sound assets bundled, stable feed seed',()=>{
  for(const a of Object.values(animations)){
    assert.equal(animationForSeed(a.seed),a);
    for(const p of [...a.scripts,'audio/source.m4a']) assert.ok(fs.statSync(new URL('../public/animations/'+a.key+'/'+p,import.meta.url)).size>0);
  }
  assert.equal(new Set(Object.values(animations).map(a=>a.seed)).size,3);
});

test('player entry: native background blocks initial autostart, partial play never grants reward, destroy releases audio',async()=>{
  const win=new EventTarget(); win.HejiA={scene:{render(){}}};
  const doc=new EventTarget(); doc.hidden=false;doc.baseURI='https://test.invalid/';
  doc.head={append(el){queueMicrotask(()=>el.onload())}};
  doc.createElement=type=>type==='canvas'?{getContext:()=>({setTransform(){}})}:{remove(){}};
  let audio;
  class FakeAudio extends EventTarget {
    constructor(){super();audio=this;this.paused=true;this.ended=false;this.currentTime=0;this.duration=24.357506;this.played=ranges();}
    play(){this.paused=false;this.ended=false;this.dispatchEvent(new Event('playing'));return Promise.resolve();}
    pause(){if(!this.paused){this.paused=true;this.dispatchEvent(new Event('pause'));}}
    removeAttribute(key){if(key==='src')this.src='';}
    load(){this.released=true;}
    finish(...r){this.played=ranges(...r);this.currentTime=this.duration;this.paused=true;this.ended=true;this.dispatchEvent(new Event('ended'));}
  }
  const host={append(){},replaceChildren(){this.cleared=true}};
  const saved={window:globalThis.window,document:globalThis.document,Audio:globalThis.Audio,requestAnimationFrame:globalThis.requestAnimationFrame,cancelAnimationFrame:globalThis.cancelAnimationFrame};
  Object.assign(globalThis,{window:win,document:doc,Audio:FakeAudio,requestAnimationFrame:()=>1,cancelAnimationFrame:()=>{}});
  try{
    const {createAnimation}=await import('../src/animationPlayer.js?lifecycle');
    let rewards=0,lastState;
    win.dispatchEvent(new Event('heji:nativepause'));
    const player=createAnimation('mercedes',host,{reward:true,onComplete:()=>rewards++,onState:s=>lastState=s});
    await new Promise(setImmediate);
    assert.equal(audio.paused,true,'loaded in background must remain paused');
    win.dispatchEvent(new Event('heji:nativeresume'));
    await new Promise(setImmediate);
    assert.equal(audio.paused,false);
    player.seek(12); assert.equal(audio.currentTime,0,'reward seeking disabled');
    win.dispatchEvent(new Event('heji:nativepause'));assert.equal(audio.paused,true);
    win.dispatchEvent(new Event('heji:nativeresume'));assert.equal(audio.paused,false);
    audio.finish([0,3]);assert.equal(rewards,0,'partial playback insufficient');
    assert.equal(lastState.status,'ended');assert.equal(lastState.rewardEligible,false);
    player.restart();win.dispatchEvent(new Event('heji:nativepause'));
    audio.finish([0,audio.duration]);assert.equal(rewards,0,'ended delivered while suspended must not grant reward');
    assert.equal(lastState.status,'ended','background ended must expose replay rather than stale pause');assert.equal(lastState.rewardEligible,false);
    win.dispatchEvent(new Event('heji:nativeresume'));assert.equal(audio.paused,true,'background-ended rewards require explicit replay');
    player.restart();audio.finish([0,audio.duration]);assert.equal(rewards,1);
    audio.finish([0,audio.duration]);assert.equal(rewards,1,'no duplicate ended reward');
    player.destroy();assert.equal(audio.released,true);assert.equal(host.cleared,true);
    audio.finish([0,audio.duration]);assert.equal(rewards,1);
  }finally{
    for(const [k,v] of Object.entries(saved)){if(v===undefined)delete globalThis[k];else globalThis[k]=v;}
  }
});
