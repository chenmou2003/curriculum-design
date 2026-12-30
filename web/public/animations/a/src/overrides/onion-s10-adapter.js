/* S10: single reusable transparent Canvas isolates local dark onion occlusion.
 * The original scene's alpha is applied once using SCREEN, preserving neighbours. */
(function(root){
 'use strict';
 var A=root.HejiA,V=A&&A.onionS10;
 if(!V||typeof V.draw!=='function'||typeof V.original!=='function')return;
 var old=V.original,W=1280,H=720,T0=19.067,T1=20.2,M=.15,layer,c,fault=null;
 if(A.scenes.onion.hejiOnionS10)return;
 function get(ctx){
   var q=Math.min(1,Math.max(.25,Math.min(ctx.canvas.width/W,ctx.canvas.height/H))),w=Math.round(W*q),h=Math.round(H*q);
   if(!layer||layer.width!==w||layer.height!==h){
     layer=typeof root.OffscreenCanvas==='function'?new root.OffscreenCanvas(w,h):root.document.createElement('canvas');layer.width=w;layer.height=h;c=layer.getContext('2d',{alpha:true});
     if(!c)throw Error('S10 composition context unavailable');
   }
   return c;
 }
 function draw(ctx,t,alpha,u,flashes){
   if(A.onionS10Off||A.hifiOff||fault||!Number.isFinite(t)||t<T0-M-.000001||t>T1+M+.000001||!Number.isFinite(alpha))return old.apply(this,arguments);
   if(alpha<=.005)return;
   try{
     var g=get(ctx);g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,layer.width,layer.height);g.setTransform(layer.width/W,0,0,layer.height/H,0,0);
     // Opaque local skins/leaves may obscure other S10 objects, not S09/M01.
     V.draw(g,t,1,u);
     ctx.save();try{ctx.globalCompositeOperation='screen';if(ctx.globalCompositeOperation!=='screen')throw Error('SCREEN unavailable');ctx.globalAlpha=Math.max(0,Math.min(1,alpha*ctx.globalAlpha));ctx.drawImage(layer,0,0,W,H)}finally{ctx.restore()}
   }catch(e){fault=e&&e.message?e.message:String(e);layer=null;c=null;return old.apply(this,arguments)}
 }
 draw.hejiOnionS10=true;A.scenes.onion=draw;
 A.onionS10Adapter={status:function(){return {active:!A.onionS10Off&&!A.hifiOff&&!fault,fault:fault,width:layer?layer.width:0,height:layer?layer.height:0}},restore:function(){if(A.scenes.onion===draw)A.scenes.onion=old;layer=null;c=null}};
})(typeof window!=='undefined'?window:globalThis);
