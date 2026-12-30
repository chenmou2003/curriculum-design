/* #65 distinct three-person restaurant far shot, directly source anchored. */
(function(root){
'use strict';const H=root.Heji;if(!H)return;const START=93.146,END=94.046,W=1280,HEIGHT=720;
// head, shoulders, pelvis, left/right arm and leg tape points, unit head scale, face/back, shoulder/hip width.
const F=[
{t:93.179,left:[[229,124],[229,138],[230,163],[[220,138],[210,143],[209,150]],[[236,138],[240,152],[238,165]],[[226,163],[225,187],[217,200],[215,203]],[[234,164],[242,186],[243,210],[241,215]],1,-.6,15,12],rick:[[262,107],[263,123],[265,165],[[249,126],[247,150],[250,171]],[[277,125],[281,151],[285,170]],[[258,165],[257,200],[261,226],[256,232]],[[272,165],[272,195],[277,224],[282,230]],1,0,27,21],right:[[403,122],[403,140],[403,167],[[393,139],[387,133],[380,128]],[[412,139],[416,155],[414,170]],[[398,167],[394,184],[388,190],[392,195]],[[409,167],[415,191],[418,214],[415,218]],1,.82,22,17],cam:[0,219,240,280,281,476,237]},
{t:93.313,left:[[226,122],[226,137],[224,164],[[216,138],[213,153],[214,164]],[[235,138],[237,152],[242,157]],[[219,164],[210,187],[207,214],[203,219]],[[229,164],[230,187],[237,214],[242,219]],1,-.25,15,12],rick:[[258,105],[258,122],[260,165],[[244,123],[240,146],[239,161]],[[273,124],[278,149],[279,166]],[[253,165],[255,200],[255,230],[251,236]],[[266,165],[268,199],[273,230],[277,235]],1,0,27,21],right:[[403,118],[400,138],[401,164],[[389,139],[380,145],[382,157]],[[411,138],[419,151],[417,161]],[[395,164],[384,189],[371,210],[368,215]],[[407,164],[413,187],[419,214],[416,220]],1,.9,22,17],cam:[-12,220,241,283,267,474,240]},
{t:93.446,left:[[221,122],[222,137],[222,164],[[216,138],[215,155],[209,176]],[[227,139],[229,159],[231,178]],[[218,164],[209,190],[203,216],[200,221]],[[226,164],[230,190],[239,215],[243,220]],1,.2,15,12],rick:[[255,106],[256,121],[260,166],[[244,123],[240,140],[246,132]],[[269,122],[275,144],[277,166]],[[253,166],[254,196],[256,230],[251,235]],[[266,166],[269,198],[271,230],[276,235]],1,-.12,27,21],right:[[397,119],[396,138],[396,163],[[386,137],[375,150],[370,171]],[[407,138],[414,152],[418,171]],[[391,163],[381,189],[367,216],[363,221]],[[402,163],[410,189],[420,216],[424,221]],1,-.7,22,17],cam:[-29,220,242,285,245,477,242]},
{t:93.579,left:[[222,122],[223,137],[222,165],[[216,138],[214,155],[209,177]],[[228,139],[230,159],[229,178]],[[217,165],[208,191],[203,217],[199,222]],[[226,165],[231,190],[239,215],[243,221]],1,.3,15,12],rick:[[254,106],[255,122],[261,168],[[243,124],[240,139],[246,133]],[[270,123],[277,147],[279,167]],[[254,168],[254,200],[256,230],[251,235]],[[269,168],[272,198],[275,231],[280,236]],1,-.25,28,21],right:[[397,121],[395,139],[396,166],[[385,141],[375,156],[368,173]],[[406,139],[412,159],[416,176]],[[391,166],[380,193],[368,218],[365,224]],[[401,166],[410,192],[421,218],[426,224]],1,-.65,22,17],cam:[-46,222,244,287,230,479,248]},
{t:93.713,left:[[222,123],[223,139],[222,166],[[215,139],[213,157],[209,181]],[[228,140],[229,161],[230,180]],[[217,166],[207,193],[203,219],[199,224]],[[226,166],[232,192],[239,219],[244,223]],1,.3,15,12],rick:[[255,110],[255,126],[261,174],[[242,127],[241,146],[248,131]],[[269,127],[276,151],[278,170]],[[254,174],[253,202],[255,235],[250,241]],[[269,174],[274,203],[278,235],[288,240]],1,-.25,28,21],right:[[399,123],[397,141],[398,168],[[387,143],[375,158],[368,177]],[[408,142],[414,159],[418,177]],[[392,168],[381,194],[371,223],[368,227]],[[404,168],[415,197],[427,224],[432,229]],1,-.6,22,17],cam:[-64,223,246,290,213,484,253]},
{t:93.846,left:[[222,123],[224,140],[222,167],[[215,140],[213,158],[208,182]],[[229,141],[230,161],[230,182]],[[217,167],[207,194],[203,220],[199,225]],[[227,167],[232,193],[240,220],[245,225]],1,.3,15,12],rick:[[254,110],[256,127],[261,176],[[243,127],[242,143],[247,136]],[[270,127],[276,152],[277,173]],[[254,176],[250,207],[256,237],[250,244]],[[269,176],[279,189],[282,213],[286,219]],1,-.24,28,21],right:[[401,124],[400,143],[401,171],[[390,145],[379,159],[372,178]],[[411,144],[418,162],[420,178]],[[395,171],[383,197],[374,224],[369,229]],[[406,171],[419,200],[429,225],[434,230]],1,-.6,22,17],cam:[-82,223,247,292,194,488,256]},
{t:93.979,left:[[223,124],[224,140],[223,167],[[215,141],[213,159],[210,182]],[[230,141],[230,161],[230,183]],[[218,167],[206,195],[202,220],[198,225]],[[228,167],[232,194],[240,220],[245,225]],1,.35,15,12],rick:[[256,110],[258,128],[262,174],[[244,128],[243,152],[246,175]],[[272,129],[280,153],[284,175]],[[254,174],[252,206],[255,239],[250,245]],[[270,174],[280,204],[281,239],[285,244]],1,0,28,21],right:[[403,124],[401,142],[401,171],[[390,145],[378,160],[370,179]],[[413,145],[419,162],[422,181]],[[396,171],[386,198],[375,225],[370,230]],[[407,171],[418,200],[431,225],[435,231]],1,-.6,22,17],cam:[-98,224,247,296,178,491,262]},
{t:94.013,left:[[223,125],[224,141],[223,168],[[216,141],[213,160],[210,183]],[[230,142],[230,162],[230,183]],[[218,168],[207,195],[202,221],[198,226]],[[228,168],[232,195],[240,221],[245,226]],1,.35,15,12],rick:[[256,110],[258,129],[262,174],[[244,129],[243,154],[246,176]],[[272,130],[280,154],[285,176]],[[254,174],[251,206],[255,239],[250,245]],[[270,174],[280,205],[282,240],[287,245]],1,0,28,21],right:[[404,125],[402,143],[402,171],[[391,145],[378,160],[370,179]],[[414,145],[419,163],[422,182]],[[396,171],[387,198],[375,226],[371,231]],[[408,171],[419,200],[432,226],[436,232]],1,-.6,22,17],cam:[-101,224,247,296,174,492,262]}
];
const mix=(a,b,u)=>Array.isArray(a)?a.map((v,i)=>mix(v,b[i],u)):a+(b-a)*u;
function sample(t){if(!Number.isFinite(t))return null;let i=0;while(i<F.length-2&&t>F[i+1].t)i++;const a=F[i],b=F[i+1],u=Math.max(0,Math.min(1,(t-a.t)/(b.t-a.t)));return Object.fromEntries(Object.keys(a).map(k=>[k,mix(a[k],b[k],u)]))}
function path(p,s=.08){const q=new Path2D();q.moveTo(...p[0]);for(let i=0;i<p.length;i++){const a=p[(i+p.length-1)%p.length],b=p[i],c=p[(i+1)%p.length],d=p[(i+2)%p.length];q.bezierCurveTo(b[0]+(c[0]-a[0])*s,b[1]+(c[1]-a[1])*s,c[0]-(d[0]-b[0])*s,c[1]-(d[1]-b[1])*s,...c)}q.closePath();return q}
function fill(c,p,color,s=.1){c.fillStyle=color;c.fill(path(p,s))}
function grad(c,x,y,x2,y2,col){let g=c.createLinearGradient(x,y,x2,y2);col.forEach((co,i)=>g.addColorStop(i/(col.length-1),co));return g}
function line(c,p,color,w=.9){c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(...p[0]);p.slice(1).forEach(v=>c.lineTo(...v));c.stroke()}
function curve(c,p,color,w=1){c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(...p[0]);c.bezierCurveTo(...p[1],...p[2],...p[3]);c.stroke()}
function ellipse(c,x,y,rx,ry,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,Math.PI*2);c.fill()}
function rng(n){const a=Math.sin(n*127.1+51.72)*43758.5453;return a-Math.floor(a)}
function normal(a,b){let x=b[0]-a[0],y=b[1]-a[1],m=Math.hypot(x,y);if(m<1e-6)return[0,1];return[-y/m,x/m]}
function tape(points,widths){const L=[],R=[];for(let i=0;i<points.length;i++){let p=points[i],v=normal(points[Math.max(0,i-1)],points[Math.min(points.length-1,i+1)]),w=widths[i]/2;L.push([p[0]+v[0]*w,p[1]+v[1]*w]);R.push([p[0]-v[0]*w,p[1]-v[1]*w])}return L.concat(R.reverse())}
function limb(c,pts,widths,color){fill(c,tape(pts,widths),color,.12)}
function backdrop(c,k){
const [shift,top,edge,stageBottom,front,rx,ry]=k.cam;
c.fillStyle=grad(c,80,0,560,360,['#75604f','#817063','#a68061','#ac7853']);c.fillRect(80,0,480,360);
c.fillStyle=grad(c,80,0,160,100,['#251c17','#4b2c1d','#674434','#31281c']);c.fillRect(80,0,78,168);
c.fillStyle=grad(c,157,0,157,166,['#fff7f4','#eacdd0','#c8adb6','#666d75','#414c4f']);c.fillRect(157,0,403,162);
for(let y=46;y<160;y+=4.8)line(c,[[157,y],[560,y]],'rgba(77,66,63,.44)',.75);
const cols=[158,184,215,246,275,294,323,352,382,408,438,464,493,522,550];
for(const x of cols)line(c,[[x,0],[x+1,160]],'#4e3730',3.7);
for(const x of [153,266,395,557])line(c,[[x,0],[x+2,162]],'#3d2a21',9);
for(const y of [58,91,159])line(c,[[154,y],[560,y]],'#3e3028',y===159?9:3.5);
for(let i=0;i<cols.length-1;i++){let x=cols[i],r=cols[i+1];if(r-x<9)continue;let y=x<268?64:x<400?10:50;
curve(c,[[x,y+23],[x+1,y+10],[(x+r)*.5-3,y+9],[(x+r)*.5,y-3]],'#4a352c',4.5);curve(c,[[r,y+23],[r-1,y+10],[(x+r)*.5+3,y+9],[(x+r)*.5,y-3]],'#4a352c',4.5);
for(let s of [-1,1])curve(c,[[(x+r)*.5,y-1],[(x+r)*.5+s*5,y+5],[(x+r)*.5+s*5,y+10],[(x+r)*.5+s*12,y+13]],'#4a352c',3.4)
}
c.fillStyle=grad(c,80,163,560,top,['#aaa59f','#a69e97','#96918b','#8e8981']);c.fillRect(80,164,480,top-164);
fill(c,[[80,top],[560,top-4],[560,edge+2],[80,edge]],grad(c,80,top,560,edge,['#e8d2bb','#fbede7','#d9c2b6','#f9e8e3']),0);
for(let i=0;i<12;i++){let x=95+i*45+shift*.10;fill(c,[[x,top],[x+18,top],[x-17,edge],[x-48,edge]],'rgba(255,252,244,.82)',0);line(c,[[x-4,top],[x-51,edge]],'rgba(91,56,54,.25)',2)}
fill(c,[[80,edge],[560,edge+1],[560,stageBottom],[80,stageBottom-2]],grad(c,80,edge,560,stageBottom,['#b88f6d','#c4a48b','#bda286','#b59a83']),0);
for(let i=0;i<8;i++){let x=90+i*51;line(c,[[x,stageBottom-3],[x+8,stageBottom-4-Math.sin(i)*5]],'rgba(107,74,54,.39)',1.1)}
fill(c,[[80,stageBottom-1],[560,stageBottom-2],[560,360],[80,360]],grad(c,80,stageBottom,560,360,['#8e5535','#d1a36e','#b48c5f','#e6d7be']),0);
for(let i=0;i<8;i++){let x=90+i*78;fill(c,[[x,stageBottom],[x+35,stageBottom],[x-58,360],[x-105,360]],'rgba(255,222,175,.38)',0)}
// Potted left plant, partially cut by source frame.
line(c,[[91,216],[91,134]],'#3b4d21',2);for(let i=0;i<6;i++){let y=111+i*12;fill(c,[[91,y+7],[80+(i%2?24:0),y-3],[82+(i%2?23:-5),y+13],[91,y+13]],i%2?'#48611e':'#627e2a',.22)}ellipse(c,91,215,9,4,'#726347');
}
function dancer(c,k,type){
let [h,s,p,a1,a2,l1,l2,scale,face,sw,pw]=k, man=type==='rick', right=type==='right';
const headR=man?7.5:6.4, headY=man?10.3:9;
for(const [l,near] of [[l2,false],[l1,true]]){
const [hip,knee,ank,toe]=l;
limb(c,[hip,knee,ank],man?[11.6,10,6.5]:[10,7,4.8],man?grad(c,hip[0]-4,hip[1],ank[0]+5,ank[1],['#d5cbc0','#f3e7d8','#a89d91']):right?grad(c,hip[0]-3,hip[1],ank[0]+4,ank[1],['#514137','#2e2928','#574639']):'#202222');
if(!man){const q=[ank[0]*.82+knee[0]*.18,ank[1]*.82+knee[1]*.18];limb(c,[q,ank],[5.5,4.1],'#c28465')}
limb(c,[ank,toe],[man?7:5,man?6:4],man?'#292323':'#1c1919');ellipse(c,toe[0],toe[1],man?4.4:3.4,2,man?'#4a3a2f':'#1d1918');
}
const mid=[(s[0]+p[0])*.5,(s[1]+p[1])*.5];
limb(c,[s,mid,p],[sw,sw*.82,pw],man?grad(c,s[0]-8,s[1],p[0]+9,p[1],['#393432','#201e20','#33302d']):right?'#242021':'#192122');
if(man){
fill(c,[[s[0]-6,s[1]-2],[s[0]+7,s[1]-2],[p[0]+4,p[1]-2],[p[0]-3,p[1]+5]],'#bfbcb2',.05);
for(let y=s[1]+5;y<p[1]+2;y+=4.1)line(c,[[s[0]-3,y],[s[0]+4,y+.3]],'#514744',1.1);
fill(c,[[s[0]-8,s[1]-5],[s[0]-2,s[1]+5],[s[0]+2,s[1]+5],[s[0]+7,s[1]-5]],'#eeebe0',.05);
fill(c,[[s[0]-sw*.5,s[1]+4],[s[0]-6,s[1]],[p[0]-5,p[1]+13],[p[0]-13,p[1]+8]],'#272729',.1);
fill(c,[[s[0]+sw*.5,s[1]+5],[s[0]+6,s[1]],[p[0]+3,p[1]+13],[p[0]+13,p[1]+8]],'#1d2022',.1);
}else if(right){fill(c,[[s[0]-sw*.55,s[1]-5],[s[0]+sw*.45,s[1]-4],[s[0]+sw*.45,s[1]+5],[s[0]-sw*.56,s[1]+2]],'#bc866d',.1);fill(c,[[p[0]-10,p[1]-10],[p[0]+10,p[1]-10],[p[0]+12,p[1]+3],[p[0]-12,p[1]+2]],'#211c1d',.1)}
for(const [a,near] of [[a1,true],[a2,false]]){const [ss,e,w]=a, q=[(ss[0]+e[0])*.5,(ss[1]+e[1])*.5];limb(c,[ss,e,w],man?[8,6,4.5]:[6.8,5,3.6],man?'#292726':'#be8267');if(!man)limb(c,[ss,q],[8,5.4],'#282223');ellipse(c,w[0],w[1],man?3.0:2.1,man?4.2:3.1,near?'#c2886c':'#ab775c')}
limb(c,[s,h],[5.5,4.2],'#b77b5f');c.save();try{c.translate(h[0],h[1]);ellipse(c,0,0,headR,headY,grad(c,-headR,-headY,headR,headY,['#d3a07d','#ba8063','#8e5c4c']));
if(man){fill(c,[[-7,-2],[-8,-7],[-6,-10],[0,-11],[6,-8],[7,-4],[4,-5],[-4,-5]],'#5d382a',.13);line(c,[[-4,-1],[-1,-.5]],'#5c3e34',.7);line(c,[[1,-.5],[4,-1]],'#5c3e34',.7);line(c,[[-2,4],[3,4]],'#764c40',.8)}
else{let d=face>=0?1:-1;
fill(c,[[-headR,-1],[-headR,-headY],[-1,-headY-1],[headR,-headY*.6],[headR+2,headY*.45],[right?headR+8:headR+1,right?headY*2.5:headY*.85],[right?-headR-2:-headR,right?headY*2.5:headY*.8],[-headR-1,0]],grad(c,-headR-2,-headY,headR+7,headY*2.5,right?['#d6913c','#edc475','#ad6d31']:['#d6b079','#f0d3a0','#b88d5d']),.17);
if(Math.abs(face)<.85)fill(c,[[d*2,-3],[d*5,-4],[d*6,1],[d*4,5],[d*2,7],[d*1,1]],'#cb9677',.15)}
}finally{c.restore()}
}
function chair(c,x,y,w,h){
const wood=grad(c,x-w/2,y-h,x+w/2,y,['#4e261d','#714330','#b1855f','#402419']);
for(const [a,b] of [[[-w*.43,-h],[-w*.35,-4]],[[-w*.26,-h*.78],[-w*.22,2]],[[w*.31,-h],[w*.22,0]],[[w*.47,-h*.87],[w*.4,-3]]]){line(c,[[x+a[0],y+a[1]],[x+b[0],y+b[1]]],wood,4);line(c,[[x+a[0]+1,y+a[1]],[x+b[0]+1,y+b[1]]],'rgba(209,159,111,.57)',1.1)}
c.strokeStyle='#4c271f';c.lineWidth=4;c.beginPath();c.ellipse(x,y,w*.46,7,0,0,Math.PI*2);c.stroke();c.strokeStyle='#af7b50';c.lineWidth=1.3;c.stroke()
}
function foreground(c,k){
const [shift,top,edge,bottom,front,rx,ry]=k.cam;
// right table and inverted stacked chairs, left chair slides through extreme foreground.
fill(c,[[rx-64,ry+4],[rx+66,ry+4],[rx+83,360],[rx-95,360]],grad(c,rx-72,ry,rx+83,360,['#cbc4c2','#f6f4f2','#d6d9e0','#fdfaf5','#b6b9c1']),.04);
ellipse(c,rx,ry+1,67,12,'#f8f3ee');for(let i=-3;i<4;i++){let x=rx+i*16;curve(c,[[x,ry+8],[x+i*6,ry+30],[x-i*4,345],[x+i*7,360]],i%2?'rgba(143,151,166,.43)':'rgba(255,255,255,.64)',3.2)}
chair(c,rx,ry-1,66,65);chair(c,rx+3,ry+6,55,64);
for(let i=0;i<2;i++)curve(c,[[rx+32+i*7,ry+5],[rx+30+i*7,ry+35],[rx+29+i*7,342],[rx+42+i*6,350]],'#65432f',3.1);
chair(c,front,356,126,142);
}
function draw(c,t){if(!Number.isFinite(t)||t<START||t>=END||H.shot65SourceOff)return false;let k=sample(t);c.save();try{c.fillStyle='#000';c.fillRect(0,0,W,HEIGHT);c.scale(2,2);c.beginPath();c.rect(80,1,480,358);c.clip();backdrop(c,k);
for(let key of ['left','right','rick']){let a=k[key],l=a[5][3],r=a[6][3];fill(c,[[l[0],l[1]],[r[0],r[1]],[r[0]-20,r[1]+6],[l[0]-31,l[1]+5]],'rgba(103,74,69,.30)',.08);dancer(c,a,key)}
line(c,[[k.rick[1][0]+4,k.rick[1][1]-9],[k.rick[1][0]+4,k.rick[5][3][1]+2]],'#696263',1.2);ellipse(c,k.rick[1][0]+4,k.rick[1][1]-10,2.6,4.2,'#a9a39d');
foreground(c,k)}finally{c.restore()}return true}
function compose(ctx,t,base,makeSurface){if(!Number.isFinite(t)||t<START||t>=END||H.shot65SourceOff)return base(ctx,t);try{let s=makeSurface();if(draw(s.getContext('2d'),t)){ctx.save();try{ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.drawImage(s,0,0)}finally{ctx.restore()}return H.storyboard.shots[64]}}catch(_){}return base(ctx,t)}
let layer=null,fault=null;
function renderLayer(ctx,t){
 if(H.shot65SourceOff||fault||!Number.isFinite(t)||t<93.146||t>=94.046)return false;
 try{if(!layer){layer=typeof OffscreenCanvas==='function'?new OffscreenCanvas(1280,720):root.document.createElement('canvas');layer.width=1280;layer.height=720;}
 const lc=layer.getContext('2d');if(!lc)throw Error('shot65 layer unavailable');
 lc.setTransform(1,0,0,1,0,0);lc.globalAlpha=1;lc.globalCompositeOperation='source-over';lc.clearRect(0,0,1280,720);
 if(!draw(lc,t))return false;
 ctx.save();try{ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.drawImage(layer,0,0);}finally{ctx.restore()}
 return true;}catch(e){fault=e&&e.message?e.message:String(e);layer=null;return false}
}
H.shot65SourceStage={sample,draw:renderLayer,status:()=>({active:!H.shot65SourceOff&&!fault,fault})};

})(typeof window==='object'?window:globalThis);
