/* S04: botanical macro copper engraving. Source A at 8.8s survives locally as
 * an authorized vein trace, but not a usable raw leaf outline. Rebuild clear
 * whole leaf silhouette/hierarchical branching around the observed central rib.
 * Pure vector; no source raster, footage or audio loaded. */
(function(global){
 'use strict';
 var A=global.HejiA;if(!A||!A.scenes||!A.scenes.leafVeins)return;
 var original=A.scenes.leafVeins,models=null;
 function clamp(x,a,b){return Math.max(a,Math.min(b,x));}function mix(a,b,t){return a+(b-a)*t;}
 function rng(seed){return function(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
 function B(p,t){var s=1-t;return [s*s*s*p[0][0]+3*s*s*t*p[1][0]+3*s*t*t*p[2][0]+t*t*t*p[3][0],s*s*s*p[0][1]+3*s*s*t*p[1][1]+3*s*t*t*p[2][1]+t*t*t*p[3][1]];}
 function path(p,closed){var o=new Path2D();if(!p||!p.length)return o;o.moveTo(p[0][0],p[0][1]);for(var i=1;i<p.length;i++)o.lineTo(p[i][0],p[i][1]);if(closed)o.closePath();return o;}
 function bez(p){var o=new Path2D();o.moveTo(p[0][0],p[0][1]);o.bezierCurveTo(p[1][0],p[1][1],p[2][0],p[2][1],p[3][0],p[3][1]);return o;}
 function addLine(p,a,b){p.moveTo(a[0],a[1]);p.lineTo(b[0],b[1]);}
 function addBez(p,a,b,c,d){p.moveTo(a[0],a[1]);p.bezierCurveTo(b[0],b[1],c[0],c[1],d[0],d[1]);}
 function grad(c,cols,w,h){var g=c.createLinearGradient(0,0,w||1280,h||720);g.addColorStop(0,cols[0]);g.addColorStop(.51,cols[1]);g.addColorStop(1,cols[2]);return g;}
 function curveLeaf(base,tip,width,sway,seed,detail){
   var dx=tip[0]-base[0],dy=tip[1]-base[1],len=Math.hypot(dx,dy),nx=-dy/len,ny=dx/len,r=rng(seed),phase=r()*6.28;
   function C(t){return [base[0]+dx*t+nx*(Math.sin(t*Math.PI)*sway+Math.sin(t*2*Math.PI)*sway*.22),base[1]+dy*t+ny*(Math.sin(t*Math.PI)*sway+Math.sin(t*2*Math.PI)*sway*.22)];}
   function normal(t){var a=C(clamp(t-.002,0,1)),b=C(clamp(t+.002,0,1)),d=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return [-(b[1]-a[1])/d,(b[0]-a[0])/d];}
   function radius(t,v){
     var f=Math.pow(Math.sin(Math.PI*t),.83)*width*(1.07-.23*t);
     var side=v<0?-1:1;
     var asym=1+side*.09*Math.sin(t*3.9+phase)+.032*Math.sin(t*21+side);
     // Real slight undulation, dentate margin and two asymmetric small nicks.
     var edge=1+.036*Math.sin(t*83+side*phase)+.018*Math.sin(t*173+phase);
     var notch=side<0?.16*Math.exp(-Math.pow((t-.27)/.023,2))+.07*Math.exp(-Math.pow((t-.76)/.015,2)):.10*Math.exp(-Math.pow((t-.59)/.025,2));
     return f*asym*(1+(edge-1-notch)*Math.pow(Math.abs(v),3));
   }
   function P(t,v){t=clamp(t,0,1);v=clamp(v,-1,1);var c=C(t),n=normal(t),w=radius(t,v),bend=Math.sin(Math.PI*t)*Math.abs(v)*Math.abs(v)*sway*.06;return [c[0]+n[0]*(v*w)+dx/len*bend,c[1]+n[1]*(v*w)+dy/len*bend];}
   var outline=[];
   for(var i=0;i<=110;i++)outline.push(P(i/110,-1));
   for(var i2=109;i2>=0;i2--)outline.push(P(i2/110,1));
   var silhouette=path(outline,true),second=new Path2D(),secondHi=new Path2D(),third=new Path2D(),fine=new Path2D(),etch=new Path2D(),margin=new Path2D(),rib=new Path2D();
   var count=detail?12:8;
   for(var side=-1;side<=1;side+=2){
     var sec=[];
     for(var i3=0;i3<count;i3++){
       var t=.075+i3*.071*(detail?1:1.43)+(r()-.5)*.012;if(t>.89)break;
       var e=Math.min(.985,t+(.128+.022*r())*(1-.36*t));
       var p=[P(t,0),P(mix(t,e,.20),side*.33),P(mix(t,e,.68),side*.74),P(e,side*.98)];
       sec.push(p);second.addPath(bez(p));
       var hi=[P(t+.004,0),P(mix(t,e,.20)+.006,side*.33),P(mix(t,e,.68)+.006,side*.74),P(e+.002,side*.95)];secondHi.addPath(bez(hi));
     }
     for(var j=0;j<sec.length-1;j++){
       var a=sec[j],b=sec[j+1],n=detail?5:3;
       for(var k=1;k<=n;k++){
         var q=.13+k*.72/(n+1)+(r()-.5)*.048,s0=B(a,q),s1=B(b,clamp(q+.08+(r()-.5)*.12,.08,.96));
         var m=[mix(s0[0],s1[0],.5)+nx*side*2,mix(s0[1],s1[1],.5)+ny*side*2];
         addBez(third,s0,[mix(s0[0],m[0],.65),mix(s0[1],m[1],.65)],[mix(s1[0],m[0],.4),mix(s1[1],m[1],.4)],s1);
         // Branch and cross-link microveins, infer hierarchical tissue cells
         // from the secondary spine, not unrelated closed cracks.
         if(detail){
           var s2=B(a,clamp(q+.07,.04,.96)),s3=[mix(s0[0],s1[0],.45),mix(s0[1],s1[1],.45)];
           addBez(fine,s2,[mix(s2[0],s3[0],.48),mix(s2[1],s3[1],.36)],[mix(s2[0],s3[0],.77),mix(s2[1],s3[1],.82)],s3);
           var s4=B(b,clamp(q-.06,.04,.96)),s5=[mix(s0[0],s1[0],.61),mix(s0[1],s1[1],.61)];
           addBez(fine,s4,[mix(s4[0],s5[0],.34),mix(s4[1],s5[1],.36)],[mix(s4[0],s5[0],.80),mix(s4[1],s5[1],.72)],s5);
         }
       }
       // Secondary veins feed the rim in a natural loop before their termination.
       var a0=B(a,.84),a1=B(b,.87),r0=B(a,.94),r1=B(b,.94);addBez(third,a0,r0,r1,a1);
     }
     // Scattered curved texture short strokes with directional shading.
     var strokes=detail?360:76;
     for(var z=0;z<strokes;z++){
       var t0=.035+r()*.91,v=side*(.08+r()*.85),d=.008+r()*.022;
       var p0=P(t0,v),p1=P(t0+d*.37,v+side*.012),p2=P(t0+d*.73,v+side*.041),p3=P(t0+d,v+side*.067);addBez(etch,p0,p1,p2,p3);
     }
     // Fold highlight inside the leaf edge, deliberately interrupted at nicks.
     for(var k2=0;k2<3;k2++){
       var aT=.15+k2*.235,bT=aT+.17,pts=[];for(var x=0;x<=25;x++)pts.push(P(mix(aT,bT,x/25),side*(.925-.025*Math.sin(x*.31))));margin.addPath(path(pts,false));
     }
   }
   var mid=[],hi=[];for(var k3=0;k3<=62;k3++){var t2=k3/62;mid.push(P(t2,0));hi.push(P(t2,-.0125));}rib.addPath(path(mid,false));
   // One physical feeding stem emerges from the rib, with fine central highlight.
   var stem=[base,[base[0]-dx*.045+nx*8,base[1]-dy*.045+ny*8],[base[0]-dx*.12+nx*17,base[1]-dy*.12+ny*17],[base[0]-dx*.19+nx*26,base[1]-dy*.19+ny*26]];
   var holes=[];
   if(detail){var e=P(.67,-.70),pH=new Path2D();pH.moveTo(e[0]-9,e[1]+4);pH.bezierCurveTo(e[0]-15,e[1]-9,e[0]-4,e[1]-16,e[0]+4,e[1]-11);pH.bezierCurveTo(e[0]+14,e[1]-6,e[0]+11,e[1]+6,e[0]+5,e[1]+11);pH.bezierCurveTo(e[0]-3,e[1]+14,e[0]-12,e[1]+9,e[0]-9,e[1]+4);pH.closePath();holes.push(pH);}
   return {outline:silhouette,secondary:second,secondaryHi:secondHi,tertiary:third,fine:fine,etch:etch,margin:margin,rib:rib,ribHi:path(hi,false),stem:bez(stem),holes:holes,detail:detail,base:base,tip:tip,seed:seed};
 }
 function branchScene(){
   // A few attached overlapping leaves behind the primary macro leaf create
   // a recognizable plant, with far leaves darker and thinner than the near leaf.
   return {far:[curveLeaf([360,552],[36,258],126,-28,102,false),curveLeaf([814,367],[1012,38],112,12,381,false),curveLeaf([1025,498],[1207,174],135,18,552,false)],mid:[curveLeaf([352,609],[207,99],155,48,833,false),curveLeaf([918,590],[1221,354],140,-34,142,false),curveLeaf([600,280],[463,18],107,-15,775,false)],main:curveLeaf([544,622],[730,52],282,19,512,true),near:curveLeaf([282,754],[-20,490],108,-6,189,false)};
 }
 function stroke(ctx,p,co,w,a){ctx.save();ctx.globalAlpha*=a==null?1:a;ctx.strokeStyle=co;ctx.lineWidth=w;ctx.stroke(p);ctx.restore();}
 // Local leaf-axis shear + width flex with fixed petiole attachment. All engraving paths move together.
 function leafWind(t,m){let dx=m.tip[0]-m.base[0],dy=m.tip[1]-m.base[1],len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,nx=-uy,ny=ux,ph=m.seed*.073,amp=m.detail?.035:.050,bend=amp*Math.sin((t-7.6)*3.0+ph)+.012*Math.sin((t-7.6)*5.3+ph*.6),width=.030*Math.sin((t-7.6)*3.4+ph+1.2),a=1+bend*nx*ux+width*nx*nx,b=bend*ny*ux+width*ny*nx,c=bend*nx*uy+width*nx*ny,d=1+bend*ny*uy+width*ny*ny,e=m.base[0]-a*m.base[0]-c*m.base[1],f=m.base[1]-b*m.base[0]-d*m.base[1];return [a,b,c,d,e,f];}
 function pointWith(M,p){return [M[0]*p[0]+M[2]*p[1]+M[4],M[1]*p[0]+M[3]*p[1]+M[5]];}
 function drawLeaf(ctx,m,level,t){
   var near=m.detail,co=grad(ctx,near?['#fff1c9','#ddb16c','#b17b43']:['#cfab76','#8c653b','#452b15']);
   var dark=grad(ctx,near?['#4b3518','#24160a','#080502']:['#130d07','#080502','#020100']);
   ctx.save();ctx.globalAlpha*=level;ctx.lineJoin='round';ctx.lineCap='round';
   stroke(ctx,m.stem,co,near?5:2.5,.88);ctx.transform(...leafWind(t,m));
   ctx.fillStyle=dark;ctx.fill(m.outline);stroke(ctx,m.outline,co,near?3.05:1.3,.97);
   ctx.save();ctx.clip(m.outline);
   stroke(ctx,m.etch,co,near?.46:.56,near?.28:.37);
   stroke(ctx,m.fine,co,near?.48:.63,near?.35:.58);
   stroke(ctx,m.tertiary,co,near?1.02:.72,near?.65:.78);
   stroke(ctx,m.secondary,co,near?2.4:1.1,.94);
   stroke(ctx,m.secondaryHi,co,near?.7:.52,near?.72:.62);
   stroke(ctx,m.margin,co,near?1.35:.68,near?.77:.68);
   // True hierarchy: one unmistakable central spine broader than its secondaries.
   stroke(ctx,m.rib,co,near?5.2:2.1,.98);stroke(ctx,m.ribHi,co,near?1.60:.73,.96);
   m.holes.forEach(function(p){ctx.fillStyle='#000';ctx.fill(p);stroke(ctx,p,co,.88,.77);});
   ctx.restore();ctx.restore();
 }
 function draw(ctx,t,alpha,u){
   if(!models)models=branchScene();ctx.save();ctx.globalAlpha*=alpha==null?1:alpha;ctx.lineJoin='round';ctx.lineCap='round';
   var q=Number.isFinite(u)?u:clamp((t-7.6)/2.467,0,1);
   // Small macro approach follows original absolute scene time and never increments frames.
   ctx.translate(640,360);ctx.scale(1+q*.024,1+q*.024);ctx.translate(-640,-360);
   var stalk=grad(ctx,['#ad8554','#684626','#382311']);
   stroke(ctx,bez([[329,740],[444,559],[676,375],[798,191]]),stalk,4,.6);
   stroke(ctx,bez([[522,735],[745,624],[879,580],[1025,498]]),stalk,3.5,.71);
   stroke(ctx,bez([[476,749],[401,645],[389,617],[352,609]]),stalk,3.1,.7);
   models.far.forEach(function(m){drawLeaf(ctx,m,.44,t);});models.mid.forEach(function(m){drawLeaf(ctx,m,.70,t);});
   drawLeaf(ctx,models.main,1,t);drawLeaf(ctx,models.near,.88,t);
   ctx.restore();
 }
 A.leafS04={draw:draw,original:original,motionProbe:function(t){if(!models)models=branchScene();return [models.main,...models.mid,...models.far,models.near].map(m=>{let M=leafWind(t,m),mid=[(m.base[0]+m.tip[0])/2,(m.base[1]+m.tip[1])/2],n=[-(m.tip[1]-m.base[1]),m.tip[0]-m.base[0]],z=Math.hypot(...n)||1,wing=[mid[0]+n[0]/z*50,mid[1]+n[1]/z*50];return {attachment:pointWith(M,m.base),tip:pointWith(M,m.tip),mid:pointWith(M,mid),wing:pointWith(M,wing),matrix:M}})}};
 A.scenes.leafVeins=function(ctx,t,alpha,u,flashes){if(A.leafS04Off||A.hifiOff||t<7.45||t>10.217)return original(ctx,t,alpha,u,flashes);return draw(ctx,t,alpha,u);};
})(typeof window!=='undefined'?window:globalThis);
