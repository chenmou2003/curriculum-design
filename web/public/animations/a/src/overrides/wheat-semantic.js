/* A S03 hand-measured wheat field. Composition drawn from local wheatmacro_107
   and wheatfield_112 references: multiple rooted foreground ears, irregular
   distant trees and low rolling wheat. Pure gold vector paths, no raster input. */
(function(root){
 'use strict';
 var W=1280,H=720,T0=5.333,T1=7.6,model=null;
 var clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
 function rnd(n){var x=Math.sin(n*127.1+311.7)*43758.5453123;return x-Math.floor(x)}
 function color(lit,a){lit=clamp(lit,0,1);return 'rgba('+Math.round(mix(123,250,lit))+','+Math.round(mix(79,221,lit))+','+Math.round(mix(39,173,lit))+','+clamp(a,0,1).toFixed(3)+')'}
 function pathStroke(c,p,s,w){c.strokeStyle=s;c.lineWidth=w;c.stroke(p)}
 function line(c,coords,s,w){c.beginPath();c.moveTo(coords[0],coords[1]);c.bezierCurveTo(coords[2],coords[3],coords[4],coords[5],coords[6],coords[7]);c.strokeStyle=s;c.lineWidth=w;c.stroke()}
 // [root x, root y, ear base x, ear base y, length, spread, lean degrees, light, seed].
 // Placement follows the photographed macro pattern: a few large ears separated
 // in the upper-middle, smaller shoots below, and no artificial fence of identical rows.
 var FRONT=[
  [-15,742,34,430,172,36,-8,.86,111],[70,760,140,482,147,31,-12,.94,112],
  [147,760,178,447,210,48,-7,1,113],[220,759,273,403,232,50,-13,.96,114],
  [279,749,318,526,166,34,-8,.78,115],[340,761,389,452,185,41,-19,.87,116],
  [405,769,441,615,116,29,-8,.72,117],[479,750,513,551,154,34,11,.79,118],
  [559,754,615,464,208,46,-4,.98,119],[659,761,693,423,210,45,-13,.91,120],
  [742,760,798,518,174,39,-22,.85,121],[823,759,859,480,198,46,-13,.84,122],
  [912,761,941,549,153,37,-17,.76,123],[989,759,1019,496,167,40,-16,.72,124],
  [1054,757,1066,574,143,31,-5,.63,125],[1150,761,1163,528,184,39,2,.66,126],
  [1226,750,1240,626,114,27,-11,.60,127],[1298,750,1257,460,170,33,15,.58,128]
 ];
 var MIDDLE=[
  [-20,733,8,555,88,19,-8,.51,201],[28,739,62,505,105,24,-13,.57,202],[94,737,99,616,72,17,3,.42,203],
  [128,729,158,546,95,24,-15,.62,204],[178,735,201,596,82,20,11,.43,205],
  [230,735,227,573,98,19,-2,.61,206],[294,731,293,631,71,15,-9,.43,207],
  [323,727,341,490,119,27,-18,.59,208],[366,730,344,606,83,19,8,.47,209],
  [412,728,421,521,114,21,-3,.56,210],[452,731,471,570,96,21,-12,.51,211],
  [505,726,486,615,79,19,8,.47,212],[544,733,552,510,117,23,-6,.64,213],
  [581,730,586,584,82,20,-11,.55,214],[637,728,643,548,119,25,-9,.62,215],
  [675,733,665,630,76,17,9,.46,216],[720,728,737,553,115,25,-14,.58,217],
  [775,731,766,614,91,22,-7,.46,218],[817,731,835,506,114,22,-11,.61,219],
  [865,727,889,567,95,22,-9,.51,220],[912,724,910,613,80,18,10,.48,221],
  [956,732,968,524,118,26,-8,.56,222],[1006,730,996,597,87,20,6,.41,223],
  [1052,726,1078,532,112,23,-12,.51,224],[1103,731,1101,611,83,18,10,.43,225],
  [1140,727,1155,553,101,22,-8,.48,226],[1190,730,1194,501,122,25,-11,.59,227],
  [1243,731,1250,593,85,19,-7,.43,228],[1289,730,1268,540,107,21,16,.47,229]
 ];
 function earTemplate(count,seed,detail){
   var hull=new Path2D(),seam=new Path2D(),crease=new Path2D(),awns=new Path2D(),axis=new Path2D(),fines=new Path2D();
   axis.moveTo(0,4);axis.bezierCurveTo(-1,-25,1,-69,0,-107);
   for(var i=0;i<count;i++){
     var u=i/(count-1),y=-3-u*89,env=(.46+.54*Math.pow(Math.sin(Math.PI*(.12+.83*u)),.69))*(1-.31*u*u);
     for(var side=-1;side<=1;side+=2){
       var shift=(side===1?1.6:-1.1)*(1-u),jitter=(rnd(seed+i*17+side+3)-.5)*1.9;
       var y0=y+shift+jitter,xx=side*(12.6*env+rnd(seed+i*13+side+44)*1.2),yy=y0-(8.4+5.2*env);
       var belly=side*(17.5*env),b0=side*(.7+1.4*u);
       hull.moveTo(b0,y0+1.9);
       hull.bezierCurveTo(side*4,y0-2,belly,y0-1.6,xx,yy);
       hull.bezierCurveTo(side*(11*env),yy-1.6,side*(3*env),yy+1.4,b0,y0+1.9);hull.closePath();
       // Central hull seam follows grain shape, not a repeated triangle.
       seam.moveTo(b0,y0+.5);seam.quadraticCurveTo(side*(9.2*env),y0-3.2,xx,yy+.9);
       crease.moveTo(side*3.7,y0-1.1);crease.quadraticCurveTo(side*(8.8*env),yy+3.1,side*(9.9*env),yy+1.2);
       var l=10+12*env+7*rnd(seed+i*43+side+52),dx=side*(8+5*rnd(seed+i*31+side+19));
       awns.moveTo(xx,yy);awns.quadraticCurveTo(xx+dx*.45,yy-l*.53,xx+dx,yy-l);
       if(detail){
         fines.moveTo(xx-side*.8,yy+.7);fines.quadraticCurveTo(xx+dx*.18,yy-l*.40,xx+dx*.7,yy-l*.89);
         if(i%2===0){fines.moveTo(side*5,y0-2.5);fines.quadraticCurveTo(side*(9*env),yy+2,side*(11*env),yy+.6);}
       }
     }
     // The alternating central spikelet keeps a continuous central rachis.
     hull.moveTo(-2.5,y-2.2);hull.quadraticCurveTo(-3.5,y-7.5,-.2,y-10.8);hull.quadraticCurveTo(3.9,y-6.9,2.3,y-2.5);hull.closePath();
     crease.moveTo(0,y-3.1);crease.quadraticCurveTo(.6,y-6.3,0,y-9.2);
   }
   awns.moveTo(0,-96);awns.quadraticCurveTo(-2,-117,1,-130);
   awns.moveTo(-1,-95);awns.quadraticCurveTo(-5,-113,-7,-120);
   return {hull:hull,seam:seam,crease:crease,awns:awns,axis:axis,fines:fines};
 }
 function make(){
   var templates=[earTemplate(7,5,false),earTemplate(10,22,false),earTemplate(13,57,true)];
   var far=[]; // Unevenly spaced miniature *whole plants*, not independent fragments.
   for(var row=0;row<3;row++){
     var step=[30,37,46][row],i=0;
     for(var x=-18;x<1300;x+=step,i++){
       var seed=301+row*177+i*13,rootY=640+row*30+rnd(seed+9)*28;
       var baseY=360+row*57+rnd(seed+3)*(75+row*13),length=27+row*17+rnd(seed+5)*22;
       var bx=x+(rnd(seed+2)-.5)*44+14;
       var rx=x-8+16*rnd(seed+9),spread=8+row*4+rnd(seed+8)*5;
       far.push([rx,rootY,bx,baseY,length,spread,-16+22*rnd(seed+11),.23+row*.10+rnd(seed+4)*.10,seed]);
     }
   }
   return {templates:templates,far:far};
 }
 function stemPoint(a,b,c,d,t){
   var z=1-t;return [z*z*z*a[0]+3*z*z*t*b[0]+3*z*t*t*c[0]+t*t*t*d[0],z*z*z*a[1]+3*z*z*t*b[1]+3*z*t*t*c[1]+t*t*t*d[1]];
 }
 function blade(c,x,y,len,angle,width,bend,lit,a){
   c.save();c.translate(x,y);c.rotate(angle);
   var p=new Path2D(),v=new Path2D();
   p.moveTo(0,0);p.bezierCurveTo(len*.30,-width*.63,len*.64,-width*.66+bend,len,bend);
   p.bezierCurveTo(len*.74,width*.48+bend,len*.27,width*.61,0,0);p.closePath();
   v.moveTo(0,0);v.quadraticCurveTo(len*.54,bend*.13,len,bend);
   c.fillStyle='rgba(5,3,1,.94)';c.fill(p);pathStroke(c,p,color(lit,a*.72),.95);
   pathStroke(c,v,color(lit,a*.86),.7);c.restore();
 }
 function plant(c,s,t,z,template){
   var [rx,ry,bx,by,len,spread,lean,lit,seed]=s,light=clamp(lit*(1-bx/W*.22),.12,1);
   var amp=z===2?4.8:z===1?3:1.9,wind=Math.sin((t-5.333)*2.45+seed*.31)*amp;
   bx+=wind;
   var a=[rx,ry],b=[rx+(bx-rx)*.18+(rnd(seed+1)-.5)*18,ry+(by-ry)*.34],
       d=[bx,by],e=[bx-(bx-rx)*.17,by+(ry-by)*.32];
   c.lineCap='round';c.lineJoin='round';
   var coords=[a[0],a[1],b[0],b[1],e[0],e[1],d[0],d[1]];
   var width=z===2?2.5:z===1?1.45:.82,alpha=z===2?.82:z===1?.62:.37;
   line(c,coords,'rgba(3,1,0,.94)',width+1.3);
   line(c,coords,color(light*.70,alpha),width);
   if(z===2){var q=coords.slice();for(var j=0;j<q.length;j+=2)q[j]-=.7;line(c,q,color(light,.62),.75)}
   if(z>0){
     var count=z===2?2:1;
     for(var j=0;j<count;j++){
       var f=j===0?.39+rnd(seed+7)*.08:.63+rnd(seed+9)*.05,pt=stemPoint(a,b,e,d,f),side=(rnd(seed+j+17)>.5?1:-1);
       var l=(z===2?77:51)+rnd(seed+j+15)*(z===2?48:25);
       var ang=side===1?-Math.PI*.20-rnd(seed+j+31)*.30:-Math.PI*.78+rnd(seed+j+43)*.28;
       blade(c,pt[0],pt[1],l,ang,z===2?10+rnd(seed+44)*5:6,-(4+rnd(seed+j+36)*15),light,alpha);
     }
   }
   // Ear at the top of its own stem; lean and wind are continuous.
   c.save();c.translate(bx,by);c.rotate((lean+wind*.23)*Math.PI/180);c.scale(spread/36,len/100);
   var opacity=z===2?.96:z===1?.70:.48,edge=c.createLinearGradient(-18,-102,18,-9);
   edge.addColorStop(0,color(light,opacity));edge.addColorStop(.48,color(light*.87,opacity*.89));edge.addColorStop(1,color(light*.55,opacity*.60));
   // Dark individual kernels occlude the background naturally; no metallic filled blocks.
   c.fillStyle=z===2?'rgba(9,5,2,.98)':z===1?'rgba(5,3,1,.9)':'rgba(2,1,0,.77)';c.fill(template.hull);
   pathStroke(c,template.hull,edge,z===2?.88:z===1?.8:.69);
   pathStroke(c,template.axis,color(light*.82,opacity*.76),.65);
   pathStroke(c,template.seam,edge,z===2?.54:.45);
   pathStroke(c,template.crease,color(light*.86,opacity*.65),.39);
   pathStroke(c,template.awns,color(light,opacity*.78),z===2?.52:.43);
   if(z===2)pathStroke(c,template.fines,color(light,opacity*.44),.28);
   c.restore();
 }
 // Photo-inspired uneven tree line, interrupted by layered low hills. Quiet
 // outlines are in the sky/background, not a horizontal dark clipping mask.
 var RIDGE=[[0,244],[72,253],[142,233],[220,243],[298,225],[402,239],[491,215],[590,221],[668,201],[756,194],[846,177],[930,188],[1027,159],[1120,169],[1200,141],[1280,153]];
 function ridgeY(x){for(var i=1;i<RIDGE.length;i++)if(x<=RIDGE[i][0]){var a=RIDGE[i-1],b=RIDGE[i];return mix(a[1],b[1],clamp((x-a[0])/(b[0]-a[0]),0,1))}return 153}
 function landscape(c){
   c.lineCap='round';
   var p=new Path2D();p.moveTo(0,333);
   for(var i=0;i<RIDGE.length;i++){var v=RIDGE[i];if(i===0)p.lineTo(v[0],v[1]);else{var old=RIDGE[i-1];p.quadraticCurveTo((old[0]+v[0])*.5,Math.min(old[1],v[1])-3,v[0],v[1]);}}
   p.lineTo(W,358);p.lineTo(0,358);p.closePath();c.fillStyle='rgba(5,3,1,.8)';c.fill(p);
   // clustered treetop silhouettes; no straight vertical fence, trunks hidden.
   for(var i=0;i<51;i++){
     var x=-12+i*26+rnd(i+90)*16,y=ridgeY(x)+16+rnd(i+27)*15,w=27+rnd(i+70)*32,h=25+rnd(i+17)*31;
     var q=new Path2D();q.moveTo(x-w*.52,y+h*.36);
     for(var j=0;j<=9;j++){var u=j/9,xx=x+w*(u-.5),yy=y-h*Math.sin(Math.PI*u)*(0.72+rnd(i*17+j+108)*.25);q.lineTo(xx,yy)}
     q.lineTo(x+w*.54,y+h*.38);q.closePath();
     c.fillStyle='rgba(8,5,2,.75)';c.fill(q);pathStroke(c,q,color(.32+x/W*.11,.21),.67);
   }
   var v=new Path2D();v.moveTo(0,348);v.quadraticCurveTo(310,337,590,354);v.quadraticCurveTo(875,369,1280,341);pathStroke(c,v,color(.36,.20),.8);
 }
 function draw(c,t){
   if(!model)model=make();
   var u=clamp((t-T0)/(T1-T0),0,1),scale=1+u*.022;
   c.save();c.translate(640-7*u,360);c.scale(scale,scale);c.translate(-640,-360);
   landscape(c);
   model.far.forEach(s=>plant(c,s,t,0,model.templates[0]));
   MIDDLE.forEach(s=>plant(c,s,t,1,model.templates[1]));
   FRONT.forEach(s=>plant(c,s,t,2,model.templates[2]));
   c.restore();
 }
 root.HejiWheatS03Semantic={draw:draw,range:[T0,T1],foreground:FRONT.length,middle:MIDDLE.length};
})(typeof window!=='undefined'?window:globalThis);
