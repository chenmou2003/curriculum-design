import test from 'node:test';
import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
import {animations} from '../src/animationCatalog.js';
test('#54 source jump pose and complete scene only commits on correct cut and successful draw',()=>{
 const renderer=fs.readFileSync(new URL('../public/animations/c/src/core/renderer.js',import.meta.url),'utf8');
 assert.match(renderer,/sh\.n === 54 && H\.shot54SourceStage && H\.shot54SourceStage\.draw\(ctx,t\)\) return sh/);
 assert.ok(animations.mv.scripts.indexOf('src/draw/shot54-source.js')<animations.mv.scripts.indexOf('src/core/renderer.js'));
 const H={},n=v=>assert.ok(v.every(Number.isFinite),'finite');
 class P{moveTo(...v){n(v)}bezierCurveTo(...v){n(v)}closePath(){}}
 let depth=0,composite=0,clear=0,fail=false;const g={addColorStop(...v){n([v[0]])}};
 let c={globalAlpha:1,filter:'none',save(){depth++},restore(){depth--;assert.ok(depth>=0)},scale(...v){n(v)},beginPath(){},rect(...v){n(v)},clip(){},fill(){if(fail)throw Error('layer fault')},stroke(){},fillRect(...v){n(v)},strokeRect(...v){n(v)},moveTo(...v){n(v)},lineTo(...v){n(v)},bezierCurveTo(...v){n(v)},ellipse(...v){n(v)},createLinearGradient(...v){n(v);return g},createRadialGradient(...v){n(v);return g},setTransform(...v){n(v)},clearRect(...v){n(v);clear++}};
 class O{getContext(){return c}}
 vm.runInNewContext(fs.readFileSync(new URL('../public/animations/c/src/draw/shot54-source.js',import.meta.url),'utf8'),{Heji:H,Path2D:P,OffscreenCanvas:O});
 const S=H.shot54SourceStage,main={save(){},restore(){},setTransform(...v){n(v)},drawImage(){composite++}};
 assert.ok(S.sample(79.846).head[1]>S.sample(80.246).head[1]);
 assert.ok(S.sample(80.246).lshoe[0][0]<S.sample(80.246).lleg[0][0]);
 assert.ok(S.sample(80.246).rshoe[0][0]>S.sample(80.246).rleg[0][0]);
 for(let t of [79.779,79.846,79.946,80.046,80.146,80.246,80.312]){let s=S.sample(t);for(const v of Object.values(s))n(Array.isArray(v)?v.flat(Infinity):[v]);assert.equal(S.draw(main,t),true);assert.equal(depth,0);}
 assert.equal(composite,7);assert.equal(clear,7);
 assert.equal(S.draw(main,79.778),false);assert.equal(S.draw(main,80.313),false);assert.equal(S.draw(main,NaN),false);
 H.shot54SourceOff=true;assert.equal(S.draw(main,80.046),false);H.shot54SourceOff=false;
 fail=true;assert.equal(S.draw(main,80.046),false);assert.equal(depth,0);assert.equal(composite,7);assert.match(S.status().fault,/layer fault/);
});
