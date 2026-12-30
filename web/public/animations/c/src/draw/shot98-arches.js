/* #98 background-only candidate. Hand checked three real local 960×540
   source frames (including 120px black bars); all anchors below are in that
   original picture coordinate system. Scale by 4/3 exactly once to 1280×720;
   do not use actor/camera transforms. Third arch at first anchor is outside
   the right crop (estimated offscreen geometry, never drawn through black bar).
   Actual source third arch enters during the continuous pan. */
(function(root){
 'use strict';
 var H=root.Heji;if(!H||!H.bgSceneDraw||typeof H.bgSceneDraw.draw!=='function')return;
 var old=H.bgSceneDraw.draw,baseOK=H.bgSceneDraw.isOk,off=false,fault=null;
 var SH0=144.946,SH1=145.713;
 // [outer left,outer right,apex x,apex y,spring y,floor y,inner inset-left,depth-right,rim width]
 // Read directly from supplied source stills, not exact pixel segmentation.
 var A=[
 {t:144.979, arches:[[143,385,265,142,248,454,23,22,14],[559,721,640,164,239,409,6,40,7],[842,922,881,184,231,377,5,22,5]],ceil:[65,125],floor:[484,409],lamp:[895,139]},
 {t:145.313, arches:[[118,355,239,130,235,438,16,21,13],[520,671,594,159,232,393,3,43,7],[773,854,808,181,231,371,6,22,5]],ceil:[65,123],floor:[466,391],lamp:[799,137]},
 {t:145.646, arches:[[70,321,196,125,233,416,17,19,12],[476,615,545,157,226,372,4,37,6.5],[708,790,749,181,230,355,6,20,5]],ceil:[59,117],floor:[448,379],lamp:[721,140]}
 ];
 var clamp=(v,l,h)=>Math.max(l,Math.min(h,v)),mix=(a,b,u)=>a+(b-a)*u;
 function rng(n){var x=Math.sin(n*127.1+311.7)*43758.5453123;return x-Math.floor(x)}
 function lerpArray(a,b,u){return a.map((x,i)=>mix(x,b[i],u))}
 function sample(t){
   var i=t<=A[1].t?0:1,a=A[i],b=A[i+1],u=clamp((t-a.t)/(b.t-a.t),0,1);
   return {arches:a.arches.map((v,j)=>lerpArray(v,b.arches[j],u)),ceil:lerpArray(a.ceil,b.ceil,u),floor:lerpArray(a.floor,b.floor,u),lamp:lerpArray(a.lamp,b.lamp,u),pan:mix(-1,1,clamp((t-A[0].t)/(A[2].t-A[0].t),0,1))};
 }
 function grad(c,x0,y0,x1,y1,stops){var g=c.createLinearGradient(x0,y0,x1,y1);stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));return g}
 function fill(c,p,f){c.fillStyle=f;c.fill(p)}
 function stroke(c,p,s,w){c.strokeStyle=s;c.lineWidth=w;c.stroke(p)}
 function poly(pts){var p=new Path2D();p.moveTo(pts[0][0],pts[0][1]);for(var i=1;i<pts.length;i++)p.lineTo(pts[i][0],pts[i][1]);p.closePath();return p}
 function line(c,pts,s,w){var p=new Path2D();p.moveTo(pts[0],pts[1]);p.bezierCurveTo(pts[2],pts[3],pts[4],pts[5],pts[6],pts[7]);stroke(c,p,s,w)}
 function arch(a,close){
   var l=a[0],r=a[1],cx=a[2],top=a[3],sy=a[4],f=a[5],hl=cx-l,hr=r-cx,hh=sy-top;
   var p=new Path2D();p.moveTo(l,f);p.lineTo(l,sy);
   p.bezierCurveTo(l,sy-hh*.56,cx-hl*.56,top,cx,top);
   p.bezierCurveTo(cx+hr*.56,top,r,sy-hh*.56,r,sy);p.lineTo(r,f);
   if(close)p.closePath();return p;
 }
 function inner(a){
   var l=a[0]+a[6],r=a[1]-a[7],cx=clamp(a[2]-a[7]*.36,l+10,r-10);
   return [l,r,cx,a[3]+13,a[4]+5,a[5]-12,0,0,0];
 }
 // Main blue-grey masonry wall courses converge in the distance. Y transform
 // compresses row pitch and height toward the right where arches recede.
 function bricks(c,key){
   c.save();try{var wall=poly([[120,key.ceil[0]],[840,key.ceil[1]],[840,key.floor[1]],[120,key.floor[0]]]);c.clip(wall);
   var base=grad(c,135,120,830,335,['#344e85','#4968a3','#4c6d9d','#91a9cf']);fill(c,wall,base);
   var dim=grad(c,0,65,0,470,['rgba(20,42,79,.48)','rgba(16,36,78,0)','rgba(8,23,55,.22)']);fill(c,wall,dim);
   var vp=230,px=key.pan*7;
   function yy(y,x){var u=(x-120)/720;return vp+(y-vp)*(1-.31*u)+Math.sin(u*2.1)*.6}
   for(var row=0,y=key.ceil[0]-17;y<key.floor[0]+12;row++){
     var pitch=7.1+rng(row+113)*2.25, next=y+pitch,x=105-((row%2)*18)+px;
     while(x<845){
       var width=24+rng(Math.floor(x)*39+row*17)*18;var right=x+width;
       var q=poly([[x,yy(y,x)],[right,yy(y,right)],[right,yy(next,right)],[x,yy(next,x)]]);
       var a=rng(row*97+Math.floor(x)*11);
       fill(c,q,a>.54?'rgba(183,201,232,'+(a*.10).toFixed(3)+')':'rgba(18,38,78,'+((1-a)*.14).toFixed(3)+')');
       c.strokeStyle='rgba(20,37,68,.22)';c.lineWidth=.57;c.beginPath();c.moveTo(x,yy(y,x));c.lineTo(x,yy(next,x));c.stroke();
       x=right;
     }
     line(c,[120,yy(next,120),350,yy(next,350),610,yy(next,610),840,yy(next,840)],'rgba(14,32,66,.44)',.8);
     line(c,[120,yy(next+1.0,120),350,yy(next+1.0,350),610,yy(next+1.0,610),840,yy(next+1.0,840)],'rgba(177,201,230,.19)',.50);
     y=next;
   }
   }finally{c.restore();}
 }
 function ceiling(c,key){
   var a=key.ceil[0],b=key.ceil[1],p=poly([[120,0],[840,0],[840,b],[120,a]]);
   fill(c,p,grad(c,120,12,840,b,['#344d92','#5474b0','#7a96c8','#6886b6']));
   c.save();try{c.clip(p);
   // Irregular curved vault courses: diagonal recession to right, short individual lines.
   for(var i=0;i<11;i++){var sy=-37+i*12.0;line(c,[105,sy,355,sy+12,620,sy+28,870,sy+57],'rgba(34,52,91,.36)',1.0);
     for(var j=0;j<16;j++){var x=120+j*47+(i%2?21:0)+rng(i*30+j)*13,y=sy+(x-120)*.073;line(c,[x,y,x+4,y+3,x+11,y+7,x+17,y+11],'rgba(31,50,83,.25)',.7);}
   }
   // Gentle upper-left shadow, no black ceiling.
   var g=grad(c,0,0,0,140,['rgba(1,9,35,.27)','rgba(3,12,37,.05)','rgba(0,5,20,0)']);fill(c,p,g);
   }finally{c.restore();}
   line(c,[120,a,350,a+9,635,b-14,840,b],'rgba(31,48,92,.63)',1.7);
   line(c,[120,a+2,350,a+11,635,b-12,840,b+2],'rgba(159,185,226,.38)',.8);
 }
 function floor(c,key){
   var y0=key.floor[0],y1=key.floor[1],p=poly([[120,y0],[840,y1],[840,540],[120,540]]);
   fill(c,p,grad(c,360,y0-15,450,540,['#283a4b','#182b3a','#182b42','#102036']));
 }
 function archInterior(c,a,index){
   var l=a[0],r=a[1],top=a[3],sy=a[4],f=a[5],outer=arch(a,true),inr=inner(a);
   // Dark warm sidewalls in outer opening and stone vault thickness.
   fill(c,outer,grad(c,l,top,r,f,['#201d26','#352923','#63482d','#3e342a']));
   c.save();try{c.clip(outer);
   for(var i=0,y=top+8;y<f;y+=5.5+i*.035,i++){
     c.strokeStyle='rgba(172,132,76,.17)';c.lineWidth=.65;c.beginPath();c.moveTo(l,y);c.lineTo(r,y+2);c.stroke();
   }
   // Back wall behind receding opening: nearly black upper arch, warm illuminated
   // brick below, pale blue stage floor at the bottom (matches visual source).
   var inside=arch(inr,true),it=inr[3],ib=inr[5],il=inr[0],ir=inr[1];
   c.save();try{c.clip(inside);
   var warmth=grad(c,0,it,0,ib,['#111825','#20283b','#554537','#a87442','#bc8b51','#a06a3c']);
   c.fillStyle=warmth;c.fillRect(il-1,it-1,ir-il+2,ib-it+2);
   // Warm brick texture is fine and horizontal in back wall, staggered and subdued.
   for(var row=0,y=it+48;y<ib-32;row++){
     var step=3.5+row*.045,offset=(row%2)*8;
     for(var x=il-offset;x<ir;x+=16){
       var q=poly([[x,y],[x+16,y],[x+16,y+step],[x,y+step]]);
       fill(c,q,(rng(row*89+Math.floor(x))>.5?'rgba(239,168,97,.065)':'rgba(62,36,20,.095)'));
       c.strokeStyle='rgba(54,36,24,.19)';c.lineWidth=.45;c.beginPath();c.moveTo(x,y);c.lineTo(x,y+step);c.stroke();
     }
     c.strokeStyle='rgba(68,46,27,.29)';c.lineWidth=.50;c.beginPath();c.moveTo(il,y+step);c.lineTo(ir,y+step*.85);c.stroke();
     y+=step;
   }
   var lit=grad(c,il,it,ir,it,['rgba(250,173,84,.15)','rgba(241,149,71,.02)','rgba(0,0,9,.46)']);
   c.fillStyle=lit;c.fillRect(il,it,ir-il,ib-it);
   var stageY=ib-(index===0?42:index===1?26:16),stage=poly([[il,stageY],[ir,stageY-4],[ir,ib+2],[il,ib+2]]);
   fill(c,stage,grad(c,0,stageY,0,ib,['#859ac6','#758ebf','#516e9c','#52678c']));
   c.strokeStyle='rgba(191,200,223,.5)';c.lineWidth=.8;c.beginPath();c.moveTo(il,stageY);c.lineTo(ir,stageY-4);c.stroke();
   // Old source on first arch has top inner horizontal beam, not an extra outline.
   if(index===0){c.fillStyle='rgba(142,154,180,.48)';c.fillRect(il+16,it+22,(ir-il)*.60,5);}
   }finally{c.restore();}
   // Dark contact shadow along right side of inner opening lies in the recess.
   var side=grad(c,ir,0,r,0,['rgba(18,15,23,.1)','rgba(11,11,20,.35)','rgba(6,9,19,.39)']);
   c.fillStyle=side;c.fillRect(ir,sy-10,r-ir+2,f-sy+14);
   }finally{c.restore();}
   // Curved stone front arch with asymmetrical blue lit left jamb and darker far
   // right return. Only arch's three open edges (no rectangular base outline).
   var rim=grad(c,l,top,r,f,['#779bd1','#5d81bc','#345482','#263f5f']);
   stroke(c,arch([l-2,r+1,a[2],top-2,sy,f],false),rim,a[8]);
   stroke(c,arch(a,false),'rgba(25,34,56,.52)',1.25);
   // Bright interior turn of the arch, especially second arch's narrow blue jamb.
   var inGlow=grad(c,inr[0],inr[3],inr[1],inr[5],['#557aaa','#c0d5f0','#83abde','#91b5e0']);
   stroke(c,arch(inr,false),inGlow,index===0?5.5:index===1?7:4.25);
   // Sill stone thickness and nonuniform perspective onto the dark foreground.
   var q=poly([[l-5,f-3],[r+3,f-3],[r+6,f+5],[l-9,f+12]]);
   fill(c,q,grad(c,0,f-4,0,f+12,['#6a83b1','#374e72','#182635']));
   c.strokeStyle='rgba(138,162,201,.45)';c.lineWidth=1;c.beginPath();c.moveTo(l+2,f+1);c.lineTo(r+1,f-3);c.stroke();
 }
 function props(c,key){
   var x=key.lamp[0],y=key.lamp[1];if(x>858)return;
   // Small existing wall fixture near the distant arch; bracket is architectural.
   line(c,[x-13,y-17,x+4,y-20,x+19,y-29,x+36,y-37],'rgba(28,38,56,.74)',2.4);
   line(c,[x+35,y-37,x+34,y-23,x+24,y-15,x+8,y-10],'rgba(38,57,91,.54)',1.1);
   var p=new Path2D();p.ellipse(x,y,9,7,.35,0,Math.PI*2);fill(c,p,grad(c,x-7,y-5,x+9,y+5,['#594125','#392f26','#231c22']));
   line(c,[x-2,y-6,x-3,y-11,x-3,y-13,x-8,y-15],'rgba(47,43,48,.75)',1.6);
   line(c,[x+8,y+12,x+9,y+20,x+9,y+32,x+9,y+41],'rgba(47,64,94,.47)',1.2);
 }
 function render(ctx,t){
   var k=sample(t);
   ctx.save();try{ctx.scale(4/3,4/3);ctx.beginPath();ctx.rect(120,0,720,540);ctx.clip();
   ctx.fillStyle='#263b61';ctx.fillRect(120,0,720,540);
   floor(ctx,k);bricks(ctx,k);ceiling(ctx,k);
   // Far to near. Their distinct visible silhouettes are not repeated identical icons.
   for(var i=2;i>=0;i--)if(k.arches[i][0]<846)archInterior(ctx,k.arches[i],i);
   // Perspective skirting masonry to keep openings anchored to the plane.
   line(ctx,[120,k.floor[0]-4,350,k.floor[0]-23,580,k.floor[1]+13,840,k.floor[1]-4],'rgba(103,131,168,.50)',2.2);
   props(ctx,k);
   }finally{ctx.restore();}return true;
 }
 function draw(ctx,sh,t){
   if(!sh||sh.n!==98||H.shot98ArchesOff||fault||!Number.isFinite(t)||t<SH0||t>=SH1)return old.apply(this,arguments);
   try{return render(ctx,t)}catch(e){fault=e&&e.message?e.message:String(e);return old.apply(this,arguments)}
 }
 H.bgSceneDraw.draw=draw;
 H.shot98ArchesStage={sample:sample,status:function(){return {active:!H.shot98ArchesOff&&!fault,fault:fault}},restore:function(){if(H.bgSceneDraw.draw===draw)H.bgSceneDraw.draw=old}};
})(typeof window!=='undefined'?window:globalThis);
