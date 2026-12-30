import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {animations} from '../src/animationCatalog.js';

test('#7 absolute-time single actor/microphone layer commits only after a complete successful draw; fault rolls back',()=>{
 const s=fs.readFileSync(new URL('../public/animations/c/src/draw/shot7-source.js',import.meta.url),'utf8');
 const renderer=fs.readFileSync(new URL('../public/animations/c/src/core/renderer.js',import.meta.url),'utf8');
 assert.match(renderer,/sh\.n === 7 && H\.shot7SourceStage && H\.shot7SourceStage\.draw\(ctx,t\)/);
 assert.match(renderer,/var sample = shot7Active \? null : H\.tracks\.sample\(t\)/);
 assert.match(renderer,/if \(o\.stand && !shot7Active\)/);
 assert.ok(animations.mv.scripts.indexOf('src/draw/shot7-source.js')<animations.mv.scripts.indexOf('src/core/renderer.js'));
 const H={}, counts={draw:0,clear:0,depth:0,composite:0}, main={drawImage(){counts.composite++}};
 const nums=v=>assert.ok(v.every(Number.isFinite),'finite path geometry');
 class P{moveTo(...v){nums(v)}bezierCurveTo(...v){nums(v)}closePath(){}roundRect(...v){nums(v)}}
 class OffscreenCanvas{getContext(){return c}}
 let fail=false;
 const c={save(){counts.depth++},restore(){counts.depth--;assert.ok(counts.depth>=0)},scale(...v){nums(v)},translate(...v){nums(v)},beginPath(){},rect(...v){nums(v)},clip(){},fill(){counts.draw++;if(fail)throw Error('simulated drawing fault')},stroke(){},fillRect(...v){nums(v)},moveTo(...v){nums(v)},lineTo(...v){nums(v)},bezierCurveTo(...v){nums(v)},ellipse(...v){nums(v)},setTransform(...v){nums(v)},clearRect(...v){nums(v);counts.clear++},createLinearGradient(...v){nums(v);return {addColorStop(i){nums([i])}}}};
 vm.runInNewContext(s,{Heji:H,Path2D:P,OffscreenCanvas});
 const d=H.shot7SourceStage;
 for(const t of [5.279,5.446,5.9,6.313,6.314,6.5,6.7,7.0,7.079,7.412]){assert.equal(d.draw(main,t),true,'t='+t);assert.equal(counts.depth,0);}
 assert.equal(counts.composite,10);assert.equal(counts.clear,10);
 assert.equal(d.draw(main,5.278),false);assert.equal(d.draw(main,7.413),false);assert.equal(d.draw(main,NaN),false);
 H.shot7SourceOff=true;assert.equal(d.draw(main,6.313),false);H.shot7SourceOff=false;
 assert.equal(counts.composite,10);
 fail=true;assert.equal(d.draw(main,6.313),false);assert.equal(counts.depth,0);assert.equal(counts.composite,10);
 assert.match(d.status().fault,/simulated drawing fault/);fail=false;assert.equal(d.draw(main,7.079),false);assert.equal(counts.composite,10);
});
