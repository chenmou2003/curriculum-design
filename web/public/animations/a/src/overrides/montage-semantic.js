/* Stage-only extension: reuse already vetted semantic renderers for the main
 * montage callbacks M02/03/04/07/08/09 while retaining original timeline.
 * No changes to main scene or 21.6–22.3 sourced stroke assets/17-stroke morph. */
(function(root){
'use strict';
const A=root.HejiA;if(!A||!A.scenes)return;
const rows=[
 {kind:'leafVeins',windows:[[20.3,20.433]],src:[8.68,8.88],ad:'leafS04Adapter'},
 {kind:'citrus',windows:[[20.433,20.567]],src:[18.3,18.52],ad:'citrusS09Adapter'},
 {kind:'hands',windows:[[20.567,20.7],[20.967,21.033]],src:[1.40,1.58],ad:'sourceHandS01Adapter'},
 {kind:'bamboo',windows:[[21.033,21.2]],src:[4.02,4.25],ad:'bambooS02Adapter'},
 {kind:'harvest',windows:[[21.2,21.3]],src:[6.30,6.52],ad:'wheatS03Adapter'}
];
let layer=null,lc=null,faults={},calls={};
function get(ctx){let q=Math.min(1,Math.max(.25,Math.min(ctx.canvas.width/1280,ctx.canvas.height/720))),w=Math.round(1280*q),h=Math.round(720*q);if(!layer||layer.width!==w||layer.height!==h){layer=typeof root.OffscreenCanvas==='function'?new root.OffscreenCanvas(w,h):root.document.createElement('canvas');layer.width=w;layer.height=h;lc=layer.getContext('2d',{alpha:true});if(!lc)throw Error('montage layer unavailable')}return lc}
const original={};
for(const row of rows){
 const old=A.scenes[row.kind];if(typeof old!=='function')continue;original[row.kind]=old;
 A.scenes[row.kind]=function(ctx,t,alpha,u,flashes){
   let win=row.windows.find(w=>t>=w[0]&&t<w[1]);if(!win||A.montageSemanticOff||faults[row.kind]||!Number.isFinite(alpha))return old.apply(this,arguments);
   let ad=A[row.ad];if(!ad||!ad.status().active||ad.status().fault)return old.apply(this,arguments);
   if(alpha<=.005)return;
   try {
    let g=get(ctx),p=Math.max(0,Math.min(1,(t-win[0])/(win[1]-win[0]))),mt=row.src[0]+(row.src[1]-row.src[0])*p;
    g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,layer.width,layer.height);g.setTransform(layer.width/1280,0,0,layer.height/720,0,0);
    // Full isolated accepted botanical art. Actual render time t remains
    // unchanged: only the content's local phase is remapped by its window.
    // Source-local time is in the main hand/leaf range, so the latest wrapper
    // cannot re-enter this montage window. Keep the original captured adapter as fallback.
    let hand=row.kind==='hands'&&mt>=0&&mt<3&&A.s01V3?.motionProbe&&A.s01V3.status().active&&!A.s01V3.status().fault;
    let leaf=row.kind==='leafVeins'&&mt>=7.45&&mt<=10.217&&A.leafS04?.motionProbe&&!A.leafS04Off;
    let latest=!A.montageLatestMotionOff&&(hand||leaf)&&typeof A.scenes[row.kind]==='function'?A.scenes[row.kind]:old;
    latest.call(this,g,mt,1,p,flashes);
    if(hand&&latest!==old&&(!A.s01V3.status().active||A.s01V3.status().fault))throw Error(A.s01V3.status().fault||'latest hand unavailable');
    const state=ad.status();if(!state.active||state.fault)throw Error(state.fault||'subadapter unavailable');
    ctx.save();try{ctx.globalCompositeOperation='screen';if(ctx.globalCompositeOperation!=='screen')throw Error('screen unsupported');ctx.globalAlpha=Math.max(0,Math.min(1,alpha*ctx.globalAlpha));ctx.drawImage(layer,0,0,1280,720)}finally{ctx.restore()}
    calls[row.kind]=(calls[row.kind]||0)+1;
   }catch(e){faults[row.kind]=String(e&&e.message||e);layer=null;lc=null;old.apply(this,arguments)}
 };
}
A.montageSemanticStage={rows,status:()=>({calls:{...calls},faults:{...faults}}),restore:()=>{for(const [k,v] of Object.entries(original))A.scenes[k]=v}};
})(typeof window!=='undefined'?window:globalThis);
