import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {canArcadeInput,createReviveGate,createRepeatInput,swipeDirection} from '../src/arcadeLifecycle.js';
const src=fs.readFileSync(new URL('../src/GameArcade.jsx',import.meta.url),'utf8');
test('revive authority is round/open scoped, requires natural active completion; stale callback cannot unlock a new ad',()=>{
  const g=createReviveGate(),dead={dead:true,foreground:true};
  assert.equal(g.open({dead:false}),null);
  const one=g.open(dead);assert.equal(g.open(dead),null);
  assert.equal(g.complete(one,{...dead,natural:false}),false);
  assert.equal(g.consume(one,dead),false);assert.equal(g.close(one),true);
  const two=g.open(dead);assert.notEqual(one,two);
  assert.equal(g.complete(one,{...dead,natural:true}),false);
  assert.equal(g.complete(two,{...dead,natural:true,foreground:false}),false);
  assert.equal(g.consume(two,dead),false);
  assert.equal(g.complete(two,{...dead,natural:true}),true);
  assert.equal(g.consume(two,{...dead,foreground:false}),false);
  assert.equal(g.consume(two,dead),true);assert.equal(g.consume(two,dead),false);
  assert.equal(g.open(dead),null);
  g.reset();const three=g.open(dead);assert.notEqual(three,two);
  assert.equal(g.complete(two,{...dead,natural:true}),false);
  g.reset();assert.equal(g.complete(three,{...dead,natural:true}),false);
  assert.ok(g.open(dead));
});
test('all input paths obey dead/won/pause/ad/foreground state and stale swipe epoch',()=>{
  const eng={dead:false,won:false};
  assert.equal(canArcadeInput(eng,false,null,true),true);
  for(const [e,p,r,f] of [[{dead:true},false,null,true],[{won:true},false,null,true],[eng,true,null,true],[eng,false,1,true],[eng,false,null,false]])
    assert.equal(canArcadeInput(e,p,r,f),false);
  const start={x:0,y:0,pointerId:4,epoch:2},end={clientX:50,clientY:2,pointerId:4};
  assert.equal(swipeDirection(start,end,2,true),'right');assert.equal(swipeDirection(start,end,2,false),null);
  assert.equal(swipeDirection(start,end,3,true),null);assert.equal(swipeDirection(start,{...end,pointerId:5},2,true),null);
  // Real GameArcade handlers call the same allow gate on keyboard, pad, match and swipe.
  assert.match(src,/if\(!allowInput\(\)\)return;/);
  assert.match(src,/swipeDirection\(start,e,inputEpochRef.current,allowInput\(\)\)/);
  assert.match(src,/reviveGateRef.current.complete\(id,\{natural,dead:engRef.current.dead,foreground:canPlayMedia\(\)\}\)/);
});
test('held input stops immediately on death, pause, ad or background; late timer callbacks cannot resurrect a hold',()=>{
  let next=0,allowed=true,inputs=0;const timers=new Map();
  const clock={setTimeout:f=>{timers.set(++next,f);return next},setInterval:f=>{timers.set(++next,f);return next},clearTimeout:id=>timers.delete(id),clearInterval:id=>timers.delete(id)};
  const c=createRepeatInput({allowed:()=>allowed,send:()=>inputs++,timers:clock});
  c.start('key');c.start('pointer');assert.equal(inputs,1);assert.equal(timers.size,1);
  const delayed=[...timers.values()][0];timers.clear();delayed();assert.equal(timers.size,1);
  const interval=[...timers.values()][0];allowed=false;interval();for(let i=0;i<6;i++)interval();
  assert.equal(inputs,1);assert.equal(timers.size,0);assert.equal(c.snapshot().sources.size,0);
  allowed=true;c.start('new');assert.equal(inputs,2);interval();assert.equal(inputs,2);
  const late=[...timers.values()][0];c.stopAll();late();assert.equal(timers.size,0);
});
test('actual GameArcade revive callbacks preserve explicit pause, cancel back to dead, consume once',()=>{
  const a=src.indexOf('  function hideRevive()'),b=src.indexOf('  const toggleOrientation',a);
  const eng={dead:true,won:false,revives:0,revive(){this.revives++;this.dead=false;}};
  let complete=false,ad=null,used=false,over='dead';
  const env={reviveRef:{current:null},reviveGateRef:{current:createReviveGate()},engRef:{current:eng},
    pausedRef:{current:true},runEpochRef:{current:0},interruptInput:()=>{},canPlayMedia:()=>true,
    setReviveAd:v=>{ad=v},setReviveComplete:v=>{complete=v},setReviveUsed:v=>{used=v},setOver:v=>{over=v}};
  const api=new Function(...Object.keys(env),src.slice(a,b)+';return {openRevive,closeRevive,finishReviveAd,doRevive};')(...Object.values(env));
  api.openRevive();const first=ad;api.closeRevive(first);assert.equal(ad,null);assert.equal(eng.dead,true);assert.equal(over,'dead');assert.equal(eng.revives,0);
  api.openRevive();const second=ad;api.finishReviveAd(first,{natural:true});assert.equal(complete,false);
  api.doRevive(second);assert.equal(eng.revives,0);
  api.finishReviveAd(second,{natural:true});assert.equal(complete,true);api.doRevive(second);api.doRevive(second);
  assert.equal(eng.revives,1);assert.equal(used,true);assert.equal(ad,null);assert.equal(over,null);assert.equal(env.pausedRef.current,true);
});
test('actual restart invalidates in-flight ad and timers, next death may open a new round',()=>{
  const a=src.indexOf('  const restart=useCallback('),b=src.indexOf('  function hideRevive',a);
  const text=src.slice(a,b).trim().match(/useCallback\(([\s\S]+),\[interruptInput\]\);$/)?.[1];
  assert.ok(text);
  const gate=createReviveGate(),id=gate.open({dead:true});gate.complete(id,{natural:true,dead:true});
  let stopped=0,score=9,over='dead',ad=id,used=false;
  const eng={dead:true,reset(){this.dead=false;}},env={interruptInput:()=>stopped++,runEpochRef:{current:0},engRef:{current:eng},
    reviveGateRef:{current:gate},reviveRef:{current:id},setScore:v=>score=v,setOver:v=>over=v,setReviveUsed:v=>used=v,setReviveAd:v=>ad=v,
    setReviveComplete:()=>{},pausedRef:{current:true},setPaused:()=>{}};
  new Function(...Object.keys(env),'return ('+text+');')(...Object.values(env))();
  assert.equal(stopped,1);assert.equal(eng.dead,false);assert.equal(score,0);assert.equal(over,null);assert.equal(ad,null);assert.equal(used,false);assert.equal(env.pausedRef.current,false);
  assert.equal(gate.complete(id,{natural:true,dead:true}),false);
  eng.dead=true;assert.notEqual(gate.open({dead:true}),id);
});
test('actual keyboard handler rejects movement and repeat while paused/dead/advertisement, retains explicit controls',()=>{
  const a=src.indexOf('    const onKey=e=>'),b=src.indexOf('    const onKeyUp',a);
  let inputs=[],restarts=0,toggles=0,held=0,paused=true;
  const eng={dead:false,won:false,input:a=>inputs.push(a)},env={reviveRef:{current:null},engRef:{current:eng},game:'tetris',
    keyDir:{ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left'},allowInput:()=>canArcadeInput(eng,paused,env.reviveRef.current,true),
    canPlayMedia:()=>true,togglePause:()=>{toggles++;paused=!paused},restart:()=>restarts++,startSoftDrop:()=>held++};
  const key=new Function(...Object.keys(env),src.slice(a,b)+';return onKey;')(...Object.values(env));
  const press=k=>key({key:k,preventDefault(){},repeat:false});
  press('ArrowUp');press('ArrowDown');press(' ');assert.deepEqual(inputs,[]);assert.equal(held,0);
  press('p');assert.equal(toggles,1);press('ArrowUp');assert.deepEqual(inputs,[{type:'act',act:'rotate'}]);
  env.reviveRef.current=5;press('ArrowLeft');press('p');assert.equal(inputs.length,1);assert.equal(toggles,1);
  env.reviveRef.current=null;eng.dead=true;press('ArrowDown');press('Enter');assert.equal(held,0);assert.equal(restarts,1);
});
