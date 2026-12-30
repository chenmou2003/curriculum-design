import test from 'node:test';
import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
import {animations} from '../src/animationCatalog.js';
test('#52 source fists/striped jacket and mic success replaces both, only inside cut',()=>{
 const renderer=fs.readFileSync(new URL('../public/animations/c/src/core/renderer.js',import.meta.url),'utf8');
 assert.match(renderer,/sh\.n === 52 && H\.shot52SourceStage && H\.shot52SourceStage\.draw\(ctx,t\)/);
 assert.match(renderer,/if \(shot52Active\) sample = null/);assert.match(renderer,/if \(shot52Active\) \{ \/\* source layer already contains the microphone/);
 assert.ok(animations.mv.scripts.indexOf('src/draw/shot52-source.js')<animations.mv.scripts.indexOf('src/core/renderer.js'));
 const H={},n=v=>assert.ok(v.every(Number.isFinite),'finite');class P{moveTo(...v){n(v)}bezierCurveTo(...v){n(v)}closePath(){}roundRect(...v){n(v)}}
 let depth=0,composite=0,clear=0,fail=false;const g={addColorStop(...v){n([v[0]])}};
 let c={globalAlpha:1,save(){depth++},restore(){depth--;assert.ok(depth>=0)},scale(...v){n(v)},beginPath(){},rect(...v){n(v)},clip(){},fill(){if(fail)throw Error('layer fault')},stroke(){},fillRect(...v){n(v)},moveTo(...v){n(v)},lineTo(...v){n(v)},bezierCurveTo(...v){n(v)},ellipse(...v){n(v)},createLinearGradient(...v){n(v);return g},setTransform(...v){n(v)},clearRect(...v){n(v);clear++}};
 class O{getContext(){return c}}
 vm.runInNewContext(fs.readFileSync(new URL('../public/animations/c/src/draw/shot52-source.js',import.meta.url),'utf8'),{Heji:H,Path2D:P,OffscreenCanvas:O});const S=H.shot52SourceStage,main={drawImage(){composite++}};
 assert.ok(S.sample(77.446).head[1]<S.sample(78.246).head[1]);assert.ok(S.sample(77.446).lf[0][1]<S.sample(78.246).lf[0][1]);
 const times=[77.313,77.446,77.646,77.846,78.046,78.246,78.378];
 for(let t of times){let s=S.sample(t);for(const v of Object.values(s))n(Array.isArray(v)?v.flat(Infinity):[v]);assert.equal(S.draw(main,t),true);assert.equal(depth,0);}
 assert.equal(composite,times.length);assert.equal(clear,times.length);
 assert.equal(S.draw(main,77.312),false);assert.equal(S.draw(main,78.379),false);assert.equal(S.draw(main,NaN),false);
 H.shot52SourceOff=true;assert.equal(S.draw(main,77.846),false);H.shot52SourceOff=false;
 fail=true;assert.equal(S.draw(main,77.846),false);assert.equal(depth,0);assert.equal(composite,times.length);assert.match(S.status().fault,/layer fault/);
});
