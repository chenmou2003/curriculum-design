/* #50 local three source geometry anchors (640×360 including black bars).
 * Source actor and foreground occlusion built in same space, scale ×2 once.
 * Manual contour supplement to WorkBuddy measured points, no frame images. */
(function(root){
'use strict';
const H=root.Heji;if(!H)return;
const F=[
{t:74.779,head:[210,78,75,87],turn:.77,
body:[[217,154],[193,158],[160,159],[149,168],[141,213],[145,258],[149,294],[176,306],[246,311],[269,299],[286,258],[300,213],[286,185],[263,168],[255,153]],
left:[[162,163],[143,175],[123,200],[112,245],[95,280],[80,296],[80,323],[108,322],[133,293],[148,253],[166,215]],
right:[[273,186],[291,194],[304,217],[320,253],[339,284],[350,303],[350,325],[326,334],[304,309],[282,276],[272,239]],
lh:[[83,303],[95,298],[107,302],[112,315],[105,326],[92,330],[80,324]],
rh:[[335,299],[350,305],[364,316],[370,326],[364,339],[349,343],[336,332],[331,320]],
legs:[[153,293],[190,296],[242,306],[269,296],[280,331],[273,360],[146,360],[137,337]],
strapL:[[207,159],[190,192],[181,230],[177,294]],strapR:[[271,182],[274,216],[261,258],[246,305]],
collar:[[217,152],[216,174],[232,203],[244,185],[261,164],[270,177],[250,215],[230,204],[210,176]],
candles:[[126,179,22,139,1],[246,169,21,150,0],[336,166,21,154,0]],fan:[68,178,100,144,0],cloth:[[350,311],[364,310],[385,322],[382,345],[361,356],[346,338]],clothV:0,bar:[162,157,313,346],glass:[520,333]},
{t:75.446,head:[263,94,70,88],turn:.72,
body:[[267,163],[244,165],[223,172],[211,190],[204,231],[211,274],[223,305],[245,319],[311,323],[345,311],[359,276],[349,228],[334,198],[313,178],[302,174]],
left:[[226,173],[210,187],[197,213],[187,247],[173,261],[169,288],[179,309],[196,312],[202,287],[197,267],[223,222]],
right:[[326,192],[341,202],[352,219],[367,245],[383,268],[400,283],[414,286],[417,309],[399,322],[373,313],[348,279]],
lh:[[174,266],[190,259],[198,268],[198,284],[194,302],[180,312],[167,292]],
rh:[[407,278],[424,268],[438,261],[451,272],[454,289],[445,308],[424,316],[410,303]],
legs:[[223,303],[264,307],[307,310],[347,305],[362,335],[352,360],[211,360],[202,335]],
strapL:[[260,170],[244,199],[236,245],[234,313]],strapR:[[320,184],[319,224],[307,269],[302,311]],
collar:[[267,169],[269,190],[283,213],[296,196],[311,180],[325,198],[300,223],[281,219],[263,192]],
candles:[[135,172,20,147,1],[245,168,22,151,1],[336,166,21,154,0]],fan:[66,180,100,144,0],cloth:[[414,267],[435,242],[454,245],[465,273],[452,309],[416,326]],clothV:1,bar:[153,137,315,345],glass:[539,322]},
{t:76.146,head:[219,91,79,82],turn:1,
body:[[238,167],[220,174],[217,196],[218,226],[233,263],[239,293],[249,310],[276,320],[306,310],[314,289],[315,254],[303,209],[292,190],[269,172],[260,161]],
left:[[234,173],[218,189],[212,214],[213,244],[211,263],[206,280],[210,299],[229,304],[238,281],[238,259],[248,213]],
right:[[286,185],[304,195],[321,214],[343,226],[366,231],[385,237],[397,251],[394,276],[371,277],[345,266],[315,256]],
lh:[[205,272],[219,267],[231,278],[231,291],[225,302],[217,307],[202,295]],
rh:[[362,224],[379,225],[391,231],[409,247],[418,265],[407,282],[389,274],[371,259]],
legs:[[233,292],[256,302],[277,301],[305,288],[316,330],[305,360],[236,360],[221,339]],
strapL:[[233,181],[225,215],[227,255],[231,292]],strapR:[[270,179],[283,209],[287,251],[291,300]],
collar:[[238,163],[244,179],[258,194],[270,184],[283,181],[291,200],[273,208],[256,204],[237,184]],
candles:[[247,167,21,151,1],[336,165,20,153,1],[430,169,20,147,0]],fan:[61,223,105,142,1],cloth:[[355,224],[382,230],[403,242],[432,267],[427,307],[383,288]],clothV:.46,bar:[154,139,304,349],glass:[493,329]}
];
const mix=(a,b,u)=>a+(b-a)*u;
function sample(t){if(!Number.isFinite(t))return null;let i=t<=F[1].t?0:1,a=F[i],b=F[i+1],u=Math.max(0,Math.min(1,(t-a.t)/(b.t-a.t)));let o={};function m(x,y){return Array.isArray(x)?x.map((v,i)=>m(v,y[i])):mix(x,y,u)}
 for(const k in a)o[k]=m(a[k],b[k]);return o}
function path(p,s=.12){let q=new Path2D();q.moveTo(...p[0]);for(let i=0;i<p.length;i++){let a=p[(i+p.length-1)%p.length],b=p[i],c=p[(i+1)%p.length],d=p[(i+2)%p.length];q.bezierCurveTo(b[0]+(c[0]-a[0])*s,b[1]+(c[1]-a[1])*s,c[0]-(d[0]-b[0])*s,c[1]-(d[1]-b[1])*s,c[0],c[1])}q.closePath();return q}
function fill(c,p,col,s=.12){c.fillStyle=col;c.fill(path(p,s))}
function grad(c,x,y,x1,y1,col){let g=c.createLinearGradient(x,y,x1,y1);col.forEach((v,i)=>g.addColorStop(i/(col.length-1),v));return g}
function line(c,p,col,w=1){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(...p[0]);for(let i=1;i<p.length;i++)c.lineTo(...p[i]);c.stroke()}
function ellipse(c,x,y,rx,ry,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill()}
function glass(c,x,y,w,h){const p=path([[x-w/2,y-h],[x+w/2,y-h],[x+w*.40,y],[x-w*.45,y]],.08);c.fillStyle='rgba(219,226,218,.16)';c.fill(p);c.strokeStyle='rgba(231,233,222,.55)';c.lineWidth=.8;c.stroke(p);line(c,[[x-w/2,y-h],[x+w/2,y-h]],'rgba(235,235,220,.80)',1.1);line(c,[[x-w*.3,y-h+2],[x-w*.2,y-3]],'rgba(246,242,226,.30)',.8)}
function background(c,k){
 const [left,right]=k.bar;
 c.fillStyle=grad(c,80,0,560,160,['#3b2520','#412e25','#281c18','#4b3428']);c.fillRect(80,0,480,360);
 for(let i=0;i<9;i++){let yy=19+i*15;c.fillStyle='rgba(20,13,10,.30)';c.fillRect(80,yy,480,4);line(c,[[80,yy-1],[560,yy+2]],'rgba(148,121,94,.17)',1.5)}
 let y=left-90;line(c,[[80,y],[314,y+3]],'#ad7861',4.0);
 for(let i=0;i<8;i++)glass(c,84+i*7,y-2,8,12+i%3*7);
 for(let i=0;i<11;i++)glass(c,184+i*8,y-1,11,16+(i%3)*5);
 fill(c,[[80,left],[560,right],[560,360],[80,360]],grad(c,80,left,560,360,['#b5afba','#aaa2aa','#a6a4a8','#81828b']),.015);
}
function face(c,k){
 let [x,y,w,h]=k.head,profile=k.turn;
 const skin=grad(c,x,y,x+w,y+h,['#7b4b3b','#b77a62','#9d634e','#784435']);
 let p=[[x+w*.08,y+h*.24],[x+w*.18,y+h*.07],[x+w*.49,y],[x+w*.75,y+h*.07],[x+w*.87,y+h*.21],[x+w*.86,y+h*.38],[x+w*.97,y+h*.53],[x+w,y+h*.60],[x+w*.88,y+h*.66],[x+w*.93,y+h*.71],[x+w*.86,y+h*.81],[x+w*.66,y+h*.92],[x+w*.47,y+h*.98],[x+w*.22,y+h*.85],[x+w*.08,y+h*.62]];
 fill(c,p,skin,.10);
 fill(c,[[x+w*.08,y+h*.53],[x+w*.02,y+h*.29],[x+w*.09,y+h*.13],[x+w*.26,y+h*.03],[x+w*.56,y],[x+w*.78,y+h*.07],[x+w*.87,y+h*.20],[x+w*.79,y+h*.17],[x+w*.55,y+h*.18],[x+w*.33,y+h*.25],[x+w*.30,y+h*.57]],'#2c2523',.13);
 fill(c,[[x+w*.25,y+h*.42],[x+w*.36,y+h*.40],[x+w*.42,y+h*.50],[x+w*.36,y+h*.61],[x+w*.27,y+h*.56]],'#a56c54',.16);
 line(c,[[x+w*.32,y+h*.45],[x+w*.36,y+h*.49],[x+w*.32,y+h*.55]],'#76483b',1.0);
 line(c,[[x+w*.62,y+h*.36],[x+w*.72,y+h*.34],[x+w*.83,y+h*.39]],'#674439',1.7);
 line(c,[[x+w*.64,y+h*.44],[x+w*.72,y+h*.42],[x+w*.81,y+h*.45]],'#54372e',1.25);
 ellipse(c,x+w*.75,y+h*.44,1.4,1.3,'#372d29');
 line(c,[[x+w*.90,y+h*.58],[x+w*.81,y+h*.61]],'rgba(104,53,47,.73)',1.2);
 fill(c,[[x+w*.69,y+h*.73],[x+w*.80,y+h*.70],[x+w*.90,y+h*.72],[x+w*.85,y+h*.77],[x+w*.74,y+h*.77]],'#8e5046',.07);
 line(c,[[x+w*.71,y+h*.74],[x+w*.80,y+h*.74],[x+w*.87,y+h*.73]],'#61382e',1.1);
}
function actor(c,k){
 let [x,y,w,h]=k.head,col=grad(c,x,y,x+w,y+h,['#87543f','#b87e60','#a1664e','#81513f']);
 fill(c,k.legs,grad(c,140,286,350,360,['#292b2a','#151719','#292a29']),.13);
 const shirt=grad(c,160,160,380,340,['#efe2e6','#d9c9dd','#f3e9eb','#c4b6ce']);
 fill(c,k.body,shirt,.09);fill(c,k.left,shirt,.13);fill(c,k.right,shirt,.13);
 fill(c,[[x+w*.27,y+h*.77],[x+w*.73,y+h*.79],[x+w*.61,y+h*1.15],[x+w*.45,y+h*1.48],[x+w*.26,y+h*1.11]],col,.1);
 fill(c,k.collar,grad(c,x,y+h,x+w,y+h+70,['#f2e7ea','#d9ccd9','#f8eaf0']),.05);
 line(c,k.strapL,'#b52032',5.9);line(c,k.strapR,'#c42a38',5.9);
 line(c,k.strapL,'rgba(242,80,82,.40)',1.1);line(c,k.strapR,'rgba(250,96,88,.48)',1.1);
 fill(c,k.lh,col,.12);fill(c,k.rh,col,.12);
 if(k.clothV>.04){c.save();try{c.globalAlpha*=k.clothV;fill(c,k.cloth,grad(c,340,235,433,326,['#fff5f4','#eadbea','#d7c9de','#f3e8f0']),.15)}finally{c.restore()}}
 face(c,k);
}
function prop(c,k){
 // Foreground spherical chrome fan is actually seen covering torso left at 76.146.
 let [x,y,rx,ry,v]=k.fan;
 if(v>.01){c.save();try{c.globalAlpha*=v;
 const g=grad(c,x-rx,y-ry,x+rx,y+ry,['#fbf5fa','#b9c4ec','#d8ddfa','#8097d7','#cad3f4']);
 ellipse(c,x,y,rx,ry,'rgba(215,228,250,.54)');
 c.strokeStyle=g;c.lineWidth=5;c.beginPath();c.ellipse(x,y,rx,ry,0,0,6.283185);c.stroke();
 c.save();try{c.beginPath();c.ellipse(x,y,rx,ry,0,0,6.283185);c.clip();
 for(let i=0;i<5;i++){let a=i*6.283185/5+.4;c.save();try{c.translate(x,y);c.rotate(a);fill(c,[[0,0],[9,-16],[rx*.73,-24],[rx*.82,0],[rx*.62,25],[13,16]],grad(c,0,0,rx,20,['rgba(188,194,221,.15)','rgba(227,232,247,.44)','rgba(123,141,195,.48)']));}finally{c.restore()}}
 for(let i=0;i<15;i++){let a=i*6.283185/15;line(c,[[x,y],[x+rx*Math.cos(a),y+ry*Math.sin(a)]],'rgba(236,239,252,.41)',.68)}
 }finally{c.restore()}ellipse(c,x,y,11,11,'#b4b9cb');
 }finally{c.restore()}}
 // Deep red columns/candles and brass pedestal always in front of actor.
 for(let q of k.candles){let [x,y,w,h,v]=q;if(v<.015)continue;c.save();try{c.globalAlpha*=v;
 const g=grad(c,x-w/2,0,x+w/2,0,['#3c1118','#741c25','#681b21','#31100f']);
 c.fillStyle=g;c.fillRect(x-w/2,y,w,h);ellipse(c,x,y,w/2,2.9,'#75323a');line(c,[[x-w/2+3,y+3],[x-w/2+3,y+h-3]],'rgba(191,94,88,.26)',1.5);
 const base=grad(c,x-18,y+h,x+18,360,['#966339','#f1cb7e','#b18145','#71421d']);
 fill(c,[[x-w/2,y+h],[x+w/2,y+h],[x+w*.43,y+h+10],[x+14,y+h+20],[x+20,y+h+26],[x-20,y+h+26],[x-14,y+h+20],[x-w*.43,y+h+10]],base,.08);
 ellipse(c,x,y+h+26,19,4,base);
 }finally{c.restore()}}
 let b=k.bar;
 fill(c,[[80,360],[180,355],[560,b[2]],[560,360]],grad(c,80,350,560,318,['#5a2722','#3f1516','#7a3027']),.02);
 const [gx,gy]=k.glass;
 for(let i=0;i<5;i++)glass(c,gx+i%3*13,gy+16-Math.floor(i/3)*8,13,26+(i%3)*5);
}
function draw(c,t){
 if(!Number.isFinite(t)||t<74.613||t>=76.313||H.shot50SourceOff)return false;let k=sample(t);
 c.save();try{c.fillStyle='#000';c.fillRect(0,0,1280,720);c.scale(2,2);c.beginPath();c.rect(80,0,480,360);c.clip();background(c,k);actor(c,k);prop(c,k);}finally{c.restore()}return true
}
// Replace on complete composition only; original whole scene is available.
let layer=null,fault=null;
function renderLayer(ctx,t){
 if(H.shot50SourceOff||fault||!Number.isFinite(t)||t<74.613||t>=76.313)return false;
 try{if(!layer){layer=typeof OffscreenCanvas==='function'?new OffscreenCanvas(1280,720):root.document.createElement('canvas');layer.width=1280;layer.height=720;}
 const lc=layer.getContext('2d');if(!lc)throw Error('shot50 layer unavailable');
 lc.setTransform(1,0,0,1,0,0);lc.globalAlpha=1;lc.globalCompositeOperation='source-over';lc.clearRect(0,0,1280,720);
 if(!draw(lc,t))return false;ctx.save();try{ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.drawImage(layer,0,0);}finally{ctx.restore()}
 return true;}catch(e){fault=e&&e.message?e.message:String(e);return false}
}
H.shot50SourceStage={sample,draw:renderLayer,status:()=>({active:!H.shot50SourceOff&&!fault,fault})};
})(typeof window!=='undefined'?window:globalThis);
