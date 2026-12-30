(function(root){'use strict';const H=root.Heji;if(!H)return;
const START=161.513,END=165.879;
// Fifteen actual source frames. Coordinates are 640x360 normalized from decoded 1280x720.
// head center, size, yaw [-1 left,0 front,1 right,2 rear], shoulders L/R,
// elbows L/R, wrists L/R, hips L/R, knees L/R, ankles L/R, toes L/R,
// left arch inner edges,crown, wall baseline, shadow center X and opacity.
const F=[
[161.546,[323,118,1,0,302,138,342,138,288,160,352,162,285,183,343,179,313,177,338,177,320,221,342,221,325,253,345,253,320,261,351,261],[204,332,34,243,158,.94]],
[161.646,[325,118,1,0,303,138,343,138,287,146,359,161,281,162,349,182,314,180,337,179,319,224,341,223,325,253,343,253,319,262,350,260],[204,332,34,243,158,.94]],
[161.946,[329,128,1.02,.2,312,145,341,143,320,169,344,169,346,181,328,173,316,185,343,185,301,222,356,223,281,243,347,249,278,247,354,260],[206,334,33,242,147,.95]],
[162.246,[316,130,.98,1,303,143,331,146,308,163,334,170,334,160,340,184,303,185,327,186,291,218,347,220,266,249,344,250,260,256,356,260],[207,335,29,241,146,.96]],
[162.613,[321,139,1.03,0,309,156,338,156,307,177,337,174,309,195,289,202,307,199,331,198,280,224,351,230,282,258,376,253,271,266,379,265],[216,347,30,244,144,.97]],
[162.946,[338,126,1.05,0,317,143,353,145,307,134,372,133,307,112,363,103,324,184,351,187,296,222,375,225,274,250,372,252,270,260,391,265],[218,351,27,245,144,.96]],
[163.313,[316,126,1.13,0,300,144,343,145,282,151,354,148,282,131,359,159,300,181,330,181,278,229,362,225,278,253,381,247,266,264,389,260],[211,350,10,241,127,.96]],
[163.646,[318,122,1.22,0,300,142,343,145,305,175,356,163,300,192,343,190,300,192,331,193,277,230,366,229,272,251,394,253,262,258,404,260],[210,355,-10,239,118,.96]],
[163.979,[347,136,1.37,1,322,151,369,158,320,168,387,168,335,172,428,174,336,207,365,207,321,263,402,213,274,258,402,253,259,265,416,269],[198,352,-25,239,117,.88]],
[164.346,[334,135,1.45,0,306,156,363,156,280,161,392,157,246,175,422,163,309,215,350,215,305,283,399,232,282,277,397,271,276,267,416,280],[177,343,-40,244,95,.76]],
[164.713,[293,128,1.69,2,267,150,322,147,252,168,343,167,235,175,351,183,279,217,323,216,279,268,318,285,245,295,288,302,232,302,279,313],[162,350,-58,244,91,.24]],
[165.046,[300,124,1.85,-.6,261,151,336,153,239,166,338,179,220,191,276,205,270,230,322,232,245,274,335,289,237,311,348,336,228,325,362,350],[171,362,-90,251,70,0]],
[165.379,[335,169,2.11,-1,306,207,354,211,294,184,290,229,272,173,193,241,309,282,359,283,251,294,380,322,266,342,392,370,252,351,404,376],[188,390,-115,263,64,0]],
[165.746,[408,178,2.22,-.45,368,204,437,219,347,192,364,237,311,178,260,244,386,302,434,299,328,287,465,342,341,350,481,374,329,356,490,380],[205,420,-135,269,55,0]],
[165.846,[422,176,2.24,-.3,385,204,447,221,358,194,378,239,313,181,277,246,383,299,441,307,331,287,470,352,343,351,490,377,339,359,506,383],[213,424,-140,273,51,0]]
];
function sample(t){let i=0;while(i<F.length-2&&t>F[i+1][0])i++;let a=F[i],b=F[i+1],u=Math.max(0,Math.min(1,(t-a[0])/(b[0]-a[0])));return {actor:a[1].map((v,j)=>v+(b[1][j]-v)*u),background:a[2].map((v,j)=>v+(b[2][j]-v)*u)};}
function grad(c,x,y,X,Y,a){let g=c.createLinearGradient(x,y,X,Y);a.forEach((v,i)=>g.addColorStop(i/(a.length-1),v));return g;}
function path(c,v,fill,stroke,w=1){let p=new Path2D();for(let a of v){if(a[0]==='M')p.moveTo(...a.slice(1));else if(a[0]==='L')p.lineTo(...a.slice(1));else if(a[0]==='C')p.bezierCurveTo(...a.slice(1));else p.closePath();}if(fill){c.fillStyle=fill;c.fill(p);}if(stroke){c.strokeStyle=stroke;c.lineCap='round';c.lineJoin='round';c.lineWidth=w;c.stroke(p);}}
function line(c,v,color,w){path(c,[['M',v[0],v[1]],...Array.from({length:v.length/2-1},(_,i)=>['L',v[i*2+2],v[i*2+3]])],null,color,w);}
function poly(c,v,color){path(c,[['M',v[0],v[1]],...Array.from({length:v.length/2-1},(_,i)=>['L',v[i*2+2],v[i*2+3]]),['Z']],color);}
function ell(c,x,y,rx,ry,color,r=0){c.beginPath();c.ellipse(x,y,rx,ry,r,0,Math.PI*2);c.fillStyle=color;c.fill();}
function arch(c,L,R,T,B){let W=R-L,M=(L+R)/2,inner=new Path2D();inner.moveTo(L,B);inner.lineTo(L,T+W*.46);inner.bezierCurveTo(L,T+W*.22,L+W*.27,T,M,T);inner.bezierCurveTo(R-W*.27,T,R,T+W*.22,R,T+W*.46);inner.lineTo(R,B);inner.closePath();
c.save();try{c.clip(inner);c.fillStyle=grad(c,0,T,0,B,['#080e19','#121b24','#735337','#9e7544','#484244']);c.fillRect(L,T,W,B-T);c.fillStyle='#758cc24d';c.fillRect(M-W*.06,T+20,W*.37,B-T-30);for(let y=T+W*.58,i=0;y<B-35;y+=5,i++){line(c,[L,y,R,y],'#523c2d99',.8);for(let x=L+(i%2)*7;x<R;x+=13)line(c,[x,y,x,y+5],'#60493488',.6);}line(c,[L,B-41,R,B-41],'#382f2e',1.5);poly(c,[L,B-39,R,B-39,R,B-5,L,B-11],'#535566');line(c,[L,B-16,R,B-12],'#303641',2);line(c,[M-W*.28,T+19,M+W*.28,T+19],'#a6b6d066',2.5);}finally{c.restore();}
path(c,[['M',L-13,B],['L',L-13,T+W*.45],['C',L-13,T+W*.17,L+W*.27-12,T-7,M,T-7],['C',R-W*.25,T-7,R+6,T+W*.17,R+6,T+W*.46],['L',R+6,B]],null,'#819aca70',13);
line(c,[L-12,B-7,L+9,B-21],'#8293b0',2);
}
function bg(c,b){let [L,R,T,B]=b;c.fillStyle=grad(c,82,0,560,B,['#394d76','#223958','#6682b5','#40516d']);c.fillRect(82,0,478,B);
for(let y=0,i=0;y<B;y+=6,i++){line(c,[82,y,560,y-1],'#91a7c35b',.7);for(let x=82+(i%2)*8;x<560;x+=16)line(c,[x,y,x,y+5.9],'#253a5a90',.55);}
arch(c,L,R,T,B);arch(c,R+(R-L)*.50,R+(R-L)*1.58,T-3,B);
line(c,[82,B-4,560,B-4],'#d2d5d86b',3);c.fillStyle=grad(c,0,B,0,360,['#262a30','#41423d','#161f30']);c.fillRect(82,B,478,360-B);
for(let j=0;j<26;j++){let y=B+3+j*5,x=85+(j*71)%190;line(c,[x,y,x+120+(j*11)%173,y-1],'#98907b15',1.5);}
}
function limb(c,a,b,d,w1,w2,w3,fill,detail){const n=(p,q)=>{let dx=q[0]-p[0],dy=q[1]-p[1],len=Math.hypot(dx,dy)||1;return[-dy/len,dx/len]};let m=n(a,b),s=n(b,d),k=[(m[0]+s[0])/2,(m[1]+s[1])/2];const p=[a[0]+m[0]*w1,a[1]+m[1]*w1],q=[b[0]+k[0]*w2,b[1]+k[1]*w2],r=[d[0]+s[0]*w3,d[1]+s[1]*w3],u=[d[0]-s[0]*w3,d[1]-s[1]*w3],v=[b[0]-k[0]*w2,b[1]-k[1]*w2],z=[a[0]-m[0]*w1,a[1]-m[1]*w1];path(c,[['M',...p],['C',p[0],p[1],q[0],q[1],q[0],q[1]],['L',...r],['L',...u],['L',...v],['L',...z],['Z']],fill);if(detail)line(c,[a[0]+m[0]*w1*.4,a[1]+m[1]*w1*.4,b[0]+k[0]*w2*.6,b[1]+k[1]*w2*.6,d[0]+s[0]*w3*.55,d[1]+s[1]*w3*.55],detail,1.2);}
function dancer(c,a,shadow=false){const [x,y,z,yaw,lx,ly,rx,ry,ex,ey,fx,fy,hx,hy,ix,iy,plx,ply,prx,pry,klx,kly,krx,kry,alx,aly,arx,ary,tlx,tly,trx,tryy]=a;
const dark='#070d17',skin=shadow?dark:grad(c,x-15*z,y,x+25*z,y+35*z,['#d29d88','#e5b4a0','#9a7187','#657da2']),jeans=shadow?dark:grad(c,plx,ply,prx,pry+60*z,['#b1ceec','#7d9cc9','#4a6e9b','#94abc3']),shirt=shadow?dark:grad(c,lx,ly,rx,ry+35*z,['#e2d9cb','#e9eaf0','#a0badb','#8395b7']),shoe=shadow?dark:'#262b3c';
let hipL=[plx,ply],hipR=[prx,pry],kneeL=[klx,kly],kneeR=[krx,kry],ankL=[alx,aly],ankR=[arx,ary];
limb(c,hipR,kneeR,ankR,11*z,9*z,6*z,jeans,shadow?null:'#d6e6f15e');limb(c,hipL,kneeL,ankL,11*z,9*z,6*z,jeans,shadow?null:'#cedcf278');
for(let [a0,toe] of [[ankL,[tlx,tly]],[ankR,[trx,tryy]]]){let w=5*z;poly(c,[a0[0]-w,a0[1]-3*z,a0[0]+w,a0[1]-3*z,toe[0]+w,toe[1]+1*z,toe[0]-w,toe[1]+3*z,a0[0]-w,a0[1]+2*z],shoe);if(!shadow)line(c,[toe[0]-w,toe[1]+2*z,toe[0]+w,toe[1]+2*z],'#a5aeb9',.7);}
poly(c,[plx-10*z,ply,prx+10*z,pry,krx-8*z,pry+9*z,plx,ply+18*z],jeans);
let neckx=x+yaw*2*z,necky=y+14*z;
function arm(s,e,h){limb(c,s,e,h,5*z,3.4*z,2.7*z,skin,null);ell(c,h[0],h[1],3.1*z,4.2*z,skin,Math.atan2(h[0]-e[0],e[1]-h[1]));let u=[s[0]+(e[0]-s[0])*.38,s[1]+(e[1]-s[1])*.38];limb(c,s,u,u,8*z,6*z,6*z,shirt,null);}
if(yaw>.7)arm([lx,ly],[ex,ey],[hx,hy]);else arm([rx,ry],[fx,fy],[ix,iy]);
path(c,[['M',lx,ly],['C',lx+8*z,ly-6*z,neckx-7*z,necky+2*z,neckx-5*z,necky],['C',neckx+7*z,necky-1*z,rx-10*z,ry-3*z,rx,ry],['C',rx+6*z,ry+15*z,prx+10*z,pry-12*z,prx+7*z,pry],['C',prx,pry+4*z,plx,ply+4*z,plx-6*z,ply],['C',plx-13*z,ply-15*z,lx+1*z,ly+13*z,lx,ly],['Z']],shirt);
if(!shadow){line(c,[plx-5*z,ply,prx+6*z,pry],'#323c4c',2.4*z);path(c,[['M',lx+2*z,ly+10*z],['C',lx+2*z,ly+21*z,plx+5*z,ply-6*z,plx,ply-4*z]],null,'#a1abc0',1.2*z);path(c,[['M',rx-4*z,ry+6*z],['C',rx-12*z,ry+20*z,prx-5*z,pry-13*z,prx-3*z,pry-3*z]],null,'#697f9c88',1.2*z);}
if(yaw>.7)arm([rx,ry],[fx,fy],[ix,iy]);else arm([lx,ly],[ex,ey],[hx,hy]);
poly(c,[neckx-5*z,necky-6*z,neckx+5*z,necky-6*z,neckx+6*z,necky+4*z,neckx-5*z,necky+4*z],skin);
ell(c,x,y,8*z,13.2*z,skin,yaw*.05);const hair=shadow?dark:grad(c,x-8*z,y-12*z,x+7*z,y+5*z,['#d5b583','#a98b65','#5d5142','#4d576f']);path(c,[['M',x-8*z,y+1*z],['C',x-13*z,y-8*z,x-10*z,y-15*z,x,y-15*z],['C',x+8*z,y-16*z,x+11*z,y-8*z,x+7*z,y+1*z],['L',x+3*z,y-8*z],['C',x-2*z,y-7*z,x-7*z,y-7*z,x-8*z,y+1*z],['Z']],hair);
if(!shadow&&yaw<1.4){let u=x+yaw*3*z;line(c,[u-4*z,y-3*z,u-1*z,y-3*z],'#6e584f',.8*z);line(c,[u+2*z,y-3*z,u+5*z,y-3*z],'#685651',.8*z);line(c,[u,y-1*z,u+yaw*2*z,y+4*z],'#a9756a',.75*z);line(c,[u-2*z,y+7*z,u+3*z,y+7*z],'#955451',.85*z);}
}
function paint(c,t){let k=sample(t),a=k.actor,b=k.background;c.save();try{c.setTransform(1,0,0,1,0,0);c.fillStyle='#000';c.fillRect(0,0,1280,720);c.scale(2,2);c.beginPath();c.rect(82,1.5,478,357);c.clip();bg(c,b);
if(b[5]>.001){c.save();try{c.beginPath();c.rect(82,1.5,Math.max(0,b[0]-95),b[3]-1.5);c.clip();let s=1.06;c.translate(b[4]-a[0]*s,b[3]-Math.max(a[25],a[27],a[29],a[31])*s);c.scale(s,s);c.globalAlpha=b[5]*.89;dancer(c,a,true);}finally{c.restore();}}
ell(c,(a[24]+a[26])/2,Math.min(359,Math.max(a[25],a[27])+3),24*a[2],4*a[2],'#0b101b55');dancer(c,a,false);}finally{c.restore();}}
let layer=null,lc=null,fault=null,lastDraw=null;function draw(ctx,t){if(H.shot105SourceOff||fault||!Number.isFinite(t)||t<START||t>=END)return false;try{if(!layer){layer=typeof root.OffscreenCanvas==='function'?new root.OffscreenCanvas(1280,720):root.document.createElement('canvas');layer.width=1280;layer.height=720;lc=layer.getContext('2d');if(!lc)throw Error('shot105 layer unavailable');}paint(lc,t);ctx.save();try{ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.drawImage(layer,0,0,1280,720);}finally{ctx.restore();}lastDraw=t;return true;}catch(e){fault=String(e?.message||e);layer=null;lc=null;return false;}}
H.shot105SourceStage={sample,draw,status:()=>({fault,lastDraw,active:!fault&&!H.shot105SourceOff}),start:START,end:END};
})(typeof window!=='undefined'?window:globalThis);
