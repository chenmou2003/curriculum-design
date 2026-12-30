import test from 'node:test';import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
import {animations} from '../src/animationCatalog.js';
test('A six montage windows reuse approved semantic content at local phase without altering absolute cuts or final strokes; fault uses actual time',()=>{
 let called=[],kindNames=['leafVeins','citrus','hands','bamboo','harvest'],adNames=['leafS04Adapter','citrusS09Adapter','sourceHandS01Adapter','bambooS02Adapter','wheatS03Adapter'],A={scenes:{}},fault=false,composite=0;
 for(let i=0;i<kindNames.length;i++){const k=kindNames[i];A.scenes[k]=function(ctx,t){called.push({k,t});if(fault&&t<20)throw Error('test fail')};A[adNames[i]]={status:()=>({active:true,fault:null})}}
 let layer={setTransform(){},clearRect(){}};
 class O{constructor(w,h){this.width=w;this.height=h}getContext(){return layer}}
 let c={canvas:{width:640,height:360},globalAlpha:1,globalCompositeOperation:'source-over',save(){},restore(){},drawImage(){composite++}};
 assert.ok(animations.mercedes.scripts.indexOf('src/scene.js')<animations.mercedes.scripts.indexOf('src/overrides/montage-semantic.js'));
 vm.runInNewContext(fs.readFileSync(new URL('../public/animations/a/src/overrides/montage-semantic.js',import.meta.url),'utf8'),{HejiA:A,OffscreenCanvas:O});
 for(const [k,t] of [['leafVeins',20.366],['citrus',20.5],['hands',20.63],['hands',21.0],['bamboo',21.116],['harvest',21.25]]){A.scenes[k](c,t,1,.5);assert.ok(called.at(-1).t<20)}
 assert.equal(composite,6);
 for(const [k,t] of [['hands',1.5],['leafVeins',8.8],['bamboo',21.21],['harvest',21.4],['citrus',22.2],['hands',22.3],['harvest',23.2]]){A.scenes[k](c,t,1,.5);assert.equal(called.at(-1).t,t);}
 A.montageSemanticOff=true;A.scenes.citrus(c,20.5,1,.5);assert.equal(called.at(-1).t,20.5);A.montageSemanticOff=false;
 fault=true;A.scenes.citrus(c,20.5,1,.5);assert.equal(called.at(-1).t,20.5);assert.match(A.montageSemanticStage.status().faults.citrus,/test fail/);assert.equal(composite,6);
});
