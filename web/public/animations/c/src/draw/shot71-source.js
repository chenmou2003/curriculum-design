/* #71 independent source-matched bar, panning foreground metal fan, one bartender and tossed towel. */
(function(root){
'use strict';const H=root.Heji;if(!H)return;const START=101.479,END=102.813,W=1280,HEIGHT=720;
const F=[
{t:101.513,h:[307,115,42,58,.02],face:.65,back:0,mouth:.55,s:[293,187],p:[313,334],lr:[[217,190],[373,185]],arm1:[[217,194],[188,279],[203,350],[204,374]],arm2:[[373,189],[396,274],[401,338],[402,372]],fan:[-23,240,109,179],taps:[188,332,175,170],shelf:[0,154],cloth:[295,-50,40,50,0,0]},
{t:101.679,h:[281,128,43,58,.05],face:.7,back:0,mouth:.76,s:[293,201],p:[310,349],lr:[[215,205],[363,190]],arm1:[[215,209],[202,308],[265,238],[280,203]],arm2:[[363,193],[383,270],[390,343],[405,368]],fan:[-5,235,108,181],taps:[212,351,174,168],shelf:[-21,153],cloth:[295,-50,40,50,0,0]},
{t:101.846,h:[276,134,43,60,.02],face:.7,back:0,mouth:.69,s:[288,211],p:[312,350],lr:[[211,214],[360,202]],arm1:[[211,216],[224,307],[267,258],[282,218]],arm2:[[360,205],[384,277],[398,345],[406,373]],fan:[29,231,110,186],taps:[244,376,171,164],shelf:[-43,150],cloth:[300,-60,40,52,0,0]},
{t:102.013,h:[287,104,45,61,-.025],face:.62,back:0,mouth:.69,s:[292,182],p:[307,336],lr:[[218,187],[371,179]],arm1:[[218,189],[195,277],[208,348],[211,373]],arm2:[[371,181],[404,281],[438,248],[453,208]],fan:[68,229,110,185],taps:[267,393,169,163],shelf:[-60,148],cloth:[459,205,58,61,-.3,.65]},
{t:102.179,h:[295,107,45,61,.07],face:.65,back:0,mouth:1,s:[302,186],p:[322,334],lr:[[219,189],[373,180]],arm1:[[219,190],[198,275],[228,340],[230,369]],arm2:[[373,184],[437,288],[478,287],[490,244]],fan:[88,228,110,185],taps:[274,396,166,160],shelf:[-77,146],cloth:[393,29,58,65,.1,1]},
{t:102.346,h:[273,117,44,61,.19],face:.88,back:.13,mouth:.70,s:[286,196],p:[312,338],lr:[[211,201],[352,186]],arm1:[[211,204],[223,275],[270,179],[286,146]],arm2:[[352,190],[372,132],[407,44],[424,-3]],fan:[94,225,109,185],taps:[269,389,164,158],shelf:[-90,144],cloth:[373,24,87,77,.37,1]},
{t:102.513,h:[244,98,50,55,.25],face:.95,back:.72,mouth:.18,s:[293,182],p:[315,328],lr:[[223,188],[366,175]],arm1:[[223,190],[227,288],[232,338],[240,365]],arm2:[[366,178],[420,192],[430,122],[410,63]],fan:[95,224,109,184],taps:[264,382,162,155],shelf:[-109,142],cloth:[417,47,44,45,-.5,.2]},
{t:102.679,h:[265,101,54,59,-.13],face:-.99,back:.75,mouth:.15,s:[285,184],p:[305,330],lr:[[218,193],[343,182]],arm1:[[218,195],[204,287],[215,333],[216,367]],arm2:[[343,185],[360,261],[343,328],[337,370]],fan:[96,223,109,184],taps:[263,380,160,154],shelf:[-117,140],cloth:[418,-60,44,45,0,0]},
{t:102.779,h:[276,112,48,59,-.06],face:-.45,back:.05,mouth:.95,s:[281,191],p:[295,345],lr:[[225,191],[331,186]],arm1:[[225,194],[213,284],[205,337],[201,368]],arm2:[[331,190],[352,272],[356,337],[353,370]],fan:[97,223,109,184],taps:[262,379,160,152],shelf:[-120,139],cloth:[418,-60,44,45,0,0]}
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
const [shift,base]=k.shelf;
c.fillStyle=grad(c,80,150,560,330,['#b7c4fb','#b1c5eb','#8f9cac','#818a91']);c.fillRect(80,0,480,360);
for(let i=0;i<5;i++){let x=105+i*90+shift*.25;fill(c,[[x,base-4],[x+60,base-4],[x+15,305],[x-22,358]],i%2?'rgba(238,232,253,.21)':'rgba(142,173,253,.16)',.15)}
fill(c,[[80,0],[560,0],[560,base-9],[80,base+4]],grad(c,80,0,560,140,['#37231e','#15100f','#433333','#1d1514']),0);
for(let j=0;j<7;j++){let y=10+j*(base-9)/7;c.fillStyle=grad(c,80,y,80,y+13,['#2e2120','#9c8780','#75615c','#272020','#160e0d']);c.fillRect(80,y,480,13);line(c,[[80,y+3],[560,y+1]],'rgba(241,217,203,.46)',1)}
c.fillStyle='#4c3027';c.fillRect(80,43,Math.max(120,296+shift),16);
line(c,[[80,51],[376+shift,59]],'#dca18c',4.1);
for(let row=0;row<2;row++)for(let i=0;i<6;i++){
let x=(row===0?88:236)+i*16+shift*.95,y=row?22:8;
if(x<76||x>382+shift)continue;let ww=10+(i%3)*2,hh=26+(i%2)*5;
fill(c,[[x-ww*.45,y],[x+ww*.43,y],[x+ww*.63,y+hh*.72],[x+ww*.48,y+hh],[x-ww*.51,y+hh],[x-ww*.64,y+hh*.74]],grad(c,x-ww,y,x+ww,y+hh,['rgba(238,243,255,.31)','rgba(142,165,197,.24)','rgba(220,231,255,.50)','rgba(83,102,137,.24)']),.14);
ellipse(c,x,y,ww*.47,2.2,'rgba(207,227,245,.54)');line(c,[[x-ww*.34,y+5],[x-ww*.52,y+hh-6]],'rgba(255,255,255,.68)',1.2)
}
fill(c,[[80,354],[560,331],[560,360],[80,360]],'#492c24',0);
}
function head(c,k){
const [x,y,rx,ry,rot]=k.h;let f=k.face,b=k.back;
c.save();try{c.translate(x,y);c.rotate(rot);c.scale(rx/44,ry/60);
const skin=grad(c,-38,-38,35,53,['#6e4436','#915d48','#b68168','#784738','#543327']);
const d=f>0?1:-1;
ellipse(c,-d*33,7,7.4,13.1,'#925e4c');
fill(c,[[-35,-33],[-25,-42],[4,-44],[26,-39],[34,-21],[35,-2],[33+d*4,10],[29,28],[18,43],[1,48],[-16,43],[-28,30],[-35,14],[-38,-8]],skin,.17);
fill(c,[[-37,-11],[-38,-29],[-29,-43],[-11,-51],[10,-52],[30,-44],[36,-31],[34,-15],[28,-22],[25,-31],[13,-36],[-17,-34],[-30,-25]],grad(c,-30,-48,30,-15,['#131b20','#292629','#3d302b','#221f20']),.13);
c.save();try{c.globalAlpha*=b;fill(c,[[-35,-30],[-24,-43],[0,-45],[26,-40],[33,-22],[33,8],[26,22],[15,30],[-3,29],[-25,16],[-36,-2]],'#352a26',.17)}finally{c.restore()}
c.save();try{c.globalAlpha*=1-b;
const shift=f*10;for(const ex of [-14,12]){let xx=ex+shift;curve(c,[[xx-8,-11],[xx-2,-14],[xx+5,-13],[xx+9,-11]],'#3d2a26',2.2);fill(c,[[xx-7,-5],[xx,-7],[xx+7,-5],[xx+2,-2],[xx-4,-2]],'#c1a08c',.15);ellipse(c,xx+f*2,-4,1.9,2.0,'#211b1b')}
fill(c,[[shift,-3],[shift+f*9,11],[shift+f*8,15],[shift-3,16],[shift-6,11]],'rgba(75,43,32,.43)',.14);
const m=k.mouth;fill(c,[[shift-12,26],[shift-5,25],[shift+11,24],[shift+15,26],[shift+6,28+9*m],[shift-4,29+9*m]],'#47251f',.16);
if(m>.3)fill(c,[[shift-10,26],[shift+12,25],[shift+8,29],[shift-5,30]],'#ecd6bf',.1);
}finally{c.restore()}
}finally{c.restore()}
}
function person(c,k){
const [L,R]=k.lr,[x,y]=k.s,[px,py]=k.p;
const coat=[[x-38,y-31],L,[L[0]-9,L[1]+55],[px-86,py-7],[px-75,360],[px+87,360],[px+96,py],[R[0]+6,R[1]+54],R,[x+25,y-29]];
fill(c,coat,grad(c,L[0],L[1],R[0]+30,350,['#bac0c9','#ede0dc','#c7bec6','#c6b1bf','#a0a0ae']),.09);
for(const p of [[[L[0]+4,L[1]+59],[px-57,py-58],[px-45,py-28],[px-76,py-6]],[[R[0]-13,R[1]+34],[px+37,py-45],[px+38,py-17],[px+82,py+9]]])curve(c,p,'rgba(106,99,113,.31)',3);
const face=1-k.back;
const [hx,hy]=k.h;
limb(c,[[hx,hy+34],[x,y-18]],[41,34],grad(c,hx-18,hy+22,hx+24,y-10,['#95634f','#77483a','#9b6651']));
if(face>.1){c.save();try{c.globalAlpha*=face;fill(c,[[x-29,y-32],[x-39,y-6],[x-11,y+9],[x+4,y-1],[x+37,y+13],[x+35,y-16],[x+22,y-33]],'#eee5e1',.07);fill(c,[[x-20,y-24],[x+5,y+46],[x+25,y-23],[x+2,y-8]],'#8b5747',.08);line(c,[[x+6,y+36],[px+10,360]],'rgba(115,96,103,.38)',2);for(let i=0;i<3;i++)ellipse(c,x+8+(px-x)*i/4,y+62+i*34,1.9,2.1,'#aaa0a1')}finally{c.restore()}}
if(k.back>.1){c.save();try{c.globalAlpha*=k.back;line(c,[[x-31,y-23],[x-8,y-14],[x+34,y-18]],'#b71e2f',6);line(c,[[x-15,y-13],[px-6,py+14]],'#ca2940',5)}finally{c.restore()}}
c.save();try{c.globalAlpha*=Math.max(0.12,face);curve(c,[[L[0]+38,L[1]-14],[L[0]+30,y+39],[px-42,py-45],[px-22,360]],'#be2437',7);curve(c,[[R[0]-32,R[1]-15],[R[0]-11,y+39],[px+46,py-47],[px+49,360]],'#ce263c',7)}finally{c.restore()}
for(const [a,near] of [[k.arm1,true],[k.arm2,false]]){const [s,e,w,h]=a;limb(c,[s,e,w],[48,43,25],near?grad(c,s[0],s[1],w[0],w[1],['#d9d3d5','#b8b5c1','#e6dee1']):grad(c,s[0],s[1],w[0],w[1],['#cfc5cb','#ded5dc','#b5a5ac']));line(c,[e,w],'rgba(100,90,105,.28)',2);limb(c,[w,h],[24,17],grad(c,w[0]-7,w[1],h[0]+7,h[1],['#84513f','#a36d51','#734331']));ellipse(c,h[0],h[1],10,14,'#96624d')}
head(c,k)
}
function towel(c,k){
const [x,y,w,h,r,a]=k.cloth;if(a<.01)return;c.save();try{c.globalAlpha*=a;c.translate(x,y);c.rotate(r);fill(c,[[-w*.5,-h*.45],[w*.35,-h*.62],[w*.5,h*.35],[w*.1,h*.52],[-w*.2,h*.32],[-w*.5,h*.5]],grad(c,-w*.5,0,w*.5,h*.5,['#dfd8d5','#c4b4b8','#eee5e6','#b39ea8']),.10);line(c,[[-w*.41,h*.42],[-w*.13,h*.25],[w*.15,h*.42],[w*.44,h*.24]],'#d7919d',4)}finally{c.restore()}}
function fan(c,k,t){const [x,y,rx,ry]=k.fan;c.save();try{c.translate(x,y);c.scale(rx/109,ry/185);
// Large metallic guard in foreshortened projection; turning translucent blades behind the mesh.
ellipse(c,0,0,112,187,'rgba(155,194,239,.16)');
c.save();try{c.scale(1,1.5);c.rotate((t-START)*22);
for(let j=0;j<4;j++){c.save();try{c.rotate(j*Math.PI*.5);fill(c,[[0,0],[30,-13],[85,-50],[99,-44],[104,-8],[83,24],[45,28],[15,10]],grad(c,0,0,104,10,['rgba(216,231,255,.36)','rgba(116,177,235,.55)','rgba(207,237,255,.34)']),.15)}finally{c.restore()}}}finally{c.restore()}
for(let i=0;i<6;i++){c.strokeStyle=i%2?'#b7c1dc':'#75849e';c.lineWidth=i===0?2:1;c.beginPath();c.ellipse(0,0,109-i*17,185-i*28,0,0,Math.PI*2);c.stroke()}
for(let j=0;j<16;j++){let a=j*Math.PI/8;line(c,[[0,0],[104*Math.cos(a),180*Math.sin(a)]],j%3?'#8694b0':'#e1dfea',1.0)}
ellipse(c,0,0,24,39,grad(c,-22,-22,15,30,['#dceefd','#f5f4ea','#a4c8e2','#6c839d']));for(let i=0;i<4;i++)line(c,[[-5+i*3,-5+i*2],[1+i*3,-2+i*2]],'#567e97',1.8)
}finally{c.restore()}}
function tap(c,x,y){c.fillStyle=grad(c,x-14,y,x+15,y,['#2f1218','#5b2526','#31121b','#170b0d']);c.fillRect(x-13,y,26,360-y);ellipse(c,x,y,13,3.5,'#5d2928');line(c,[[x-11,y+26],[x+11,y+27]],'#a9847e',1.5);c.fillStyle=grad(c,x-18,335,x+18,355,['#6f3c0c','#d8aa58','#9a6724','#482b1a']);c.fillRect(x-17,341,34,19)}
function draw(c,t){if(!Number.isFinite(t)||t<START||t>=END||H.shot71SourceOff)return false;let k=sample(t);c.save();try{c.fillStyle='#000';c.fillRect(0,0,W,HEIGHT);c.scale(2,2);c.beginPath();c.rect(80,1,480,358);c.clip();backdrop(c,k);person(c,k);towel(c,k);fan(c,k,t);tap(c,k.taps[0],k.taps[2]);tap(c,k.taps[1],k.taps[3])}finally{c.restore()}return true}
function compose(ctx,t,base,makeSurface){if(!Number.isFinite(t)||t<START||t>=END||H.shot71SourceOff)return base(ctx,t);try{let s=makeSurface();if(draw(s.getContext('2d'),t)){ctx.save();try{ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.drawImage(s,0,0)}finally{ctx.restore()}return H.storyboard.shots[70]}}catch(_){}return base(ctx,t)}
let layer=null,fault=null;
function renderLayer(ctx,t){
 if(H.shot71SourceOff||fault||!Number.isFinite(t)||t<101.479||t>=102.813)return false;
 try{if(!layer){layer=typeof OffscreenCanvas==='function'?new OffscreenCanvas(1280,720):root.document.createElement('canvas');layer.width=1280;layer.height=720;}
 const lc=layer.getContext('2d');if(!lc)throw Error('shot71 layer unavailable');
 lc.setTransform(1,0,0,1,0,0);lc.globalAlpha=1;lc.globalCompositeOperation='source-over';lc.clearRect(0,0,1280,720);
 if(!draw(lc,t))return false;
 ctx.save();try{ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.drawImage(layer,0,0);}finally{ctx.restore()}
 return true;}catch(e){fault=e&&e.message?e.message:String(e);layer=null;return false}
}
H.shot71SourceStage={sample,draw:renderLayer,status:()=>({active:!H.shot71SourceOff&&!fault,fault})};

})(typeof window==='object'?window:globalThis);
