/* S02 bamboo grove: hand-measured broad composition from existing authorized
 * local bamboo_844.jpg; living cylindrical culms, visible nodes and attached
 * lanceolate branches. No runtime raster, music, video or external source. */
(function(global){
 'use strict';
 var A=global.HejiA;if(!A||!A.scenes||!A.scenes.bamboo)return;
 var original=A.scenes.bamboo,model=null;
 function clamp(x,a,b){return Math.max(a,Math.min(b,x));}function mix(a,b,t){return a+(b-a)*t;}
 function rng(seed){return function(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
 function line(p,pts){if(!pts.length)return;p.moveTo(pts[0][0],pts[0][1]);for(var i=1;i<pts.length;i++)p.lineTo(pts[i][0],pts[i][1]);}
 function curve(p,a,b,c,d){p.moveTo(a[0],a[1]);p.bezierCurveTo(b[0],b[1],c[0],c[1],d[0],d[1]);}
 function C(p,t){var s=1-t;return [s*s*s*p[0][0]+3*s*s*t*p[1][0]+3*s*t*t*p[2][0]+t*t*t*p[3][0],s*s*s*p[0][1]+3*s*s*t*p[1][1]+3*s*t*t*p[2][1]+t*t*t*p[3][1]];}
 function gradient(ctx,colors){var g=ctx.createLinearGradient(0,0,1280,720);g.addColorStop(0,colors[0]);g.addColorStop(.48,colors[1]);g.addColorStop(1,colors[2]);return g;}
 function stroke(ctx,p,col,w,a){ctx.save();ctx.globalAlpha*=a;ctx.strokeStyle=col;ctx.lineWidth=w;ctx.stroke(p);ctx.restore();}
 // x values are normalized manual landmarks from the reference's front leaning
 // culm and the rear bank of receding poles; y values are actual visible joints.
 function culm(xTop,xBottom,wt,wb,nodes,seed,depth){
   var r=rng(seed),bend=(r()-.5)*13,ph=r()*6.28;
   function cx(y){var t=(y+100)/930;return mix(xTop,xBottom,t)+Math.sin(t*Math.PI)*bend;}
   function width(y){var t=clamp((y+100)/930,0,1),w=mix(wt,wb,t),sw=0;nodes.forEach(function(n){sw=Math.max(sw,Math.exp(-Math.pow((y-n)/7.5,2)));});return w*(1+.052*sw+.011*Math.sin(y*.045+ph));}
   function P(y,v){return [cx(y)+v*width(y)*.5,y];}
   var l=[],rr=[],body=new Path2D(),edgeL=new Path2D(),edgeR=new Path2D(),grainLight=new Path2D(),grainDark=new Path2D(),sheath=new Path2D(),joint=[];
   for(var i=0;i<=156;i++){var y=-86+i*6;l.push(P(y,-1));rr.push(P(y,1));}
   line(edgeL,l);line(edgeR,rr);line(body,l.concat(rr.slice().reverse()));body.closePath();
   // Fine irregular, partial longitudinal fibers within each internode. Their
   // converging directions and narrow specular band describe curvature.
   var bounds=[-94].concat(nodes).concat([850]);
   for(var j=0;j<bounds.length-1;j++){
     var a=bounds[j]+8,b=bounds[j+1]-8,n=depth===2?38:depth===1?18:5;
     for(var k=0;k<n;k++){
       var f=(r()*.2-.1)+(k/(Math.max(1,n-1))*1.8-.9),t0=a+r()*(b-a)*.53,h=(b-a)*(.20+r()*.58),t1=Math.min(b,t0+h),v=clamp(f,-.96,.96);
       var pts=[P(t0,v),P(mix(t0,t1,.32),v+(r()-.5)*.045),P(mix(t0,t1,.72),v+(r()-.5)*.028),P(t1,v+(r()-.5)*.045)];
       curve(v<-.15?grainLight:grainDark,pts[0],pts[1],pts[2],pts[3]);
     }
     if(depth===2){
       // Sparse short epidermal scars, no huge disconnected outlines.
       for(var z=0;z<6;z++){var y0=a+r()*(b-a)*.88,v0=(r()-.5)*1.72,p=P(y0,v0),d=5+r()*18;curve(sheath,p,P(y0+d*.35,v0+.035),P(y0+d*.7,v0-.015),P(y0+d,v0+.025));}
     }
   }
   // A bamboo node is a low curved annular ridge on the CYLINDER, not a
   // floating oval: both side endpoints terminate exactly at the stem contour.
   nodes.forEach(function(y,idx){
     var w=width(y),sag=Math.min(11,Math.max(2,w*.052)),a=P(y-1,-.995),b=P(y,1),c1=P(y+sag,-.48),c2=P(y+sag,.47);
     var hi=new Path2D(),lo=new Path2D(),band=new Path2D(),scar=new Path2D();curve(hi,a,c1,c2,b);
     var by=y+Math.max(3,w*.035),aa=P(by,-.995),bb=P(by,1),cc1=P(by+sag,-.48),cc2=P(by+sag,.47);
     curve(lo,aa,cc1,cc2,bb);band.moveTo(a[0],a[1]);band.bezierCurveTo(c1[0],c1[1],c2[0],c2[1],b[0],b[1]);band.lineTo(bb[0],bb[1]);band.bezierCurveTo(cc2[0],cc2[1],cc1[0],cc1[1],aa[0],aa[1]);band.closePath();
     // Tiny irregular sheath fragments cling to the joint's lower edge only.
     if(depth===2){for(var q=0;q<9;q++){var v=-.92+q*.22+(r()-.5)*.1,yy=by+sag*(1-v*v),p0=P(yy,v),p1=P(yy+2+r()*4,v+.018),p2=P(yy+1+r()*3,v+.057);line(scar,[p0,p1,p2]);}}
     joint.push({hi:hi,lo:lo,band:band,scar:scar});
   });
   return {body:body,l:edgeL,r:edgeR,light:grainLight,dark:grainDark,sheath:sheath,joint:joint,depth:depth,xTop:xTop,xBottom:xBottom,w:wb,wx:cx(375),P:P};
 }
 function blade(x,y,len,w,angle,seed){
   var r=rng(seed),dx=Math.cos(angle),dy=Math.sin(angle),nx=-dy,ny=dx,shift=(r()-.5)*len*.15;
   function P(t,v){return [x+dx*len*t+nx*(Math.sin(Math.PI*t)*shift+v),y+dy*len*t+ny*(Math.sin(Math.PI*t)*shift+v)];}
   var p=new Path2D(),v=new Path2D(),a=P(0,0);p.moveTo(a[0],a[1]);
   for(var side=1;side>=-1;side-=2){for(var i=1;i<=16;i++){var t=side===1?i/16:1-i/16,ww=w*Math.pow(Math.sin(Math.PI*t),1.09)*(1-.18*t)*(i%3===1?.96:1),q=P(t,side*ww*(side===1?1:.80));p.lineTo(q[0],q[1]);}}
   p.closePath();var m=P(.45,0),b=P(.99,0);v.moveTo(a[0],a[1]);v.quadraticCurveTo(m[0],m[1],b[0],b[1]);
   for(var j=1;j<=4;j++){var t=.14+j*.13;[-1,1].forEach(function(s){var q=P(t,0),e=P(t+.12,s*w*Math.sin(Math.PI*(t+.12))*.8);v.moveTo(q[0],q[1]);v.lineTo(e[0],e[1]);});}
   return {shape:p,veins:v,base:[x,y],tip:P(.99,0),seed:seed};
 }
 function shoot(c,y,side,length,angle,seed){
   var r=rng(seed),root=c.P(y,side*.90),dx=Math.cos(angle),dy=Math.sin(angle),nx=-dy,ny=dx;
   var p=[root,[root[0]+dx*length*.22-nx*24,root[1]+dy*length*.22-ny*24],[root[0]+dx*length*.70+nx*18,root[1]+dy*length*.70+ny*18],[root[0]+dx*length,root[1]+dy*length]],stem=new Path2D(),twigs=new Path2D(),leaves=[];
   curve(stem,p[0],p[1],p[2],p[3]);
   for(var i=1;i<=5;i++){
     var t=.14+i*.14,q=C(p,t),n=C(p,t+.030),a=Math.atan2(n[1]-q[1],n[0]-q[0]);
     [-1,1].forEach(function(s){var dir=a+s*(.56+r()*.62),l=10+r()*24,px=q[0]+Math.cos(dir)*l,py=q[1]+Math.sin(dir)*l;line(twigs,[q,[px,py]]);leaves.push(blade(px,py,44+r()*70,6+r()*10,dir+(r()-.5)*.48,Math.floor(r()*99999)));});
   }
   var end=p[3];leaves.push(blade(end[0],end[1],48+r()*42,7+r()*7,angle+.13,seed+98));return {stem:stem,twigs:twigs,leaves:leaves,base:root,tip:end,seed:seed};
 }
 function make(){
   // Depth geometry, not an even row of sticks. The closest center-left bamboo
   // is broad and leaning, as in reference; bank behind narrows to dark lines.
   var r=rng(402),far=[];
   for(var i=0;i<19;i++){var x=-70+i*77+(r()-.5)*37,w=16+r()*25,step=92+r()*66,start=-80+r()*120,n=[];for(var y=start;y<810;y+=step*(.91+r()*.2))n.push(y);far.push(culm(x,x+(r()-.5)*100,w*.8,w,n,1801+i*31,0));}
   var mid=[
     culm(-61,32,58,77,[28,190,360,550,735],3,1),culm(91,109,70,82,[-18,174,369,570,782],8,1),
     culm(205,185,132,145,[38,263,492,718],12,1),culm(332,343,51,63,[-32,119,304,492,682],23,1),
     culm(678,683,64,75,[56,243,440,641],38,1),culm(810,780,48,60,[-12,167,336,520,701],42,1),
     culm(897,914,84,99,[12,196,393,606,817],52,1),culm(1026,990,103,114,[67,284,509,737],62,1),
     culm(1139,1106,69,82,[-40,139,319,510,697],68,1),culm(1266,1247,83,97,[42,251,460,680],77,1)
   ];
   var near=[culm(427,514,142,169,[20,233,443,657],121,2),culm(1087,1047,110,135,[-14,210,427,646],139,2),culm(1256,1306,76,92,[24,224,414,623],151,2)];
   var backLeaves=[shoot(mid[3],119,-1,218,-2.8,212),shoot(mid[4],243,1,220,-.63,241),shoot(mid[7],284,-1,210,2.78,271),shoot(mid[1],570,1,196,-.82,303)];
   var nearLeaves=[shoot(near[0],233,-1,210,-2.63,411),shoot(near[1],427,-1,215,2.91,441),shoot(near[2],224,-1,166,-2.7,477),shoot(mid[2],492,1,150,.15,503)];
   return {far:far,mid:mid,near:near,backLeaves:backLeaves,nearLeaves:nearLeaves};
 }
 function drawCulm(ctx,m,alpha){
   var near=m.depth===2,mid=m.depth===1,co=gradient(ctx,near?['#ffe9b7','#cda064','#84552e']:mid?['#bc9562','#825b34','#49301a']:['#775331','#4b321d','#21170f']);
   // Cylinder lighting is strongest left of centre and rolls away into shadow.
   var fg=ctx.createLinearGradient(m.wx-m.w*.53,0,m.wx+m.w*.53,0);
   fg.addColorStop(0,'#0a0703');fg.addColorStop(.20,near?'#281b0c':mid?'#140d06':'#080502');fg.addColorStop(.40,near?'#1a1209':'#0e0905');fg.addColorStop(.74,'#070502');fg.addColorStop(1,'#010100');
   ctx.save();ctx.globalAlpha*=alpha;ctx.fillStyle=fg;ctx.fill(m.body);ctx.save();ctx.clip(m.body);
   stroke(ctx,m.light,co,near?.72:mid?.59:.48,near?.66:mid?.49:.29);stroke(ctx,m.dark,co,near?.57:.46,near?.34:.25);stroke(ctx,m.sheath,co,.61,.56);
   m.joint.forEach(function(j){ctx.fillStyle='#040201';ctx.fill(j.band);stroke(ctx,j.lo,co,near?1.10:mid?.88:.55,.64);stroke(ctx,j.hi,co,near?2.25:mid?1.48:.72,near?.99:mid?.84:.62);stroke(ctx,j.scar,co,.76,.90);});ctx.restore();
   // Crisp lit contour and quieter opposite edge, with a continuously filled body.
   stroke(ctx,m.l,co,near?2.15:mid?1.29:.74,near?.97:mid?.84:.59);stroke(ctx,m.r,co,near?1.34:mid?.98:.60,near?.79:mid?.60:.46);ctx.restore();
 }
 function shootWind(t,m,bright){return (bright?.037:.025)*Math.sin((t-3)*3.10+m.seed*.071)+.009*Math.sin((t-3)*5.6+m.seed*.31);}
 function bladeWind(t,m,bright){return (bright?.079:.054)*Math.sin((t-3)*4.1+m.seed*.13)+.020*Math.sin((t-3)*6.8+m.seed*.17);}
 function turnPt(p,base,a){let x=p[0]-base[0],y=p[1]-base[1];return [base[0]+Math.cos(a)*x-Math.sin(a)*y,base[1]+Math.sin(a)*x+Math.cos(a)*y];}
 function drawShoot(ctx,m,alpha,bright,t){
   ctx.save();ctx.globalAlpha*=alpha;var co=gradient(ctx,bright?['#ffe6ae','#bd9358','#78502e']:['#bb955f','#805b34','#442c18']);
   var a=shootWind(t,m,bright);ctx.translate(m.base[0],m.base[1]);ctx.rotate(a);ctx.translate(-m.base[0],-m.base[1]);stroke(ctx,m.stem,co,bright?2.5:1.4,.96);stroke(ctx,m.twigs,co,bright?1.36:.94,.84);
   m.leaves.forEach(function(v){ctx.save();var a=bladeWind(t,v,bright);ctx.translate(v.base[0],v.base[1]);ctx.rotate(a);ctx.translate(-v.base[0],-v.base[1]);ctx.fillStyle='#050301';ctx.fill(v.shape);stroke(ctx,v.shape,co,bright?1.28:.82,.91);stroke(ctx,v.veins,co,bright?.78:.54,.72);ctx.restore();});ctx.restore();
 }
 function draw(ctx,t,alpha,u){
   if(!model)model=make();ctx.save();ctx.globalAlpha*=alpha==null?1:alpha;ctx.lineJoin='round';ctx.lineCap='round';
   var q=Number.isFinite(u)?u:clamp((t-3)/2.333,0,1);
   // Reference has shallow inward camera motion, kept deterministic in t.
   ctx.translate(640+q*8,360);ctx.scale(1+q*.023,1+q*.023);ctx.translate(-640,-360);
   model.far.forEach(function(v){drawCulm(ctx,v,.42);});model.backLeaves.forEach(function(v){drawShoot(ctx,v,.50,false,t);});
   model.mid.forEach(function(v){drawCulm(ctx,v,.78);});model.nearLeaves.forEach(function(v){drawShoot(ctx,v,.87,true,t);});model.near.forEach(function(v){drawCulm(ctx,v,1);});ctx.restore();
 }
 A.bambooS02={draw:draw,original:original,motionProbe:function(t){if(!model)model=make();return model.nearLeaves.map(m=>{let a=shootWind(t,m,true),l=m.leaves[0],z=bladeWind(t,l,true);return {root:m.base,shootTip:turnPt(m.tip,m.base,a),leafRoot:turnPt(l.base,m.base,a),leafTip:turnPt(turnPt(l.tip,l.base,z),m.base,a),shootAngle:a,leafAngle:z}})}};
 A.scenes.bamboo=function(ctx,t,alpha,u,flashes){if(A.bambooS02Off||A.hifiOff||t<2.85||t>5.483)return original(ctx,t,alpha,u,flashes);return draw(ctx,t,alpha,u);};
})(typeof window!=='undefined'?window:globalThis);
