(function(root){'use strict';const H=root.Heji;if(!H)return;
const START=144.146,END=144.946;
// Head anchor x,y, scale, roll (radians), opening, shoulders L/R, coat collar L/R;
// background two moving arch x and orange lamp x. All hand measured from stills.
const F=[
[144.146,507,190,.94,-.055,1.0,170,718,936,690,447,291,608,282,625,1033,1200],
[144.279,500,227,.98,-.075,.70,216,718,984,690,448,342,615,306,578,951,1150],
[144.413,532,274,.99,-.12,.55,302,718,1073,690,463,400,654,353,445,873,1128],
[144.546,583,278,1.00,-.08,.73,361,718,1120,690,518,425,709,365,365,786,1094],
[144.679,657,293,1.02,-.045,.95,409,718,1155,690,577,451,786,394,260,696,984],
[144.813,705,298,1.03,-.015,1.10,463,718,1180,690,628,445,838,395,179,628,880],
[144.913,724,262,1.02,-.025,.78,486,718,1210,690,668,421,851,349,107,570,811]];
function sample(t){let i=0;while(i<F.length-2&&t>F[i+1][0])i++;const a=F[i],b=F[i+1],u=Math.max(0,Math.min(1,(t-a[0])/(b[0]-a[0])));return {v:a.slice(1).map((v,j)=>v+(b[j+1]-v)*u)};}
function grad(c,x,y,X,Y,colors){let g=c.createLinearGradient(x,y,X,Y);colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g;}
function path(c,v,fill,outline,width=1){const p=new Path2D();for(let a of v){if(a[0]==='M')p.moveTo(...a.slice(1));else if(a[0]==='L')p.lineTo(...a.slice(1));else if(a[0]==='C')p.bezierCurveTo(...a.slice(1));else p.closePath();}if(fill){c.fillStyle=fill;c.fill(p);}if(outline){c.strokeStyle=outline;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.stroke(p);}}
function line(c,v,col,w=1){path(c,[['M',v[0],v[1]],...Array.from({length:v.length/2-1},(_,i)=>['L',v[2+i*2],v[3+i*2]])],null,col,w);}
function oval(c,x,y,rx,ry,col,r=0){c.beginPath();c.ellipse(x,y,rx,ry,r,0,Math.PI*2);c.fillStyle=col;c.fill();}
function arch(c,x,width,top,bottom,inner){const half=width/2;
path(c,[['M',x-half,bottom],['L',x-half,top+half],['C',x-half,top+28,x-46,top,x,top],['C',x+52,top,x+half,top+35,x+half,top+half],['L',x+half,bottom],['Z']], '#121221');
path(c,[['M',x-half+10,bottom],['L',x-half+10,top+half],['C',x-half+10,top+50,x-50,top+20,x,top+21],['C',x+52,top+34,x+half-25,top+65,x+half-25,top+half],['L',x+half-25,bottom],['Z']],grad(c,x-width/2,top,x+width/2,bottom,inner?['#121520','#29203a','#775234','#9a7146']:['#080d18','#121321','#1c2531']));
path(c,[['M',x-half+10,bottom],['L',x-half+10,top+half],['C',x-half+10,top+50,x-50,top+20,x,top+21],['C',x+52,top+34,x+half-25,top+65,x+half-25,top+half],['L',x+half-25,bottom]],null,'#395d8a',12);
}
function background(c,v){const a=v[13],b=v[14],lamp=v[15];c.fillStyle=grad(c,160,0,1120,720,['#20305c','#29496c','#142633','#080b16']);c.fillRect(160,3,960,714);
for(let y=15,i=0;y<720;y+=15,i++){let shift=(i%2)*43;line(c,[160,y,1120,y+45],'#52688d37',2);for(let x=160+shift;x<1120;x+=86)line(c,[x,y+(x-160)*.047,x,y+14+(x-160)*.047],'#22345155',1);}
arch(c,a,300,84,700,true);arch(c,b,167,184,645,false);
if(lamp<1200){path(c,[['M',lamp-60,92],['L',1120,0],['L',1120,663],['L',lamp-37,575],['Z']], '#0b111caa');line(c,[lamp,3,lamp,140],'#42362f',5);oval(c,lamp,164,48,46,'#f78c4c20');oval(c,lamp,164,37,35,'#d9734b');oval(c,lamp-3,160,29,28,'#ffc195');line(c,[lamp-14,126,lamp+14,126],'#6e5443',4);line(c,[lamp-43,205,lamp-43,580],'#456786',5);}
}
function coat(c,v){const [x,y,z,r,open,lx,ly,rx,ry,clx,cly,crx,cry]=v;const beige=grad(c,lx,ly-220,rx,ry,['#e1c5bd','#c9b5ab','#a39a8e','#8c837d']);
path(c,[['M',lx,720],['C',lx+6,645,clx-151,cly+148,clx-34,cly+30],['C',clx-16,cly-8,clx+4,cly-13,x-63,y+99*z],['C',x+42,y+90*z,crx-18,cry-25,crx,cry],['C',crx+46,cry+20,rx-65,ry-154,rx,ry],['L',rx+28,720],['Z']],beige);
path(c,[['M',clx+7,cly+12],['C',clx+25,cly-20,x-62,y+112,x-52,y+102],['C',x+39,y+96,crx-41,cry-30,crx-6,cry+3],['C',crx+46,cry+68,x+150,640,x+145,720],['L',x-60,720],['C',x-54,617,x-130,520,clx+7,cly+12],['Z']],grad(c,x-60,y+110,x+100,720,['#111a26','#15232b','#081219']));
path(c,[['M',clx-1,cly],['C',clx-12,cly+30,clx-43,cly+67,clx-50,cly+111],['L',clx+13,cly+83],['L',clx+22,cly+128],['C',clx-10,cly+159,x-93,590,x-86,720],['L',clx-48,720],['C',clx-93,591,clx-58,cly+40,clx-1,cly],['Z']],grad(c,clx-80,cly,clx+25,cly+140,['#e2c7c4','#cab3a7','#a38e83']));
path(c,[['M',crx,cry],['C',crx+37,cry+19,crx+65,cry+69,crx+70,cry+133],['L',crx+1,cry+110],['L',crx-13,cry+157],['C',crx-30,cry+186,crx-42,640,crx-19,720],['L',crx+83,720],['C',crx+97,580,crx+61,cry+20,crx,cry],['Z']],grad(c,crx,cry,crx+80,720,['#d9c7b5','#bcb0a4','#9d9386']));
line(c,[crx+17,cry+140,crx+76,cry+148],'#5e574e',18);line(c,[clx-39,cly+125,clx+5,cly+107],'#766253',16);line(c,[crx+92,cry+125,crx+123,cry+205,crx+132,720],'#8b7e75',2.5);line(c,[clx-63,cly+131,clx-81,cly+224,clx-76,720],'#a19085',3);
path(c,[['M',x-64,y+145],['C',x-20,y+179,x+52,y+147,x+93,y+130]],null,'#283640',6*z);path(c,[['M',x-55,y+176],['C',x-13,y+207,x+53,y+184,x+103,y+158]],null,'#2b3542',3*z);
}
function portrait(c,v){const [x,y,z,r,o]=v;c.save();try{c.translate(x,y);c.rotate(r);c.scale(z,z);
const skin=grad(c,-116,-80,112,80,['#d69679','#e3a28b','#ca846b','#a86a61','#4a526f']);
path(c,[['M',-57,92],['C',-43,122,-14,150,20,160],['C',54,156,93,130,103,87],['L',114,115],['C',111,141,94,177,48,203],['C',9,208,-37,186,-59,160],['Z']],grad(c,-55,90,110,180,['#b87561','#80443b','#444355']));
oval(c,-110,24,14,38,'#b77363',-.3);oval(c,112,9,17,38,'#c88076',.18);path(c,[['M',106,-9],['C',130,-21,130,14,110,36]],null,'#955651',5);
path(c,[['M',-110,-94],['C',-117,-136,-76,-164,-31,-165],['C',30,-180,100,-145,114,-100],['C',123,-51,111,35,103,73],['C',93,119,57,145,22,160],['C',-10,170,-42,153,-67,127],['C',-94,100,-112,61,-113,22],['C',-120,-18,-115,-63,-110,-94],['Z']],skin);
path(c,[['M',85,-91],['C',109,-55,113,-13,107,33],['C',104,82,77,128,42,147],['C',79,100,81,55,80,15],['C',83,-24,74,-69,85,-91],['Z']], '#7684a74d');
path(c,[['M',-116,10],['C',-104,-12,-88,-24,-68,-18],['C',-52,-14,-48,1,-48,11],['C',-75,32,-94,26,-116,10],['Z']], '#a25d5738');
path(c,[['M',-126,-36],['C',-152,-76,-172,-100,-160,-130],['C',-148,-152,-123,-163,-111,-173],['C',-74,-196,-31,-211,-1,-192],['C',45,-210,84,-189,107,-159],['C',136,-128,137,-78,118,-36],['L',104,-64],['C',99,-104,80,-119,60,-120],['C',12,-112,-43,-111,-91,-84],['C',-109,-77,-112,-54,-126,-36],['Z']],grad(c,-130,-190,115,-40,['#48291f','#744632','#341b17','#5f4435','#594941']));
path(c,[['M',-153,-127],['C',-101,-165,-69,-195,-17,-190],['C',30,-205,56,-181,78,-171]],null,'#b177483c',12);path(c,[['M',-141,-112],['C',-98,-151,-72,-149,-25,-153],['C',15,-154,56,-177,77,-172]],null,'#ba80556e',9);path(c,[['M',-130,-97],['C',-85,-138,-20,-122,32,-145],['C',57,-153,70,-166,78,-171]],null,'#9b6748',5);path(c,[['M',89,-159],['C',111,-123,112,-100,104,-64]],null,'#80654e',9);
path(c,[['M',-84,-31],['C',-61,-50,-43,-47,-21,-35],['L',-19,-27],['C',-39,-36,-66,-31,-86,-23],['Z']],'#78483c');path(c,[['M',16,-36],['C',39,-48,63,-40,81,-28],['L',80,-21],['C',59,-30,39,-31,17,-28],['Z']],'#794d42');
for(const a of [-54,49]){path(c,[['M',a-23,-10],['C',a-8,-23,a+9,-20,a+22,-7],['C',a+8,1,a-8,0,a-23,-10],['Z']],'#d4a996');oval(c,a,-10,6,6,'#554638');oval(c,a,-10,2.7,3.6,'#252421');path(c,[['M',a-23,-10],['C',a-7,-22,a+10,-17,a+22,-7]],null,'#88574c',3);}
path(c,[['M',-5,-32],['C',-1,-8,-13,15,-18,29],['C',-16,39,0,44,12,35]],null,'#a8604f',5);path(c,[['M',-15,35],['C',-5,32,7,33,17,37]],null,'#8f443b',3);path(c,[['M',-8,-19],['C',-3,7,-10,18,-11,30]],null,'#edb097',5);
const top=66-o*6,bot=75+o*21;
path(c,[['M',-32,top+4],['C',-21,top-5,-9,top-3,0,top],['C',14,top-5,29,top-1,35,top+4],['C',28,bot,16,bot+6,-1,bot+4],['C',-18,bot+4,-28,bot-3,-32,top+4],['Z']],'#ad4e48');
path(c,[['M',-26,top+4],['C',-5,top-2,16,top-2,29,top+4],['C',24,bot-3,12,bot-1,0,bot-2],['C',-15,bot-2,-22,bot-5,-26,top+4],['Z']],'#3a171b');
path(c,[['M',-24,top+4],['C',-10,top+2,13,top+2,27,top+4],['L',23,top+11],['C',7,top+12,-8,top+12,-20,top+10],['Z']],'#f0d8bf');
path(c,[['M',-14,bot-4],['C',-4,bot-8,12,bot-6,19,bot-5]],null,'#b5706d',5);path(c,[['M',-24,bot+8],['C',-8,bot+17,9,bot+15,24,bot+8]],null,'#ca7567',3);
}finally{c.restore();}}
function paint(c,t){let v=sample(t).v;c.save();try{c.setTransform(1,0,0,1,0,0);c.fillStyle='#000';c.fillRect(0,0,1280,720);c.beginPath();c.rect(160,3,960,714);c.clip();background(c,v);coat(c,v);portrait(c,v);}finally{c.restore();}}
let layer=null,lc=null,fault=null,lastDraw=null;function draw(ctx,t){if(H.shot97SourceOff||fault||!Number.isFinite(t)||t<START||t>=END)return false;try{if(!layer){layer=typeof root.OffscreenCanvas==='function'?new root.OffscreenCanvas(1280,720):root.document.createElement('canvas');layer.width=1280;layer.height=720;lc=layer.getContext('2d');if(!lc)throw Error('shot97 layer unavailable');}paint(lc,t);ctx.save();try{ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.drawImage(layer,0,0,1280,720);}finally{ctx.restore();}lastDraw=t;return true;}catch(e){fault=String(e?.message||e);layer=null;lc=null;return false;}}
H.shot97SourceStage={sample,draw,status:()=>({fault,lastDraw,active:!fault&&!H.shot97SourceOff}),start:START,end:END};
})(typeof window!=='undefined'?window:globalThis);
