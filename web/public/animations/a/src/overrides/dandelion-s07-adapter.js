/* S07 whole semantic scene with alpha-safe original cross dissolves. */
(function(root){
 'use strict';
 var A=root.HejiA,V=root.HejiDandelionS07Semantic;if(!A||!A.scenes||!V||typeof V.draw!=='function')return;
 var old=A.scenes.dandelion;if(typeof old!=='function'||old.hejiDandelionS07)return;
 var W=1280,H=720,T0=15.433,T1=16.8,M=.15,layer,c,fault=null;
 function get(ctx){var q=Math.min(1,Math.max(.25,Math.min(ctx.canvas.width/W,ctx.canvas.height/H))),w=Math.round(W*q),h=Math.round(H*q);
   if(!layer||layer.width!==w||layer.height!==h){layer=typeof root.OffscreenCanvas==='function'?new root.OffscreenCanvas(w,h):root.document.createElement('canvas');layer.width=w;layer.height=h;c=layer.getContext('2d',{alpha:true});if(!c)throw Error('S07 composition context unavailable')}return c}
 function draw(ctx,t,alpha,u,flashes){
   if(A.dandelionS07Off||A.hifiOff||fault||!Number.isFinite(t)||t<T0-M-.000001||t>T1+M+.000001||!Number.isFinite(alpha))return old.apply(this,arguments);
   if(alpha<=.005)return;
   try{var g=get(ctx);g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,layer.width,layer.height);g.setTransform(layer.width/W,0,0,layer.height/H,0,0);
     V.draw(g,t);
     ctx.save();try{ctx.globalCompositeOperation='screen';if(ctx.globalCompositeOperation!=='screen')throw Error('SCREEN unavailable');ctx.globalAlpha=Math.max(0,Math.min(1,alpha*ctx.globalAlpha));ctx.drawImage(layer,0,0,W,H)}finally{ctx.restore()}
   }catch(e){fault=e&&e.message?e.message:String(e);layer=null;c=null;return old.apply(this,arguments)}
 }
 draw.hejiDandelionS07=true;A.scenes.dandelion=draw;
 A.dandelionS07Adapter={status:function(){return {active:!A.dandelionS07Off&&!A.hifiOff&&!fault,fault:fault,width:layer?layer.width:0,height:layer?layer.height:0}},restore:function(){if(A.scenes.dandelion===draw)A.scenes.dandelion=old;layer=null;c=null}};
})(typeof window!=='undefined'?window:globalThis);
