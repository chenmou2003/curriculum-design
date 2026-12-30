/* Three source-observed shot #11 silhouettes, 960×540 including black gutters.
 * Fine laminated hair masses, crown highlights and source-anchored curved locks.
 * No frame imagery. Mid-angle shape interpolation is artistic, not a measured frame. */
(function(root){
'use strict';
const H=root.Heji;if(!H)return;
const F=[
{t:9.446,body:[[399,232],[362,242],[325,252],[317,297],[314,366],[326,442],[318,540],[625,540],[621,483],[632,418],[642,357],[643,286],[633,251],[594,235],[501,237]],
left:[[325,258],[299,266],[282,291],[271,352],[263,415],[254,477],[247,540],[321,540],[325,475],[312,395],[314,321]],
right:[[641,256],[672,268],[688,306],[691,363],[703,453],[710,540],[649,540],[637,479],[620,421],[634,364],[643,299]],
neck:[[416,184],[550,185],[590,240],[573,263],[490,268],[414,253]],
hair:[[443,-15],[501,-19],[548,-4],[575,29],[594,64],[595,105],[582,149],[599,191],[625,218],[642,248],[612,261],[594,259],[577,271],[555,256],[532,270],[509,257],[487,274],[464,266],[446,272],[422,261],[402,261],[379,249],[357,247],[369,214],[385,179],[392,129],[409,64],[425,19]],
face:[[468,65],[518,48],[565,66],[603,111],[609,154],[593,201],[558,227],[517,233],[480,211],[461,179],[451,129],[450,96]],
reveal:0, bow:[499,19,34,15],locks:[
[[461,3],[416,58],[426,152],[388,245]],[[494,-1],[452,53],[446,160],[420,261]],[[512,12],[473,62],[470,178],[451,268]],[[530,10],[514,73],[482,182],[487,270]],[[550,15],[541,89],[516,175],[526,261]],[[564,30],[573,97],[556,181],[564,261]],[[576,46],[587,127],[575,202],[613,252]],[[446,30],[414,102],[401,168],[371,242]],[[540,44],[534,95],[557,213],[601,257]]]},
{t:9.713,body:[[405,323],[366,335],[337,353],[326,391],[344,459],[346,497],[346,540],[628,540],[627,479],[616,428],[609,398],[584,389],[573,359],[545,331],[491,320]],
left:[[345,347],[323,374],[305,409],[284,447],[272,484],[257,523],[251,540],[330,540],[351,503],[340,449],[341,397]],
right:[[552,333],[580,349],[593,385],[592,424],[582,473],[590,540],[514,540],[489,484],[482,425],[494,373],[521,341]],
neck:[[440,237],[572,254],[600,318],[567,354],[530,359],[420,339]],
hair:[[450,42],[489,15],[521,6],[552,20],[592,42],[627,64],[648,97],[653,141],[669,204],[663,264],[645,309],[625,325],[593,332],[570,332],[546,326],[518,339],[496,332],[475,344],[454,344],[428,354],[407,360],[389,359],[363,344],[358,322],[383,278],[406,226],[418,144],[429,80]],
face:[[480,72],[535,54],[584,70],[627,115],[645,169],[632,225],[590,260],[546,270],[514,254],[483,226],[471,170],[466,117]],
reveal:0,bow:[479,76,25,26],locks:[
[[463,46],[433,117],[438,244],[365,340]],[[497,28],[453,116],[453,285],[403,354]],[[513,22],[492,105],[459,267],[442,351]],[[537,34],[531,102],[501,270],[480,337]],[[556,39],[575,112],[533,276],[532,329]],[[577,51],[632,148],[568,278],[589,329]],[[597,66],[650,136],[642,269],[645,309]],[[452,76],[429,157],[395,274],[379,344]],[[535,51],[567,127],[615,218],[626,325]]]},
{t:10.013,body:[[413,317],[392,327],[376,352],[363,397],[359,454],[359,509],[360,540],[612,540],[606,518],[578,483],[560,439],[549,407],[548,345],[531,326],[473,315]],
left:[[435,377],[420,387],[412,416],[412,456],[419,490],[424,523],[423,540],[513,540],[515,516],[500,464],[484,405]],
right:[[527,370],[513,385],[508,415],[515,450],[528,487],[542,513],[548,540],[580,540],[558,510],[553,469],[545,416]],
neck:[[451,244],[549,272],[557,312],[550,355],[516,336],[410,318]],
hair:[[458,108],[487,76],[516,60],[534,74],[563,90],[587,96],[597,119],[610,139],[615,166],[608,209],[618,233],[605,244],[590,253],[569,278],[559,334],[573,372],[551,371],[535,323],[504,307],[478,301],[450,307],[416,333],[395,331],[398,300],[370,287],[329,279],[307,252],[385,232]],
face:[[447,148],[478,123],[524,130],[567,143],[590,163],[602,216],[591,263],[562,290],[523,302],[489,283],[460,261],[438,216]],
reveal:1,bow:[510,80,29,14],locks:[
[[482,91],[434,126],[440,206],[311,253]],[[506,83],[470,145],[451,234],[328,267]],[[522,90],[458,172],[435,234],[382,281]],[[547,111],[498,148],[452,242],[405,327]],[[566,120],[571,152],[566,270],[549,365]],[[577,119],[601,161],[588,237],[575,344]],[[589,128],[613,169],[605,205],[619,234]],[[456,120],[424,176],[403,247],[353,270]],[[548,110],[566,131],[603,176],[606,218]]]}
];
const mix=(a,b,u)=>a+(b-a)*u;
function blend(x,y,u){return Array.isArray(x)?x.map((v,i)=>blend(v,y[i],u)):mix(x,y,u)}
function sample(t){if(!Number.isFinite(t))return null;let i=t<=F[1].t?0:1,a=F[i],b=F[i+1],u=Math.max(0,Math.min(1,(t-a.t)/(b.t-a.t)));let o={};for(const k in a)o[k]=blend(a[k],b[k],u);return o}
function path(p,s=.11){let q=new Path2D();q.moveTo(p[0][0],p[0][1]);for(let i=0;i<p.length;i++){let a=p[(i+p.length-1)%p.length],b=p[i],c=p[(i+1)%p.length],d=p[(i+2)%p.length];q.bezierCurveTo(b[0]+(c[0]-a[0])*s,b[1]+(c[1]-a[1])*s,c[0]-(d[0]-b[0])*s,c[1]-(d[1]-b[1])*s,c[0],c[1])}q.closePath();return q}
function fill(c,p,f,s=.11){c.fillStyle=f;c.fill(path(p,s))}
function grad(c,x,y,x1,y1,col){let g=c.createLinearGradient(x,y,x1,y1);col.forEach((v,i)=>g.addColorStop(i/(col.length-1),v));return g}
function line(c,p,col,w=1){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)c.lineTo(p[i][0],p[i][1]);c.stroke()}
function curve(c,p,col,w=1){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(...p[0]);c.bezierCurveTo(...p[1],...p[2],...p[3]);c.stroke()}
function rand(a){let x=Math.sin(a*127.1+53.72)*43758.5453;return x-Math.floor(x)}
function hair(c,k){
 const p=path(k.hair,.105),r=k.reveal;
 c.fillStyle=grad(c,k.hair[0][0],k.hair[0][1],k.hair[13][0],k.hair[13][1],['#9b8656','#918772','#5a5550','#888174','#b1a693']);c.fill(p);
 c.save();try{c.clip(p);
 const palette=['#65584a','#9b8e76','#7b7264','#ada18a','#766e61','#c2b29a','#807768','#a69c86','#94836c'];
 for(let i=0;i<k.locks.length;i++){
   let q=k.locks[i],col=palette[i],w=(16+rand(i)*20)*(1-r*.36);
   // A curved, tapering shaded ribbon rather than one wide solid stripe.
   for(let j=0;j<5;j++){let f=(j-2)/2,delta=f*w*.46;
     const z=q.map((v,n)=>[v[0]+delta*(n===3?.36:1),v[1]+Math.sin(i+j+n)*1.7]);
     curve(c,z,col,w*.19+1.0);
   }
   curve(c,q,'rgba(48,43,39,.24)',w*.12);
   for(let j=0;j<5;j++){let d=(rand(i*10+j)-.5)*w;const z=q.map((v,n)=>[v[0]+d*(n===3?.45:1),v[1]+(rand(i*31+j*7+n)-.5)*5]);curve(c,z,j%2?'rgba(218,194,154,.21)':'rgba(53,46,40,.21)',.9+rand(i+j)*.9);}
 }
 // Soft crown color is actual muted golden-brown, not generic yellow bow.
 let q=k.bow,g=c.createRadialGradient(q[0],q[1],2,q[0],q[1],q[2]*2);
 g.addColorStop(0,'rgba(187,152,69,.51)');g.addColorStop(.7,'rgba(170,138,73,.15)');g.addColorStop(1,'rgba(151,124,64,0)');
 c.fillStyle=g;c.fillRect(q[0]-q[2]*2,q[1]-q[2]*2,q[2]*4,q[2]*4);
 }finally{c.restore()}
 // Source silhouette has wind-blown individual wisps. Keep subtle.
 for(let i=0;i<k.locks.length;i++){let q=k.locks[i],end=q[3],v=q[2];for(let j=0;j<3;j++){
   let d=(rand(i*11+j)-.5)*9,dy=(rand(j*19+i)-.5)*7;
   curve(c,[[v[0]+d,v[1]],[mix(v[0],end[0],.5)+d,mix(v[1],end[1],.5)],[end[0]+d,end[1]-7],[end[0]+d*(1.2+r),end[1]+dy]],'rgba(174,155,121,.39)',.8);
 }}
}
function face(c,k){
 if(k.reveal<.32)return;
 // Side of face emerges at rotation; clip geometry follows visible silhouette.
 let a=k.face,alpha=Math.min(1,(k.reveal-.32)/.55),x=a[11][0],y=a[0][1],sx=(a[5][0]-x)/164,sy=(a[8][1]-y)/154;
 // At final source position x438..602 and y148..302. Hair remains behind skin.
 c.save();try{c.globalAlpha*=alpha;let p=path(a,.13);c.fillStyle=grad(c,a[0][0],a[0][1],a[6][0],a[6][1],['#996f67','#b8877c','#b27f77','#935c56']);c.fill(p);c.clip(p);
 c.translate(x,y);c.scale(sx,sy);
 fill(c,[[0,48],[25,33],[41,60],[42,104],[67,140],[53,157],[17,122]],'rgba(122,59,54,.27)');
 fill(c,[[83,32],[110,23],[141,33],[149,77],[138,97],[120,86],[104,63]],'rgba(223,172,147,.16)');
 // Ear and cheek.
 fill(c,[[6,52],[23,50],[34,67],[29,85],[14,87],[4,77]],'#ad716a');
 fill(c,[[11,58],[23,62],[24,78],[16,81]],'rgba(107,53,48,.35)');
 // Eyes are narrow and partly shaded; source gaze to camera, asymmetrical.
 line(c,[[55,35],[71,30],[90,35]],'#78564c',3);line(c,[[116,34],[132,29],[146,36]],'#79554e',2.5);
 fill(c,[[55,48],[66,41],[78,41],[89,47],[81,52],[67,54]],'#8f7f76');
 fill(c,[[118,47],[128,41],[140,42],[147,48],[138,51],[126,52]],'#96948b');
 line(c,[[55,47],[65,43],[76,43],[89,48]],'#634a4a',2);line(c,[[118,47],[129,43],[140,43],[146,48]],'#60474a',1.7);
 c.fillStyle='#47636b';c.beginPath();c.ellipse(75,47,3.4,3.6,0,0,Math.PI*2);c.fill();c.beginPath();c.ellipse(136,47,3.2,3.2,0,0,Math.PI*2);c.fill();
 c.fillStyle='#34383c';c.beginPath();c.ellipse(76,47,1.6,2.1,0,0,Math.PI*2);c.fill();c.beginPath();c.ellipse(136,47,1.5,2,0,0,Math.PI*2);c.fill();
 fill(c,[[101,39],[103,56],[105,70],[98,88],[111,91],[122,83],[111,71]],'rgba(115,60,55,.25)');
 line(c,[[100,94],[108,96],[117,92]],'rgba(108,52,49,.71)',1.5);
 fill(c,[[87,115],[103,109],[112,110],[124,109],[139,116],[123,119],[106,119],[96,117]],'#8b4b4d');
 fill(c,[[88,117],[106,120],[119,119],[138,116],[128,128],[112,131],[99,127]],'#b77273');
 line(c,[[90,117],[106,117],[119,118],[137,116]],'#693c40',1.65);
 }finally{c.restore()}
 // The true source bangs run briefly over upper forehead, not across eye/cheek.
 c.save();try{c.globalAlpha*=alpha;let q=k.face;
 for(let i=0;i<4;i++){let a=q[1],b=q[2],x=mix(a[0],b[0],(i+1)/5);curve(c,[[x,q[1][1]-9],[x+8,q[1][1]+5],[x+18,q[2][1]+5],[x+15,q[2][1]+14]],'rgba(137,120,87,.78)',4-i*.65)}
 }finally{c.restore()}
}
function draw(c,t){
 if(!Number.isFinite(t)||t<9.413||t>=10.413||H.shot11SourceOff)return false;
 let k=sample(t);c.save();try{c.scale(4/3,4/3);c.beginPath();c.rect(120,0,720,540);c.clip();
 let bx=k.body[0][0],by=k.body[0][1];
 fill(c,k.neck,grad(c,bx,by-75,bx+130,by+20,['#a16e65','#b88376','#97534e']));
 fill(c,k.left,grad(c,k.left[3][0]-20,k.left[3][1],k.left[10][0],540,['#9c5b57','#ac7068','#8b4744']));
 if(k.reveal<.7)fill(c,k.right,grad(c,k.right[2][0],k.right[2][1],k.right[8][0],540,['#aa746b','#ac7067','#8c504d']));
 fill(c,k.body,grad(c,bx-70,by,bx+180,540,['#192b35','#10242c','#0c1c25','#091b27']));
 // Dark dress folds from original shoulder and neckline, sparse.
 line(c,[k.body[2],k.body[3],k.body[4]],'rgba(62,79,84,.32)',2.1);
 line(c,[k.body[11],k.body[10],k.body[9]],'rgba(4,13,19,.55)',2.4);
 hair(c,k);face(c,k);
 // At source's profile angle the near arm lies in front of dress, not hidden.
 if(k.reveal>.02){c.save();try{c.globalAlpha*=Math.min(1,k.reveal*1.8);fill(c,k.left,grad(c,410,365,512,540,['#b58074','#a36b61','#84534d']));}finally{c.restore()}}
 }finally{c.restore()}return true
}
// Complete layer atomically replaces the old actor; a failed draw never
// leaves partial hair/face/pseudo-limbs on the original background.
let layer=null,fault=null;
function renderLayer(ctx,t){
 if(H.shot11SourceOff||fault||!Number.isFinite(t)||t<9.413||t>=10.413)return false;
 try{
   if(!layer){layer=typeof OffscreenCanvas==='function'?new OffscreenCanvas(1280,720):root.document.createElement('canvas');layer.width=1280;layer.height=720;}
   const lc=layer.getContext('2d');if(!lc)throw Error('shot11 layer unavailable');
   lc.setTransform(1,0,0,1,0,0);lc.globalAlpha=1;lc.globalCompositeOperation='source-over';lc.clearRect(0,0,1280,720);
   if(!draw(lc,t))return false;ctx.drawImage(layer,0,0);return true;
 }catch(e){fault=e&&e.message?e.message:String(e);return false;}
}
H.shot11SourceStage={sample,draw:renderLayer,status:()=>({active:!H.shot11SourceOff&&!fault,fault})};
})(typeof window!=='undefined'?window:globalThis);
