/* Two independent montage-only agricultural translations. User source static
 * PTS reviewed: M01 actual honeycomb + bee, M10 lion-muzzle macro -> wheat-ear
 * botanical macro with overlapping awns/seed rows (not a recreated animal).
 * 640x360 drawing coordinates, all procedural paths. No images/audio/watermark. */
(function(root){'use strict';const A=root.HejiA;if(!A?.scenes)return;
const old={caustics:A.scenes.caustics,wheathead:A.scenes.wheathead};let beeModel=null,wheatModel=null,faults={},layer=null,lc=null;
const P=x=>new Path2D(x),cl=(x,a,b)=>Math.max(a,Math.min(b,x)),rng=s=>()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
function grad(c,x,y,X,Y,cols){let g=c.createLinearGradient(x,y,X,Y);cols.forEach((k,i)=>g.addColorStop(i/(cols.length-1),k));return g;}
function radial(c,x,y,r,a,b){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,a);g.addColorStop(1,b);return g;}
function stroke(c,p,col,w,a=1){c.save();c.globalAlpha*=a;c.strokeStyle=col;c.lineWidth=w;c.stroke(p);c.restore();}
function fill(c,p,col,a=1){c.save();c.globalAlpha*=a;c.fillStyle=col;c.fill(p);c.restore();}
function ellipse(x,y,rx,ry,ang=0){const p=new Path2D();p.ellipse(x,y,rx,ry,ang,0,Math.PI*2);return p;}
function closed(points){const p=new Path2D();p.moveTo(...points[0]);for(let i=1;i<points.length;i++)p.lineTo(...points[i]);p.closePath();return p;}
function smooth(points,k=.24){let p=new Path2D(),L=points.length,mid=(a,b)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];p.moveTo(...mid(points[0],points[1]));for(let i=1;i<=L;i++){let a=points[(i+L-1)%L],b=points[i%L],d=points[(i+1)%L];p.lineTo(...mid(b,a));p.quadraticCurveTo(...b,...mid(b,d));}p.closePath();return p;}
function makeHoney(){let random=rng(104),cells=[],R=51,sp=Math.sqrt(3)*R,vert=R*1.5;
for(let row=-1;row<6;row++){for(let col=-1;col<9;col++){let cx=36+col*sp+(row%2)*sp*.5+(random()-.5)*7,cy=27+row*vert+(random()-.5)*5;if(cx<-64||cx>704||cy<-60||cy>420)continue;let pts=[],inner=[],rim=new Path2D(),wax=new Path2D();
for(let i=0;i<6;i++){let an=Math.PI/6+i*Math.PI/3,rad=R*(.94+random()*.09);pts.push([cx+Math.cos(an)*rad,cy+Math.sin(an)*rad]);inner.push([cx+Math.cos(an)*(rad-5),cy+Math.sin(an)*(rad-5)]);}
let a=smooth(inner,.23),b=smooth(pts,.18);for(let k=0;k<3;k++){let x=cx-20+random()*25,y=cy-19+random()*26;rim.moveTo(x,y);rim.quadraticCurveTo(x+10,y-10-random()*7,x+24+random()*10,y+3+random()*10);}
for(let i=0;i<36;i++){let d=random()*6.28,r=R-4+random()*6,x=cx+Math.cos(d)*r,y=cy+Math.sin(d)*r;wax.moveTo(x,y);wax.lineTo(x+(random()-.5)*2.0,y+(random()-.5)*2.0);}
cells.push({cx,cy,a,b,rim,wax,shade:random()});}}
return cells;}
function cell(c,m){let col=grad(c,m.cx-36,m.cy-40,m.cx+38,m.cy+43,['#e9c38a','#a57742','#513017']);fill(c,m.b,grad(c,m.cx-42,m.cy-45,m.cx+35,m.cy+38,['#775029','#38210d','#140803']),.72);
fill(c,m.a,radial(c,m.cx+10,m.cy+13,52,'#573015','#030201'),.98);
c.save();c.clip(m.a);fill(c,m.a,radial(c,m.cx-16,m.cy-18,32,'#99704860','#08020000'),.72);stroke(c,m.rim,'#d4a46b',.85,.35+m.shade*.30);c.restore();
stroke(c,m.b,col,2.05,.94);stroke(c,m.wax,'#f6d6a0',.62,.74);}
function makeBee(){const shapes={abd:P('M-20 -15 C-38 3 -46 31 -47 55 C-48 80 -36 104 -15 115 C-3 117 13 109 23 93 C35 71 35 51 31 29 C27 3 13 -16 -4 -21 Z'),thorax:P('M-33 -21 C-35 -53 -16 -70 4 -70 C24 -70 42 -51 43 -26 C40 -4 27 14 6 19 C-12 19 -29 5 -33 -21 Z'),head:P('M-25 -68 C-31 -91 -12 -106 7 -104 C27 -104 42 -88 37 -73 C33 -56 22 -49 4 -50 C-10 -49 -22 -57 -25 -68 Z'),wing:P('M-13 -34 C-38 -14 -61 3 -74 29 C-90 58 -90 91 -75 100 C-61 104 -47 81 -31 60 C-14 39 6 13 10 -11 C11 -26 2 -36 -13 -34 Z'),wing2:P('M18 -34 C34 -7 47 19 49 43 C49 63 43 69 36 62 C24 46 20 21 11 -2 C5 -17 6 -28 18 -34 Z')};
let r=rng(507),hairs=new Path2D(),grain=new Path2D(),wingVeins=new Path2D(),stripe=[];
for(let i=0;i<320;i++){let an=r()*Math.PI*2,v=.64+r()*.47,xx=Math.cos(an)*33*v,yy=-26+Math.sin(an)*40*v,len=2+r()*6;hairs.moveTo(xx,yy);hairs.quadraticCurveTo(xx+Math.cos(an)*len*.7,yy+Math.sin(an)*len*.65,xx+Math.cos(an)*len,yy+Math.sin(an)*len);}
for(let i=0;i<210;i++){let x=-42+r()*80,y=-15+r()*125;grain.moveTo(x,y);grain.lineTo(x+(r()-.5)*2,y+r()*3);}
for(let y=0;y<110;y+=23){stripe.push(P('M-55 '+y+' Q-4 '+(y+14)+' 40 '+(y+1)+' L40 '+(y+12)+' Q0 '+(y+22)+' -55 '+(y+13)+' Z'));}
for(let i=0;i<8;i++){let x=-79+i*6,y=96-i*6;wingVeins.moveTo(-7,-25);wingVeins.quadraticCurveTo(-30-i*3,18+i*2,x,y);wingVeins.moveTo(-25-i*3,24+i*5);wingVeins.quadraticCurveTo(-39-i*3,28+i*5,-65+i*3,38+i*7);}
return {...shapes,hairs,grain,wingVeins,stripe};}
function bee(c,x,y,ang,s,alpha,wingPhase=0){if(!beeModel)beeModel=makeBee();let m=beeModel;c.save();c.translate(x,y);c.rotate(ang);c.scale(s,s);c.globalAlpha*=alpha;
let col=grad(c,-55,-110,50,112,['#f9e0a9','#ce9a59','#5d371c']);
fill(c,m.abd,grad(c,-40,-20,30,112,['#a4763d','#41250f','#100603']),.97);
c.save();c.clip(m.abd);for(let p of m.stripe){fill(c,p,'#d2ab70',.72);stroke(c,p,col,.79,.64);}stroke(c,m.grain,'#dabc88',.52,.75);c.restore();stroke(c,m.abd,col,1.45,.78);
// Thorax and paired dark compound eyes, dense soft edge hairs.
fill(c,m.thorax,radial(c,-11,-44,48,'#c5a26f','#211006'),.83);stroke(c,m.hairs,col,.47,.86);stroke(c,m.thorax,col,.83,.57);
fill(c,m.head,grad(c,-28,-100,35,-50,['#986d39','#35200f','#140a04']),.92);
let e1=ellipse(-17,-80,13,20,-.19),e2=ellipse(24,-78,12,19,.32);fill(c,e1,'#0b0804');fill(c,e2,'#100a05');
stroke(c,e1,col,1.05,.93);stroke(c,e2,col,.8,.64);let gl=ellipse(-21,-88,4,6,-.13);fill(c,gl,'#f1d8a3',.78);
let legs=P('M-19 -28 Q-46 -35 -63 -19 Q-70 -11 -74 -3 M-30 -4 Q-56 15 -64 42 Q-66 52 -76 63 M21 -19 Q51 -24 63 -11 Q69 3 58 10 M23 9 Q48 31 53 49 Q60 63 60 78 M-10 21 Q-40 38 -47 63');
stroke(c,legs,'#bb8e51',2.1,.79);stroke(c,legs,'#ead0a0',.75,.82);let anten=P('M-10 -98 Q-27 -116 -32 -129 M19 -96 Q35 -110 42 -124');stroke(c,anten,col,1.5,.92);
c.save();c.translate(-7,-25);c.rotate(wingPhase*.105);c.translate(7,25);fill(c,m.wing,'#b28b5a',.136);stroke(c,m.wing,col,1.15,.92);c.save();c.clip(m.wing);stroke(c,m.wingVeins,col,.61,.81);c.restore();c.restore();c.save();c.translate(12,-25);c.rotate(-wingPhase*.087);c.translate(-12,25);fill(c,m.wing2,'#a6804d',.105);stroke(c,m.wing2,col,.86,.63);c.restore();c.restore();}
let honey=null;
function drawHoney(c,t){if(!honey)honey=makeHoney();c.save();c.scale(2,2);c.lineJoin='round';c.lineCap='round';honey.forEach(x=>cell(c,x));
// Source bee large left foreground, partial second bottom. Tiny phase movement.
let u=cl((t-20.2)/.1,0,1);bee(c,84+u*3,155,-.48,1.18,1,Math.sin(u*Math.PI*2));bee(c,202-u*3,383,-.31,.67,.70,Math.sin(u*Math.PI*2+.6));c.restore();}
// Wheat kernel geometry uses curved asymmetric hull, shallow axial crease,
// beard bristles, overlapping spikelets like actual macro wheat, not lion.
function makeEar(x,y,angle,s,count,seed){let r=rng(seed),kernels=[],axis=new Path2D(),awns=new Path2D(),outer=new Path2D();
axis.moveTo(0,153);axis.bezierCurveTo(-3,99,2,22,0,-153);
for(let j=0;j<count;j++){let v=j/(count-1),yy=109-j*(232/(count-1)),width=(.48+.40*Math.sin(v*Math.PI)+.20*(1-v))*(.9+r()*.16);
for(let side of [-1,1]){let xx=side*(8+width*11),y0=yy+(side>0?4:0),tip=[xx+side*(18+width*14),y0-23-width*13],base=[side*1.6,y0+9],mid=[xx+side*4,y0-10],p=new Path2D();
p.moveTo(...base);p.bezierCurveTo(xx-side*4,y0+8,tip[0]-side*4,tip[1]+11,...tip);p.bezierCurveTo(tip[0]+side*8,tip[1]+7,mid[0]+side*14,mid[1]+16,...base);p.closePath();
let crease=new Path2D();crease.moveTo(...base);crease.quadraticCurveTo(mid[0],mid[1],tip[0],tip[1]);let veins=new Path2D();
for(let k=0;k<12;k++){let f=k/15,xx2=base[0]+(tip[0]-base[0])*f,yy2=base[1]+(tip[1]-base[1])*f,rw=4+Math.sin(f*3.14)*5;veins.moveTo(xx2+side*rw*.66,yy2);veins.lineTo(xx2+side*(rw+2),yy2-3-r()*4);}
for(let k=0;k<3;k++){let l=26+r()*66,ox=tip[0]+side*(k-1)*2,oy=tip[1]+k*2;awns.moveTo(ox,oy);awns.quadraticCurveTo(ox+side*l*.28,oy-l*.48,ox+side*l*.57,oy-l);}
outer.moveTo(tip[0],tip[1]);outer.quadraticCurveTo(mid[0]+side*9,mid[1],base[0],base[1]);
kernels.push({p,crease,veins,x:xx,y:y0,side});}}
return {x,y,angle,s,axis,awns,outer,kernels};}
function ear(c,m,depth,u=0){const bright=depth===2;c.save();c.translate(m.x,m.y);c.rotate(m.angle);c.scale(m.s,m.s);c.translate(0,153);c.rotate((depth===2?.021:depth===1?.016:.010)*(Math.sin(u*1.7+m.x*.019)-Math.sin(m.x*.019)));c.translate(0,-153);let col=grad(c,-52,-180,65,155,bright?['#fff0ca','#ddaf6c','#83502b']:depth===1?['#ba945a','#8e6337','#4a2a16']:['#88603a','#52321b','#27150a']);
c.globalAlpha*=depth===2?1:depth===1?.70:.39;
stroke(c,m.axis,col,bright?3.3:2.1,.94);
for(let p of m.kernels){let skin=grad(c,p.x-13,p.y-28,p.x+13,p.y+13,bright?['#84603a','#40270f','#130803']:['#593c20','#281707','#080300']);fill(c,p.p,skin,bright?.90:.68);stroke(c,p.p,col,bright?1.25:.82,.91);stroke(c,p.crease,col,bright?.93:.60,.80);if(depth>0){c.save();c.clip(p.p);stroke(c,p.veins,col,.42,.71);c.restore();}}
stroke(c,m.awns,col,bright?.68:.49,.76);stroke(c,m.outer,col,bright?.59:.47,.66);c.restore();}
function drawWheat(c,t){if(!wheatModel){wheatModel={far:[makeEar(15,190,-.66,.80,10,10),makeEar(87,103,-.25,.76,11,22),makeEar(535,122,.47,.93,11,33),makeEar(633,179,.65,.91,12,44),makeEar(445,107,.27,.70,10,55)],mid:[makeEar(145,245,-.39,1.15,13,65),makeEar(490,232,.37,1.13,13,77),makeEar(95,318,-.75,1.0,10,88)],near:[makeEar(316,169,-.025,1.19,15,96),makeEar(383,280,.27,.87,11,135)]};}
c.save();c.scale(2,2);c.lineJoin='round';c.lineCap='round';let u=cl((t-21.3)/.2,0,1);c.translate(320,180);c.scale(1+u*.025,1+u*.025);c.translate(-320,-180);
wheatModel.far.forEach(m=>ear(c,m,0,u));wheatModel.mid.forEach(m=>ear(c,m,1,u));wheatModel.near.forEach(m=>ear(c,m,2,u));c.restore();}
function get(){if(!layer){layer=typeof root.OffscreenCanvas==='function'?new root.OffscreenCanvas(1280,720):root.document.createElement('canvas');layer.width=1280;layer.height=720;lc=layer.getContext('2d');if(!lc)throw Error('layer unavailable');}return lc;}
function wrap(key,t0,t1,draw){return function(ctx,t,alpha,u,flashes){if(A.montageM01M10Off||faults[key]||!Number.isFinite(t)||t<t0||t>=t1||!Number.isFinite(alpha))return old[key].apply(this,arguments);if(alpha<=.005)return;try{let g=get();g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,1280,720);g.globalAlpha=1;g.globalCompositeOperation='source-over';draw(g,t);ctx.save();try{ctx.globalCompositeOperation='screen';ctx.globalAlpha*=alpha;ctx.drawImage(layer,0,0,1280,720);}finally{ctx.restore();}}catch(e){faults[key]=String(e?.message||e);return old[key].apply(this,arguments);}}}
A.scenes.caustics=wrap('caustics',20.2,20.3,drawHoney);A.scenes.wheathead=wrap('wheathead',21.3,21.5,drawWheat);
A.montageM01M10={status:()=>({faults:{...faults},active:!A.montageM01M10Off,windows:[[20.2,20.3],[21.3,21.5]]}),restore:()=>{for(let k in old)A.scenes[k]=old[k];layer=lc=null;},source:()=>({M01:{pts:[20.20,20.233,20.267],subject:'honeycomb bee',mainBeeApprox:[0,50,171,335]},M10:{pts:[21.3,21.333,21.367,21.4,21.433,21.467],subject:'lion muzzle source → multi-ear wheat macro, artistic translation',notPhotographicReconstruction:true}})};
})(typeof window!=='undefined'?window:globalThis);
