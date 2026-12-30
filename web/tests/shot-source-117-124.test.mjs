import test from 'node:test';import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';import crypto from 'node:crypto';
import {animations} from '../src/animationCatalog.js';
const file=p=>new URL('../public/animations/c/src/'+p,import.meta.url);
const defs=[{"n":117,"win":[179.213,180.813],"times":[179.213,179.413,179.613,179.813,180.013,180.213,180.413,180.613,180.779,180.812],"hash":"0353a8263bbaa6f5cbebf0d8f12696b6e6e7a7844d32daff477041e576c9e0d5","file":"shot117-source.js","stage":"shot117SourceStage","off":"shot117SourceOff"},{"n":124,"win":[190.979,193.279],"times":[190.979,191.213,191.479,191.746,192.013,192.279,192.546,192.813,193.079,193.246,193.278],"hash":"e1dad0853e340cf081209bfa6baa6c59a894fdff1b7cfabf9e5310bd0d54faf5","file":"shot124-source.js","stage":"shot124SourceStage","off":"shot124SourceOff"}];
for(const d of defs)test('#'+d.n+' independent complete-commit source layer finite coordinates, exact gates, fault, adjacent cuts and toggle',()=>{
 const renderer=fs.readFileSync(file('core/renderer.js'),'utf8');assert.ok(renderer.includes('sh.n === '+d.n+' && H.'+d.stage));
 assert.ok(animations.mv.scripts.indexOf('src/draw/'+d.file)<animations.mv.scripts.indexOf('src/core/renderer.js'));
 const H={},n=v=>assert.ok(v.every(Number.isFinite),'finite shape');
 class P{rect(...v){n(v)}ellipse(...v){n(v)}lineTo(...v){n(v)}moveTo(...v){n(v)}bezierCurveTo(...v){n(v)}quadraticCurveTo(...v){n(v)}closePath(){}roundRect(...v){n(v)}}
 let depth=0,composite=0,clear=0,fail=false,lastRect=[],transforms=[];const g={addColorStop(...v){n([v[0]])}};
 let c={globalAlpha:1,filter:'none',save(){depth++},restore(){depth--;assert.ok(depth>=0)},scale(...v){n(v)},translate(...v){n(v);transforms.push(v)},rotate(...v){n(v)},beginPath(){},rect(...v){n(v)},clip(){},fill(){if(fail)throw Error('layer fault')},stroke(){},fillRect(...v){n(v);lastRect=v},strokeRect(...v){n(v)},moveTo(...v){n(v)},lineTo(...v){n(v)},bezierCurveTo(...v){n(v)},quadraticCurveTo(...v){n(v)},ellipse(...v){n(v)},arc(...v){n(v)},closePath(){},createLinearGradient(...v){n(v);return g},createRadialGradient(...v){n(v);return g},setTransform(...v){n(v)},clearRect(...v){n(v);clear++}};
 class O{getContext(){return c}}
 const vc=vm.createContext({Heji:H,Path2D:P,OffscreenCanvas:O});vc.global=vc;
 if(d.cnb){const src=fs.readFileSync(file('draw/cafea49.js'));assert.equal(crypto.createHash('sha256').update(src).digest('hex'),'9e0fda90be129b5092755c3198219d6082e6b3bbeb7eb336d8ccbcf999f0ddd3');vm.runInContext(src.toString(),vc)}
 const exact=fs.readFileSync(file('draw/'+d.file));assert.equal(crypto.createHash('sha256').update(exact).digest('hex'),d.hash);vm.runInContext(exact.toString(),vc);const S=H[d.stage],main={save(){},restore(){},setTransform(...v){n(v)},drawImage(){composite++}},draw=(t,shot=d.n)=>d.cnb?S.draw(main,shot,t):S.draw(main,t);
 for(const t of d.times){if(S.sample){let s=S.sample(t);const visit=v=>{if(typeof v==="number")n([v]);else if(v&&typeof v==="object")Object.values(v).forEach(visit)};visit(s);}const m=S.sample(t).v.slice(13,16);assert.ok(m[0]>=280&&m[0]<=455&&m[1]>=208&&m[1]<=355&&m[2]>=.79&&m[2]<=1.01);transforms=[];assert.equal(draw(t),true,S.status().fault||"failed");assert.deepEqual(transforms.at(-1),[m[0],m[1]]);assert.deepEqual(lastRect,[39,319,23,720]);assert.equal(depth,0);}
 assert.equal(composite,d.times.length);if(!d.cnb&&d.n!==97)assert.equal(clear,0);
 assert.equal(draw(d.win[0]-.001),false);assert.equal(draw(d.win[1]),false);assert.equal(draw(NaN),false);
 if(d.cnb){assert.equal(draw(73.5,48),false);assert.equal(draw(74.613,50),false);}
 H[d.off]=true;assert.equal(draw(d.times[3]),false);H[d.off]=false;
 fail=true;assert.equal(draw(d.times[3]),false);assert.equal(composite,d.times.length);assert.match(S.status().fault,/layer fault/);
 if(!d.cnb)assert.equal(depth,0);
});
