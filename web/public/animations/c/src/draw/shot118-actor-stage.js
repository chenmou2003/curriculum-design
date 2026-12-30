/* #118, only the supplied 6 measured PTS. Actor geometry already lives in
   960×720 picture space; add 160 horizontally once, NEVER coffee-camera scale.
   Unknown wrists/ankles remain invisible; lower visible fabric can retain the
   existing source mask. No singer drawings in the measured full occlusion. */
(function(root){
 'use strict';
 var H=root.Heji;if(!H||!H.shot118ActorAnchors)return;
 var F=H.shot118ActorAnchors.frames;
 var mix=(a,b,u)=>a+(b-a)*u,pt=(a,b,u)=>a&&b?[mix(a[0],b[0],u),mix(a[1],b[1],u)]:null;
 function interMap(a,b,names,u){if(!a||!b)return null;var out={};names.forEach(k=>out[k]=pt(a[k],b[k],u));return out}
 function mixArm(a,b,u){return interMap(a,b,['shoulder','elbow','wrist'],u)}
 function actorBetween(a,b,u){
  return {head:Object.assign(interMap(a.head,b.head,['center','top','chin'],u)||{},{tiltDeg:mix(a.head.tiltDeg,b.head.tiltDeg,u)}),
   shoulders:interMap(a.shoulders,b.shoulders,['L','R'],u),torso:interMap(a.torso,b.torso,['L','R','hemL','hemR'],u),hip:pt(a.hip,b.hip,u),
   knees:interMap(a.knees,b.knees,['L','R'],u),ankles:interMap(a.ankles,b.ankles,['L','R'],u),feet:interMap(a.feet,b.feet,['L','R'],u),
   arms:{L:mixArm(a.arms.L,b.arms.L,u),R:mixArm(a.arms.R,b.arms.R,u)},mic:null};
 }
 function sample(t){
  if(!Number.isFinite(t))return null;
  for(var i=0;i<F.length;i++)if(Math.abs(t-F[i].t)<=.017){
   var f=F[i];return {t:t,source:[f.t],actor:f.actor,fullyOccluded:!f.actor.head,coffeeMachine:f.coffeeMachine};
  }
  // Only interpolate consecutive *visible* measured poses. No interpolation to/from an
  // occlusion (182.446), no extrapolation before first or after last measured source PTS.
  for(var i=0;i<F.length-1;i++){var a=F[i],b=F[i+1];if(t>a.t&&t<b.t&&a.actor.head&&b.actor.head){
    var u=(t-a.t)/(b.t-a.t);return {t:t,source:[a.t,b.t],actor:actorBetween(a.actor,b.actor,u),fullyOccluded:false,coffeeMachine:u<.5?a.coffeeMachine:b.coffeeMachine};
  }}
  return null;
 }
 function grad(c,x0,y0,x1,y1,colors){
  var g=c.createLinearGradient(x0,y0,x1,y1);colors.forEach((x,i)=>g.addColorStop(i/(colors.length-1),x));return g;
 }
 function fill(c,p,f){c.fillStyle=f;c.fill(p)}
 function ln(c,p,s,w){c.strokeStyle=s;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.stroke(p)}
 function curve(c,arr,s,w){var p=new Path2D();p.moveTo(arr[0],arr[1]);p.bezierCurveTo(arr[2],arr[3],arr[4],arr[5],arr[6],arr[7]);ln(c,p,s,w)}
 function poly(pts){var p=new Path2D();p.moveTo(pts[0][0],pts[0][1]);for(var i=1;i<pts.length;i++)p.lineTo(pts[i][0],pts[i][1]);p.closePath();return p}
 function maskPath(groups){var p=new Path2D(),count=0;for(var g of groups||[]){var cs=Array.isArray(g[0]?.[0])?g:[g];for(var q of cs){if(!q||q.length<3)continue;p.moveTo(q[0][0],q[0][1]);for(var i=1;i<q.length;i++)p.lineTo(q[i][0],q[i][1]);p.closePath();count++;}}return count?p:null}
 function leg(c,a,side,pr){
   var h=a.hip,k=a.knees[side],ank=a.ankles[side],foot=a.feet[side];if(!h||!k)return;
   var hip=[h[0]+(side==='L'?-16:16),h[1]-3],w=side==='L'?25:22,kw=side==='L'?19:17,p=new Path2D();
   var d=(k[0]-hip[0]),y0=hip[1],y1=k[1];
   p.moveTo(hip[0]-w,y0);p.bezierCurveTo(hip[0]-w+d*.44,y0+36,k[0]-kw-4,y1-23,k[0]-kw,y1);
   if(ank){var x2=ank[0],y2=ank[1],aw=side==='L'?14:12;
    p.bezierCurveTo(k[0]-kw+1,y1+22,x2-aw-3,y2-18,x2-aw,y2);
    p.quadraticCurveTo(x2,y2+4,x2+aw,y2-1);
    p.bezierCurveTo(x2+aw,y2-22,k[0]+kw+4,y1+24,k[0]+kw,y1);
   }else p.quadraticCurveTo(k[0],y1+9,k[0]+kw,y1);
   p.bezierCurveTo(k[0]+kw+4,y1-28,hip[0]+w+d*.35,y0+35,hip[0]+w,y0);p.closePath();
   var tone=grad(c,Math.min(hip[0],k[0])-w,y0,Math.max(hip[0],k[0])+w,y1,['#bf9c8c','#e3cbbf','#b49788','#ac897d']);
   fill(c,p,tone);
   curve(c,[hip[0]-w+6,y0+9,hip[0]-w+6+d*.4,y0+42,k[0]-kw+6,y1-24,k[0]-kw+6,y1-3],'rgba(250,230,211,.43)',2.2);
   curve(c,[hip[0]+w-8,y0+13,hip[0]+w+d*.2,y0+36,k[0]+kw-6,y1-25,k[0]+kw-5,y1-3],'rgba(112,81,68,.44)',2.0);
   curve(c,[k[0]-kw+4,y1-7,k[0]-9,y1-13,k[0]+5,y1-7,k[0]+kw-2,y1+2],'rgba(122,90,77,.42)',1.9);
   if(ank){
     curve(c,[k[0]-kw+7,y1+7,k[0]-kw+5,y1+28,ank[0]-8,ank[1]-16,ank[0]-8,ank[1]-1],'rgba(248,225,212,.34)',1.8);
   }else{
     // No ankle estimate. Retain only measured lower fabric from nearest existing source mask,
     // clipped to this knee's corridor and below the knee. Existing foreground masks finish occlusion.
     var measured=maskPath(pr&&pr.pants);
     if(measured){c.save();c.beginPath();c.rect(k[0]-34,y1-2,68,720-y1+2);c.clip();
       c.fillStyle=grad(c,k[0]-25,y1,k[0]+25,y1+100,['#b9988b','#d8bdb0','#b49585']);c.fill(measured,'evenodd');c.restore();}
   }
   if(foot){
     if(!ank){
       // A visible shoe patch is recorded, but not its ankle. Use its measured mask, not a bridge.
       var m=maskPath(pr&&pr.shoes);if(m){c.save();c.beginPath();c.rect(foot[0]-20,foot[1]-13,40,28);c.clip();c.fillStyle='#31241d';c.fill(m,'evenodd');c.restore();}
     }else shoe(c,ank,foot,side);
   }
 }
 function shoe(c,ank,foot,side){
   var x=foot[0],y=foot[1],dir=foot[0]>=ank[0]?1:-1,p=new Path2D();
   var hX=ank[0]-dir*9,tip=x+dir*16;
   p.moveTo(hX,ank[1]-3);p.quadraticCurveTo(ank[0]+dir*1,y-11,x+dir*6,y-9);p.quadraticCurveTo(tip,y-5,tip,y+3);p.quadraticCurveTo(x+dir*6,y+9,hX,y+7);p.closePath();
   fill(c,p,grad(c,hX,y-8,tip,y+6,['#3c2e26','#191311','#2c201a']));
   curve(c,[hX,y+5,hX+dir*9,y+6,tip-dir*7,y+5,tip,y+3],'rgba(135,102,77,.65)',1.5);
 }
 function torso(c,a){
   var L=a.shoulders.L,R=a.shoulders.R,h=a.hip,t=a.torso,hd=a.head;
   var p=new Path2D();p.moveTo(L[0]+10,L[1]-15);
   p.bezierCurveTo(L[0]-1,L[1]-3,L[0]-12,L[1]+6,t.L[0]+8,t.L[1]+14);
   p.bezierCurveTo(t.L[0]+2,t.L[1]+31,t.hemL[0]-1,t.hemL[1]-18,t.hemL[0],t.hemL[1]);
   p.quadraticCurveTo(h[0]-4,Math.max(t.hemL[1],t.hemR[1])+7,t.hemR[0],t.hemR[1]);
   p.bezierCurveTo(t.hemR[0]+3,t.hemR[1]-29,t.R[0]-2,t.R[1]+18,R[0]+2,R[1]+9);
   p.quadraticCurveTo(R[0]-3,R[1]-8,R[0]-8,R[1]-13);
   p.quadraticCurveTo(hd.chin[0]-8,hd.chin[1]-10,L[0]+10,L[1]-15);p.closePath();
   fill(c,p,grad(c,L[0]-30,L[1],R[0]+25,t.hemR[1],['#27292e','#222225','#1a181c','#332b29']));
   // jacket silhouette/lapels: narrow realistic collar and warm shirt in the V.
   var shirt=poly([[hd.chin[0]-11,hd.chin[1]-5],[hd.chin[0]+6,hd.chin[1]-2],[R[0]-1,R[1]+20],[hd.chin[0]+1,R[1]+53],[hd.chin[0]-18,L[1]+22]]);
   fill(c,shirt,grad(c,hd.chin[0]-12,hd.chin[1],hd.chin[0]+14,R[1]+38,['#bfa394','#e4cbbc','#a97e70']));
   var lapelL=poly([[L[0]+11,L[1]-8],[hd.chin[0]-13,hd.chin[1]+3],[hd.chin[0]-4,R[1]+58],[L[0]+16,L[1]+42],[L[0]+27,L[1]+34]]);
   var lapelR=poly([[R[0]-10,R[1]-5],[hd.chin[0]+8,hd.chin[1]-2],[hd.chin[0]+1,R[1]+58],[R[0]+6,R[1]+33],[R[0]-2,R[1]+24]]);
   fill(c,lapelL,'#343337');fill(c,lapelR,'#29282c');
   curve(c,[L[0]+9,L[1]+9,L[0]+23,L[1]+34,hd.chin[0]-13,R[1]+47,hd.chin[0]-3,R[1]+75],'rgba(110,96,86,.38)',1.6);
   curve(c,[hd.chin[0]-3,R[1]+75,h[0]+3,R[1]+105,h[0]+5,t.hemR[1]-19,h[0]+2,t.hemR[1]],'rgba(99,86,77,.36)',1.5);
   curve(c,[t.hemL[0]+5,t.hemL[1]-3,h[0]-22,t.hemL[1]+6,h[0]-13,t.hemR[1]+3,t.hemR[0]-7,t.hemR[1]-5],'rgba(107,92,81,.29)',1.6);
   c.fillStyle='#8e8174';c.beginPath();c.ellipse(h[0]+3,t.hemR[1]-28,2.0,2.3,0,0,Math.PI*2);c.fill();
 }
 function arm(c,s,known,side,a){
   if(!s||!s.shoulder||!s.elbow)return;
   var sh=s.shoulder,e=s.elbow,w=s.wrist,stop=w||[side==='L'?a.torso.hemL[0]+10:a.torso.hemR[0]-10,side==='L'?a.torso.hemL[1]-7:a.torso.hemR[1]-7];
   var p=new Path2D(),ww=side==='L'?13:12;
   p.moveTo(sh[0]-ww,sh[1]+1);p.bezierCurveTo(sh[0]-ww-5,sh[1]+25,e[0]-ww,e[1]-15,e[0]-ww,e[1]+1);
   p.bezierCurveTo(e[0]-ww,e[1]+20,stop[0]-8,stop[1]-7,stop[0]-7,stop[1]);
   p.quadraticCurveTo(stop[0],stop[1]+4,stop[0]+7,stop[1]);p.bezierCurveTo(stop[0]+8,stop[1]-16,e[0]+ww,e[1]+20,e[0]+ww,e[1]);
   p.bezierCurveTo(e[0]+ww,e[1]-22,sh[0]+ww+2,sh[1]+24,sh[0]+ww,sh[1]-4);p.closePath();
   fill(c,p,grad(c,sh[0]-14,sh[1],e[0]+14,stop[1],['#36363b','#25262b','#1a191c']));
   curve(c,[sh[0]-ww+4,sh[1]+9,sh[0]-ww+3,sh[1]+34,e[0]-ww+5,e[1]-16,e[0]-ww+4,e[1]+2],'rgba(115,102,92,.32)',1.4);
   if(w&&known){
     var hand=new Path2D();hand.moveTo(w[0]-5,w[1]-4);hand.quadraticCurveTo(w[0]-7,w[1]+8,w[0]-2,w[1]+16);hand.quadraticCurveTo(w[0]+2,w[1]+22,w[0]+6,w[1]+15);hand.quadraticCurveTo(w[0]+9,w[1]+8,w[0]+5,w[1]-4);hand.closePath();
     fill(c,hand,grad(c,w[0]-5,w[1],w[0]+6,w[1]+17,['#a36e53','#d39b80','#9c624c']));
   } // Unknown wrist never yields an invented hand.
 }
 function head(c,a){
   var h=a.head,ce=h.center,L=a.shoulders.L,R=a.shoulders.R,Hg=Math.max(55,h.chin[1]-h.top[1]),Wg=Hg*.72;
   // A short natural neck meets the shirt collar. In profile the chin is right of center.
   var neck=new Path2D();neck.moveTo(ce[0]-Wg*.26,ce[1]+Hg*.21);neck.quadraticCurveTo(ce[0]-Wg*.34,L[1]-5,L[0]+13,L[1]+3);
   neck.quadraticCurveTo(h.chin[0]+1,R[1]+13,R[0]-5,R[1]-3);neck.quadraticCurveTo(h.chin[0]-1,ce[1]+Hg*.32,h.chin[0],ce[1]+Hg*.27);neck.closePath();
   fill(c,neck,grad(c,ce[0]-18,ce[1]+14,ce[0]+22,R[1]+13,['#885a44','#bf896e','#98634d']));
   c.save();c.translate(ce[0],ce[1]);c.rotate((h.tiltDeg||0)*Math.PI/180*.18);c.scale(Wg/58,Hg/76);
   // Right-facing portrait: hairline, nose projection, philtrum, jaw and ear.
   var face=new Path2D();face.moveTo(-22,-28);face.bezierCurveTo(-14,-38,2,-39,14,-32);
   face.quadraticCurveTo(25,-27,25,-17);face.quadraticCurveTo(27,-7,30,-2);face.quadraticCurveTo(35,3,31,5);
   face.lineTo(25,7);face.quadraticCurveTo(25,12,27,14);face.quadraticCurveTo(25,17,24,18);
   face.quadraticCurveTo(23,26,18,30);face.quadraticCurveTo(9,35,-1,32);
   face.quadraticCurveTo(-15,27,-22,18);face.quadraticCurveTo(-29,9,-28,-8);face.quadraticCurveTo(-28,-20,-22,-28);face.closePath();
   fill(c,face,grad(c,-29,-25,30,22,['#84523e','#bd8065','#d9a084','#b37458','#95563f']));
   // Forehead cheek light and restrained profile features.
   var cheek=new Path2D();cheek.moveTo(8,-20);cheek.quadraticCurveTo(20,-19,22,-7);cheek.quadraticCurveTo(17,3,15,15);cheek.quadraticCurveTo(5,14,1,4);cheek.closePath();
   fill(c,cheek,'rgba(238,170,136,.24)');
   var ear=new Path2D();ear.moveTo(-18,-6);ear.quadraticCurveTo(-24,-10,-24,0);ear.quadraticCurveTo(-22,13,-16,13);ear.quadraticCurveTo(-11,8,-12,1);ear.quadraticCurveTo(-13,-5,-18,-6);ear.closePath();fill(c,ear,'#a76a51');
   curve(c,[-19,-2,-22,2,-20,7,-16,8],'rgba(89,47,36,.68)',1.1);
   curve(c,[11,-10,15,-13,19,-12,22,-10],'rgba(72,42,32,.74)',1.4);
   curve(c,[14,-7,17,-7,19,-6,22,-7],'#704936',1.0);
   c.fillStyle='#39271f';c.beginPath();c.ellipse(20,-7,1.3,1.1,0,0,6.283);c.fill();
   curve(c,[23,-5,23,-1,25,2,29,3],'rgba(143,76,58,.61)',1.2);
   curve(c,[20,15,23,14,25,15,27,14],'rgba(105,49,44,.78)',1.1);
   curve(c,[20,17,23,18,25,17,26,17],'rgba(235,149,122,.45)',.92);
   // Quiff and sideburn follow a convex scalp, not a rectangular helmet.
   var hair=new Path2D();hair.moveTo(-28,5);hair.bezierCurveTo(-34,-5,-32,-23,-24,-31);
   hair.bezierCurveTo(-22,-41,-11,-46,-2,-43);hair.bezierCurveTo(2,-48,17,-43,22,-37);
   hair.quadraticCurveTo(27,-33,26,-24);hair.quadraticCurveTo(19,-29,15,-29);hair.quadraticCurveTo(6,-30,0,-25);
   hair.quadraticCurveTo(-5,-21,-10,-19);hair.quadraticCurveTo(-13,-14,-14,-6);hair.quadraticCurveTo(-20,-11,-21,-5);hair.lineTo(-23,9);hair.quadraticCurveTo(-27,8,-28,5);hair.closePath();
   fill(c,hair,grad(c,-30,-43,23,-12,['#39281d','#67402a','#784b32','#3a291e']));
   for(var i=0;i<7;i++){curve(c,[-22+i*2.6,-28,-16+i*3,-42,-5+i*3,-42,8+i*1.4,-33],'rgba(175,110,67,.30)',1.0);}
   curve(c,[-26,-20,-27,-10,-24,-4,-24,0],'rgba(129,80,51,.44)',1);
   c.restore();
 }
 function draw(ctx,t,pr,sampleValue){
   var rec=sampleValue||sample(t);if(!rec)return false;
   if(rec.fullyOccluded||!rec.actor.head)return true; // Explicitly handled: no male drawn.
   var a=rec.actor;
   if(!a.head||!a.shoulders||!a.hip||!a.knees||!a.torso)return false;
   ctx.save();try{
     ctx.translate(160,0); // exactly once; actor is not scaled/translated by camera
     // Separate rear leg and foreground leg, arms under/over tailored torso.
     leg(ctx,a,'R',pr);leg(ctx,a,'L',pr);
     arm(ctx,a.arms.L,false,'L',a);
     torso(ctx,a);
     arm(ctx,a.arms.R,!!a.arms.R.wrist,'R',a);
     head(ctx,a);
   }finally{ctx.restore();}
   return true;
 }
 H.shot118ActorStage={sample:sample,draw:draw};
})(typeof window!=='undefined'?window:globalThis);
