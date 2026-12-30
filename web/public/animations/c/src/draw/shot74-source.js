/* #74 extreme crop only: actual measured dark garment, blurred skin/fabric
 * patches and lavender window. No extrapolated full face, limbs or body. */
(function(root){
'use strict';
const H=root.Heji;if(!H)return;
const F=[
{t:106.713,body:[[145,-5],[480,-5],[478,47],[490,100],[487,151],[475,198],[487,240],[496,288],[495,360],[119,360],[133,300],[148,247],[178,189],[162,163],[158,112],[156,45]],
waist:[[159,143],[246,147],[348,141],[472,135],[489,168],[473,203],[370,190],[265,193],[175,193],[161,177]],
right:[[475,-5],[506,-5],[530,15],[544,45],[548,94],[527,141],[501,167],[473,185],[468,150],[479,90]],
left:[[98,-5],[120,-5],[112,30],[100,54],[83,80],[80,61],[80,22]],
cloth:[[478,138],[514,107],[556,142],[560,220],[560,360],[493,360],[482,290],[489,221]],clothV:.12,
shoulder:[[472,134],[487,139],[493,166],[487,196],[470,214],[463,195],[463,165]],shoulderV:.25,
hair:[[141,-10],[187,-10],[210,-3],[200,7],[178,13],[150,11],[109,4],[92,-7]],hairV:0,
neck:[[255,-20],[337,-20],[349,-5],[340,9],[318,16],[286,13],[251,7],[242,-7]],neckV:0,
folds:[[[159,89],[217,104],[298,100],[410,93]],[[166,138],[257,157],[368,158],[472,141]],[[178,184],[277,178],[375,174],[470,187]],[[151,246],[230,236],[322,245],[487,228]]],blur:2.4},
{t:107.013,body:[[113,-5],[399,-5],[410,48],[421,112],[401,152],[390,191],[387,239],[385,285],[381,360],[125,360],[126,321],[100,306],[112,288],[96,275],[116,245],[108,181]],
waist:[[111,177],[188,179],[297,180],[396,172],[386,209],[388,238],[294,225],[215,233],[117,222],[107,207]],
right:[[382,-5],[469,-5],[508,37],[531,63],[554,101],[560,150],[558,207],[530,185],[477,125],[423,153]],
left:[[89,-5],[116,-5],[118,32],[108,58],[91,94],[80,89],[80,32]],
cloth:[[465,113],[490,132],[556,206],[560,248],[560,360],[387,360],[397,282],[423,211]],clothV:.82,
shoulder:[[399,66],[417,78],[431,106],[423,146],[409,161],[396,143],[392,99]],shoulderV:.22,
hair:[[120,-10],[163,-10],[195,-3],[187,8],[152,11],[129,9],[102,4],[85,-7]],hairV:0,
neck:[[250,-22],[340,-20],[349,-2],[346,9],[318,18],[286,15],[250,9],[239,-4]],neckV:0,
folds:[[[103,104],[194,91],[282,102],[431,100]],[[111,177],[203,190],[291,189],[393,176]],[[107,219],[179,213],[288,211],[386,223]],[[125,284],[193,275],[275,282],[383,267]]],blur:2.6},
{t:107.379,body:[[211,113],[253,113],[295,111],[329,115],[344,152],[364,194],[379,236],[410,314],[423,360],[144,360],[138,311],[154,270],[164,225],[178,176],[187,142],[198,126]],
waist:[[177,224],[235,226],[296,225],[372,230],[384,258],[386,291],[302,279],[225,281],[155,291],[158,257]],
right:[[224,194],[273,178],[315,184],[348,192],[362,219],[372,265],[365,317],[348,359],[258,360],[222,292]],
left:[[80,235],[105,245],[136,247],[171,229],[161,270],[135,308],[93,323]],
cloth:[[432,124],[477,135],[545,164],[560,224],[560,360],[437,360],[416,304],[413,211]],clothV:0,
shoulder:[[232,195],[268,177],[316,181],[345,200],[368,259],[360,310],[326,360]],shoulderV:1,
hair:[[81,-5],[222,-5],[238,12],[229,37],[206,56],[171,73],[119,67],[80,43]],hairV:1,
neck:[[221,-5],[356,-5],[354,24],[337,44],[312,65],[316,116],[268,111],[224,51]],neckV:1,
folds:[[[197,143],[231,148],[283,134],[331,144]],[[177,224],[225,235],[289,235],[372,233]],[[159,270],[227,262],[297,266],[384,268]],[[145,325],[217,315],[320,303],[405,317]]],blur:2.1}
];
const mix=(a,b,u)=>a+(b-a)*u;
function sample(t){if(!Number.isFinite(t))return null;let i=t<=F[1].t?0:1,a=F[i],b=F[i+1],u=Math.max(0,Math.min(1,(t-a.t)/(b.t-a.t)));let o={};const m=(x,y)=>Array.isArray(x)?x.map((v,j)=>m(v,y[j])):mix(x,y,u);for(const k in a)o[k]=m(a[k],b[k]);return o}
function path(p,s=.13){let q=new Path2D();q.moveTo(...p[0]);for(let i=0;i<p.length;i++){let a=p[(i+p.length-1)%p.length],b=p[i],c=p[(i+1)%p.length],d=p[(i+2)%p.length];q.bezierCurveTo(b[0]+(c[0]-a[0])*s,b[1]+(c[1]-a[1])*s,c[0]-(d[0]-b[0])*s,c[1]-(d[1]-b[1])*s,c[0],c[1])}q.closePath();return q}
function fill(c,p,col,s=.13){c.fillStyle=col;c.fill(path(p,s))}
function grad(c,x,y,x1,y1,col){let g=c.createLinearGradient(x,y,x1,y1);col.forEach((v,i)=>g.addColorStop(i/(col.length-1),v));return g}
function line(c,p,col,w=1){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(...p[0]);c.bezierCurveTo(...p[1],...p[2],...p[3]);c.stroke()}
function window(c){
 c.fillStyle=grad(c,80,0,560,360,['#bb9ec5','#d4b3df','#c8a7d4','#aa94c2']);c.fillRect(80,0,480,360);
 c.save();try{if('filter'in c)c.filter='blur(1.8px)';
 // Lavender Gothic window branches. Behind actor, visible only in cropped gaps.
 for(let i=0;i<5;i++){let x=84+i*110;c.fillStyle='rgba(132,110,162,.30)';c.fillRect(x,0,6,360);
 for(let y=-30;y<360;y+=64){let p=[[x+4,y+26],[x+22,y+7],[x+44,y-6],[x+56,y+31],[x+67,y-2],[x+91,y+7],[x+109,y+26],[x+94,y+54],[x+70,y+46],[x+56,y+70],[x+42,y+46],[x+17,y+54]];
 c.strokeStyle='rgba(125,105,155,.23)';c.lineWidth=6;c.stroke(path(p,.18));
 }}
 for(let y=12;y<360;y+=42){c.fillStyle='rgba(147,122,172,.15)';c.fillRect(80,y,480,3)}
 }finally{c.restore()}
}
function draw(c,t){
 if(!Number.isFinite(t)||t<106.546||t>=107.513||H.shot74SourceOff)return false;let k=sample(t);c.save();try{c.fillStyle='#000';c.fillRect(0,0,1280,720);c.scale(2,2);c.beginPath();c.rect(80,0,480,360);c.clip();window(c);
 c.save();try{if('filter'in c)c.filter='blur('+k.blur+'px)';
 // Partial skin on edges is intentionally not extended into a guessed head or limb.
 const skin=grad(c,450,0,270,350,['#88594e','#8c514a','#a66c63','#794a43']);
 if(k.neckV>.01){c.save();try{c.globalAlpha*=k.neckV;fill(c,k.neck,grad(c,236,-8,342,110,['#a17a69','#b47e75','#a06a62','#78514a']));
 // only the visible lower jaw beyond the top crop and neck, no eyes/mouth drawn.
 line(c,[[272,27],[290,48],[316,60],[337,44]],'rgba(108,61,55,.32)',4.6);
 }finally{c.restore()}}
 if(k.hairV>.01){c.save();try{c.globalAlpha*=k.hairV;fill(c,k.hair,grad(c,80,3,232,70,['#857763','#a19276','#6a6258']));for(let i=0;i<12;i++){let y=i*4-12;line(c,[[81,y],[119,y+12],[183,y+27],[220-i,y+37]],i%2?'rgba(191,170,135,.25)':'rgba(82,73,61,.22)',2.8)} }finally{c.restore()}}
 fill(c,k.left,skin,.1);fill(c,k.right,skin,.15);
 // Deep dark fabric with gentle blue/green volume, not an abstract block.
 let p=path(k.body,.15),g=grad(c,130,0,495,360,['#0c171e','#081820','#17242d','#0e1b24','#182935']);
 c.fillStyle=g;c.fill(p);
 c.save();try{c.clip(p);
 c.fillStyle=grad(c,170,0,440,360,['rgba(0,0,0,.17)','rgba(22,50,60,.16)','rgba(28,43,54,.025)','rgba(0,0,0,.19)']);c.fillRect(80,0,480,360);
 fill(c,k.waist,grad(c,130,140,480,205,['rgba(3,11,15,.33)','rgba(13,26,32,.25)','rgba(6,12,19,.36)']),.14);
 for(let i=0;i<k.folds.length;i++){let q=k.folds[i];line(c,q,'rgba(2,9,15,.20)',5);let p2=q.map(v=>[v[0],v[1]-3]);line(c,p2,'rgba(43,62,72,.15)',2.4)}
 }finally{c.restore()}
 if(k.clothV>.02){c.save();try{c.globalAlpha*=k.clothV;fill(c,k.cloth,grad(c,415,125,560,360,['#d8c0d4','#e6cedf','#c1a9cd','#d9c0dd']));line(c,[[468,140],[430,230],[468,270],[453,357]],'rgba(245,221,236,.34)',5.5);line(c,[[516,177],[487,230],[513,272],[500,358]],'rgba(158,132,171,.23)',5)}finally{c.restore()}}
 if(k.shoulderV>.02){c.save();try{c.globalAlpha*=k.shoulderV;fill(c,k.shoulder,grad(c,240,180,367,350,['#a26c61','#9f6256','#8a5047','#7a4541']),.15)}finally{c.restore()}}
 }finally{c.restore()}
 }finally{c.restore()}return true
}
// Replace on complete composition only; original whole scene is available.
let layer=null,fault=null;
function renderLayer(ctx,t){
 if(H.shot74SourceOff||fault||!Number.isFinite(t)||t<106.546||t>=107.513)return false;
 try{if(!layer){layer=typeof OffscreenCanvas==='function'?new OffscreenCanvas(1280,720):root.document.createElement('canvas');layer.width=1280;layer.height=720;}
 const lc=layer.getContext('2d');if(!lc)throw Error('shot74 layer unavailable');
 lc.setTransform(1,0,0,1,0,0);lc.globalAlpha=1;lc.globalCompositeOperation='source-over';lc.clearRect(0,0,1280,720);
 if(!draw(lc,t))return false;ctx.save();try{ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.drawImage(layer,0,0);}finally{ctx.restore()}
 return true;}catch(e){fault=e&&e.message?e.message:String(e);return false}
}
H.shot74SourceStage={sample,draw:renderLayer,status:()=>({active:!H.shot74SourceOff&&!fault,fault})};
})(typeof window!=='undefined'?window:globalThis);
