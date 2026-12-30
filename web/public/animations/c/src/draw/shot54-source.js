/* Source measured three approximate local PTS of the short bartender split jump.
 * 960×540 source (active frame x120..840), fixed spatial paths, no captured pixels. */
(function(root){
'use strict';
const H=root.Heji;if(!H)return;
const F=[
{t:79.846,head:[415,224,57,94],a:[430,289,477,297],shirt:[[430,282],[406,281],[381,285],[367,313],[371,371],[378,431],[390,474],[488,474],[506,419],[509,367],[507,310],[486,287]],
left:[[391,292],[357,302],[331,322],[319,348],[324,368],[350,370],[370,347],[383,330],[397,310]],
right:[[487,290],[516,290],[537,315],[552,337],[556,370],[541,382],[520,367],[509,338],[499,318]],
lh:[[322,329],[313,306],[316,278],[340,246],[349,271],[350,300],[342,323]],rh:[[523,311],[501,291],[491,245],[493,211],[510,196],[520,230],[531,279]],
lleg:[[391,463],[428,467],[441,491],[431,540],[420,592],[392,608],[370,600],[373,545],[376,494]],
rleg:[[449,471],[489,470],[502,505],[513,550],[526,602],[509,618],[481,603],[464,553],[448,509]],
lshoe:[[370,590],[396,588],[426,599],[429,617],[399,630],[367,625]],rshoe:[[482,590],[512,590],[529,606],[527,625],[500,632],[479,617]],
suspendL:[[408,299],[402,347],[403,396],[409,465]],suspendR:[[477,298],[484,344],[483,401],[476,467]],blur:.45},
{t:80.046,head:[418,43,67,86],a:[428,112,478,114],shirt:[[428,112],[399,114],[366,118],[354,141],[376,171],[392,210],[404,250],[500,254],[517,218],[519,174],[507,129],[479,113]],
left:[[403,121],[367,116],[323,115],[283,110],[250,108],[237,112],[240,132],[260,144],[304,148],[353,156],[391,150]],
right:[[486,116],[522,111],[558,99],[600,88],[635,80],[651,84],[655,103],[637,122],[599,130],[551,150],[517,161]],
lh:[[236,106],[206,104],[177,98],[152,82],[138,89],[152,113],[181,132],[211,132],[243,132]],rh:[[649,84],[668,83],[684,76],[704,65],[713,69],[711,80],[696,94],[676,104],[651,105]],
lleg:[[403,245],[453,248],[462,285],[421,350],[391,405],[352,513],[316,570],[301,549],[341,381]],
rleg:[[450,248],[500,248],[522,286],[542,352],[565,417],[592,504],[588,554],[558,557],[501,450]],
lshoe:[[300,546],[325,551],[345,573],[326,589],[300,575],[278,560]],rshoe:[[556,532],[583,535],[605,551],[606,570],[575,577],[552,560]],
suspendL:[[423,116],[413,151],[414,200],[421,246]],suspendR:[[484,119],[487,160],[488,210],[486,249]],blur:.15},
{t:80.246,head:[431,13,65,94],a:[438,94,490,97],shirt:[[438,92],[405,94],[371,99],[367,125],[390,146],[399,177],[413,220],[508,224],[521,188],[525,155],[521,111],[490,94]],
left:[[408,96],[371,98],[333,101],[293,102],[259,101],[241,100],[234,112],[235,139],[257,157],[285,151],[332,146],[387,128]],
right:[[492,98],[531,103],[570,111],[606,119],[648,126],[674,132],[680,144],[674,169],[649,174],[608,167],[568,157],[526,149]],
lh:[[242,111],[216,115],[192,118],[164,111],[139,113],[134,126],[155,136],[187,138],[211,131]],rh:[[678,145],[705,149],[733,151],[759,155],[784,150],[793,154],[797,164],[784,174],[751,173],[725,169],[704,164]],
lleg:[[414,218],[455,224],[474,247],[437,277],[391,274],[330,246],[267,237],[216,244],[206,218]],
rleg:[[458,222],[506,219],[534,224],[583,216],[633,206],[690,207],[707,236],[694,258],[553,273]],
lshoe:[[209,211],[183,200],[165,161],[150,149],[132,185],[124,218],[149,234],[182,235],[208,237]],
rshoe:[[693,211],[721,215],[744,207],[761,185],[785,167],[796,177],[797,239],[794,261],[751,258],[716,251]],
suspendL:[[435,95],[425,125],[426,169],[433,218]],suspendR:[[490,97],[491,131],[492,176],[493,220]],blur:0}
];
const mix=(a,b,u)=>a+(b-a)*u;
// Source multiple vertex counts, interpolate on a stable contour point count.
// Preserve each source silhouette exactly at each anchor and handle all middle times.
function equal(p,n){let q=p.map(v=>v.slice());while(q.length<n){let j=0,max=-1;for(let i=0;i<q.length;i++){let a=q[i],b=q[(i+1)%q.length],d=(a[0]-b[0])**2+(a[1]-b[1])**2;if(d>max){max=d;j=i}}let a=q[j],b=q[(j+1)%q.length];q.splice(j+1,0,[(a[0]+b[0])*.5,(a[1]+b[1])*.5])}return q}
function sample(t){if(!Number.isFinite(t))return null;let i=t<F[1].t?0:1,a=F[i],b=F[i+1],u=Math.max(0,Math.min(1,(t-a.t)/(b.t-a.t)));if(u<=0)return a;if(u>=1)return b;let o={};for(const k in a){let x=a[k],y=b[k];if(Array.isArray(x)&&Array.isArray(x[0])){let n=Math.max(x.length,y.length);x=equal(x,n);y=equal(y,n);o[k]=x.map((p,j)=>p.map((v,l)=>mix(v,y[j][l],u)))}else o[k]=Array.isArray(x)?x.map((v,j)=>mix(v,y[j],u)):mix(x,y,u)}return o}
function path(p,s=.12){let q=new Path2D();q.moveTo(p[0][0],p[0][1]);for(let i=0;i<p.length;i++){let a=p[(i-1+p.length)%p.length],b=p[i],c=p[(i+1)%p.length],d=p[(i+2)%p.length];q.bezierCurveTo(b[0]+(c[0]-a[0])*s,b[1]+(c[1]-a[1])*s,c[0]-(d[0]-b[0])*s,c[1]-(d[1]-b[1])*s,c[0],c[1])}q.closePath();return q}
function fill(c,p,col,s=.12){c.fillStyle=col;c.fill(path(p,s))}
function grad(c,x,y,x1,y1,col){let g=c.createLinearGradient(x,y,x1,y1);col.forEach((v,i)=>g.addColorStop(i/(col.length-1),v));return g}
function line(c,p,col,w=1){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(...p[0]);for(let i=1;i<p.length;i++)c.lineTo(...p[i]);c.stroke()}
function ellipse(c,x,y,rx,ry,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill()}
function rng(v){let x=Math.sin(v*127.1+53.72)*43758.5453;return x-Math.floor(x)}
function glass(c,x,y,i){
 let w=10+(i%3)*2,h=26+(i%4)*4;
 const bowl=path([[x-w/2,y-h],[x+w/2,y-h],[x+w*.53,y-h*.48],[x+2,y-9],[x-2,y-9],[x-w*.43,y-h*.48]],.12);
 c.fillStyle='rgba(199,207,207,.10)';c.fill(bowl);c.strokeStyle='rgba(217,218,201,.55)';c.lineWidth=.8;c.stroke(bowl);
 line(c,[[x,y-9],[x,y-2]],'rgba(232,226,218,.61)',1.0);line(c,[[x-w/2,y-1],[x+w/2,y-1]],'rgba(221,218,204,.51)',1.1);
 line(c,[[x-w/2+1,y-h-1],[x+w/2-1,y-h-1]],'rgba(231,225,215,.83)',1.3);
}
function background(c){
 c.fillStyle=grad(c,120,0,840,270,['#584534','#514234','#66564b','#958794']);c.fillRect(120,0,720,540);
 // Shelved wood paneling and vertical frame supports match source.
 for(let i=0;i<9;i++){let y=i*34-5;line(c,[[120,y],[840,y+2]],'rgba(44,31,27,.38)',1.3);line(c,[[120,y+3],[840,y+5]],'rgba(163,142,120,.12)',.9)}
 for(let x of [228,447,643]){c.fillStyle=grad(c,x-32,0,x+13,0,['#32271e','#443124','#80674c','#d8c0a2','#5b4534']);c.fillRect(x-33,0,46,266);line(c,[[x+7,0],[x+7,264]],'rgba(206,183,163,.82)',2.4)}
 c.fillStyle=grad(c,120,280,840,300,['#ad7254','#885738','#a96c51','#9f694c']);c.fillRect(120,280,582,9);
 for(let i=0;i<25;i++)glass(c,128+i*11,282,i);
 for(let i=0;i<11;i++)glass(c,134+i*24,249,i+3);
 for(let i=0;i<8;i++){let x=575+i*9; c.fillStyle='rgba(203,199,188,.27)';c.fillRect(x,264-(i%3)*4,7,20);c.strokeStyle='rgba(219,212,196,.60)';c.lineWidth=.7;c.strokeRect(x,264-(i%3)*4,7,20)}
 // Dark bar edge in horizontal moldings. Blue-lit lower front and red stools.
 c.fillStyle=grad(c,120,289,120,372,['#301e13','#17130e','#514132','#221a15','#3c2c23']);c.fillRect(120,286,720,86);
 for(let i=0;i<7;i++){let y=296+i*10;c.fillStyle=i%2?'rgba(146,118,89,.24)':'rgba(13,9,7,.42)';c.fillRect(120,y,720,3)}
 c.fillStyle=grad(c,120,370,840,540,['#c4bddc','#b6b2d6','#e9e4fb','#a4b5dc']);c.fillRect(120,372,720,168);
 c.save();try{c.beginPath();c.rect(120,372,720,168);c.clip();
 for(let i=0;i<7;i++){let x=170+i*110,g=c.createRadialGradient(x,440,0,x,440,83);g.addColorStop(0,'rgba(100,107,158,.20)');g.addColorStop(1,'rgba(104,107,158,0)');c.fillStyle=g;c.fillRect(x-85,370,170,170)}
 fill(c,[[170,373],[196,373],[179,540],[155,540]],grad(c,155,373,194,540,['#b24039','#7f2429','#852626']),.06);
 fill(c,[[323,373],[349,373],[331,540],[306,540]],grad(c,309,373,346,540,['#a03534','#6e1c23','#822324']),.06);
 }finally{c.restore()}
}
function shoes(c,p,side){
 let minX=Math.min(...p.map(v=>v[0])),maxX=Math.max(...p.map(v=>v[0])),minY=Math.min(...p.map(v=>v[1])),maxY=Math.max(...p.map(v=>v[1]));
 fill(c,p,grad(c,minX,minY,maxX,maxY,['#79756e','#d1c5ad','#272928','#151918']),.10);
 c.save();try{c.clip(path(p,.10));let x=side?maxX-25:minX+22;
 fill(c,[[x-14,minY],[x+3,minY+3],[x+10,maxY],[x-10,maxY]],'#ad342e',.05);
 line(c,[[minX,minY+9],[maxX,minY+6]],'rgba(228,213,190,.72)',2.2);
 }finally{c.restore()}
}
function draw(c,t){
 if(!Number.isFinite(t)||t<79.779||t>=80.313||H.shot54SourceOff)return false;
 let k=sample(t);c.save();try{c.fillStyle='#000';c.fillRect(0,0,1280,720);c.scale(4/3,4/3);c.beginPath();c.rect(120,0,720,540);c.clip();background(c);
 const [x,y,w,h]=k.head;
 c.save();try{if(k.blur>.25&&'filter' in c)c.filter='blur('+Math.min(3,k.blur*6)+'px)';
 // Separate pant legs visible across bar, with black broad silhouette and real shoe tips.
 fill(c,k.lleg,grad(c,350,230,450,480,['#323335','#181c1e','#0d1013','#272c2e']),.11);
 fill(c,k.rleg,grad(c,480,230,600,490,['#202326','#0c0e12','#20262a','#303235']),.10);
 shoes(c,k.lshoe,0);shoes(c,k.rshoe,1);
 const white=grad(c,x-60,y+h,x+120,y+h+150,['#d8d0cf','#f0e8e5','#c7c0cc','#e0d9dd','#ded7d0']);
 fill(c,k.shirt,white,.13);
 fill(c,k.left,grad(c,k.left[4][0],k.left[4][1]-10,x,y+h+75,['#ede3e9','#d6c6e0','#c2bdcc','#f4eae5']),.11);
 fill(c,k.right,grad(c,x,y+h+20,k.right[5][0],k.right[5][1],['#e1d8d4','#d0c5d4','#f1e5df','#e7ded9']),.11);
 let skin=grad(c,x,y,x+w,y+h,['#704436','#a8694c','#986148','#744438']);
 fill(c,k.lh,skin,.16);fill(c,k.rh,skin,.16);
 // open white collar follows source neck and shirt center
 fill(c,[[x+w*.18,y+h*.81],[x+w*.76,y+h*.82],[x+w*.73,y+h*1.11],[x+w*.53,y+h*1.44],[x+w*.22,y+h*1.14]],skin,.1);
 fill(c,[[k.shirt[0][0]-7,k.shirt[0][1]+3],[x+w*.08,y+h*1.05],[x+w*.38,y+h*1.42],[x+w*.10,y+h*1.30]],'#eee5de',.06);
 fill(c,[[x+w*.70,y+h*.87],[k.shirt[11][0]+8,k.shirt[11][1]],[x+w*.51,y+h*1.52],[x+w*.35,y+h*1.36]],'#e6dcd6',.06);
 line(c,k.suspendL,'#a91e29',6.8);line(c,k.suspendR,'#b5292e',6.7);
 line(c,k.suspendL,'rgba(234,87,72,.52)',1.5);line(c,k.suspendR,'rgba(242,92,76,.45)',1.45);
 line(c,[[x+w*.48,y+h*1.35],[x+w*.46,y+h*1.70],[x+w*.51,k.shirt[6][1]-8]],'rgba(106,86,89,.33)',1.3);
 // Dark short hair and skin in genuine small figure scale; no large puppet eyes.
 fill(c,[[x+w*.10,y+h*.16],[x+w*.34,y],[x+w*.72,y+h*.03],[x+w*.94,y+h*.22],[x+w*.93,y+h*.60],[x+w*.77,y+h*.84],[x+w*.55,y+h],[x+w*.29,y+h*.91],[x+w*.11,y+h*.71],[x+w*.07,y+h*.50]],skin,.16);
 fill(c,[[x+w*.08,y+h*.38],[x+w*.08,y+h*.19],[x+w*.28,y+h*.02],[x+w*.61,y],[x+w*.85,y+h*.08],[x+w*.91,y+h*.3],[x+w*.80,y+h*.21],[x+w*.57,y+h*.17],[x+w*.3,y+h*.19]],'#2e221d',.12);
 line(c,[[x+w*.26,y+h*.44],[x+w*.37,y+h*.42],[x+w*.45,y+h*.44]],'#4a3029',1.2);
 line(c,[[x+w*.60,y+h*.42],[x+w*.71,y+h*.41],[x+w*.78,y+h*.43]],'#4a3029',1.1);
 line(c,[[x+w*.52,y+h*.46],[x+w*.48,y+h*.60],[x+w*.59,y+h*.61]],'rgba(107,54,45,.60)',.85);
 line(c,[[x+w*.34,y+h*.72],[x+w*.49,y+h*.73],[x+w*.66,y+h*.70]],'#663a33',1.2);
 }finally{c.restore()}
 }finally{c.restore()}return true
}
// Compose the entire new scene once; fallback only if incomplete or failed.
let layer=null,fault=null;
function renderLayer(ctx,t){
 if(H.shot54SourceOff||fault||!Number.isFinite(t)||t<79.779||t>=80.313)return false;
 try{if(!layer){layer=typeof OffscreenCanvas==='function'?new OffscreenCanvas(1280,720):root.document.createElement('canvas');layer.width=1280;layer.height=720;}
 const lc=layer.getContext('2d');if(!lc)throw Error('shot54 layer unavailable');
 lc.setTransform(1,0,0,1,0,0);lc.globalAlpha=1;lc.globalCompositeOperation='source-over';lc.clearRect(0,0,1280,720);
 if(!draw(lc,t))return false;
 ctx.save();try{ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.drawImage(layer,0,0);}finally{ctx.restore()}
 return true;}catch(e){fault=e&&e.message?e.message:String(e);return false}
}
H.shot54SourceStage={sample,draw:renderLayer,status:()=>({active:!H.shot54SourceOff&&!fault,fault})};
})(typeof window!=='undefined'?window:globalThis);
