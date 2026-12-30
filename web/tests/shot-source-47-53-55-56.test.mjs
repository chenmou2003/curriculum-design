import test from 'node:test';import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';import crypto from 'node:crypto';
import {animations} from '../src/animationCatalog.js';
const file=p=>new URL('../public/animations/c/src/'+p,import.meta.url);
const defs=[{"n":47,"win":[68.079,69.179],"times":[68.079,68.113,68.346,68.5,68.679,68.913,69.02,69.146,69.178],"file":"shot47-source.js","stage":"shot47SourceStage","off":"shot47SourceOff"},{"n":53,"win":[78.379,79.779],"times":[78.379,78.479,78.779,78.9,79.079,79.379,79.5,79.713,79.778],"file":"shot53-source.js","stage":"shot53SourceStage","off":"shot53SourceOff"},{"n":55,"win":[80.313,81.646],"times":[80.313,80.379,80.679,80.85,80.979,81.279,81.45,81.579,81.645],"file":"shot55-source.js","stage":"shot55SourceStage","off":"shot55SourceOff"},{"n":56,"win":[81.646,82.446],"times":[81.646,81.713,81.879,81.98,82.046,82.15,82.246,82.379,82.445],"file":"shot56-source.js","stage":"shot56SourceStage","off":"shot56SourceOff"}];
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
 assert.equal(composite,d.times.length);if(!d.cnb)assert.equal(clear,d.times.length);
 assert.equal(draw(d.win[0]-.001),false);assert.equal(draw(d.win[1]),false);assert.equal(draw(NaN),false);
 if(d.cnb){assert.equal(draw(73.5,48),false);assert.equal(draw(74.613,50),false);}
 H[d.off]=true;assert.equal(draw(d.times[3]),false);H[d.off]=false;
 fail=true;assert.equal(draw(d.times[3]),false);assert.equal(composite,d.times.length);assert.match(S.status().fault,/layer fault/);
 if(!d.cnb)assert.equal(depth,0);
});
