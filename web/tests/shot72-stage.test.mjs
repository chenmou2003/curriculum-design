import test from 'node:test';
import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
import {animations} from '../src/animationCatalog.js';
test('#72 source handspring: six observed poses, bounded full-scene commits and old fallback',()=>{
 const renderer=fs.readFileSync(new URL('../public/animations/c/src/core/renderer.js',import.meta.url),'utf8');
 assert.match(renderer,/sh\.n === 72 && H\.shot72SourceStage && H\.shot72SourceStage\.draw\(ctx,t\)\) return sh/);
 assert.ok(animations.mv.scripts.indexOf('src/draw/shot72-source.js')<animations.mv.scripts.indexOf('src/core/renderer.js'));
 const H={},n=v=>assert.ok(v.every(Number.isFinite),'finite');
 class P{moveTo(...v){n(v)}bezierCurveTo(...v){n(v)}closePath(){}}
 let depth=0,composite=0,clear=0,fail=false;const g={addColorStop(...v){n([v[0]])}};
 let c={globalAlpha:1,filter:'none',save(){depth++},restore(){depth--;assert.ok(depth>=0)},scale(...v){n(v)},translate(...v){n(v)},rotate(...v){n(v)},beginPath(){},rect(...v){n(v)},clip(){},fill(){if(fail)throw Error('layer fault')},stroke(){},fillRect(...v){n(v)},strokeRect(...v){n(v)},moveTo(...v){n(v)},lineTo(...v){n(v)},bezierCurveTo(...v){n(v)},ellipse(...v){n(v)},createLinearGradient(...v){n(v);return g},createRadialGradient(...v){n(v);return g},setTransform(...v){n(v)},clearRect(...v){n(v);clear++}};
 class O{getContext(){return c}}
 vm.runInNewContext(fs.readFileSync(new URL('../public/animations/c/src/draw/shot72-source.js',import.meta.url),'utf8'),{Heji:H,Path2D:P,OffscreenCanvas:O});
 const S=H.shot72SourceStage,main={save(){},restore(){},setTransform(...v){n(v)},drawImage(){composite++}};
 assert.ok(S.sample(103.179).head[1]>Math.max(...S.sample(103.179).legs.map(p=>p[1])));
 assert.ok(S.sample(104.246).head[1]<Math.min(...S.sample(104.246).legs.map(p=>p[1])));
 const times=[102.813,102.913,103.046,103.179,103.446,103.579,103.713,103.88,104.046,104.246,104.312];
 for(let t of times){let s=S.sample(t);for(const v of Object.values(s))n(Array.isArray(v)?v.flat(Infinity):[v]);assert.equal(S.draw(main,t),true);assert.equal(depth,0);}
 assert.equal(composite,times.length);assert.equal(clear,times.length);
 assert.equal(S.draw(main,102.812),false);assert.equal(S.draw(main,104.313),false);assert.equal(S.draw(main,NaN),false);
 H.shot72SourceOff=true;assert.equal(S.draw(main,103.446),false);H.shot72SourceOff=false;
 fail=true;assert.equal(S.draw(main,103.446),false);assert.equal(depth,0);assert.equal(composite,times.length);assert.match(S.status().fault,/layer fault/);
});
