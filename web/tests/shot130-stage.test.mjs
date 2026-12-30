import test from 'node:test';
import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
import {animations} from '../src/animationCatalog.js';
test('#130 complete source closeup and measured earlier fade: optional single layer, cut/end, monotone terminal hold',()=>{
 const renderer=fs.readFileSync(new URL('../public/animations/c/src/core/renderer.js',import.meta.url),'utf8');
 assert.match(renderer,/sh\.n === 130 && H\.shot130SourceStage && H\.shot130SourceStage\.draw\(ctx,t\)\) return sh/);
 assert.ok(animations.mv.scripts.indexOf('src/draw/shot130-source.js')<animations.mv.scripts.indexOf('src/core/renderer.js'));
 const H={},n=v=>assert.ok(v.every(Number.isFinite),'finite');
 class P{moveTo(...v){n(v)}bezierCurveTo(...v){n(v)}closePath(){}}
 let depth=0,composite=0,clear=0,fail=false;
 const g={addColorStop(...v){n([v[0]])}};
 let c={globalAlpha:1,save(){depth++},restore(){depth--;assert.ok(depth>=0)},scale(...v){n(v)},translate(...v){n(v)},beginPath(){},rect(...v){n(v)},clip(){},fill(){if(fail)throw Error('layer fault')},stroke(){},fillRect(...v){n(v)},moveTo(...v){n(v)},lineTo(...v){n(v)},bezierCurveTo(...v){n(v)},ellipse(...v){n(v)},createLinearGradient(...v){n(v);return g},createRadialGradient(...v){n(v);return g},setTransform(...v){n(v)},clearRect(...v){n(v);clear++}};
 class O{getContext(){return c}}
 vm.runInNewContext(fs.readFileSync(new URL('../public/animations/c/src/draw/shot130-source.js',import.meta.url),'utf8'),{Heji:H,Path2D:P,OffscreenCanvas:O});
 const S=H.shot130SourceStage,main={save(){},restore(){},setTransform(...v){n(v)},drawImage(){composite++}};
 assert.equal(S.sample(210.313).box[1],160,'additional observed low head anchor');
 assert.ok(Math.abs(S.sample(210.313).eye[4]-.09)<1e-9,'observed eyes nearly closed');
 let prev=-1,times=[203.446,203.779,204.779,205.779,206.779,207.779,209.779,210.313,210.613,210.913,211.113,211.279,211.313,211.513,211.713,211.913,212.046,212.183288];
 for(let t of times){let s=S.sample(t);for(const v of Object.values(s))n(Array.isArray(v)?v.flat(Infinity):[v]);let a=S.fade(t);assert.ok(a>=prev&&a<=1);prev=a;assert.equal(S.draw(main,t),true);assert.equal(depth,0);}
 assert.equal(composite,times.length);assert.equal(clear,times.length);
 assert.ok(S.fade(211.279)>=.8);assert.equal(S.fade(211.713),S.fade(212.183288));
 assert.equal(S.draw(main,203.445),false);assert.equal(S.draw(main,212.183289),false);assert.equal(S.draw(main,NaN),false);
 H.shot130SourceOff=true;assert.equal(S.draw(main,209.779),false);H.shot130SourceOff=false;
 fail=true;assert.equal(S.draw(main,209.779),false);assert.equal(depth,0);assert.equal(composite,times.length);assert.match(S.status().fault,/layer fault/);
});
