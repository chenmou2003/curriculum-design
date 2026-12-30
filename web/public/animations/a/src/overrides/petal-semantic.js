/* S06 artistic botanical macro redraw. Local original trace S06-14.800 shows
   the central node with three long rays: up, lower left, lower right.
   No standalone flower photograph was located; this is a coherent new flower
   based on those axes, not a claim of photographic reference reconstruction.
   Pure vector: clematis-like tepals, stamens, stems, foliage, young seed tuft. */
(function(root){
 'use strict';
 var W=1280,H=720,T0=14.2,T1=15.433,model;
 var clamp=(a,l,h)=>Math.max(l,Math.min(h,a)),mix=(a,b,t)=>a+(b-a)*t;
 var rand=n=>{var z=Math.sin(n*127.1+311.7)*43758.5453123;return z-Math.floor(z)};
 function gold(lit,a){lit=clamp(lit,0,1);return 'rgba('+Math.round(mix(113,250,lit))+','+Math.round(mix(68,226,lit))+','+Math.round(mix(33,176,lit))+','+clamp(a,0,1).toFixed(3)+')'}
 function line(c,points,s,w){c.beginPath();c.moveTo(points[0],points[1]);c.bezierCurveTo(points[2],points[3],points[4],points[5],points[6],points[7]);c.strokeStyle=s;c.lineWidth=w;c.stroke()}
 function stroke(c,p,s,w){c.strokeStyle=s;c.lineWidth=w;c.stroke(p)}
 function smoothPath(p,pts,close){
   var n=pts.length;p.moveTo(pts[0][0],pts[0][1]);
   for(var i=0;i<(close?n:n-1);i++){
     var a=pts[close?(i+n-1)%n:Math.max(0,i-1)],b=pts[i],d=pts[(i+1)%n],e=pts[close?(i+2)%n:Math.min(n-1,i+2)];
     p.bezierCurveTo(b[0]+(d[0]-a[0])/6,b[1]+(d[1]-a[1])/6,d[0]-(e[0]-b[0])/6,d[1]-(e[1]-b[1])/6,d[0],d[1]);
   }if(close)p.closePath();
 }
 function petalShape(seed,bend,fold){
   // Length normalized to 100, half width to ~44. Independent cap and folds.
   var outline=new Path2D(),ribs=new Path2D(),fine=new Path2D(),ridge=new Path2D(),glint=new Path2D(),folds=new Path2D(),pts=[];
   function mid(u){return bend*Math.sin(Math.PI*u)*.85+fold*u*u}
   function width(u,side){return Math.pow(Math.sin(Math.PI*u),.79)*(36+side*3.6+3.1*Math.sin(u*6.2+seed)+2.1*Math.cos(u*15.4+seed*.6))}
   function at(u,s){
     u=clamp(u,0,1);var w=width(u,s>0?1:-1);
     return [u*100,mid(u)+s*w];
   }
   for(var i=0;i<=26;i++){var u=i/26,s=1+.025*Math.sin(i*1.37+seed);pts.push(at(u,s))}
   for(var i=25;i>=1;i--){var u=i/26,s=-1-.027*Math.sin(i*1.40+seed*.7);pts.push(at(u,s))}
   smoothPath(outline,pts,true);
   function vein(p,s,lo,hi,offset){
     var points=[];for(var k=0;k<=14;k++){var q=k/14,u=mix(lo,hi,q),v=s*(.10+Math.pow(q,.73)*.90);
       points.push(at(u,v+offset*Math.sin(Math.PI*q)));}
     smoothPath(p,points,false);
   }
   // Radial venation: branching gently from flower throat and widening across each tepal.
   for(var side=-1;side<=1;side+=2){
     for(var i=1;i<=6;i++)vein(ribs,side*i/7,.05+i*.016,.985-i*.065,(rand(seed+i*11)-.5)*.04);
     for(var i=1;i<=9;i++)vein(fine,side*(i+.35)/10,.17+i*.012,.97-i*.058,(rand(seed+i*17)-.5)*.035);
     for(var i=1;i<7;i++){
       var u=.28+i*.081,p0=at(u,side*.55),p1=at(u+.055,side*.79),p2=at(u+.12,side*.88);
       folds.moveTo(p0[0],p0[1]);folds.quadraticCurveTo(p1[0],p1[1],p2[0],p2[1]);
     }
   }
   var central=[];for(var i=0;i<=22;i++)central.push(at(i/22,0));smoothPath(ridge,central,false);
   // A lifted curved ridge on one face; its smooth curve supplies the satin glint.
   var ridgePts=[];for(var i=0;i<=18;i++){var u=.04+i/18*.84;ridgePts.push(at(u,-.12-.09*Math.sin(u*Math.PI)))}
   smoothPath(glint,ridgePts,false);
   return {outline:outline,ribs:ribs,fine:fine,ridge:ridge,glint:glint,folds:folds};
 }
 // [tip angle degrees, length, transverse scale(width/72), relief, seed,bend,fold]
 // Three primary tips follow the old node-up/down-left/down-right directions.
 var BACK=[
   [-149,309,1.22,.72,15,-7,-4],[-48,323,1.15,.70,18,8,3],
   [92,314,1.33,.64,23,6,-8]
 ];
 var FRONT=[
   [-96,330,1.42,.99,31,-5,4],[151,529,1.78,.98,37,-5,-7],
   [31,518,1.64,.81,43,5,4]
 ];
 function make(){
   function build(list){return list.map(x=>({a:x[0],l:x[1],s:x[2],relief:x[3],seed:x[4],p:petalShape(x[4],x[5],x[6])}))}
   return {heroBack:build(BACK),heroFront:build(FRONT),small:build([[-90,112,.65,.7,73,5,-4],[-18,102,.62,.62,75,-6,4],[51,111,.66,.72,77,5,4],[123,105,.62,.68,79,-4,-4],[196,110,.64,.64,81,4,3],[-140,108,.66,.62,84,-7,-3]])};
 }
 function drawPetal(c,x,y,p,t,scale,energy,detail){
   var th=(p.a+Math.sin(t*1.5+p.seed)*.65)*Math.PI/180;
   c.save();c.translate(x,y);c.rotate(th);c.scale(p.l*scale/100,scale*p.s);
   var lit=clamp(p.relief*energy,.15,1),shadow=c.createLinearGradient(10,-31,86,35);
   shadow.addColorStop(0,'rgba(35,19,5,.97)');shadow.addColorStop(.34,'rgba(16,9,3,.97)');shadow.addColorStop(.7,'rgba(6,4,1,.99)');shadow.addColorStop(1,'rgba(2,1,0,.98)');
   c.fillStyle=shadow;c.fill(p.p.outline);
   var edge=c.createLinearGradient(12,-34,94,34);
   edge.addColorStop(0,gold(lit,.94*energy));edge.addColorStop(.45,gold(lit*.90,.8*energy));edge.addColorStop(.76,gold(lit*.65,.53*energy));edge.addColorStop(1,gold(lit*.61,.42*energy));
   stroke(c,p.p.outline,edge,detail?.82:1.0);
   stroke(c,p.p.ribs,gold(lit*.88,.43*energy),detail?.37:.65);
   if(detail){stroke(c,p.p.fine,gold(lit*.76,.25*energy),.20);stroke(c,p.p.folds,gold(lit*.72,.22*energy),.27)}
   stroke(c,p.p.ridge,gold(lit,.67*energy),detail?.58:.77);
   stroke(c,p.p.glint,gold(lit,.44*energy),detail?.35:.58);
   c.restore();
 }
 function leaf(c,x,y,angle,len,width,bend,lit,a){
   c.save();c.translate(x,y);c.rotate(angle);
   var p=new Path2D(),mid=new Path2D(),ribs=new Path2D();
   p.moveTo(0,0);p.bezierCurveTo(len*.20,-width*.68,len*.67,-width*.62+bend,len,bend);
   p.bezierCurveTo(len*.69,width*.51+bend,len*.19,width*.62,0,0);p.closePath();
   mid.moveTo(0,0);mid.quadraticCurveTo(len*.47,bend*.17,len,bend);
   for(var i=1;i<8;i++){var u=i/8,xx=u*len,yy=bend*u*u,r=Math.sin(Math.PI*u)*width*.44;
     ribs.moveTo(xx,yy);ribs.quadraticCurveTo(xx+len*.08,yy-r*.55,xx+len*.15,yy-r*.89);
     ribs.moveTo(xx,yy);ribs.quadraticCurveTo(xx+len*.07,yy+r*.45,xx+len*.13,yy+r*.84);
   }
   c.fillStyle='rgba(4,2,1,.96)';c.fill(p);stroke(c,p,gold(lit,.75*a),1.10);stroke(c,mid,gold(lit,.69*a),.84);stroke(c,ribs,gold(lit*.75,.42*a),.62);c.restore();
 }
 function anther(c,x,y,th,scale,lit){
   c.save();c.translate(x,y);c.rotate(th);c.scale(scale,scale);
   c.beginPath();c.moveTo(-12,0);c.bezierCurveTo(-11,-5,-4,-6,8,-4);c.bezierCurveTo(14,-2,13,3,8,5);c.bezierCurveTo(-2,6,-12,4,-12,0);c.closePath();
   c.fillStyle='rgba(15,9,3,.97)';c.fill();c.strokeStyle=gold(lit,.96);c.lineWidth=1.15;c.stroke();
   line(c,[-10,0,-3,-1,4,1,10,.15],gold(lit,.81),.73);
   for(var i=0;i<7;i++){c.beginPath();c.arc(-8+i*2.7,-2.2+(rand(i+81)-.5)*1.3,.5,0,Math.PI*2);c.fillStyle=gold(lit,.65);c.fill()}
   c.restore();
 }
 function center(c,x,y,scale,energy,t){
   c.save();c.translate(x,y);c.scale(scale,scale);
   var disk=c.createRadialGradient(-6,-5,2,0,0,22);
   disk.addColorStop(0,'rgba(37,21,5,.99)');disk.addColorStop(1,'rgba(5,2,0,.99)');
   c.beginPath();c.ellipse(0,0,22,17,-.1,0,Math.PI*2);c.fillStyle=disk;c.fill();c.strokeStyle=gold(.82*energy,.81*energy);c.lineWidth=1.3;c.stroke();
   // A ring of curved filaments arises from the central receptacle; anthers
   // have thickened tips and a central seam, not disconnected floating strokes.
   for(var i=0;i<15;i++){
     var a=i*Math.PI*2/15+.04+Math.sin(t*2+i)*.014,rad=38+16*rand(i+93),xx=Math.cos(a)*rad,yy=Math.sin(a)*rad*.78;
     var bx=Math.cos(a)*9,by=Math.sin(a)*7,lit=energy*(.68+.32*(1-Math.sin(a))*.5);
     line(c,[bx,by, Math.cos(a-.23)*rad*.60,Math.sin(a-.23)*rad*.49,xx*.85,yy*.90,xx,yy],gold(lit,.91*energy),1.05);
     anther(c,xx,yy,a+.28,.74,lit);
   }
   for(var i=0;i<11;i++){
     var a=i*Math.PI*2/11+.37,xx=Math.cos(a)*12,yy=Math.sin(a)*9;
     c.beginPath();c.ellipse(xx,yy,2.6,1.7,a,0,Math.PI*2);c.strokeStyle=gold(energy,.79);c.lineWidth=.7;c.stroke();
   }
   // central pistils and small stigma segments
   line(c,[0,2,-8,-14,1,-22,-2,-36],gold(energy,.95),1.7); 
   line(c,[-3,-35,-7,-41,-3,-45,2,-42],gold(energy,.91),1.2);
   line(c,[4,3,11,-11,8,-20,11,-28],gold(energy*.86,.82),1.2);
   c.restore();
 }
 function smallFlower(c,x,y,scale,energy,t,rot){
   c.save();c.translate(x,y);c.rotate(rot);
   model.small.forEach(p=>drawPetal(c,0,0,p,t,scale,energy,false));center(c,0,0,scale*.74,energy,t);c.restore();
 }
 function background(c,t){
   // Stems and their connected foliage set the macro flower in a coherent scene.
   line(c,[465,750,526,598,570,497,632,361],gold(.65,.63),3.3);
   line(c,[461,750,522,598,567,497,628,361],gold(.75,.78),1.05);
   line(c,[190,725,171,553,187,341,136,225],gold(.53,.45),2.2);
   line(c,[189,724,169,553,185,341,134,225],gold(.66,.52),.65);
   line(c,[1120,730,1078,526,1084,302,1120,165],gold(.43,.41),2.0);
   leaf(c,390,664,-2.78,187,45,-21,.68,.72);leaf(c,470,603,-.42,181,43,-19,.61,.68);
   leaf(c,545,526,-2.29,158,39,-19,.53,.67);
   leaf(c,191,561,-2.77,151,37,-20,.53,.49);leaf(c,181,480,-.56,132,30,-12,.55,.52);
   leaf(c,1085,490,2.73,123,29,-14,.40,.54);leaf(c,1094,372,-.62,154,35,-15,.42,.44);
   smallFlower(c,139,221,.94,.43,t,-.20);smallFlower(c,1120,165,.72,.36,t,.24);
   // A young spent flower on the same far branch foreshadows the subsequent
   // seed-umbrella scene; a compact radial tuft, not a screen-wide abstraction.
   var x=1023,y=367;line(c,[1085,552,1062,490,1046,419,x,y],gold(.47,.41),1.3);
   c.save();c.translate(x,y);
   for(var j=0;j<17;j++){
     var a=j*Math.PI*2/17,rr=23+8*rand(110+j),xx=Math.cos(a)*rr,yy=Math.sin(a)*rr*.85;
     line(c,[0,0,xx*.24,yy*.23,xx*.69,yy*.66,xx,yy],gold(.48,.48),.67);
     for(var k=-1;k<=1;k++){var b=a+k*.37;line(c,[xx,yy,xx+Math.cos(b)*4,yy+Math.sin(b)*4,xx+Math.cos(b)*7,yy+Math.sin(b)*7,xx+Math.cos(b)*10,yy+Math.sin(b)*10],gold(.53,.38),.42)}
   }
   c.beginPath();c.ellipse(0,0,5.2,4.5,.1,0,Math.PI*2);c.strokeStyle=gold(.62,.64);c.lineWidth=.85;c.stroke();c.restore();
 }
 function draw(c,t){
   if(!model)model=make();var u=clamp((t-T0)/(T1-T0),0,1);
   c.save();c.lineCap='round';c.lineJoin='round';background(c,t);
   c.translate(640,360);c.rotate((u-.5)*.021);c.scale(1+u*.017,1+u*.017);c.translate(-640,-360);
   model.heroBack.forEach(p=>drawPetal(c,640,360,p,t,1,1,true));
   model.heroFront.forEach(p=>drawPetal(c,640,360,p,t,1,1,true));
   center(c,640,360,1.28,1,t);
   c.restore();
 }
 root.HejiPetalS06Semantic={draw:draw,range:[T0,T1],heroPetals:6,secondaryFlowers:2};
})(typeof window!=='undefined'?window:globalThis);
