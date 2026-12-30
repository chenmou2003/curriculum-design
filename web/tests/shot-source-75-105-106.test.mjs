import test from 'node:test';import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';import crypto from 'node:crypto';
import {animations} from '../src/animationCatalog.js';
const file=p=>new URL('../public/animations/c/src/'+p,import.meta.url);
const defs=[{"n":75,"win":[107.513,108.446],"times":[107.513,107.579,107.68,107.779,107.979,108.179,108.28,108.379,108.445],"file":"shot75-source.js","stage":"shot75SourceStage","off":"shot75SourceOff"},{"n":105,"win":[161.513,165.879],"times":[161.513,161.579,162.146,162.946,163.313,163.979,164.579,165.379,165.812,165.878],"file":"shot105-source.js","stage":"shot105SourceStage","off":"shot105SourceOff"},{"n":106,"win":[165.879,169.346],"times":[165.879,165.979,166.213,166.479,166.746,167.046,167.313,167.613,167.879,168.213,168.479,168.813,169.046,169.246,169.345],"file":"shot106-source.js","stage":"shot106SourceStage","off":"shot106SourceOff"}];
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
 assert.equal(composite,d.times.length);if(!d.cnb&&d.n!==105)assert.equal(clear,d.times.length);
 assert.equal(draw(d.win[0]-.001),false);assert.equal(draw(d.win[1]),false);assert.equal(draw(NaN),false);
 if(d.cnb){assert.equal(draw(73.5,48),false);assert.equal(draw(74.613,50),false);}
 H[d.off]=true;assert.equal(draw(d.times[3]),false);H[d.off]=false;
 fail=true;assert.equal(draw(d.times[3]),false);assert.equal(composite,d.times.length);assert.match(S.status().fault,/layer fault/);
 if(!d.cnb)assert.equal(depth,0);
});
