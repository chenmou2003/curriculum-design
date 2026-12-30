import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {createSubScrollMemory,selectHomeCategory} from '../src/navigationState.js';
const app=fs.readFileSync(new URL('../src/App.jsx',import.meta.url),'utf8');
const css=fs.readFileSync(new URL('../src/reference-layout.css',import.meta.url),'utf8');
const signCss=fs.readFileSync(new URL('../src/sign-in.css',import.meta.url),'utf8');

test('video seed and search really open separate routes, with 4px gap and room for tabs at 320px',()=>{
  const callbacks=Array.from(app.matchAll(/<button className="video-search([^"]*)" aria-label="([^"]+)" onClick=\{\(\) => (openSubView\('[^']+'\))\}/g));
  assert.equal(callbacks.length,2);
  const opened=[]; for(const m of callbacks)vm.runInNewContext(m[3],{openSubView:v=>opened.push(v)});
  assert.deepEqual(opened,['seeds','search']);
  assert.equal(callbacks[0][1],' video-seeds');
  const width=Number(signCss.match(/\.video-back,\.video-search\{[^}]*width:(\d+)px/)[1]);
  const searchRight=Number(signCss.match(/\.video-search\{right:(\d+)px\}/)[1]);
  const seedRight=Number(signCss.match(/\.video-search\.video-seeds\{right:(\d+)px\}/)[1]);
  assert.equal(seedRight-(searchRight+width),4);
  const [,right,left]=signCss.match(/\.vp-head\{[^}]*padding:0 (\d+)px 0 (\d+)px\}/);
  assert.ok(Number(right)>=seedRight+width);
  assert.ok(Number(left)>=8+width);
  assert.ok(320-Number(right)-Number(left)>=3*28+2*16);
});
test('actual hardware back callback returns home before invisible category reset',()=>{
  const m=app.match(/const back = \(\) => \{([\s\S]*?)\n    \};\n    window\.__hejiBack = back;/);
  assert.ok(m);
  const calls=[];
  const c={document:{getElementById:()=>null},ad:{phase:'none'},authOpen:false,signOpen:false,commentFor:-1,roomSubVisible:false,liveRoom:-1,homeCat:'新鲜蔬菜',tab:'video',changeHomeCat:c=>calls.push(['category',c]),goTab:t=>calls.push(['tab',t])};
  const run=()=>vm.runInNewContext('(function(){'+m[1]+'})()',c);
  assert.equal(run(),true);assert.deepEqual(calls,[['tab','home']]);
  c.tab='home';assert.equal(run(),true);assert.deepEqual(calls,[['tab','home'],['category','推荐']]);
  c.homeCat='推荐';assert.equal(run(),false);
});
test('subpage scroll state restores prior unique key and discards popped pages',()=>{
  const memo=createSubScrollMemory(), first={scrollTop:680},second={scrollTop:921};
  memo.save(1,first);memo.restore(2,second);assert.equal(second.scrollTop,0);
  second.scrollTop=340;memo.save(2,second);
  memo.prune([{key:1}]);const previous={scrollTop:0};memo.restore(1,previous);
  assert.equal(previous.scrollTop,680);
  memo.restore(2,second);assert.equal(second.scrollTop,0);
  memo.prune([]);memo.restore(1,previous);assert.equal(previous.scrollTop,0);
  assert.match(app,/<Suspense key=\{sub\.key\} fallback=\{<div className="sub-scroll" aria-busy="true"\/>\}>\s*<SubScrollBody entryKey=\{sub\.key\}/);
  assert.match(app,/useLayoutEffect\(\(\)=>\{memory\.restore\(entryKey,body\.current\)/);
  assert.match(app,/onScroll=\{e=>memory\.save\(entryKey,e\.currentTarget\)\}/);
  assert.match(app,/const openLiveRoom[\s\S]*?saveCurrentSubScroll\(\);\s*setLiveBaseDepth/);
});
test('category taps, swipes and hardware back share reset and active lane only defines total height',()=>{
  const calls=[]; const set=x=>calls.push(x),scroll=()=>calls.push('top');
  assert.equal(selectHomeCategory('推荐','推荐',set,scroll),false);
  assert.deepEqual(calls,[]);
  assert.equal(selectHomeCategory('推荐','蔬菜',set,scroll),true);
  assert.deepEqual(calls,['蔬菜','top']);
  assert.match(app,/onClick=\{\(\) => changeHomeCat\(c\)\}/);
  assert.match(app,/changeHomeCat\(homeCats\[next\]\)/);
  assert.match(app,/window\.scrollTo\(0,0\)/);
  assert.match(app,/home-pane-rec[^\n]+homeIdx===0\?' current'/);
  assert.match(app,/home-pane[^\n]+homeCats\[homeIdx\]===c\?' current'/);
  assert.match(css,/\.home-pane:not\(\.current\)\{height:0;min-height:0;overflow:visible;pointer-events:none\}/);
  assert.match(app,/inert=\{homeIdx===0\?undefined:''\}/);
});
test('claim and live page share bottom inset formula, not fixed 34px assumption',()=>{
  const m=css.match(/\.phone\.reference-layout #page-home,\s*\.phone\.reference-layout #page-me,\s*\.phone\.reference-layout #page-claim,\s*\.phone\.reference-layout #page-live\s*\{\s*padding-bottom: calc\((\d+)px \+ env\(safe-area-inset-bottom, 0px\)\);/);
  assert.ok(m);
  const base=Number(m[1]);
  for(const inset of [0,16,34,48]) assert.ok(base+inset>=48+6+6+1+inset);
});
