/* Stage wrapper for exact private CNB module a5a50b6a. Source local 74.579
 * remains previous frame, 74.613 is next scene, agreeing runtime cut. */
(function(root){
'use strict';
const H=root.Heji;if(!H||!H.cafeA49Draw||typeof H.cafeA49Draw.draw!=='function')return;
const original=H.cafeA49Draw.draw,START=72.646,END=74.613;
let layer=null,fault=null;
function draw(ctx,n,t){
 if(n!==49||H.cafe49StageOff||fault||!Number.isFinite(t)||t<START||t>=END)return false;
 try{
  if(!layer){layer=typeof OffscreenCanvas==='function'?new OffscreenCanvas(1280,720):root.document.createElement('canvas');layer.width=1280;layer.height=720;}
  const lc=layer.getContext('2d');if(!lc)throw Error('49 isolated Canvas2D unavailable');
  lc.setTransform(1,0,0,1,0,0);lc.globalAlpha=1;lc.globalCompositeOperation='source-over';lc.fillStyle='#000';lc.fillRect(0,0,1280,720);
  // The acquired module returns void. Completion without throwing signals success;
  // input remains actual scene time, module clamps to its final measured pose.
  original(lc,t);
  ctx.save();try{ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.drawImage(layer,0,0);}finally{ctx.restore()}
  return true;
 }catch(e){fault=e&&e.message?e.message:String(e);layer=null;return false}
}
H.cafe49Stage={draw,status:()=>({active:!H.cafe49StageOff&&!fault,fault,window:[START,END]})};
})(typeof window!=='undefined'?window:globalThis);
