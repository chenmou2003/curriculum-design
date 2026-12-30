/* Source-measured three-anchor actor; original still coordinates 960x540, 4:3 picture x120-840.
 * Static spatial shapes interpolated on absolute source PTS. No bitmap or audio. */
(function(root){
'use strict';
const H=root.Heji;if(!H)return;
const F=[
{t:5.446,head:[451,44,560,196],tilt:1,eyes:.91,neck:[[475,172],[538,171],[539,200],[520,224],[489,216],[468,197]], 
body:[[470,201],[426,218],[390,244],[380,300],[380,386],[394,438],[409,470],[405,540],[655,540],[632,453],[648,391],[650,303],[647,244],[607,218],[541,192],[531,227]],
shirt:[[469,213],[488,239],[521,235],[539,206],[524,337],[511,446],[491,540],[446,540],[463,385]],
left:[[389,251],[380,299],[381,371],[376,399],[366,419],[370,445],[383,463],[400,467],[424,439],[432,415],[414,394],[420,316],[428,240]],
right:[[608,225],[646,242],[658,292],[672,335],[686,373],[650,424],[620,433],[572,399],[545,372],[533,343],[551,329],[581,354],[610,374],[627,344]],
lf:[[382,402],[397,396],[410,403],[423,423],[420,443],[406,456],[392,458],[378,445],[365,427],[367,413]],
rf:[[542,280],[554,284],[567,296],[574,318],[569,339],[558,359],[543,360],[527,346],[521,326],[526,302]],
lapL:[[465,201],[427,221],[416,285],[426,350],[423,416],[447,506],[457,540],[462,402],[474,278]],
lapR:[[541,192],[595,219],[604,288],[574,355],[553,418],[532,511],[510,540],[517,392],[524,275]],
collar:[[469,207],[480,231],[495,254],[513,245],[534,215],[540,191],[538,234],[530,255],[509,248],[492,259],[472,244]],
trousers:[[446,447],[487,444],[510,447],[522,540],[445,540]],mic:[471,214,486,267]},
{t:6.313,head:[384,100,496,253],tilt:-5,eyes:.18,neck:[[402,217],[469,216],[465,254],[449,294],[419,286],[394,252]],
body:[[395,251],[348,265],[303,283],[281,310],[276,385],[267,432],[276,472],[306,489],[314,540],[537,540],[524,508],[548,464],[565,419],[566,337],[560,317],[524,287],[475,261]],
shirt:[[392,272],[410,297],[442,307],[470,274],[469,374],[474,492],[491,540],[424,540],[413,425]],
left:[[305,280],[281,308],[276,359],[271,405],[258,438],[264,455],[274,480],[291,487],[327,483],[348,452],[367,428],[352,403],[336,412],[311,447],[324,332]],
right:[[530,292],[557,310],[567,336],[565,402],[568,424],[588,449],[586,473],[576,497],[555,510],[533,506],[520,488],[519,465],[534,444],[537,385]],
lf:[[352,376],[369,370],[388,367],[389,375],[382,389],[389,405],[379,424],[361,440],[348,433],[337,414]],
rf:[[555,418],[573,416],[586,422],[592,435],[595,449],[590,465],[578,481],[558,479],[544,468],[539,449]],
lapL:[[396,252],[351,275],[339,319],[356,372],[380,432],[400,490],[428,540],[417,436],[411,324]],
lapR:[[476,260],[517,281],[528,323],[516,379],[505,437],[513,492],[535,540],[479,473],[468,332]],
collar:[[393,251],[395,280],[415,301],[430,308],[452,288],[466,258],[475,274],[472,313],[450,301],[429,315],[391,307]],
trousers:[[428,505],[470,503],[487,505],[504,540],[430,540]],mic:[466,213,480,264]},
{t:7.079,head:[364,97,472,245],tilt:-2,eyes:.85,neck:[[382,212],[452,210],[457,248],[434,292],[409,287],[380,247]],
body:[[383,248],[344,266],[314,287],[296,309],[291,388],[299,444],[300,488],[321,508],[316,540],[552,540],[544,503],[563,466],[589,420],[593,337],[581,286],[544,265],[460,249]],
shirt:[[383,264],[403,297],[434,305],[457,270],[461,374],[478,484],[499,540],[422,540],[412,425]],
left:[[317,285],[296,314],[290,357],[294,394],[285,427],[288,453],[300,484],[308,497],[329,494],[346,477],[341,447],[319,409],[320,332]],
right:[[544,266],[575,282],[588,315],[590,358],[591,391],[604,405],[603,438],[590,462],[568,472],[549,462],[525,444],[519,422],[537,398],[555,415],[553,352]],
lf:[[296,411],[312,409],[328,415],[340,428],[341,447],[336,465],[322,480],[309,476],[294,463],[285,445]],
rf:[[526,381],[539,386],[555,396],[571,405],[583,420],[580,437],[572,451],[558,452],[537,443],[512,425]],
lapL:[[384,248],[338,271],[327,312],[341,366],[369,435],[400,501],[425,540],[414,437],[401,319]],
lapR:[[459,249],[516,266],[534,307],[519,364],[505,429],[513,499],[548,540],[480,471],[461,328]],
collar:[[383,248],[390,278],[410,304],[431,309],[453,288],[457,245],[465,274],[464,315],[449,302],[430,319],[390,312]],
trousers:[[429,494],[473,492],[492,495],[511,540],[431,540]],mic:[466,213,480,265]}
];
const mix=(a,b,u)=>a+(b-a)*u;
// Keep exact geometry previously visual accepted at the first two anchor PTS.
function approvedFirstLeg(t){let a=F[0],b=F[1],u=Math.max(0,Math.min(1,(t-a.t)/(b.t-a.t)));let o={};for(const k of Object.keys(a)){let x=a[k],y=b[k];o[k]=Array.isArray(x)?x.map((p,j)=>Array.isArray(p)?p.map((v,l)=>mix(v,y[j][l],u)):mix(p,y[j],u)):mix(x,y,u)}return o;}
const B=approvedFirstLeg(F[1].t);
// Difference in vertex counts is meaningful (e.g. sleeve bend and cuff).
// Split longest edge of smaller contour without changing its original outline;
// pair by ordered index thereafter. Deterministic finite loop, no recursion.
function matchVertices(p,n){let q=p.map(v=>v.slice());while(q.length<n){let j=0,max=-1;for(let i=0;i<q.length;i++){let a=q[i],b=q[(i+1)%q.length],d=(a[0]-b[0])**2+(a[1]-b[1])**2;if(d>max){max=d;j=i}}let a=q[j],b=q[(j+1)%q.length];q.splice(j+1,0,[(a[0]+b[0])*.5,(a[1]+b[1])*.5]);}return q}
function sample(t){
 if(!Number.isFinite(t))return null;
 if(t<=F[1].t)return approvedFirstLeg(t);
 let a=B,b=F[2],u=Math.max(0,Math.min(1,(t-a.t)/(b.t-a.t)));
 if(u>=1)return F[2];
 let o={};for(const k of Object.keys(a)){let x=a[k],y=b[k];if(Array.isArray(x)&&Array.isArray(x[0])){let n=Math.max(x.length,y.length);x=matchVertices(x,n);y=matchVertices(y,n);o[k]=x.map((p,j)=>p.map((v,l)=>mix(v,y[j][l],u)));}else o[k]=Array.isArray(x)?x.map((v,j)=>mix(v,y[j],u)):mix(x,y,u);}
 return o;
}
function path(p,s=.14){let q=new Path2D();q.moveTo(p[0][0],p[0][1]);for(let i=0;i<p.length;i++){let a=p[(i-1+p.length)%p.length],b=p[i],c=p[(i+1)%p.length],d=p[(i+2)%p.length];q.bezierCurveTo(b[0]+(c[0]-a[0])*s,b[1]+(c[1]-a[1])*s,c[0]-(d[0]-b[0])*s,c[1]-(d[1]-b[1])*s,c[0],c[1]);}q.closePath();return q}
function poly(c,p,col,s=.12){if(typeof col==='string'||col)c.fillStyle=col;c.fill(path(p,s))}
function grad(c,x,y,x1,y1,colors){let g=c.createLinearGradient(x,y,x1,y1);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
function line(c,p,col,w=1){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)c.lineTo(p[i][0],p[i][1]);c.stroke()}
function ellipse(c,x,y,rx,ry,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill()}
function head(c,k){
 const [x,y,r,b]=k.head,w=r-x,h=b-y;
 c.save();try{c.translate(x,y);c.scale(w/110,h/150);
 const skin=grad(c,5,42,100,106,['#aa5d4b','#c18170','#af736a','#a3635a']);
 // Neck under chin; ear with shaded helix, no cartoon outline.
 poly(c,[[16,75],[9,68],[2,74],[4,93],[14,105],[24,97]],'#b65f56');
 poly(c,[[8,74],[15,78],[17,94],[10,91]],'#853b39');
 poly(c,[[90,73],[103,65],[108,79],[102,96],[91,101]],'#ba7466');
 // Natural face contour: broad cheek, narrow jaw, smooth chin. Distinct from hair.
 poly(c,[[14,43],[25,27],[47,25],[75,27],[96,43],[101,66],[99,88],[91,108],[80,125],[65,138],[51,141],[37,134],[24,121],[17,105],[13,88]],skin);
 poly(c,[[17,52],[25,39],[39,44],[31,77],[30,101],[44,128],[51,141],[37,134],[23,118],[15,96]],'rgba(116,51,49,.25)');
 poly(c,[[62,50],[93,44],[96,66],[91,85],[84,105],[73,113],[70,99],[77,82]],'rgba(240,177,149,.11)');
 // Hair has characteristic high combed auburn forelock, not a solid round helmet.
 const hair=path([[12,76],[8,52],[10,31],[20,17],[29,9],[38,5],[54,3],[74,6],[94,16],[102,29],[105,47],[99,75],[93,67],[93,47],[84,38],[67,43],[47,39],[31,36],[22,51],[20,76]],.12);
 c.fillStyle=grad(c,15,7,98,62,['#d8913a','#995016','#613015','#422019']);c.fill(hair);
 c.save();try{c.clip(hair);for(let i=0;i<18;i++){let u=i/17;c.strokeStyle=i<9?'rgba(240,155,63,.23)':'rgba(53,20,9,.28)';c.lineWidth=1.5+u; c.beginPath();c.moveTo(15+u*14,34+u*17);c.bezierCurveTo(32+u*19,7+u*12,67+u*14,6+u*25,98,33+u*31);c.stroke()}}finally{c.restore()}
 // Eyes and brows: understated real proportions, not large pupils.
 const e=k.eyes;
 line(c,[[25,72],[36,69],[46,71]],'#774039',2.4);line(c,[[61,69],[72,68],[82,71]],'#754238',2.4);
 poly(c,[[25,79],[35,76],[45,79],[36,79+3.1*e]],'#b18d83');poly(c,[[61,78],[72,75],[82,78],[71,78+3*e]],'#b78f87');
 line(c,[[25,79],[35,77],[45,79]],'#67463f',1.2);line(c,[[61,78],[72,76],[82,78]],'#61403c',1.2);
 if(e>.4){ellipse(c,36,78.9,1.6,1.8,'#503d33');ellipse(c,72,78.1,1.6,1.8,'#493a35')}
 // Side of nose, tip, nasolabial shade, fine mouth.
 poly(c,[[50,79],[54,84],[51,98],[45,102],[56,106],[60,99]],'rgba(114,59,56,.22)');
 line(c,[[47,102],[53,104],[58,102]],'#965952',1.15);
 poly(c,[[35,115],[45,113],[53,113],[62,112],[71,114],[59,116],[47,117]],'#9f615c');
 line(c,[[36,115],[46,114],[53,115],[63,114],[70,114]],'#794644',1.12);
 line(c,[[45,121],[54,122],[62,120]],'rgba(228,153,135,.44)',1.15);
 }finally{c.restore()}
}
function fist(c,p,side){
 let x=p[0][0],y=p[0][1];poly(c,p,grad(c,x-8,y-4,x+28,y+55,['#c18a79','#b57165','#a25c53','#924c48']),.16);
 const a=p[1],b=p[2],d=p[4],e=p[7];
 // subtle creases around the knuckles/thumb, not glove rings.
 line(c,[[a[0]-3,a[1]+5],[b[0]-2,b[1]+6],[b[0]-4,b[1]+13]],'rgba(119,58,49,.36)',1.25);
 line(c,[[d[0]-4,d[1]-9],[d[0]-9,d[1]-5],[e[0]+10,e[1]-8]],'rgba(112,58,49,.32)',1.2);
}
function drawMic(c,k){
 const x=k.mic[0],y=k.mic[1],w=26,h=49;
 c.fillStyle=grad(c,x-4,y,x+4,y,['#373c39','#d2ceaf','#aba98d','#4c4a43']);c.fillRect(x-4,y+h,8,540-y-h);
 c.fillStyle=grad(c,x-8,y+h,x+8,y+h,['#565750','#e7ddbd','#a3a18b','#484940']);c.fillRect(x-6,y+h,12,47);
 let p=new Path2D();p.roundRect(x-w/2,y,w,h,2.8);
 c.fillStyle=grad(c,x-w/2,y,x+w/2,y,['#b9b6a1','#686a64','#b6b19b','#575a54']);c.fill(p);
 c.save();try{c.clip(p);for(let i=-20;i<35;i+=2.5){line(c,[[x-13,y+i],[x+13,y+i+25]],'rgba(37,40,37,.55)',.55);line(c,[[x+13,y+i],[x-13,y+i+25]],'rgba(216,211,190,.42)',.55)}}finally{c.restore()}
 c.strokeStyle='#a8a895';c.lineWidth=2;c.stroke(p);line(c,[[x-12,y+2],[x+12,y+2]],'#e1d5b9',2);line(c,[[x-12,y+h-2],[x+12,y+h-2]],'#c0bda8',1.7);
}
function draw(c,t){
 if(!Number.isFinite(t)||t<5.279||t>=7.413||H.shot7SourceOff)return false;
 let k=sample(t);c.save();try{c.scale(4/3,4/3);c.beginPath();c.rect(120,0,720,540);c.clip();
 const bx=k.body[0][0],by=k.body[0][1];
 poly(c,k.body,grad(c,bx-140,by,bx+195,540,['#342b28','#181c1c','#161a19','#242729']),.10);
 poly(c,k.trousers,grad(c,bx,450,bx+85,530,['#96938b','#b3ada0','#66625d']));
 poly(c,k.shirt,'#333331');
 c.save();try{c.clip(path(k.shirt,.10));for(let y=212;y<538;y+=9){line(c,[[310,y],[440,y+5],[560,y+15]],'#c8c6ba',3.9);line(c,[[310,y+5],[440,y+10],[560,y+20]],'rgba(32,27,24,.44)',1.2)}}finally{c.restore()}
 poly(c,k.neck,grad(c,bx,by-75,bx+75,by+55,['#8d4440','#bb7a6d','#a85d55']),.14);
 poly(c,k.collar,grad(c,bx,by,bx+90,by+75,['#e0ded2','#bbbcb8','#e0d7c7']),.07);
 poly(c,k.lapL,grad(c,bx-55,by,bx+40,by+250,['#393d35','#202722','#181b19']),.07);
 poly(c,k.lapR,grad(c,bx+45,by,bx+110,by+250,['#282a24','#171917','#2d302a']),.07);
 poly(c,k.left,grad(c,bx-150,by,bx-25,by+150,['#35312b','#1c1d19','#272b25']),.13);
 poly(c,k.right,grad(c,bx+170,by,bx+65,by+140,['#35342e','#1e211f','#191d1a']),.12);
 // Soft folds and seam highlights (no dark cartoon outer stroke).
 line(c,[k.left[2],k.left[3],k.left[4]],'rgba(92,87,71,.28)',2);
 line(c,[k.right[2],k.right[3],k.right[4]],'rgba(83,83,69,.24)',2);
 line(c,[k.lapL[2],k.lapL[3],k.lapL[4]],'rgba(101,100,83,.27)',1.3);
 let buttonX=mix(k.body[8][0],k.shirt[6][0],.47);ellipse(c,buttonX,421,2.7,3.3,'#77705a');ellipse(c,buttonX-2,492,2.8,3.2,'#5f5646');
 fist(c,k.lf,0);fist(c,k.rf,1);head(c,k);drawMic(c,k);
 }finally{c.restore()}return true
}
// Compose into one reusable transient transparent Canvas. The old actor and
// stand are suppressed only after this entire layer successfully composites.
let layer=null,fault=null;
function renderLayer(ctx,t){
 if(H.shot7SourceOff||fault||!Number.isFinite(t)||t<5.279||t>=7.413)return false;
 try{
   if(!layer){layer=typeof OffscreenCanvas==='function'?new OffscreenCanvas(1280,720):root.document.createElement('canvas');layer.width=1280;layer.height=720;}
   const lc=layer.getContext('2d');if(!lc)throw Error('shot7 layer unavailable');
   lc.setTransform(1,0,0,1,0,0);lc.globalAlpha=1;lc.globalCompositeOperation='source-over';lc.clearRect(0,0,1280,720);
   if(!draw(lc,t))return false;
   ctx.drawImage(layer,0,0);return true;
 }catch(e){fault=e&&e.message?e.message:String(e);return false;}
}
H.shot7SourceStage={sample,draw:renderLayer,status:()=>({active:!H.shot7SourceOff&&!fault,fault})};
})(typeof window!=='undefined'?window:globalThis);
