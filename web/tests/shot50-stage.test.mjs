import test from 'node:test';
import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
import {animations} from '../src/animationCatalog.js';
test('#50 source crop/layer composition only commits on correct cut and completed draw',()=>{
 const renderer=fs.readFileSync(new URL('../public/animations/c/src/core/renderer.js',import.meta.url),'utf8');
 assert.ok(renderer.includes('sh.n === 50 && H.shot50SourceStage && H.shot50SourceStage.draw(ctx,t)'));
 assert.ok(animations.mv.scripts.indexOf('src/draw/shot50-source.js')<animations.mv.scripts.indexOf('src/core/renderer.js'));
 const H={},n=v=>assert.ok(v.every(Number.isFinite),'finite');
 class P{moveTo(...v){n(v)}bezierCurveTo(...v){n(v)}closePath(){}}
 let depth=0,composite=0,clear=0,fail=false;const g={addColorStop(...v){n([v[0]])}};
 let c={globalAlpha:1,filter:'none',save(){depth++},restore(){depth--;assert.ok(depth>=0)},scale(...v){n(v)},translate(...v){n(v)},rotate(...v){n(v)},beginPath(){},rect(...v){n(v)},clip(){},fill(){if(fail)throw Error('layer fault')},stroke(){},fillRect(...v){n(v)},strokeRect(...v){n(v)},moveTo(...v){n(v)},lineTo(...v){n(v)},bezierCurveTo(...v){n(v)},ellipse(...v){n(v)},createLinearGradient(...v){n(v);return g},createRadialGradient(...v){n(v);return g},setTransform(...v){n(v)},clearRect(...v){n(v);clear++}};
 class O{getContext(){return c}}
 vm.runInNewContext(fs.readFileSync(new URL('../public/animations/c/src/draw/shot50-source.js',import.meta.url),'utf8'),{Heji:H,Path2D:P,OffscreenCanvas:O});
 const S=H.shot50SourceStage,main={save(){},restore(){},setTransform(...v){n(v)},drawImage(){composite++}};
 assert.equal(S.sample(74.779).candles.filter(q=>q[4]===1).length,1);assert.equal(S.sample(75.446).candles.filter(q=>q[4]===1).length,2);assert.equal(S.sample(76.146).fan[4],1);
 const times=[74.613,74.779,75.1,75.446,75.8,76.146,76.312];
 for(let t of times){let s=S.sample(t);for(const v of Object.values(s))n(Array.isArray(v)?v.flat(Infinity):[v]);assert.equal(S.draw(main,t),true);assert.equal(depth,0);}
 assert.equal(composite,times.length);assert.equal(clear,times.length);
 assert.equal(S.draw(main,74.612),false);assert.equal(S.draw(main,76.313),false);assert.equal(S.draw(main,NaN),false);
 H.shot50SourceOff=true;assert.equal(S.draw(main,75.446),false);H.shot50SourceOff=false;
 fail=true;assert.equal(S.draw(main,75.446),false);assert.equal(depth,0);assert.equal(composite,times.length);assert.match(S.status().fault,/layer fault/);
});
