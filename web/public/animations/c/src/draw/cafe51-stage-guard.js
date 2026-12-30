/* CNB exact 3c72e78 source draw, independently guarded using current APP cuts. 76.313 is stage, 77.312 seek selects next encoded source frame, runtime uses original 77.313 boundary. */
(function(root){
'use strict';
const H=root.Heji;if(!H||!H.cafeA51Draw||typeof H.cafeA51Draw.draw!=='function')return;
const original=H.cafeA51Draw.draw,START=76.313,END=77.313;
let layer=null,fault=null;
function draw(ctx,n,t){
 if(n!==51||H.cafe51StageOff||fault||!Number.isFinite(t)||t<START||t>=END)return false;
 try{
  if(!layer){layer=typeof OffscreenCanvas==='function'?new OffscreenCanvas(1280,720):root.document.createElement('canvas');layer.width=1280;layer.height=720;}
  const lc=layer.getContext('2d');if(!lc)throw Error('51 isolated Canvas2D unavailable');
  lc.setTransform(1,0,0,1,0,0);lc.globalAlpha=1;lc.globalCompositeOperation='source-over';lc.fillStyle='#000';lc.fillRect(0,0,1280,720);
  // The acquired module returns void. Completion without throwing signals success;
  // input remains actual scene time, module clamps to its final measured pose.
  original(lc,t);
  ctx.save();try{ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.drawImage(layer,0,0);}finally{ctx.restore()}
  return true;
 }catch(e){fault=e&&e.message?e.message:String(e);layer=null;return false}
}
H.cafe51Stage={draw,status:()=>({active:!H.cafe51StageOff&&!fault,fault,window:[START,END]})};
})(typeof window!=='undefined'?window:globalThis);
