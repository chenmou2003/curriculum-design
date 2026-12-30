import test from 'node:test';
import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
import {animations} from '../src/animationCatalog.js';
test('#64 source side closeup gestures and mic complete before correct-cut commit; fallback independent',()=>{
 const renderer=fs.readFileSync(new URL('../public/animations/c/src/core/renderer.js',import.meta.url),'utf8');
 assert.match(renderer,/sh\.n === 64 && H\.shot64SourceStage && H\.shot64SourceStage\.draw\(ctx,t\)\) return sh/);
 assert.ok(animations.mv.scripts.indexOf('src/draw/shot64-source.js')<animations.mv.scripts.indexOf('src/core/renderer.js'));
 const H={},n=v=>assert.ok(v.every(Number.isFinite),'finite');
 class P{moveTo(...v){n(v)}bezierCurveTo(...v){n(v)}closePath(){}roundRect(...v){n(v)}}
 let depth=0,composite=0,clear=0,fail=false;const g={addColorStop(...v){n([v[0]])}};
 let c={globalAlpha:1,filter:'none',save(){depth++},restore(){depth--;assert.ok(depth>=0)},scale(...v){n(v)},beginPath(){},rect(...v){n(v)},clip(){},fill(){if(fail)throw Error('layer fault')},stroke(){},fillRect(...v){n(v)},moveTo(...v){n(v)},lineTo(...v){n(v)},bezierCurveTo(...v){n(v)},createLinearGradient(...v){n(v);return g},createRadialGradient(...v){n(v);return g},setTransform(...v){n(v)},clearRect(...v){n(v);clear++}};
 class O{getContext(){return c}}
 vm.runInNewContext(fs.readFileSync(new URL('../public/animations/c/src/draw/shot64-source.js',import.meta.url),'utf8'),{Heji:H,Path2D:P,OffscreenCanvas:O});
 const S=H.shot64SourceStage,main={save(){},restore(){},setTransform(...v){n(v)},drawImage(){composite++}};
 assert.equal(S.sample(91.713).handV,0);assert.equal(S.sample(92.346).handV,1);assert.equal(S.sample(92.713).handV,0);
 assert.ok(Math.abs(S.sample(92.346).mic[0]-S.sample(93.046).mic[0])<10);
 const times=[91.546,91.713,92.046,92.20,92.346,92.55,92.713,93.046,93.145];
 for(let t of times){let s=S.sample(t);for(const v of Object.values(s))n(Array.isArray(v)?v.flat(Infinity):[v]);assert.equal(S.draw(main,t),true);assert.equal(depth,0);}
 assert.equal(composite,times.length);assert.equal(clear,times.length);
 assert.equal(S.draw(main,91.545),false);assert.equal(S.draw(main,93.146),false);assert.equal(S.draw(main,NaN),false);
 H.shot64SourceOff=true;assert.equal(S.draw(main,92.346),false);H.shot64SourceOff=false;
 fail=true;assert.equal(S.draw(main,92.346),false);assert.equal(depth,0);assert.equal(composite,times.length);assert.match(S.status().fault,/layer fault/);
});
