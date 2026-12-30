/* Whole-scene blend for S08. Isolate Tea semantic module's black-fill occlusion. */
(function(root){
 'use strict';
 var A=root.HejiA,V=A&&A.teaSemantic;
 if(!V||typeof V.draw!=='function'||typeof V.original!=='function')return;
 var old=V.original,W=1280,H=720,T0=16.8,T1=17.833,M=.15,layer,c,fault=null;
 if(A.scenes.tearows.hejiTeaS08)return;
 function get(ctx){
   var q=Math.min(1,Math.max(.25,Math.min(ctx.canvas.width/W,ctx.canvas.height/H))),w=Math.round(W*q),h=Math.round(H*q);
   if(!layer||layer.width!==w||layer.height!==h){layer=typeof root.OffscreenCanvas==='function'?new root.OffscreenCanvas(w,h):root.document.createElement('canvas');layer.width=w;layer.height=h;c=layer.getContext('2d',{alpha:true});if(!c)throw Error('S08 composition context unavailable')}
   return c;
 }
 function draw(ctx,t,alpha,u,flashes){
   if(A.teaSemanticOff||A.hifiOff||fault||!Number.isFinite(t)||t<T0-M-.000001||t>T1+M+.000001||!Number.isFinite(alpha))return old.apply(this,arguments);
   if(alpha<=.005)return;
   try{
     var g=get(ctx);g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,layer.width,layer.height);g.setTransform(layer.width/W,0,0,layer.height/H,0,0);
     // Compose the original semantic artwork at full opacity. Its local dark foliage
     // may occlude other tea foliage, but never pixels of the neighbouring scene.
     V.draw(g,t,1,u,A.scene?A.scene.beatPulse(t):0);
     ctx.save();try{ctx.globalCompositeOperation='screen';if(ctx.globalCompositeOperation!=='screen')throw Error('SCREEN unavailable');ctx.globalAlpha=Math.max(0,Math.min(1,alpha*ctx.globalAlpha));ctx.drawImage(layer,0,0,W,H)}finally{ctx.restore()}
   }catch(e){fault=e&&e.message?e.message:String(e);layer=null;c=null;return old.apply(this,arguments)}
 }
 draw.hejiTeaS08=true;A.scenes.tearows=draw;
 A.teaS08Adapter={status:function(){return {active:!A.teaSemanticOff&&!A.hifiOff&&!fault,fault:fault,width:layer?layer.width:0,height:layer?layer.height:0}},restore:function(){if(A.scenes.tearows===draw)A.scenes.tearows=old;layer=null;c=null}};
})(typeof window!=='undefined'?window:globalThis);
