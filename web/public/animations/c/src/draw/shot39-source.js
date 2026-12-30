(function(root){'use strict';const H=root.Heji;if(!H)return;
const START=53.613,END=55.579;
// Actual source PTS; actor geometry in full 1280x720 source. Actor arrays:
// head cx,cy,scale, shoulders L/R, elbows L/R, hands L/R, waist cx,cy,
// hips L/R, knees L/R, ankles L/R, head yaw. Right dancer starts naturally cropped.
const F=[
[53.646,[680,233,1.10,573,302,752,305,548,389,761,409,617,448,786,436,680,459,632,535,721,535,640,629,730,636,649,750,747,750,0],[414,345,.90,386,390,429,393,344,470,400,451,304,570,457,487,414,494,391,526,446,530,379,622,465,618,338,690,456,731,1],[1158,344,.92,1116,398,1190,400,1099,461,1225,463,1114,484,1225,498,1158,500,1136,530,1180,530,1101,615,1178,615,1086,710,1192,710,-1],0,1],
[53.946,[706,249,1.02,615,318,783,323,612,410,799,442,634,504,824,469,721,468,673,545,768,546,669,633,781,633,681,750,803,750,0],[459,342,.87,429,391,478,392,438,458,481,461,491,527,481,500,441,503,415,532,468,530,409,609,486,622,363,709,490,730,-.2],[1154,340,.89,1112,386,1186,389,1069,468,1206,459,1041,530,1213,492,1154,501,1131,527,1180,530,1095,627,1182,619,1086,715,1204,718,-.8],-5,.98],
[54.279,[763,276,.93,692,349,847,348,689,458,855,453,674,555,868,553,772,478,731,547,819,549,733,633,841,641,730,740,866,735,-.1],[527,330,.83,485,384,551,374,457,451,568,455,431,516,582,522,521,487,498,521,544,521,520,602,535,601,390,656,526,714,-.65],[1122,319,.87,1087,371,1161,375,1080,452,1180,462,1065,512,1210,507,1127,496,1107,530,1150,529,1090,623,1171,616,1114,712,1178,719,-.8],10,.94],
[54.613,[783,277,.85,723,338,845,338,716,418,870,406,699,394,871,376,788,475,754,532,821,532,755,617,838,615,760,734,860,733,0],[557,335,.77,517,375,587,375,496,446,602,460,478,520,607,527,552,467,528,501,578,503,540,596,611,583,546,691,649,688,.5],[1070,317,.90,1023,371,1113,370,990,438,1136,447,960,483,1120,497,1073,483,1047,506,1097,508,1025,572,1108,582,1089,639,1101,704,-.1],22,.90],
[54.946,[767,292,.82,702,352,829,351,681,405,861,399,723,340,821,316,773,477,743,526,808,525,738,608,830,611,751,716,848,716,0],[558,347,.72,521,389,590,386,519,464,609,468,510,526,624,510,562,467,541,500,585,501,547,585,616,584,554,693,651,678,.6],[1000,341,.81,955,390,1049,391,944,466,1070,450,950,503,1090,479,1001,474,972,501,1025,503,969,588,1040,591,958,693,1053,694,0],26,.87],
[55.246,[748,300,.77,695,350,809,349,699,429,827,421,699,393,801,359,752,470,727,519,784,519,732,597,807,596,716,702,806,704,.25],[560,342,.69,520,371,584,371,505,434,632,384,499,482,615,317,549,454,529,490,571,490,534,565,585,569,548,666,620,635,0],[944,330,.78,903,363,993,355,888,419,1035,337,876,475,985,308,943,449,916,481,968,480,921,558,947,561,935,662,970,617,.05],35,.83],
[55.546,[730,295,.73,670,345,786,347,654,420,793,431,706,425,800,444,736,459,711,505,764,506,718,582,770,590,722,663,771,670,.45],[551,330,.67,517,359,581,354,498,421,623,346,489,473,590,288,535,436,515,470,558,474,523,552,551,557,541,621,554,628,0],[907,320,.75,872,355,956,337,848,411,990,316,843,465,949,269,900,434,875,463,923,464,877,538,911,537,914,628,909,630,0],42,.80]
];
function sample(t){let i=0;while(i<F.length-2&&t>F[i+1][0])i++;let a=F[i],b=F[i+1],u=Math.max(0,Math.min(1,(t-a[0])/(b[0]-a[0]))),mix=(x,y)=>x+(y-x)*u;return {man:a[1].map((v,j)=>mix(v,b[1][j])),left:a[2].map((v,j)=>mix(v,b[2][j])),right:a[3].map((v,j)=>mix(v,b[3][j])),shift:mix(a[4],b[4]),zoom:mix(a[5],b[5])};}
function poly(c,v,fill,stroke,w=1){c.beginPath();c.moveTo(v[0],v[1]);for(let i=2;i<v.length;i+=2)c.lineTo(v[i],v[i+1]);c.closePath();if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke();}}
function line(c,v,col,w=1){c.beginPath();c.moveTo(v[0],v[1]);for(let i=2;i<v.length;i+=2)c.lineTo(v[i],v[i+1]);c.lineJoin='round';c.lineCap='round';c.strokeStyle=col;c.lineWidth=w;c.stroke();}
function ell(c,x,y,rx,ry,col,rot=0){c.beginPath();c.ellipse(x,y,rx,ry,rot,0,Math.PI*2);c.fillStyle=col;c.fill();}
function grad(c,x,y,x2,y2,colors){let g=c.createLinearGradient(x,y,x2,y2);colors.forEach((a,i)=>g.addColorStop(i/(colors.length-1),a));return g;}
function back(c,k){
let z=k.zoom,sh=k.shift, sill=450+68*(z-.8)/.2;
c.fillStyle=grad(c,0,0,0,sill,['#fffde9','#f7f4d8','#bbb9a9','#736f6e']);c.fillRect(160,3,960,sill);
c.fillStyle=grad(c,0,185,0,sill,['#bcbeb2','#7b8c9a','#6b6c76']);c.fillRect(160,200,960,sill-200);
let x0=160-sh;let cols=[189,300,409,515,632,772,890,1000,1105,1220].map(x=>640+(x-640)*z-sh);
for(let i=0;i<cols.length-1;i++){let a=cols[i],b=cols[i+1],m=(a+b)/2;
poly(c,[a,3,a+12,3,a+18,16,m,0,b-18,16,b-10,3,b,3,b,sill,a,sill],null,null);
for(let x=a+20;x<b-8;x+=17*z)line(c,[x,195,x,sill-20],'#40474a',1.2);
for(let y=196;y<sill-10;y+=18*z)line(c,[a,y,b,y-3],'#4d4e52',1.2);
line(c,[a,3,a,sill],'#42302d',18*z);line(c,[a+8,3,a+8,sill],'#a28469',4*z);
if(i>2){line(c,[a,36,m,5,b,36],'#553931',15*z);line(c,[a+7,40,m,13,b-7,40],'#9b7563',3*z);}else{let yt=115+20*(1-z);line(c,[a,yt,b,yt],'#4b3530',18*z);line(c,[a,yt+70,m,yt+21,b,yt+70],'#5b3d31',14*z);line(c,[a,yt+75,m,yt+29,b,yt+75],'#a78866',3*z);}
}
c.fillStyle=grad(c,0,sill-35,0,sill,['#6b5440','#493c32','#251e1b']);c.fillRect(160,sill-29,960,30);
c.fillStyle=grad(c,160,sill,1120,717,['#e0d9b9','#f2eddb','#bcb4a1']);c.fillRect(160,sill,960,717-sill);
let floor=689-60*(1-z);c.fillStyle=grad(c,0,floor,0,717,['#b7b3a5','#eee9d9']);c.fillRect(160,floor,960,717-floor);line(c,[160,floor,1120,floor],'#aca899',2);line(c,[160,704,1120,704],'#a6a18e',2);
}
function arm(c,s,e,h,w,skin,clothing){line(c,[...s,...e,...h],clothing||'#bd7b65',w);line(c,[...s,...e,...h],clothing?'#242330':skin,w*.72);if(clothing){let j=[e[0]*.25+h[0]*.75,e[1]*.25+h[1]*.75];line(c,[...j,...h],skin,w*.57);}ell(c,h[0],h[1],w*.35,w*.50,skin,Math.atan2(h[0]-e[0],e[1]-h[1]));}
function leg(c,h,k,a,w,col,shoe,skin){line(c,[...h,...k,...a],col,w);line(c,[h[0]-w*.12,h[1],k[0]-w*.13,k[1],a[0]-w*.1,a[1]],'#ffffff16',w*.22);if(skin)line(c,[k[0]*.23+a[0]*.77,k[1]*.23+a[1]*.77,a[0],a[1]],skin,w*.5);ell(c,a[0]+w*.15,a[1]+2,w*.62,w*.22,shoe,0);}
function actor(c,a,kind){
let [x,y,z,lx,ly,rx,ry,ex,ey,fx,fy,hx,hy,ix,iy,wx,wy,hlx,hly,hrx,hry,klx,kly,krx,kry,alx,aly,arx,ary,yaw]=a;
let male=kind===0, left=kind===1, skin=grad(c,x-25*z,y,x+25*z,y+20*z,['#f2bda0','#d9957b','#a96050']),hair=grad(c,x-28*z,y-40*z,x+36*z,y+30*z,male?['#874d32','#4c2821','#281b19']:['#fff0a7','#cca66b','#8d6d48']);
c.save();try{
if(!male){let v=left?0:12;poly(c,[x-27*z,y-36*z,x+18*z,y-42*z,x+34*z,y-20*z,x+(36+v)*z,y+30*z,x+(20+v)*z,y+51*z,x-30*z,y+47*z,x-38*z,y+20*z],hair);}
const tcol=male?'#e9e5d8':left?'#1f1b24':'#30252f',pcol=male?'#d4cdbd':left?'#1c1920':'#4a2c38',sh=male?'#392b25':'#552e28';
leg(c,[hlx,hly],[klx,kly],[alx,aly],male?44*z:29*z,pcol,sh,male?null:skin);
leg(c,[hrx,hry],[krx,kry],[arx,ary],male?46*z:30*z,tcol,sh,male?null:skin);
poly(c,[lx,ly,rx,ry,wx+29*z,wy,hrx+25*z,hry,hlx-25*z,hly,wx-29*z,wy],male?'#22212d':left?'#171820':'#202129');
if(male){
poly(c,[x-25*z,ly-2,x+24*z,ry-2,wx+13*z,wy,wx-14*z,wy],'#eee8cd');
for(let q=ly+12;q<wy;q+=9*z)line(c,[x-22*z,q,x+21*z,q+1],'#403c37',3.3*z);
poly(c,[lx,ly,x-30*z,ly-14,x-17*z,ly+24,wx-7*z,wy+94*z,hlx-40*z,hly+15*z,lx-10*z,ly+90*z],grad(c,lx,ly,wx,wy,['#292833','#10111b','#22212b']));
poly(c,[x+28*z,ry-15,rx,ry,rx+10*z,ry+83*z,hrx+28*z,hry+16*z,wx+8*z,wy+91*z,wx+18*z,wy],grad(c,wx,ry,rx,wy,['#10121b','#242335','#3e3947']));
line(c,[x-30*z,ly-14,x-45*z,ly+28*z,x-19*z,ly+44*z],'#554f59',2*z);line(c,[x+28*z,ry-13,x+40*z,ry+26*z,x+20*z,ry+44*z],'#524957',2*z);
for(let q=wy-27*z;q<wy+35*z;q+=39*z){ell(c,wx-37*z,q,3*z,2*z,'#ae9b95');ell(c,wx+44*z,q,3*z,2*z,'#ae9b95');}
}else if(left){poly(c,[lx+9*z,ly,x-16*z,ly-13*z,x+16*z,ly-13*z,rx-5*z,ry,wx+24*z,wy+3*z,wx-26*z,wy+3*z],'#15161d');ell(c,wx-9*z,wy+3*z,7*z,4*z,'#caa968');}
else{poly(c,[lx-6*z,ly+13*z,rx+9*z,ry+15*z,wx+23*z,wy+9*z,hrx+14*z,hry+12*z,hlx-15*z,hly+8*z,wx-22*z,wy+3*z],'#1c2027');line(c,[lx+8*z,ly-1,rx-6*z,ry+3],skin,13*z);line(c,[wx-21*z,wy-4,wx,wy+2,wx+22*z,wy-4],'#a79476',2.4*z);}
arm(c,[lx,ly],[ex,ey],[hx,hy],male?34*z:16*z,skin,male?'#20212d':left?null:'#1e2028');arm(c,[rx,ry],[fx,fy],[ix,iy],male?34*z:16*z,skin,male?'#252332':left?null:'#25262b');
poly(c,[x-11*z,y+23*z,x+12*z,y+23*z,x+17*z,ly-8,x-17*z,ly-8],skin);
if(male)poly(c,[x-21*z,ly-12,x-10*z,ly+6,x,ly,x+10*z,ly+7,x+22*z,ly-13,x+11*z,y+22*z,x-10*z,y+22*z],'#f4eed7');
ell(c,x,y,23*z,31*z,skin,yaw*.12);ell(c,x-23*z,y+2*z,5*z,9*z,skin);ell(c,x+23*z,y+2*z,4*z,8*z,skin);
poly(c,male?[x-27*z,y-7*z,x-26*z,y-27*z,x-18*z,y-39*z,x+9*z,y-46*z,x+24*z,y-38*z,x+31*z,y-23*z,x+23*z,y-6*z,x+18*z,y-25*z,x-11*z,y-22*z,x-21*z,y-14*z]:[x-26*z,y+7*z,x-33*z,y-16*z,x-24*z,y-37*z,x-6*z,y-44*z,x+19*z,y-38*z,x+31*z,y-21*z,x+29*z,y+24*z,x+18*z,y-18*z,x+5*z,y-30*z,x-12*z,y-19*z,x-18*z,y+10*z],hair);
let yy=y-4*z,shift=yaw*5*z;line(c,[x-15*z+shift,yy-5*z,x-5*z+shift,yy-6*z],'#795344',1.8*z);line(c,[x+4*z+shift,yy-6*z,x+15*z+shift,yy-4*z],'#795344',1.8*z);
ell(c,x-10*z+shift,yy,4*z,1.8*z,'#503b32');ell(c,x+9*z+shift,yy,4*z,1.8*z,'#503b32');line(c,[x+shift,yy,x-1*z+shift,y+9*z,x+4*z+shift,y+10*z],'#a46551',1.6*z);ell(c,x+shift,y+17*z,male?7*z:6*z,male?4.5*z:2.3*z,'#9a504b');
}finally{c.restore();}
}
function paint(c,t){let k=sample(t);c.save();try{c.setTransform(1,0,0,1,0,0);c.fillStyle='#000';c.fillRect(0,0,1280,720);c.beginPath();c.rect(160,3,960,714);c.clip();back(c,k);
for(const a of [k.left,k.man,k.right]){let x=a[0],y=a[4]+100;poly(c,[x-14,y,x+38,y+15,x+62,700,x+17,700],'#51423030');}
actor(c,k.left,1);actor(c,k.right,2);actor(c,k.man,0);
let m=k.man,mx=m[0]+3,my=m[1]+36*m[2];line(c,[mx,my+4,mx+8,720],'#514b3f',6*k.zoom);line(c,[mx-1,my+4,mx+7,720],'#d8c5a1',2*k.zoom);ell(c,mx,my-2,7*k.zoom,17*k.zoom,'#77796d');ell(c,mx-2,my-4,3*k.zoom,12*k.zoom,'#c4bdb0');
let q=(1-k.zoom)*5;for(let i=0;i<4;i++){let x=340+q*170+i*95,y=720-(10+q*160)+(i%2)*20;line(c,[x,y,x+28,720],'#51291e',15);line(c,[x-3,y+1,x+25,720],'#9f5d44',4);if(q>.65)line(c,[x+6,672,x+83,674],'#693a2c',8);}
}finally{c.restore();}}
let layer=null,lc=null,fault=null,lastDraw=null;
function draw(ctx,t){if(H.shot39SourceOff||fault||!Number.isFinite(t)||t<START||t>=END)return false;try{if(!layer){layer=typeof root.OffscreenCanvas==='function'?new root.OffscreenCanvas(1280,720):root.document.createElement('canvas');layer.width=1280;layer.height=720;lc=layer.getContext('2d');if(!lc)throw Error('shot39 layer unavailable');}paint(lc,t);ctx.save();try{ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.drawImage(layer,0,0,1280,720);}finally{ctx.restore();}lastDraw=t;return true;}catch(e){fault=String(e?.message||e);layer=null;lc=null;return false;}}
H.shot39SourceStage={sample,draw,status:()=>({fault,lastDraw,active:!fault&&!H.shot39SourceOff}),start:START,end:END};
})(typeof window!=='undefined'?window:globalThis);
