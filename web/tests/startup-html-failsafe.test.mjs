import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
const inline=html.match(/<script id="heji-startup-failsafe">([\s\S]*?)<\/script>/)[1];
function fixture({children=0,gate,missing=false}={}) {
  const list=[]; let timer,observer,events=0,reloads=0,removed=false;
  const controls={append:b=>list.push(b),get lastElementChild(){return list.at(-1)}};
  const root={childElementCount:children};
  const overlay={querySelector:()=>controls,isConnected:true,remove(){this.isConnected=false;removed=true}};
  const w={__hejiStartup:gate,location:{reload(){reloads++}},dispatchEvent(e){if(e.type==='heji:bootdone')events++}};
  const d={getElementById:id=>id==='root'?root:missing||removed?null:overlay,createElement:()=>({})};
  class MutationObserver {constructor(fn){observer=fn} observe(){} disconnect(){observer=undefined}}
  vm.runInNewContext(inline,{window:w,document:d,setTimeout:(fn,ms)=>{assert.equal(ms,25000);timer=fn},MutationObserver,Event:class{constructor(type){this.type=type}}});
  return {list,w,root,run:()=>timer(),change:()=>observer?.(),state:()=>({events,reloads,removed})};
}
test('startup module owns the gate: HTML fallback cannot advance normal playback',()=>{
  for (const gate of [{active:true},{active:false}]) {
    const f=fixture({gate,children:1}); f.run(); assert.equal(f.list.length,0); assert.equal(f.state().removed,false);
  }
  const f=fixture({missing:true});f.run();assert.equal(f.list.length,0);
});
test('missing startup module with ready app offers manual escape and boot event only on click',()=>{
  const f=fixture({children:1});f.run();assert.equal(f.list.length,2);assert.equal(f.state().removed,false);
  assert.equal(f.list[1].hidden,undefined); f.list[1].onclick();
  assert.deepEqual(f.state(),{events:1,reloads:0,removed:true});
});
test('missing both app and startup modules offers reload rather than blank entry; later mount enables entry',()=>{
  const f=fixture();f.run();assert.equal(f.list[1].hidden,true);f.list[1].onclick();assert.equal(f.state().removed,false);
  f.list[0].onclick();assert.equal(f.state().reloads,1);
  f.root.childElementCount=1;f.change();assert.equal(f.list[1].hidden,false);
  f.list[1].onclick();assert.equal(f.state().events,1);
});
test('late startup claim prevents stale fallback control from interrupting real ad',()=>{
  const f=fixture({children:1});f.run();f.w.__hejiStartup={active:true};f.list[0].onclick();f.list[1].onclick();
  assert.deepEqual(f.state(),{events:0,reloads:0,removed:false});
});
