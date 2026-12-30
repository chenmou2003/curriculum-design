import test from 'node:test';
import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
import {animations} from '../src/animationCatalog.js';
test('#11 measured back-to-side upper body only commits on successful layer; correct source PTS and independent fallback',()=>{
 const renderer=fs.readFileSync(new URL('../public/animations/c/src/core/renderer.js',import.meta.url),'utf8');
 assert.match(renderer,/sh\.n === 11 && H\.shot11SourceStage && H\.shot11SourceStage\.draw\(ctx,t\)/);
 assert.match(renderer,/if \(shot11Active\) sample = null/);
 assert.ok(animations.mv.scripts.indexOf('src/draw/shot11-source.js')<animations.mv.scripts.indexOf('src/core/renderer.js'));
 const H={},n=v=>assert.ok(v.every(Number.isFinite),'finite');
 class P{moveTo(...v){n(v)}bezierCurveTo(...v){n(v)}closePath(){}}
 let depth=0,composite=0,fail=false,clear=0;
 const g={addColorStop(...v){n([v[0]])}};
 let c={globalAlpha:1,save(){depth++},restore(){depth--;assert.ok(depth>=0)},scale(...v){n(v)},translate(...v){n(v)},beginPath(){},rect(...v){n(v)},clip(){},fill(){if(fail)throw Error('test layer fault')},stroke(){},fillRect(...v){n(v)},moveTo(...v){n(v)},lineTo(...v){n(v)},bezierCurveTo(...v){n(v)},ellipse(...v){n(v)},createLinearGradient(...v){n(v);return g},createRadialGradient(...v){n(v);return g},setTransform(...v){n(v)},clearRect(...v){n(v);clear++}};
 class O{getContext(){return c}}
 vm.runInNewContext(fs.readFileSync(new URL('../public/animations/c/src/draw/shot11-source.js',import.meta.url),'utf8'),{Heji:H,Path2D:P,OffscreenCanvas:O});
 const S=H.shot11SourceStage,main={drawImage(){composite++}};
 assert.equal(S.sample(9.446).reveal,0);assert.equal(S.sample(9.713).reveal,0);assert.equal(S.sample(10.013).reveal,1);
 for(let t of [9.413,9.446,9.58,9.713,9.85,10.013,10.412]){
  let s=S.sample(t);for(const v of Object.values(s))n(Array.isArray(v)?v.flat(Infinity):[v]);
  assert.equal(S.draw(main,t),true);assert.equal(depth,0);
 }
 assert.equal(composite,7);assert.equal(clear,7);
 assert.equal(S.draw(main,9.412),false);assert.equal(S.draw(main,10.413),false);assert.equal(S.draw(main,NaN),false);
 H.shot11SourceOff=true;assert.equal(S.draw(main,10.013),false);H.shot11SourceOff=false;
 fail=true;assert.equal(S.draw(main,10.013),false);assert.equal(composite,7);assert.equal(depth,0);assert.match(S.status().fault,/test layer fault/);
 fail=false;assert.equal(S.draw(main,9.446),false);assert.equal(composite,7);
});
