(function(root){'use strict';const H=root.Heji;if(!H)return;
const START=190.979,END=193.279;
// Real source PTS; independent microphone and head positions.
const F=[
 [
  190.979,
  548,
  222,
  1.1,
  -0.07,
  0.4,
  326,
  718,
  1120,
  667,
  495,
  383,
  660,
  338,
  440,
  222,
  0.8,
  0,
  672,
  383,
  0.82,
  0,
  1090,
  715,
  0.55
 ],
 [
  191.213,
  628,
  236,
  1.11,
  0.015,
  0.32,
  434,
  718,
  1120,
  708,
  547,
  411,
  749,
  361,
  450,
  215,
  0.8,
  3,
  492,
  450,
  0.64,
  0.96,
  1122,
  744,
  0
 ],
 [
  191.479,
  657,
  168,
  1.13,
  0.02,
  0.65,
  538,
  718,
  1120,
  680,
  590,
  347,
  780,
  294,
  446,
  216,
  0.82,
  4,
  420,
  456,
  0.7,
  1,
  748,
  711,
  0.9
 ],
 [
  191.746,
  630,
  157,
  1.14,
  -0.018,
  0.93,
  475,
  718,
  1102,
  712,
  563,
  337,
  758,
  300,
  450,
  224,
  0.81,
  8,
  389,
  427,
  0.7,
  1,
  532,
  714,
  0.78
 ],
 [
  192.013,
  574,
  238,
  1.12,
  -0.025,
  1,
  346,
  718,
  1050,
  718,
  508,
  420,
  689,
  370,
  445,
  226,
  0.81,
  8,
  370,
  442,
  0.73,
  1,
  1020,
  701,
  0.83
 ],
 [
  192.279,
  547,
  269,
  1.12,
  -0.05,
  0.77,
  273,
  718,
  1001,
  718,
  482,
  447,
  664,
  403,
  435,
  224,
  0.81,
  1,
  339,
  408,
  0.73,
  1,
  1121,
  742,
  0
 ],
 [
  192.546,
  518,
  188,
  1.14,
  -0.04,
  1,
  193,
  718,
  872,
  712,
  455,
  367,
  637,
  327,
  413,
  216,
  0.8,
  -8,
  290,
  409,
  0.73,
  1,
  1119,
  744,
  0
 ],
 [
  192.813,
  479,
  151,
  1.14,
  -0.05,
  0.93,
  182,
  718,
  849,
  716,
  421,
  331,
  605,
  302,
  399,
  211,
  0.8,
  -12,
  232,
  378,
  0.73,
  1,
  1100,
  740,
  0
 ],
 [
  193.079,
  472,
  171,
  1.13,
  -0.03,
  0.8,
  177,
  718,
  965,
  718,
  413,
  349,
  594,
  331,
  395,
  211,
  0.81,
  -15,
  184,
  414,
  0.72,
  1,
  1100,
  744,
  0
 ],
 [
  193.246,
  522,
  223,
  1.12,
  -0.018,
  0.95,
  258,
  718,
  1015,
  718,
  466,
  405,
  641,
  368,
  390,
  209,
  0.82,
  -20,
  232,
  409,
  0.75,
  1,
  1100,
  742,
  0
 ]
];
function sample(t){let i=0;while(i<F.length-2&&t>F[i+1][0])i++;const a=F[i],b=F[i+1],u=Math.max(0,Math.min(1,(t-a[0])/(b[0]-a[0])));return {v:a.slice(1).map((v,j)=>v+(b[j+1]-v)*u)};}
function grad(c,x,y,X,Y,colors){let g=c.createLinearGradient(x,y,X,Y);colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g;}
function path(c,v,fill,outline,width=1){const p=new Path2D();for(let a of v){if(a[0]==='M')p.moveTo(...a.slice(1));else if(a[0]==='L')p.lineTo(...a.slice(1));else if(a[0]==='C')p.bezierCurveTo(...a.slice(1));else p.closePath();}if(fill){c.fillStyle=fill;c.fill(p);}if(outline){c.strokeStyle=outline;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.stroke(p);}}
function line(c,v,col,w=1){path(c,[['M',v[0],v[1]],...Array.from({length:v.length/2-1},(_,i)=>['L',v[2+i*2],v[3+i*2]])],null,col,w);}
function oval(c,x,y,rx,ry,col,r=0){c.beginPath();c.ellipse(x,y,rx,ry,r,0,Math.PI*2);c.fillStyle=col;c.fill();}

function background(c,v){
 const sh=v[16]||0;c.fillStyle=grad(c,160,0,1120,720,['#dfd8c7','#dddcd1','#a5a2a1','#72797f']);c.fillRect(160,3,960,714);
 // Window panels from perspective. The leftmost thick timber mullion stays dark.
 c.fillStyle=grad(c,160,0,331,720,['#5d4a40','#6d574c','#80675a']);c.fillRect(160,3,320+sh,714);
 const bars=[478,594,735,882,1065,1235].map(x=>x+sh);
 for(let i=0;i<bars.length-1;i++){let l=bars[i],r=bars[i+1],w=r-l,y=165-(l-440)*.16;
 path(c,[['M',l,3],['L',r,3],['L',r,720],['L',l,720],['Z']],grad(c,l,40,r,720,['#e9e5d7','#deded5','#a5a4ab','#797f88']));
 for(let x=l+12;x<r-5;x+=26){line(c,[x,3,x-3,717],'#68767488',1.6);}
 for(let z=16;z<717;z+=25)line(c,[l,z+(950-l)*.15,r,z+(950-r)*.15],'#55605e99',1.65);
 line(c,[l,3,l-3,718],'#382820',24);line(c,[l+7,3,l+4,717],'#836354',3.0);
 line(c,[l,y,r,y-28],'#3b2924',22);line(c,[l,y-7,r,y-35],'#8b7064',3);
 let p=y+111,m=(l+r)/2;
 path(c,[['M',l,p],['C',l+w*.22,p-12,m-17,y+14,m,y-14],['C',m+18,y+11,r-w*.22,p-10,r,p]],null,'#41312d',17);
 path(c,[['M',l,p],['C',l+w*.22,p-18,m-17,y+19,m,y-5],['C',m+17,y+19,r-w*.22,p-18,r,p]],null,'#7e6253',3);
 for(let j=0;j<3;j++){let q=l+w*(j+1)/4;path(c,[['M',q-18,p],['C',q-12,p-12,q-4,p-16,q,p-27],['C',q+5,p-14,q+12,p-12,q+18,p]],null,'#514b50',1.8);}
 }
 line(c,[160,3,160,720],'#5c4235',5); path(c,[['M',192,87],['L',249,72],['L',250,325],['L',195,354],['Z']],'#ba7956');for(let y=95;y<345;y+=23)line(c,[194,y,249,y-20],'#946347',2);line(c,[222,90,222,340],'#8c5e48',3);
}
function coat(c,v){const [x,y,z,r,o,lx,ly,rx,ry,clx,cly,crx,cry]=v;
 const suit=grad(c,lx,ly-200,rx,ry-60,['#282827','#211f22','#343238','#1b1b1e']);
 path(c,[['M',lx,720],['C',lx+20,ly-80,clx-85,cly+68,clx,cly+8],['C',x-66,y+143*z,x+70,y+143*z,crx,cry],['C',crx+75,cry+24,rx-45,ry-105,rx,ry],['L',rx+55,720],['Z']],suit);
 path(c,[['M',x-88*z,y+96*z],['C',x-84*z,y+176*z,clx-8,cly+50,clx+11,cly+91],['L',x+48*z,720],['C',crx+2,cry+81,x+85*z,y+133*z,x+83*z,y+93*z],['Z']],grad(c,x-75*z,y+89*z,x+60*z,y+193*z,['#be7b63','#d99b7c','#a96452']));
 // White collar sits behind neck, striped black-cream polo panel behind dark jacket.
 let L=x-64*z,R=x+66*z,Y=y+204*z;
 path(c,[['M',clx,cly],['L',crx,cry],['C',crx-55,cry+55,R,720,R,720],['L',L,720],['C',L+9,Y+20,clx-4,cly+57,clx,cly],['Z']],'#e8dfc9');
 c.save();try{let p=new Path2D();p.moveTo(L,Y);p.lineTo(R,Y);p.lineTo(R+7,720);p.lineTo(L-7,720);p.closePath();c.clip(p);for(let yy=Y;yy<735;yy+=27*z)line(c,[L-10,yy,R+10,yy+5*z],'#302d2b',9*z);}finally{c.restore();}
 path(c,[['M',clx,cly],['C',clx-20,cly+36,clx-19,cly+61,clx-13,cly+87],['L',x-5*z,Y-5*z],['L',x-34*z,Y-18*z],['C',clx+18,cly+29,clx+12,cly,clx,cly],['Z']],'#e5dfcf');
 path(c,[['M',crx,cry],['C',crx+15,cry+27,crx+17,cry+65,crx+6,cry+99],['L',x+5*z,Y-5*z],['L',x+34*z,Y-18*z],['C',crx-13,cry+27,crx-4,cry,crx,cry],['Z']],'#eee8d7');
 path(c,[['M',clx-25,cly+5],['L',clx-64,cly+70],['L',L-8,Y],['L',L-24,720],['L',L+7,720],['L',L+1,Y],['L',clx,cly+13],['Z']],'#343133');
 path(c,[['M',crx+23,cry+9],['L',crx+63,cry+74],['L',R+26,Y],['L',R+66,720],['L',R+9,720],['L',R+5,Y],['L',crx+5,cry+15],['Z']],'#373437');
}
function mic(c,v){let x=v[13],y=v[14],z=v[15]||1;c.save();try{c.translate(x,y);c.scale(z,z);
 const steel=grad(c,0,15,125,70,['#69605a','#b6aca0','#f8f0d9','#d1cabf','#fff5d9','#7e776e']);
 // Chrome grille body, visible front diamond mesh and right slotted side, independent of head.
 path(c,[['M',4,17],['L',74,0],['L',105,13],['L',125,30],['L',116,168],['L',90,181],['L',0,176],['Z']],steel,'#6d675f',1.8);
 const grille=new Path2D();grille.moveTo(8,25);grille.lineTo(69,10);grille.lineTo(86,22);grille.lineTo(80,163);grille.lineTo(4,168);grille.closePath();
 c.save();try{c.clip(grille);c.fillStyle='#54433b';c.fillRect(1,6,88,167);
 for(let j=-160;j<170;j+=9){line(c,[j,0,j+170,174],'#ded3bd',2.8);line(c,[j+165,0,j,174],'#c6b6a1',2.3);} }finally{c.restore();}
 c.strokeStyle='#e7dcc8';c.lineWidth=3;c.stroke(grille);
 for(let j=0;j<10;j++)line(c,[111,40+j*12,119,44+j*12],'#805246',4.4);
 line(c,[2,176,86,181,116,168],'#5f544b',2);line(c,[12,14,72,2,104,13],'#fff3d7',4);
 path(c,[['M',43,182],['L',73,183],['L',76,203],['L',63,214],['L',40,214],['Z']],steel,'#655c54',2);oval(c,61,196,8,9,'#3a332e');oval(c,61,196,4,4,'#d8cdbb');
 path(c,[['M',29,212],['L',83,209],['L',79,320],['L',22,319],['Z']],steel,'#93877b',2);line(c,[32,219,27,309],'#63594f',2);oval(c,41,258,7,8,'#84766b');oval(c,41,258,3,3,'#ede2c7');
 c.fillStyle=grad(c,35,319,63,319,['#453b37','#c1aca0','#f8e9ce','#514b46']);c.fillRect(39,319,23,720);line(c,[45,326,45,720],'#fff0d2',2);
 }finally{c.restore();}}
function portrait(c,v){const [x,y,z,r,o]=v;c.save();try{c.translate(x,y);c.rotate(r);c.scale(z,z);
const skin=grad(c,-116,-80,112,80,['#bd795f','#db9b7b','#d29273','#bd7b61','#976454']);
path(c,[['M',-57,92],['C',-43,122,-14,150,20,160],['C',54,156,93,130,103,87],['L',114,115],['C',111,141,94,177,48,203],['C',9,208,-37,186,-59,160],['Z']],grad(c,-55,90,110,180,['#cf8a6f','#a96553','#81554c']));
oval(c,-110,24,14,38,'#b77363',-.3);oval(c,112,9,17,38,'#c88076',.18);path(c,[['M',106,-9],['C',130,-21,130,14,110,36]],null,'#955651',5);
path(c,[['M',-110,-94],['C',-117,-136,-76,-164,-31,-165],['C',30,-180,100,-145,114,-100],['C',123,-51,111,35,103,73],['C',93,119,57,145,22,160],['C',-10,170,-42,153,-67,127],['C',-94,100,-112,61,-113,22],['C',-120,-18,-115,-63,-110,-94],['Z']],skin);
path(c,[['M',85,-91],['C',109,-55,113,-13,107,33],['C',104,82,77,128,42,147],['C',79,100,81,55,80,15],['C',83,-24,74,-69,85,-91],['Z']], '#714d4527');
path(c,[['M',-116,10],['C',-104,-12,-88,-24,-68,-18],['C',-52,-14,-48,1,-48,11],['C',-75,32,-94,26,-116,10],['Z']], '#a25d5738');
c.save();try{let hairRatio=1-Math.max(0,Math.min(.25,(300-y)*.005));c.translate(0,-100);c.scale(1,hairRatio);c.translate(0,100);
path(c,[['M',-126,-36],['C',-152,-76,-172,-100,-160,-130],['C',-148,-152,-123,-163,-111,-173],['C',-74,-196,-31,-211,-1,-192],['C',45,-210,84,-189,107,-159],['C',136,-128,137,-78,118,-36],['L',104,-64],['C',99,-104,80,-119,60,-120],['C',12,-112,-43,-111,-91,-84],['C',-109,-77,-112,-54,-126,-36],['Z']],grad(c,-130,-190,115,-40,['#48291f','#744632','#341b17','#5f4435','#594941']));
path(c,[['M',-153,-127],['C',-101,-165,-69,-195,-17,-190],['C',30,-205,56,-181,78,-171]],null,'#b177483c',12);path(c,[['M',-141,-112],['C',-98,-151,-72,-149,-25,-153],['C',15,-154,56,-177,77,-172]],null,'#ba80556e',9);path(c,[['M',-130,-97],['C',-85,-138,-20,-122,32,-145],['C',57,-153,70,-166,78,-171]],null,'#9b6748',5);path(c,[['M',89,-159],['C',111,-123,112,-100,104,-64]],null,'#80654e',9);
}finally{c.restore();}
path(c,[['M',-84,-31],['C',-61,-50,-43,-47,-21,-35],['L',-19,-27],['C',-39,-36,-66,-31,-86,-23],['Z']],'#78483c');path(c,[['M',16,-36],['C',39,-48,63,-40,81,-28],['L',80,-21],['C',59,-30,39,-31,17,-28],['Z']],'#794d42');
for(const a of [-54,49]){path(c,[['M',a-23,-10],['C',a-8,-23,a+9,-20,a+22,-7],['C',a+8,1,a-8,0,a-23,-10],['Z']],'#d4a996');oval(c,a,-10,6,6,'#554638');oval(c,a,-10,2.7,3.6,'#252421');path(c,[['M',a-23,-10],['C',a-7,-22,a+10,-17,a+22,-7]],null,'#88574c',3);}
path(c,[['M',-5,-32],['C',-1,-8,-13,15,-18,29],['C',-16,39,0,44,12,35]],null,'#a8604f',5);path(c,[['M',-15,35],['C',-5,32,7,33,17,37]],null,'#8f443b',3);path(c,[['M',-8,-19],['C',-3,7,-10,18,-11,30]],null,'#edb097',5);
const top=66-o*6,bot=75+o*21;
path(c,[['M',-32,top+4],['C',-21,top-5,-9,top-3,0,top],['C',14,top-5,29,top-1,35,top+4],['C',28,bot,16,bot+6,-1,bot+4],['C',-18,bot+4,-28,bot-3,-32,top+4],['Z']],'#ad4e48');
path(c,[['M',-26,top+4],['C',-5,top-2,16,top-2,29,top+4],['C',24,bot-3,12,bot-1,0,bot-2],['C',-15,bot-2,-22,bot-5,-26,top+4],['Z']],'#3a171b');
path(c,[['M',-24,top+4],['C',-10,top+2,13,top+2,27,top+4],['L',23,top+11],['C',7,top+12,-8,top+12,-20,top+10],['Z']],'#f0d8bf');
path(c,[['M',-14,bot-4],['C',-4,bot-8,12,bot-6,19,bot-5]],null,'#b5706d',5);path(c,[['M',-24,bot+8],['C',-8,bot+17,9,bot+15,24,bot+8]],null,'#ca7567',3);
}finally{c.restore();}}

function companion(c,v){const [x,y,z,visible]=v.slice(17,21);if(visible<.01)return;c.save();try{c.globalAlpha=.87*visible;c.translate(x,y);c.scale(z,z);
const hair=grad(c,-85,-125,88,99,['#e4ce8a','#d9c6a0','#9d835f','#d9bb8b']),skin=grad(c,-49,-36,56,68,['#bb8d6e','#d0a282','#b58269','#99725d']);
path(c,[['M',-70,-3],['C',-89,-32,-80,-104,-31,-133],['C',15,-161,70,-124,77,-68],['C',104,-3,94,50,68,107],['C',46,122,-58,107,-66,76],['Z']],hair);
path(c,[['M',-82,92],['C',-125,120,-137,211,-158,390],['L',-100,395],['L',-75,174],['C',-30,147,-41,114,-82,92],['Z']],skin);
path(c,[['M',59,92],['C',104,112,117,202,145,389],['L',98,393],['L',58,184],['Z']],skin);
path(c,[['M',-83,94],['L',-45,72],['L',45,74],['L',80,108],['C',89,176,80,238,102,390],['L',-103,390],['C',-77,243,-98,177,-83,94],['Z']],grad(c,-70,90,72,270,['#343034','#29272b','#3e3837']));
path(c,[['M',-20,52],['L',25,51],['L',37,84],['L',-35,86],['Z']],skin);
path(c,[['M',-48,-63],['C',-68,-37,-52,16,-39,46],['C',-26,67,-10,80,8,72],['C',32,64,49,41,53,12],['C',64,-14,47,-62,25,-76],['C',4,-91,-26,-86,-48,-63],['Z']],skin);
path(c,[['M',-68,-23],['C',-84,-71,-49,-122,-4,-120],['C',34,-129,73,-96,76,-39],['L',66,40],['C',61,-11,53,-47,26,-88],['C',3,-62,-38,-54,-53,-27],['C',-61,-11,-60,9,-57,21],['Z']],hair);
path(c,[['M',-17,-117],['C',-20,-130,-5,-144,7,-141],['C',18,-151,30,-143,40,-130],['L',24,-117],['L',7,-122],['Z']],'#d7ba55');
path(c,[['M',35,-120],['C',64,-104,75,-62,78,12],['C',78,64,65,83,61,94]],null,'#dec995',6);path(c,[['M',46,-114],['C',72,-91,83,-42,86,36]],null,'#b6a27c',5);
line(c,[-33,-15,-12,-18],'#7b5b4a',2.4);line(c,[9,-18,29,-14],'#7b5b4a',2.4);oval(c,-22,-8,5,2.6,'#5c4d46');oval(c,20,-8,5,2.6,'#5c4d46');line(c,[0,-6,-5,11,3,15],'#a37059',2);path(c,[['M',-18,30],['C',-6,25,4,26,19,27],['C',6,43,-5,42,-18,30],['Z']],'#a46456');line(c,[-12,30,13,29],'#e7c7ad',2);
}finally{c.restore();}}
function cropHand(c,v){const [x,y,k]=v.slice(21,24);if(k<.01)return;const z=k;let s=grad(c,x-30*z,y-30*z,x+30*z,y+20*z,['#c98a6d','#dba085','#ac705e']);path(c,[['M',x-26*z,y+36*z],['C',x-38*z,y+19*z,x-34*z,y-3*z,x-18*z,y-15*z],['C',x-13*z,y-29*z,x-1*z,y-38*z,x+6*z,y-31*z],['L',x+15*z,y-16*z],['C',x+27*z,y-27*z,x+36*z,y-17*z,x+32*z,y-5*z],['L',x+31*z,y+14*z],['C',x+27*z,y+31*z,x+6*z,y+42*z,x-26*z,y+36*z],['Z']],s);line(c,[x+4*z,y-17*z,x+11*z,y+3*z], '#a86555',1.8*z);line(c,[x+17*z,y-10*z,x+21*z,y+7*z], '#a86555',1.5*z);}

function paint(c,t){let v=sample(t).v;c.save();try{c.setTransform(1,0,0,1,0,0);c.fillStyle='#000';c.fillRect(0,0,1280,720);c.beginPath();c.rect(160,3,960,714);c.clip();background(c,v);companion(c,v);coat(c,v);portrait(c,v);cropHand(c,v);mic(c,v);}finally{c.restore();}}
let layer=null,lc=null,fault=null,lastDraw=null;function draw(ctx,t){if(H.shot124SourceOff||fault||!Number.isFinite(t)||t<START||t>=END)return false;try{if(!layer){layer=typeof root.OffscreenCanvas==='function'?new root.OffscreenCanvas(1280,720):root.document.createElement('canvas');layer.width=1280;layer.height=720;lc=layer.getContext('2d');if(!lc)throw Error('shot124 layer unavailable');}paint(lc,t);ctx.save();try{ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.drawImage(layer,0,0,1280,720);}finally{ctx.restore();}lastDraw=t;return true;}catch(e){fault=String(e?.message||e);layer=null;lc=null;return false;}}
H.shot124SourceStage={sample,draw,status:()=>({fault,lastDraw,active:!fault&&!H.shot124SourceOff}),start:START,end:END};
})(typeof window!=='undefined'?window:globalThis);
