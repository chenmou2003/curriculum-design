import test from 'node:test';
import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
import {animations} from '../src/animationCatalog.js';
test('#3 source shoe replacement uses actual PTS, crops and commits only complete layer; #84 and errors delegate',()=>{
 let calls=0,composite=0,depth=0;
 const old=()=>{calls++;return 'old'};
 let H={cropCloseup:{draw:old}},fail=false;
 const finite=(...a)=>assert.ok(a.every(Number.isFinite),'nonfinite canvas argument');
 const g={addColorStop(n){finite(n)}},c={save(){depth++},restore(){depth--;assert.ok(depth>=0)},scale:finite,translate:finite,beginPath(){},rect:finite,clip(){},fill(){if(fail)throw Error('layer fault')},stroke(){},fillRect:finite,moveTo:finite,lineTo:finite,bezierCurveTo:finite,arc:finite,ellipse:finite,closePath(){},clearRect:finite,setTransform:finite,createLinearGradient(...a){finite(...a);return g},createRadialGradient(...a){finite(...a);return g},filter:'none'};
 class O{getContext(){return c}}
 vm.runInNewContext(fs.readFileSync(new URL('../public/animations/c/src/draw/shot3-source-stage.js',import.meta.url),'utf8'),{Heji:H,OffscreenCanvas:O});
 const s=H.shot3SourceStage;
 assert.ok(animations.mv.scripts.indexOf('src/draw/shot84-stage.js')<animations.mv.scripts.indexOf('src/draw/shot3-source-stage.js'));
 assert.ok(animations.mv.scripts.indexOf('src/draw/shot3-source-stage.js')<animations.mv.scripts.indexOf('src/core/renderer.js'));
 assert.equal(s.sample(0.912),null);assert.equal(s.sample(1.946),null);assert.equal(s.sample(NaN),null);
 assert.equal(s.sample(1.046).shoeOutline[0][1],372);
 assert.equal(s.sample(1.746).shoeOutline[0][1],290);
 assert.ok(s.sample(1.746).shoeOutline[0][1]<s.sample(1.746).shoeOutline[11][1],'toe lifts relative to heel');
 let main={drawImage(){composite++}};
 for(let t of [.913,1.046,1.2,1.379,1.58,1.746,1.945]){assert.equal(H.cropCloseup.draw(main,3,t),true);assert.equal(depth,0);}
 assert.equal(composite,7);
 assert.equal(H.cropCloseup.draw(main,84,120.2),'old');assert.equal(H.cropCloseup.draw(main,3,1.946),'old');assert.equal(H.cropCloseup.draw(main,3,NaN),'old');
 H.shot3SourceOff=true;assert.equal(H.cropCloseup.draw(main,3,1.746),'old');H.shot3SourceOff=false;
 fail=true;assert.equal(H.cropCloseup.draw(main,3,1.746),'old');assert.equal(composite,7);
 assert.match(s.status().fault,/layer fault/);
 fail=false;assert.equal(H.cropCloseup.draw(main,3,1.046),'old');assert.equal(composite,7);
 assert.equal(calls,6);s.restore();assert.equal(H.cropCloseup.draw,old);
});
