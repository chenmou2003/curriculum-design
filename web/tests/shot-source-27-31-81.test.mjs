import test from 'node:test';import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';import crypto from 'node:crypto';
import {animations} from '../src/animationCatalog.js';
const file=p=>new URL('../public/animations/c/src/'+p,import.meta.url);
const defs=[{"n":27,"win":[34.613,36.313],"times":[34.613,34.646,34.913,35.05,35.213,35.479,35.6,35.779,36.079,36.279,36.312],"file":"shot27-source.js","stage":"shot27SourceStage","off":"shot27SourceOff"},{"n":31,"win":[39.613,40.513],"times":[39.613,39.679,39.846,39.93,40.013,40.246,40.35,40.446,40.512],"file":"shot31-source.js","stage":"shot31SourceStage","off":"shot31SourceOff"},{"n":81,"win":[116.746,118.313],"times":[116.746,116.779,116.913,117.079,117.213,117.379,117.513,117.613,117.713,117.879,118.079,118.179,118.279,118.312],"file":"shot81-source.js","stage":"shot81SourceStage","off":"shot81SourceOff"}];
for(const d of defs)test('#'+d.n+' independent complete-commit source layer finite coordinates, exact gates, fault, adjacent cuts and toggle',()=>{
 const renderer=fs.readFileSync(file('core/renderer.js'),'utf8');assert.ok(renderer.includes('sh.n === '+d.n+' && H.'+d.stage));
 assert.ok(animations.mv.scripts.indexOf('src/draw/'+d.file)<animations.mv.scripts.indexOf('src/core/renderer.js'));
 const H={},n=v=>assert.ok(v.every(Number.isFinite),'finite shape');
 class P{lineTo(...v){n(v)}moveTo(...v){n(v)}bezierCurveTo(...v){n(v)}quadraticCurveTo(...v){n(v)}closePath(){}roundRect(...v){n(v)}}
 let depth=0,composite=0,clear=0,fail=false;const g={addColorStop(...v){n([v[0]])}};
 let c={globalAlpha:1,filter:'none',save(){depth++},restore(){depth--;assert.ok(depth>=0)},scale(...v){n(v)},translate(...v){n(v)},rotate(...v){n(v)},beginPath(){},rect(...v){n(v)},clip(){},fill(){if(fail)throw Error('layer fault')},stroke(){},fillRect(...v){n(v)},strokeRect(...v){n(v)},moveTo(...v){n(v)},lineTo(...v){n(v)},bezierCurveTo(...v){n(v)},quadraticCurveTo(...v){n(v)},ellipse(...v){n(v)},arc(...v){n(v)},closePath(){},createLinearGradient(...v){n(v);return g},createRadialGradient(...v){n(v);return g},setTransform(...v){n(v)},clearRect(...v){n(v);clear++}};
 class O{getContext(){return c}}
 const vc=vm.createContext({Heji:H,Path2D:P,OffscreenCanvas:O});vc.global=vc;
 if(d.cnb){const src=fs.readFileSync(file('draw/cafea49.js'));assert.equal(crypto.createHash('sha256').update(src).digest('hex'),'9e0fda90be129b5092755c3198219d6082e6b3bbeb7eb336d8ccbcf999f0ddd3');vm.runInContext(src.toString(),vc)}
 vm.runInContext(fs.readFileSync(file('draw/'+d.file),'utf8'),vc);const S=H[d.stage],main={save(){},restore(){},setTransform(...v){n(v)},drawImage(){composite++}},draw=(t,shot=d.n)=>d.cnb?S.draw(main,shot,t):S.draw(main,t);
 for(const t of d.times){if(S.sample){let s=S.sample(t);for(const v of Object.values(s))n(Array.isArray(v)?v.flat(Infinity):[v]);}assert.equal(draw(t),true,S.status().fault||"failed");assert.equal(depth,0);}
 assert.equal(composite,d.times.length);if(!d.cnb&&d.n!==27)assert.equal(clear,d.times.length);
 assert.equal(draw(d.win[0]-.001),false);assert.equal(draw(d.win[1]),false);assert.equal(draw(NaN),false);
 if(d.cnb){assert.equal(draw(73.5,48),false);assert.equal(draw(74.613,50),false);}
 H[d.off]=true;assert.equal(draw(d.times[3]),false);H[d.off]=false;
 fail=true;assert.equal(draw(d.times[3]),false);assert.equal(composite,d.times.length);assert.match(S.status().fault,/layer fault/);
 if(!d.cnb)assert.equal(depth,0);
});
