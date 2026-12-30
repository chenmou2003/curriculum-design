/* #52. Three measured 640×360 source poses, actual figure scale. Pure vector
 * reconstructs shirt/black jacket, fist positions, head and microphone. */
(function(root){
'use strict';
const H=root.Heji;if(!H)return;
const F=[
{t:77.446,head:[300,27,65,94],eye:[317,71,340,70],mouth:[319,94,341,95,108],neck:[[310,91],[348,90],[352,117],[340,140],[322,138],[302,117]],
body:[[307,111],[280,123],[268,133],[257,147],[253,171],[250,198],[252,226],[269,242],[267,285],[259,338],[267,360],[396,360],[416,324],[412,283],[411,236],[427,210],[422,168],[416,139],[402,128],[350,109]],
shirt:[[304,125],[316,140],[339,144],[355,120],[349,192],[343,255],[353,360],[310,360],[318,246],[314,190]],
pants:[[315,261],[342,261],[355,360],[303,360]],
left:[[272,132],[258,144],[252,171],[249,190],[243,210],[242,224],[251,239],[263,245],[279,231],[285,212],[278,197],[267,202],[272,169]],
right:[[395,128],[411,136],[421,160],[428,186],[442,202],[447,218],[442,232],[428,241],[415,242],[389,230],[380,216],[392,200],[406,202]],
lf:[[268,195],[274,185],[280,187],[282,200],[287,208],[283,222],[275,234],[265,233],[259,220],[260,208]],
rf:[[370,179],[377,176],[381,181],[382,190],[392,190],[398,199],[402,213],[396,224],[387,224],[372,211]],
lapL:[[308,111],[283,122],[279,165],[287,211],[298,265],[305,330],[310,360],[320,251],[318,145]],
lapR:[[351,109],[395,126],[397,165],[382,219],[369,270],[365,335],[365,360],[342,255],[346,144]],
collar:[[305,115],[307,129],[315,143],[325,138],[336,141],[349,125],[350,109],[355,126],[348,145],[330,145],[305,143]],mic:[325,126,17,29]},
{t:77.846,head:[297,48,64,90],eye:[314,91,338,91],mouth:[315,114,339,114,129],neck:[[307,112],[348,111],[352,138],[337,159],[321,157],[302,138]],
body:[[306,132],[281,143],[267,154],[253,169],[251,191],[247,220],[251,251],[264,276],[266,302],[264,337],[270,360],[394,360],[404,324],[400,292],[397,264],[422,243],[425,208],[426,175],[419,157],[349,134]],
shirt:[[304,145],[316,159],[341,164],[353,141],[345,211],[342,279],[352,360],[309,360],[317,275],[313,210]],
pants:[[315,281],[343,281],[356,360],[306,360]],
left:[[268,153],[256,166],[250,193],[249,218],[247,239],[249,260],[259,274],[269,277],[279,265],[279,245],[271,227],[261,233],[267,189]],
right:[[404,150],[418,157],[425,177],[430,203],[427,223],[423,241],[414,256],[403,266],[388,263],[372,252],[365,234],[377,217],[400,222]],
lf:[[257,225],[261,218],[266,224],[267,235],[276,243],[278,253],[273,263],[263,268],[251,258],[247,244]],
rf:[[352,208],[359,204],[363,208],[365,218],[372,217],[377,223],[377,238],[371,247],[359,248],[348,235]],
lapL:[[305,133],[282,143],[282,184],[287,232],[298,278],[306,337],[313,360],[320,282],[316,165]],
lapR:[[350,133],[397,147],[398,192],[383,239],[369,290],[370,345],[371,360],[344,280],[346,163]],
collar:[[304,137],[306,151],[315,163],[325,157],[336,164],[349,146],[350,133],[353,150],[348,170],[330,165],[305,163]],mic:[322,125,18,30]},
{t:78.246,head:[298,54,64,89],eye:[314,98,338,97],mouth:[315,120,341,119,135],neck:[[307,120],[348,119],[351,145],[337,167],[320,165],[302,146]],
body:[[306,139],[282,150],[267,160],[253,177],[250,199],[247,225],[251,260],[268,284],[267,313],[264,344],[271,360],[395,360],[404,337],[400,309],[400,282],[422,261],[425,224],[425,190],[416,162],[350,141]],
shirt:[[305,153],[316,167],[341,170],[353,147],[345,226],[342,285],[352,360],[309,360],[316,280],[313,222]],
pants:[[314,285],[343,286],[356,360],[304,360]],
left:[[269,159],[257,173],[249,202],[247,219],[246,241],[249,260],[263,277],[273,285],[286,275],[293,257],[286,246],[273,248],[269,201]],
right:[[403,157],[417,167],[423,187],[426,210],[425,232],[420,254],[416,273],[407,287],[395,292],[386,282],[385,267],[395,247],[404,245]],
lf:[[272,246],[280,245],[286,239],[291,247],[294,257],[292,270],[285,282],[276,286],[265,279],[264,265]],
rf:[[399,242],[405,233],[410,237],[413,246],[420,253],[423,266],[416,278],[405,281],[393,275],[389,261]],
lapL:[[305,140],[282,151],[282,190],[287,238],[298,286],[307,343],[313,360],[319,283],[316,171]],
lapR:[[350,140],[395,154],[397,202],[381,248],[370,299],[371,350],[371,360],[344,288],[347,170]],
collar:[[305,145],[307,158],[315,170],[325,164],[336,172],[348,153],[350,140],[354,158],[348,176],[330,173],[305,171]],mic:[321,126,18,29]}
];
const mix=(a,b,u)=>a+(b-a)*u;
function sample(t){if(!Number.isFinite(t))return null;let i=t<=F[1].t?0:1,a=F[i],b=F[i+1],u=Math.max(0,Math.min(1,(t-a.t)/(b.t-a.t)));let o={};const m=(x,y)=>Array.isArray(x)?x.map((v,j)=>m(v,y[j])):mix(x,y,u);for(const k in a)o[k]=m(a[k],b[k]);return o;}
function path(p,s=.12){let q=new Path2D();q.moveTo(...p[0]);for(let i=0;i<p.length;i++){let a=p[(i+p.length-1)%p.length],b=p[i],c=p[(i+1)%p.length],d=p[(i+2)%p.length];q.bezierCurveTo(b[0]+(c[0]-a[0])*s,b[1]+(c[1]-a[1])*s,c[0]-(d[0]-b[0])*s,c[1]-(d[1]-b[1])*s,c[0],c[1])}q.closePath();return q}
function fill(c,p,col,s=.12){c.fillStyle=col;c.fill(path(p,s))}
function grad(c,x,y,x1,y1,col){let g=c.createLinearGradient(x,y,x1,y1);col.forEach((v,i)=>g.addColorStop(i/(col.length-1),v));return g}
function line(c,p,col,w=1){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(...p[0]);for(let i=1;i<p.length;i++)c.lineTo(...p[i]);c.stroke()}
function curve(c,p,col,w=1){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(...p[0]);c.bezierCurveTo(...p[1],...p[2],...p[3]);c.stroke()}
function ellipse(c,x,y,rx,ry,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill()}
function rng(v){let x=Math.sin(v*127.1+53.72)*43758.5453;return x-Math.floor(x)}
function drawMic(c,k){const [x,y,w,h]=k.mic;
 c.fillStyle=grad(c,x-3,y,x+3,y,['#555956','#c8beaa','#83877c','#5f6059']);c.fillRect(x-2,y+h,4,360-y-h);
 c.fillStyle='#bfb9a2';c.fillRect(x-3,y+h-2,6,13);
 let p=new Path2D();p.roundRect(x-w/2,y,w,h,1.4);c.fillStyle=grad(c,x-w/2,y,x+w/2,y,['#c0b7a3','#626968','#93948c','#777f7a']);c.fill(p);
 c.save();try{c.clip(p);for(let j=-20;j<50;j+=2.3){line(c,[[x-w/2,y+j],[x+w/2,y+j+16]],'rgba(35,45,42,.63)',.45);line(c,[[x+w/2,y+j],[x-w/2,y+j+16]],'rgba(226,216,188,.50)',.45)}}finally{c.restore()}
 c.strokeStyle='#b7b9aa';c.lineWidth=1.25;c.stroke(p);
}
function head(c,k){let [x,y,w,h]=k.head;
 const skin=grad(c,x,y,x+w,y+h,['#ad6351','#c28b72','#b57565','#a26761']);
 fill(c,[[x+w*.09,y+h*.49],[x,y+h*.50],[x+w*.02,y+h*.65],[x+w*.14,y+h*.75],[x+w*.23,y+h*.60]],'#b66c5c');
 fill(c,[[x+w*.89,y+h*.48],[x+w*.99,y+h*.48],[x+w,y+h*.61],[x+w*.88,y+h*.69]],'#ac6b5f');
 fill(c,[[x+w*.15,y+h*.23],[x+w*.28,y+h*.16],[x+w*.55,y+h*.15],[x+w*.78,y+h*.19],[x+w*.90,y+h*.36],[x+w*.87,y+h*.63],[x+w*.76,y+h*.80],[x+w*.57,y+h*.93],[x+w*.40,y+h*.96],[x+w*.27,y+h*.84],[x+w*.16,y+h*.69],[x+w*.11,y+h*.47]],skin,.15);
 let hair=path([[x+w*.12,y+h*.52],[x+w*.02,y+h*.29],[x+w*.10,y+h*.14],[x+w*.24,y+h*.04],[x+w*.43,y],[x+w*.67,y+h*.01],[x+w*.88,y+h*.09],[x+w*.98,y+h*.23],[x+w*.92,y+h*.49],[x+w*.85,y+h*.41],[x+w*.82,y+h*.27],[x+w*.59,y+h*.25],[x+w*.35,y+h*.24],[x+w*.20,y+h*.30]],.11);
 c.fillStyle=grad(c,x,y,x+w,y+h*.4,['#b7792c','#8b4b1a','#513322','#39261c']);c.fill(hair);
 c.save();try{c.clip(hair);for(let i=0;i<12;i++){let u=i/11,v=rng(i);curve(c,[[x+w*.11,y+h*(.26+u*.12)],[x+w*(.18+u*.20),y+h*(.01+v*.08)],[x+w*(.6+u*.12),y+h*u*.18],[x+w*.94,y+h*(.17+u*.19)]],i%3?'rgba(149,103,50,.23)':'rgba(229,159,63,.33)',1.1+v*1.3)}}finally{c.restore()}
 const [e1x,e1y,e2x,e2y]=k.eye;
 for(let i=0;i<2;i++){let ex=i?e2x:e1x,ey=i?e2y:e1y;
 curve(c,[[ex-7,ey-7],[ex-4,ey-10],[ex+4,ey-10],[ex+7,ey-6]],'#865044',1.8);
 curve(c,[[ex-7,ey],[ex-4,ey-1],[ex+4,ey-1],[ex+6,ey+1]],'#714b40',1.05);}
 let nx=(e1x+e2x)/2,ny=(e1y+e2y)/2+15;
 fill(c,[[nx-2,ny-13],[nx-4,ny-4],[nx-7,ny],[nx-2,ny+3],[nx+5,ny+2],[nx+4,ny-5]],'rgba(121,58,49,.23)',.16);
 line(c,[[nx-5,ny+1],[nx,ny+3],[nx+4,ny+1]],'#96564e',.9);
 let [ml,my,mr,mry,mb]=k.mouth,mx=(ml+mr)/2;
 let p=path([[ml,my],[mx-3,my-2],[mx+4,mry-2],[mr,mry],[mx+6,mb-4],[mx,mb],[mx-6,mb-5]],.15);c.fillStyle='#713641';c.fill(p);c.save();try{c.clip(p);c.fillStyle='#d7c0aa';c.fillRect(ml+3,my+2,mr-ml-6,3.7)}finally{c.restore()}
}
function fist(c,p){let x=p[0][0],y=p[0][1];fill(c,p,grad(c,x,y,x+21,y+32,['#c68e76','#b76f60','#a85c54','#93504b']),.16);line(c,[[p[1][0],p[1][1]+5],[p[2][0],p[2][1]+6],[p[3][0]-2,p[3][1]+3]],'rgba(117,55,48,.36)',.85)}
function draw(c,t){if(!Number.isFinite(t)||t<77.313||t>=78.379||H.shot52SourceOff)return false;let k=sample(t);c.save();try{c.scale(2,2);c.beginPath();c.rect(80,0,480,360);c.clip();
 const [x,y,w,h]=k.head;
 fill(c,k.body,grad(c,250,125,427,360,['#352c29','#202521','#181b1a','#2f302b']),.11);
 fill(c,k.pants,grad(c,311,264,355,360,['#a6a19a','#bcb5a8','#8f8881']),.07);
 fill(c,k.shirt,'#222620');c.save();try{c.clip(path(k.shirt,.10));for(let j=120;j<360;j+=6){line(c,[[291,j],[355,j+4]],'#d2c9b7',2.8)}}finally{c.restore()}
 fill(c,k.neck,grad(c,x,y+h*.6,x+w,y+h+40,['#ba7865','#a96055','#b67966']),.13);
 fill(c,k.collar,grad(c,x,y+h,x+w,y+h+50,['#dfdbd0','#c5c5be','#f0e8d9']),.07);
 fill(c,k.lapL,grad(c,270,130,325,340,['#383831','#252a25','#161c17']),.08);
 fill(c,k.lapR,grad(c,400,130,345,340,['#302e27','#222621','#1d211d']),.08);
 fill(c,k.left,grad(c,242,150,296,270,['#302b27','#252923','#191d18']),.12);
 fill(c,k.right,grad(c,410,160,364,260,['#30312b','#1e241e','#252821']),.12);
 line(c,[k.left[2],k.left[3],k.left[4]],'rgba(105,96,77,.24)',1.6);
 line(c,[k.right[2],k.right[3],k.right[4]],'rgba(115,108,83,.20)',1.3);
 ellipse(c,k.body[12][0]-14,243,2.1,2.1,'#77664b');ellipse(c,k.body[12][0]-20,287,2.1,2.1,'#79664c');
 head(c,k);drawMic(c,k);fist(c,k.lf);fist(c,k.rf);
 }finally{c.restore()}return true}
// New actor+mic layer commits only when fully complete; old stays on fault.
let layer=null,fault=null;
function renderLayer(ctx,t){
 if(H.shot52SourceOff||fault||!Number.isFinite(t)||t<77.313||t>=78.379)return false;
 try{if(!layer){layer=typeof OffscreenCanvas==='function'?new OffscreenCanvas(1280,720):root.document.createElement('canvas');layer.width=1280;layer.height=720;}
 const lc=layer.getContext('2d');if(!lc)throw Error('shot52 layer unavailable');
 lc.setTransform(1,0,0,1,0,0);lc.globalAlpha=1;lc.globalCompositeOperation='source-over';lc.clearRect(0,0,1280,720);
 if(!draw(lc,t))return false;ctx.drawImage(layer,0,0);return true;
 }catch(e){fault=e&&e.message?e.message:String(e);return false}
}
H.shot52SourceStage={sample,draw:renderLayer,status:()=>({active:!H.shot52SourceOff&&!fault,fault})};
})(typeof window!=='undefined'?window:globalThis);
