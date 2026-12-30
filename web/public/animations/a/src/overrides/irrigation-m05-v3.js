/* Isolated M05 agricultural irrigation landscape.
 * Existing source-water vector texture and fallLine anchor are retained in
 * the middle spillway. Surrounding crop banks/soil/water are a plausible
 * botanical scene, NOT measured original photography. No image/video/audio.
 */
(function(root){
'use strict';var A=root.HejiA;if(!A||!A.scenes||!A.scenes.irrigation||!A.assets)return;
var old=A.scenes.irrigation,T0=20.7,T1=20.8,fault=null,model=null;
function rng(seed){return function(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}}
function mix(a,b,t){return a+(b-a)*t}function clamp(x,a,b){return Math.max(a,Math.min(b,x))}
function P(d){return new Path2D(d)}
function grad(ctx,x0,y0,x1,y1,c){var g=ctx.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,c[0]);g.addColorStop(.52,c[1]);g.addColorStop(1,c[2]);return g;}
function stroke(ctx,p,col,w,a){ctx.save();ctx.globalAlpha*=a==null?1:a;ctx.strokeStyle=col;ctx.lineWidth=w;ctx.stroke(p);ctx.restore();}
function fill(ctx,p,col,a){ctx.save();ctx.globalAlpha*=a==null?1:a;ctx.fillStyle=col;ctx.fill(p);ctx.restore();}
function bez(a,b,c,d){var p=new Path2D();p.moveTo(a[0],a[1]);p.bezierCurveTo(b[0],b[1],c[0],c[1],d[0],d[1]);return p;}
function line(ctx,a,b,c,d,col,w,alpha){stroke(ctx,bez(a,b,c,d),col,w,alpha);}
function poly(pts){var p=new Path2D();p.moveTo(pts[0][0],pts[0][1]);for(var i=1;i<pts.length;i++)p.lineTo(pts[i][0],pts[i][1]);p.closePath();return p;}
function tuft(x,y,s,seed){var r=rng(seed),leaf=[],vein=new Path2D(),stem=new Path2D();
 for(var i=0;i<5+Math.round(r()*3);i++){var height=(30+r()*65)*s,ang=(r()-.5)*1.65,dx=Math.sin(ang)*height,dy=-Math.cos(ang)*height,w=(2.4+r()*4.5)*s,b=[x+(r()-.5)*s*13,y],tip=[b[0]+dx+(r()-.5)*height*.2,b[1]+dy*.86],m=[b[0]+dx*.31,b[1]+dy*.52],p=new Path2D();p.moveTo(b[0],b[1]);p.bezierCurveTo(m[0]-w,m[1]+w,tip[0]-w,tip[1]+w*1.8,tip[0],tip[1]);p.bezierCurveTo(tip[0]+w,tip[1]+w*2.4,m[0]+w,m[1],b[0],b[1]);p.closePath();leaf.push(p);vein.moveTo(b[0],b[1]);vein.quadraticCurveTo(m[0],m[1],tip[0],tip[1]);}
 stem.moveTo(x,y+5*s);stem.quadraticCurveTo(x-1*s,y-16*s,x+5*s,y-43*s);var grouped=new Path2D();leaf.forEach(function(p){grouped.addPath(p);});return {leaf:leaf,grouped:grouped,vein:vein,stem:stem,x:x,y:y,s:s};
}
function rock(x,y,w,h,seed){var r=rng(seed),pts=[];for(var i=0;i<10;i++){var q=i/10*Math.PI*2,rad=.82+r()*.26;pts.push([x+Math.cos(q)*w*rad,y+Math.sin(q)*h*rad]);}
 var p=poly(pts),edge=new Path2D(),hatch=new Path2D();edge.moveTo(pts[1][0],pts[1][1]);edge.quadraticCurveTo(x+w*.24,y-h*.50,pts[6][0],pts[6][1]);
 for(var j=0;j<6;j++){var xx=x-w*.55+r()*w,yy=y-h*.5+r()*h;hatch.moveTo(xx,yy);hatch.lineTo(xx+w*.18,yy+h*.16);}
 return {p:p,edge:edge,hatch:hatch,x:x,y:y,w:w,h:h};
}
function build(){
 A.assets.init();var anchor=A.assetMeta.irrigation.m.anchors.fallLine,bbox=[Math.min.apply(null,anchor.map(function(p){return p[0]})),Math.min.apply(null,anchor.map(function(p){return p[1]})),Math.max.apply(null,anchor.map(function(p){return p[0]})),Math.max.apply(null,anchor.map(function(p){return p[1]}))];
 var r=rng(16473),farTuft=[],midTuft=[],nearTuft=[],rocks=[],bankGrain=new Path2D(),fieldRows=new Path2D(),horizon=new Path2D();
 // Interrupted distant field-edge contours; no repeated perspective ladder.
 for(var k=0;k<18;k++){var x=k*198-15+r()*30,y=126+12*Math.sin(k*.7)+r()*12;horizon.moveTo(x,y);horizon.bezierCurveTo(x+24,y-4-r()*12,x+82,y+3,x+145,y-5-r()*8);}
 var edgesLeft=[[540,305],[470,360],[372,419],[403,482],[370,550],[269,620],[190,680]],edgesRight=[[830,305],[893,380],[905,440],[883,510],[948,566],[1081,640],[1150,690]];
 for(var side=-1;side<=1;side+=2){var edges=side<0?edgesLeft:edgesRight;
 // Few uneven rows separated by irregular crop clumps and negative space.
 for(var i=0;i<4;i++){var x=640+side*(160+i*120),y=145+i*38+r()*15,span=55+r()*110;fieldRows.moveTo(x,y);fieldRows.bezierCurveTo(x+side*span*.22,y-11,x+side*span*.63,y+7+r()*8,x+side*span,y+12+r()*6);}
 for(var j=0;j<12;j++){var xx=640+side*(156+r()*470),yy=157+r()*111;farTuft.push(tuft(xx,yy,.18+r()*.21,1500+j+(side>0?87:0)));}
 for(var m=0;m<edges.length;m++){var z=edges[m],wx=z[0]+side*(17+r()*28),wy=z[1]+(r()-.5)*16;
 midTuft.push(tuft(wx+side*(18+r()*38),wy,.37+r()*.46,1850+m+(side>0?67:0)));
 // Wet stones lie on/partly inside the actual channel bank, varying broad,
 // flattened sizes rather than a regular paving sequence.
 if(m!==2||side>0)rocks.push(rock(wx,wy,8+m*2.6+r()*14,4+m*.9+r()*5,2500+m+(side>0?65:0)));
 for(var h=0;h<8;h++){var bx=wx+side*(15+r()*75),by=wy+(r()-.5)*28,len=4+r()*14;bankGrain.moveTo(bx,by);bankGrain.quadraticCurveTo(bx+side*len*.5,by+(r()-.5)*8,bx+side*len,by-2+r()*5);}
 }
 for(var q=0;q<6;q++){var x=side<0?12+r()*150:1120+r()*165,y=562+r()*170;nearTuft.push(tuft(x,y,.82+r()*.55,2200+q+(side>0?86:0)));}
 }
 // Small partially submerged irregular stones at the edge of the current.
 rocks.push(rock(482,475,19,10,2871),rock(855,519,23,12,2879),rock(340,631,30,12,2883));
 return {anchorBox:bbox,farTuft:farTuft,midTuft:midTuft,nearTuft:nearTuft,rocks:rocks,bankGrain:bankGrain,fieldRows:fieldRows,horizon:horizon};
}
function drawTuft(ctx,g,depth){var a=depth===0?.34:depth===1?.61:.91,col=grad(ctx,g.x-12*g.s,g.y-75*g.s,g.x+20*g.s,g.y,depth===2?['#f6dfaf','#be9052','#65401f']:depth===1?['#c49b61','#906335','#4b2d16']:['#8e7147','#634123','#33200f']);
 ctx.save();ctx.globalAlpha*=a;if(depth<2){fill(ctx,g.grouped,'#080502',.93);stroke(ctx,g.grouped,col,depth===1?.85:.62,.87);}else{for(var i=0;i<g.leaf.length;i++){fill(ctx,g.leaf[i],'#100904',.93);stroke(ctx,g.leaf[i],col,1.35,.87);}}stroke(ctx,g.vein,col,depth===2?.9:.52,.67);stroke(ctx,g.stem,col,depth===2?1.1:.6,.75);ctx.restore();}
function drawRock(ctx,r){var col=grad(ctx,r.x-r.w,r.y-r.h,r.x+r.w,r.y+r.h,['#e2ba80','#a67542','#52331b']),dark=grad(ctx,r.x-r.w,r.y-r.h,r.x+r.w,r.y+r.h,['#302011','#130c05','#040201']);fill(ctx,r.p,dark,1);stroke(ctx,r.p,col,1.15,.87);stroke(ctx,r.edge,col,.8,.63);ctx.save();ctx.clip(r.p);stroke(ctx,r.hatch,col,.52,.42);ctx.restore();}
function draw(ctx,t,alpha){
 if(!model)model=build();ctx.save();try{
 ctx.globalAlpha*=alpha==null?1:alpha;ctx.lineCap='round';ctx.lineJoin='round';var u=clamp((t-T0)/(T1-T0),0,1);
 var distant=grad(ctx,0,60,1280,330,['#ad8a53','#6e4b29','#35220f']),soil=grad(ctx,100,250,1250,720,['#f0cd93','#af8248','#694021']),water=grad(ctx,430,145,1050,720,['#fff0cd','#d7ab6b','#81552f']);
 // Quiet far field pockets, with unequal crop density and open black air.
 stroke(ctx,model.horizon,distant,1.0,.24);stroke(ctx,model.fieldRows,distant,.74,.20);
 ctx.save();ctx.globalAlpha*=.52;model.farTuft.forEach(function(g){drawTuft(ctx,g,0);});ctx.restore();
 // A meander, narrowing towards the observed upper source, instead of a
 // symmetrical road/step trapezoid. All new terrain is artistic context.
 var channel=P('M584 173 C555 210 548 261 515 292 C478 324 393 345 381 393 C367 431 427 474 401 522 C374 563 292 595 266 628 C244 663 208 690 130 720 L1193 720 C1147 700 1110 680 1080 643 C1036 592 902 584 886 526 C869 480 919 455 915 406 C911 356 865 338 822 290 C786 253 754 225 725 176 C682 152 628 152 584 173 Z');
 fill(ctx,channel,grad(ctx,520,180,920,720,['#493726','#20160c','#080401']),.69);
 // Preserve the actual source water geometry and camera in a soft damp
 // upper flow zone. No screenshot, no substitute image, no moved source.
 var spill=P('M507 65 C551 48 623 45 682 57 C750 57 802 87 835 140 C865 191 843 267 817 315 C792 354 743 388 691 405 C641 412 587 385 544 352 C509 322 489 278 479 229 C467 182 478 115 507 65 Z');
 // Draw full existing source asset, not the narrow centre crop.
 A.assets.draw(ctx,'irrigation',t,.95,.10);
 // Falling water follows the real fallLine vicinity and opens into broken
 // brighter foam strands, not a filled wall or regular vertical ruler.
 var flow=new Path2D(),rr=rng(351);for(var k=0;k<30;k++){
 var xx=601+k*4.8+(rr()-.5)*6,yy=87+rr()*27,ex=613+k*4.1+(rr()-.5)*25,ey=247+rr()*89;
 var start=rr()*.15+u*.035,end=clamp(.55+rr()*.45+u*.027,0,1);var a=[xx,yy],b=[xx-8,yy+62],c=[ex+8,ey-36],d=[ex,ey];
 function B(t){var s=1-t;return [s*s*s*a[0]+3*s*s*t*b[0]+3*s*t*t*c[0]+t*t*t*d[0],s*s*s*a[1]+3*s*s*t*b[1]+3*s*t*t*c[1]+t*t*t*d[1]];}
 var p0=B(start),p1=B(mix(start,end,.33)),p2=B(mix(start,end,.72)),p3=B(end);flow.moveTo(p0[0],p0[1]);flow.bezierCurveTo(p1[0],p1[1],p2[0],p2[1],p3[0],p3[1]);}
 stroke(ctx,flow,water,1.9,.98);
 // Damp banks are irregular, interrupted low-relief ground masses; no
 // large solid planks, symmetrical ramp or continuous bright rails.
 var leftBank=P('M-20 720 L-20 286 C145 261 315 239 484 223 C534 215 559 192 584 173 C555 210 548 261 515 292 C478 324 393 345 381 393 C367 431 427 474 401 522 C374 563 292 595 266 628 C244 663 208 690 130 720 Z');
 var rightBank=P('M1193 720 C1147 700 1110 680 1080 643 C1036 592 902 584 886 526 C869 480 919 455 915 406 C911 356 865 338 822 290 C786 253 754 225 725 176 C760 205 806 228 840 231 C1018 229 1150 265 1300 296 L1300 720 Z');
 fill(ctx,leftBank,grad(ctx,90,245,440,720,['#1c1208','#090503','#020100']),.25);fill(ctx,rightBank,grad(ctx,780,220,1260,720,['#190f08','#070402','#020100']),.23);
 // Short uneven wet ledge accents, visibly curved around scattered stone clusters.
 var leftEdges=[[[577,201],[570,232],[559,246],[544,262]],[[515,292],[492,314],[454,325],[433,345]],[[398,363],[378,381],[374,400],[385,424]],[[398,461],[419,484],[418,504],[401,522]],[[388,547],[365,561],[332,573],[311,589]],[[271,625],[253,646],[235,660],[204,680]]];
 var rightEdges=[[[747,213],[767,243],[783,260],[809,280]],[[840,308],[873,335],[901,353],[907,378]],[[915,410],[907,430],[889,451],[881,469]],[[881,497],[879,526],[898,544],[923,556]],[[975,586],[1038,608],[1060,625],[1091,653]],[[1122,675],[1150,694],[1174,709],[1193,720]]];
 leftEdges.forEach(function(v,i){line(ctx,v[0],v[1],v[2],v[3],soil,1.3+(i%3)*.29,.69+(i%2)*.11);});rightEdges.forEach(function(v,i){line(ctx,v[0],v[1],v[2],v[3],soil,1.05+(i%3)*.23,.55+(i%2)*.13);});
 stroke(ctx,model.bankGrain,soil,.66,.40);
 // Flow-aligned curved glints downstream. The path meanders in depth, with
 // short gaps, tapered reflections, local vortices and asymmetric foam.
 ctx.save();ctx.clip(channel);
 var stream=[ [665,235],[509,372],[811,510],[650,731] ];
 function center(v){var z=1-v;return [z*z*z*stream[0][0]+3*z*z*v*stream[1][0]+3*z*v*v*stream[2][0]+v*v*v*stream[3][0],z*z*z*stream[0][1]+3*z*z*v*stream[1][1]+3*z*v*v*stream[2][1]+v*v*v*stream[3][1]];}
 function pos(v,w){v=clamp(v,0,1);var c=center(v),a=center(clamp(v-.005,0,1)),b=center(clamp(v+.005,0,1)),l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l,ny=(b[0]-a[0])/l,width=37+Math.pow(v,1.24)*302;return [c[0]+nx*w*width,c[1]+ny*w*width];}
 var r2=rng(2851),currents=new Path2D(),shorts=new Path2D(),foam=new Path2D();
 for(var i=0;i<108;i++){var v=.04+r2()*.84,delta=.024+r2()*.095,w=(r2()-.5)*1.60,bend=(r2()-.5)*.22;
 v+=.023*u;var a=pos(v,w),b=pos(v+delta*.35,w+bend*.22),c=pos(v+delta*.70,w+bend*.72),d=pos(v+delta,w+bend);currents.moveTo(a[0],a[1]);currents.bezierCurveTo(b[0],b[1],c[0],c[1],d[0],d[1]);}
 // Asymmetric cross-ripples occur at uneven intervals and lengths; no ladder.
 for(var j=0;j<68;j++){var v=.05+r2()*.89,w=(r2()-.5)*1.45,s=.05+r2()*.24,shift=(r2()-.5)*.065,a=pos(v+.017*u,w),b=pos(v+shift+.017*u,w+s*.34),c=pos(v-shift*.6+.017*u,w+s*.72),d=pos(v+.012+.017*u,w+s);shorts.moveTo(a[0],a[1]);shorts.bezierCurveTo(b[0],b[1],c[0],c[1],d[0],d[1]);}
 // Broken foam filaments spread below the source falls and around submerged
 // stones. Small incomplete spirals/eddies are local water phenomena, not logo circles.
 for(var k=0;k<7;k++){var x=568+r2()*201,y=235+r2()*155+u*6,rad=7+r2()*21,phase=r2()*2.8;foam.moveTo(x-rad*.65,y+phase);foam.bezierCurveTo(x-rad*.8,y-rad*.40,x+rad*.41,y-rad*.50,x+rad*.69,y-rad*.08);foam.quadraticCurveTo(x+rad*.92,y+rad*.26,x+rad*.36,y+rad*.31);}
 stroke(ctx,currents,water,2.0,.93);stroke(ctx,shorts,water,1.32,.84);stroke(ctx,foam,'#ffe4b5',1.9,.92);
 // Broad soft reflections beneath broken sharper glints, varied perspective.
 var sheen=new Path2D(),r3=rng(4211);
 for(var i=0;i<32;i++){var v=.11+r3()*.89,w=(r3()-.5)*1.50,delta=.012+r3()*.042;
 var a=pos(v,w),b=pos(v+delta,w+.05),c=pos(v+delta*1.5,w+.13);
 sheen.moveTo(a[0],a[1]);sheen.quadraticCurveTo(b[0],b[1],c[0],c[1]);}
 stroke(ctx,sheen,'#c9a069',3.5,.37);ctx.restore();
 // Natural spray at impact: a wide irregular bright cluster, not stylised stars.
 var drops=new Path2D(),filaments=new Path2D(),r4=rng(1137);
 for(var i=0;i<96;i++){var a=r4()*Math.PI*2,rr=Math.sqrt(r4()),x=665+Math.cos(a)*122*rr,y=299+Math.sin(a)*82*rr-u*(3+rr*4);
 var len=.9+r4()*4;drops.moveTo(x,y);drops.lineTo(x+(r4()-.5)*len,y-len);}
 for(var i=0;i<24;i++){var x=560+r4()*205,y=267+r4()*91-u*5,len=8+r4()*31;filaments.moveTo(x,y);filaments.quadraticCurveTo(x+(r4()-.5)*len,y-len*.7,x+(r4()-.5)*len,y-len);}
 stroke(ctx,drops,'#fff0d0',1.45,.85);stroke(ctx,filaments,'#e1bd86',1.15,.72);
 ctx.save();ctx.globalAlpha*=.56;model.midTuft.forEach(function(g){drawTuft(ctx,g,1);});ctx.restore();
 // Wet stones and visibly broken reflections on the downstream side.
 model.rocks.sort(function(a,b){return a.y-b.y;}).forEach(function(r){
  drawRock(ctx,r);var refl=new Path2D();refl.moveTo(r.x-r.w*.72,r.y+r.h*.90);refl.bezierCurveTo(r.x-r.w*.13,r.y+r.h*1.45,r.x+r.w*.13,r.y+r.h*1.30,r.x+r.w*.61,r.y+r.h*.96);
  stroke(ctx,refl,water,.83,.55);
 });
 ctx.save();ctx.globalAlpha*=.66;model.nearTuft.sort(function(a,b){return a.y-b.y;}).forEach(function(g){drawTuft(ctx,g,2);});ctx.restore();
 }finally{ctx.restore();}
}

A.m05IrrigationSemantic={source:function(){if(!model)model=build();return {anchorBox:model.anchorBox,sourceAsset:'irrigation',sourceNominalRef:20.75,sourcePTS:[20.700,20.733,20.767],farCrops:model.farTuft.length,midCrops:model.midTuft.length,nearCrops:model.nearTuft.length,rocks:model.rocks.length};},status:function(){return {fault:fault,active:!fault&&!A.m05IrrigationOff};},restore:function(){A.scenes.irrigation=old;}};
A.scenes.irrigation=function(ctx,t,alpha,u,flashes){if(A.m05IrrigationOff||fault||!Number.isFinite(t)||t<T0||t>=T1)return old.apply(this,arguments);if(alpha<=.005)return;try{return draw(ctx,t,alpha);}catch(e){fault=String(e&&e.message||e);return old.apply(this,arguments);}};
})(typeof window!=='undefined'?window:globalThis);
