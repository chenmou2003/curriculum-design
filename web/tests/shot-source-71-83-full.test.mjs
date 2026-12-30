import test from 'node:test';import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';import crypto from 'node:crypto';
import {animations} from '../src/animationCatalog.js';
const file=p=>new URL('../public/animations/c/src/'+p,import.meta.url);
const defs=[{"n":71,"file":"shot71-source.js","stage":"shot71SourceStage","off":"shot71SourceOff","win":[101.479,102.813],"times":[101.479,101.513,101.679,101.846,102.013,102.179,102.346,102.513,102.679,102.779,102.812]},{"n":83,"file":"shot83-full-layer.js","stage":"shot83FullStage","off":"shot83FullOff","win":[118.946,119.946],"times":[118.946,119.079,119.213,119.379,119.513,119.613,119.779,119.913,119.945]}];
for(const d of defs)test('#'+d.n+' independent complete-commit source layer finite coordinates, exact gates, fault, adjacent cuts and toggle',()=>{
 const renderer=fs.readFileSync(file('core/renderer.js'),'utf8');assert.ok(renderer.includes('sh.n === '+d.n+' && H.'+d.stage));
 assert.ok(animations.mv.scripts.indexOf('src/draw/'+d.file)<animations.mv.scripts.indexOf('src/core/renderer.js'));
 const H={},n=v=>assert.ok(v.every(Number.isFinite),'finite shape');
 class P{rect(...v){n(v)}ellipse(...v){n(v)}lineTo(...v){n(v)}moveTo(...v){n(v)}bezierCurveTo(...v){n(v)}quadraticCurveTo(...v){n(v)}closePath(){}roundRect(...v){n(v)}}
 let depth=0,composite=0,clear=0,fail=false;const g={addColorStop(...v){n([v[0]])}};
 let c={globalAlpha:1,filter:'none',save(){depth++},restore(){depth--;assert.ok(depth>=0)},scale(...v){n(v)},translate(...v){n(v)},rotate(...v){n(v)},beginPath(){},rect(...v){n(v)},clip(){},fill(){if(fail)throw Error('layer fault')},stroke(){},fillRect(...v){n(v)},strokeRect(...v){n(v)},moveTo(...v){n(v)},lineTo(...v){n(v)},bezierCurveTo(...v){n(v)},quadraticCurveTo(...v){n(v)},ellipse(...v){n(v)},arc(...v){n(v)},closePath(){},createLinearGradient(...v){n(v);return g},createRadialGradient(...v){n(v);return g},setTransform(...v){n(v)},clearRect(...v){n(v);clear++}};
 class O{getContext(){return c}}
 const vc=vm.createContext({Heji:H,Path2D:P,OffscreenCanvas:O});vc.global=vc;
 if(d.cnb){const src=fs.readFileSync(file('draw/cafea49.js'));assert.equal(crypto.createHash('sha256').update(src).digest('hex'),'9e0fda90be129b5092755c3198219d6082e6b3bbeb7eb336d8ccbcf999f0ddd3');vm.runInContext(src.toString(),vc)}
 vm.runInContext(fs.readFileSync(file('draw/'+d.file),'utf8'),vc);const S=H[d.stage],main={save(){},restore(){},setTransform(...v){n(v)},drawImage(){composite++}},draw=(t,shot=d.n)=>d.cnb?S.draw(main,shot,t):S.draw(main,t);
 for(const t of d.times){if(S.sample){let s=S.sample(t);const visit=v=>{if(typeof v==="number")n([v]);else if(v&&typeof v==="object")Object.values(v).forEach(visit)};visit(s);}assert.equal(draw(t),true,S.status().fault||"failed");assert.equal(depth,0);}
 assert.equal(composite,d.times.length);if(!d.cnb&&d.n!==83)assert.equal(clear,d.times.length);
 assert.equal(draw(d.win[0]-.001),false);assert.equal(draw(d.win[1]),false);assert.equal(draw(NaN),false);
 if(d.cnb){assert.equal(draw(73.5,48),false);assert.equal(draw(74.613,50),false);}
 H[d.off]=true;assert.equal(draw(d.times[3]),false);H[d.off]=false;
 fail=true;assert.equal(draw(d.times[3]),false);assert.equal(composite,d.times.length);assert.match(S.status().fault,/layer fault/);
 if(!d.cnb)assert.equal(depth,0);
});
