/* S05-only adapter. Source layers/anchors/flashbacks and audio clock remain unchanged. */
(function(root){
  'use strict';
  var A=root.HejiA, G=root.GrapesS05V3;
  if(!A || !A.scenes || !G || G.version!==3 || typeof G.draw!=='function') return;
  var old=A.scenes.grapes;
  if(typeof old!=='function' || old.hejiGrapesV3) return;
  var W=1280,H=720,T0=10.067,T1=14.2,FADE=.15;
  var layer, layerCtx, fault=null;
  function scaleFor(ctx){
    var c=ctx.canvas;
    return Math.min(1, Math.max(.25,Math.min(c&&c.width?c.width/W:1,c&&c.height?c.height/H:1)));
  }
  function ensureLayer(ctx){
    var scale=scaleFor(ctx), w=Math.round(W*scale),h=Math.round(H*scale);
    if(!layer || layer.width!==w || layer.height!==h){
      if(typeof root.OffscreenCanvas==='function') layer=new root.OffscreenCanvas(w,h);
      else if(root.document&&root.document.createElement){layer=root.document.createElement('canvas');layer.width=w;layer.height=h;}
      else throw new Error('Canvas2D composition layer unavailable');
      layerCtx=layer.getContext('2d',{alpha:true});
      if(!layerCtx)throw new Error('Canvas2D composition context unavailable');
    }
    return layerCtx;
  }
  function draw(ctx,t,alpha,u,flashes){
    if(A.grapesV3Off||A.hifiOff||fault||!Number.isFinite(t)||t<T0-FADE-1e-7||t>T1+FADE+1e-7||!Number.isFinite(alpha))
      return old.apply(this,arguments);
    if(alpha<=.005) return;
    try{
      var c=ensureLayer(ctx);
      // Reset only the temporary layer; v3 paints opaque black and sets its own per-object alpha.
      c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';c.globalAlpha=1;
      c.clearRect(0,0,layer.width,layer.height);
      c.setTransform(layer.width/W,0,0,layer.height/H,0,0);
      G.draw(c,t); // original absolute time, no generated clock or baked frames
      // The v3 layer is black-backed. SCREEN leaves existing dark/bright neighbour lines intact;
      // black is the identity element and alpha is applied once to the composed scene.
      // At full-opacity S05 the underlying original scene is black, so the v3 colours are unchanged.
      ctx.save();
      try{
        ctx.globalCompositeOperation='screen';
        if(ctx.globalCompositeOperation!=='screen') throw new Error('Canvas SCREEN compositing unavailable');
        ctx.globalAlpha=Math.max(0,Math.min(1,alpha*(Number.isFinite(ctx.globalAlpha)?ctx.globalAlpha:1)));
        ctx.drawImage(layer,0,0,W,H);
      } finally { ctx.restore(); }
    }catch(e){
      fault=e&&e.message?e.message:String(e);
      layer=null;layerCtx=null; // do not repeatedly attempt a failed layer
      return old.apply(this,arguments);
    }
  }
  draw.hejiGrapesV3=true;
  A.scenes.grapes=draw;
  A.grapesS05V3Adapter={
    range:[T0,T1],transitionMargin:FADE,
    status:function(){return {active:!A.grapesV3Off&&!A.hifiOff&&!fault,fault:fault,width:layer?layer.width:0,height:layer?layer.height:0};},
    restore:function(){if(A.scenes.grapes===draw)A.scenes.grapes=old;layer=null;layerCtx=null;}
  };
})(typeof window!=='undefined'?window:globalThis);
