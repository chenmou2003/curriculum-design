/* #99 source-scale full body backflip, ten independently measured PTS.
 * A single continuous articulated dancer with opaque garments and correct arch, not generic skeleton. */
(function(root){
'use strict';const H=root.Heji;if(!H)return;
const START=145.713,END=147.279,W=1280,HEIGHT=720;
// h=head center, s=shoulder center, p=pelvis; each arm and leg is an ordered connected set;
// real endpoint toe pairs include the source shoes' differing angle during the aerial rotation.
const F=[
 {t:145.746,h:[350,171],s:[333,166],p:[310,177],a1:[[331,164],[313,151],[312,135]],a2:[[336,164],[328,151],[327,134]],l1:[[310,177],[278,191],[284,215],[289,224]],l2:[[312,180],[282,187],[289,210],[292,218]],body:[15,13],face:1,air:1},
 {t:145.913,h:[349,186],s:[332,179],p:[306,176],a1:[[329,178],[305,165],[307,154]],a2:[[333,179],[310,171],[309,157]],l1:[[306,176],[307,153],[282,134],[274,129]],l2:[[304,177],[296,158],[287,145],[282,141]],body:[15,12],face:1,air:1},
 {t:146.046,h:[329,209],s:[316,196],p:[305,171],a1:[[315,197],[306,185],[306,172]],a2:[[319,197],[310,187],[309,179]],l1:[[305,171],[333,171],[338,153],[338,144]],l2:[[308,174],[302,166],[299,177],[302,185]],body:[14,12],face:0,air:1},
 {t:146.179,h:[300,223],s:[308,209],p:[321,183],a1:[[308,210],[314,198],[318,199]],a2:[[311,212],[320,201],[325,202]],l1:[[321,183],[330,207],[349,220],[352,232]],l2:[[321,184],[326,209],[344,221],[348,231]],body:[15,12],face:-1,air:1},
 {t:146.246,h:[293,225],s:[308,211],p:[325,195],a1:[[306,212],[320,207],[322,218]],a2:[[310,214],[323,217],[326,226]],l1:[[325,195],[328,219],[339,244],[340,254]],l2:[[326,197],[331,223],[342,247],[342,258]],body:[15,12],face:-1,air:1},
 {t:146.346,h:[291,207],s:[307,216],p:[337,217],a1:[[307,217],[312,233],[322,247]],a2:[[310,217],[321,235],[328,252]],l1:[[337,217],[320,242],[333,263],[341,268]],l2:[[337,218],[316,239],[329,263],[338,269]],body:[16,13],face:-1,air:0},
 {t:146.479,h:[293,184],s:[306,199],p:[334,217],a1:[[305,200],[319,216],[319,240]],a2:[[307,200],[324,219],[329,239]],l1:[[334,217],[322,240],[333,263],[342,266]],l2:[[335,218],[320,239],[328,263],[338,268]],body:[16,13],face:-1,air:0},
 {t:146.613,h:[302,160],s:[310,179],p:[328,201],a1:[[310,179],[328,190],[345,203]],a2:[[310,180],[329,195],[349,205]],l1:[[328,201],[325,231],[333,262],[339,266]],l2:[[326,202],[323,230],[328,262],[334,267]],body:[16,13],face:-1,air:0},
 {t:146.913,h:[306,154],s:[310,171],p:[321,202],a1:[[310,172],[302,189],[294,188]],a2:[[312,173],[329,193],[335,213]],l1:[[321,202],[326,232],[329,263],[337,266]],l2:[[318,202],[309,231],[310,263],[301,269]],body:[16,13],face:-1,air:0},
 {t:147.246,h:[305,154],s:[309,171],p:[320,202],a1:[[309,172],[302,189],[292,188]],a2:[[311,173],[326,195],[332,213]],l1:[[320,202],[325,232],[329,263],[336,266]],l2:[[318,202],[309,231],[309,263],[300,269]],body:[16,13],face:-1,air:0}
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
function archPath(x1,x2,top,leftBottom,rightBottom,edgeY,cx){let q=new Path2D();q.moveTo(x1,leftBottom);q.lineTo(x1,edgeY);q.bezierCurveTo(x1,edgeY-55,cx-55,top,cx,top);q.bezierCurveTo(cx+55,top,x2,edgeY-52,x2,edgeY);q.lineTo(x2,rightBottom);q.closePath();return q}
// Cache purely geometric brick grouping to minimize per-frame drawing calls.
let brickPaths;
function masonry(){if(brickPaths)return brickPaths;
 const colors=['rgba(48,66,115,.28)','rgba(108,128,164,.20)','rgba(17,31,69,.37)','rgba(84,103,154,.26)','rgba(147,150,169,.10)','rgba(21,37,78,.24)'];
 const outer=colors.map(()=>new Path2D()),detail=new Path2D(),warm=['rgba(201,138,75,.22)','rgba(62,41,37,.30)','rgba(153,84,37,.20)','rgba(220,169,117,.12)'],inside=warm.map(()=>new Path2D());
 for(let r=0;r<39;r++){let y=r*9-1;let x=79-(r%2)*8,j=0;while(x<560){let z=r*131+j,w=15+Math.floor(rng(z)*13);outer[z%6].roundRect(x+.6,y+.6,w-.9,7.5,.8);if(z%2===0){const rx=x+2+rng(z+531)*(w-5),ry=y+2+rng(z+911)*5;detail.moveTo(rx,ry);detail.lineTo(rx+1.3+rng(z+930)*3,ry+.6)}x+=w;j++}}
 for(let r=0;r<35;r++){let y=r*7+26,x=233-r%2*8,j=0;while(x<423){let z=r*23+j,w=11+Math.floor(rng(z+27)*12);inside[z%4].rect(x+.3,y+.4,w-.8,5.7);x+=w;j++}}
 brickPaths={outer,colors,detail,inside,warm};return brickPaths
}
function scene(c){
 const br=masonry();
 c.fillStyle=grad(c,80,0,560,360,['#354a88','#273861','#24344f','#1d2d4c','#233c63']);c.fillRect(80,0,480,360);
 for(let i=0;i<br.outer.length;i++){c.fillStyle=br.colors[i];c.fill(br.outer[i])}c.strokeStyle='rgba(164,166,170,.15)';c.lineWidth=.55;c.stroke(br.detail);
 // Layered physical arch: blue-grey stone ring, deep black reveal, inner pale edge.
 c.fillStyle='#101727';c.fill(archPath(219,435,33,307,309,135,330));
 const hole=archPath(236,420,54,297,302,136,327);
 c.save();try{c.clip(hole);
 c.fillStyle=grad(c,320,54,320,260,['#080d19','#111423','#272026','#66503e','#95602e','#ab6b32']);c.fillRect(232,48,199,213);
 for(let i=0;i<br.inside.length;i++){c.fillStyle=br.warm[i];c.fill(br.inside[i])}
 c.fillStyle=grad(c,320,54,320,252,['rgba(5,11,22,.38)','rgba(0,0,0,.05)','rgba(255,156,62,.12)']);c.fillRect(234,50,188,201);
 c.fillStyle=grad(c,243,251,413,300,['#857f94','#68788e','#4f6279']);c.fillRect(235,251,185,52);
 line(c,[[238,252],[418,252]],'#c48754',.7);
 line(c,[[240,271],[417,274]],'rgba(69,61,76,.40)',.7);
 line(c,[[275,269],[273,294]],'rgba(34,43,56,.24)',.7);line(c,[[376,272],[377,298]],'rgba(34,43,56,.2)',.6);
 // upper transverse beam seen over the warm wall
 line(c,[[269,59],[356,59]],'rgba(136,135,155,.35)',4);
 }finally{c.restore()}
 curve(c,[[226,193],[220,98],[247,40],[326,35]],'#596982',9);
 curve(c,[[326,35],[392,35],[430,78],[429,138]],'#152338',9);
 curve(c,[[238,195],[236,110],[253,66],[326,53]],'#8993ad',3.6);
 curve(c,[[326,53],[374,47],[419,91],[420,141]],'#6d7890',3.5);
 line(c,[[229,196],[229,300]],'#536880',10);line(c,[[424,197],[423,301]],'#061120',11);
 line(c,[[236,195],[236,293]],'#8d9ab4',2.1);
 line(c,[[417,198],[417,296]],'#5f7291',3);
 // voussoirs radiating around the stone crown.
 for(let i=0;i<18;i++){let a=Math.PI+i*Math.PI/17,x=327+Math.cos(a)*108,y=137+Math.sin(a)*103;line(c,[[x,y],[327+Math.cos(a)*120,137+Math.sin(a)*115]],'rgba(146,161,180,.16)',1)}
 c.fillStyle=grad(c,80,303,80,360,['rgba(10,20,39,.03)','#172332','#0b1724']);c.fillRect(80,300,480,60);
 for(let i=0;i<31;i++){let x=82+i*15,y=328+rng(i+23)*18;line(c,[[x,y],[x+9,y-3-rng(i)*6]],'rgba(112,132,147,.16)',1.1)}
}
function normal(a,b){let x=b[0]-a[0],y=b[1]-a[1],m=Math.hypot(x,y);if(m<1e-6)return[0,1];return[-y/m,x/m]}
function tape(points,widths){const L=[],R=[];for(let i=0;i<points.length;i++){let p=points[i],v=normal(points[Math.max(0,i-1)],points[Math.min(points.length-1,i+1)]),w=widths[i]/2;L.push([p[0]+v[0]*w,p[1]+v[1]*w]);R.push([p[0]-v[0]*w,p[1]-v[1]*w])}return L.concat(R.reverse())}
function limb(c,pts,widths,color){fill(c,tape(pts,widths),color,.12)}
function shoe(c,ank,toe,near){const n=normal(ank,toe);let p=[[ank[0]+n[0]*2.8,ank[1]+n[1]*2.8],[ank[0]-n[0]*3.1,ank[1]-n[1]*3.1],[toe[0]-n[0]*2.2,toe[1]-n[1]*2.2],[toe[0]+n[0]*3.1,toe[1]+n[1]*3.1]];fill(c,p,near?'#b1b8c6':'#8494b0',.07);line(c,[p[0],p[3]],near?'#a85237':'#7f5148',1.25)}
function leg(c,l,near){const dark=grad(c,l[0][0]-3,l[0][1],l[1][0]+7,l[2][1],near?['#1d2945','#182344','#10182f']:['#111d38','#101929','#0b1628']);limb(c,l.slice(0,3),[10,8,4.2],dark);line(c,[l[0],l[1],l[2]],near?'rgba(82,104,150,.45)':'rgba(48,70,114,.32)',1.6);shoe(c,l[2],l[3],near)}
function arm(c,a,near){limb(c,a,[6,4.6,3.2],near?'#8b9dc1':'#5f739b');const end=a[0].map((v,i)=>v+(a[1][i]-v)*.38);limb(c,[a[0],end],[8.2,6.2],near?'#c2c9dc':'#95a6c9');ellipse(c,a[2][0],a[2][1],2.6,2.7,near?'#27324c':'#182539')}
function head(c,k){const h=k.h,s=k.s;let angle=Math.atan2(h[0]-s[0],-(h[1]-s[1]));c.save();try{c.translate(h[0],h[1]);c.rotate(angle);const q=new Path2D();q.ellipse(0,0,6.2,8.6,0,0,Math.PI*2);c.fillStyle='#121c33';c.fill(q);ellipse(c,0,-2.5,5.7,5.6,'#131b2d');
 if(Math.abs(k.face)>.1){const sign=k.face<0?-1:1;fill(c,[[sign*2,-5],[sign*5,-3],[sign*6.5,1],[sign*4.8,2.4],[sign*3.8,5],[sign*.8,4]],'#526384',.13);line(c,[[sign*2.8,-2],[sign*5,-2]],'#121a2b',1);}
 }finally{c.restore()}}
function dancer(c,k){
 const sh=145.713; // local source-scale, no camera or rhythmic procedural movement.
 // Source-ground cast shadow grows with contact; no phantom second character.
 const contact=1-k.air;if(contact>.01){c.save();try{c.globalAlpha*=contact;ellipse(c,319,271,22,3,'rgba(10,22,32,.40)')}finally{c.restore()}}
 leg(c,k.l2,false);leg(c,k.l1,true);
 arm(c,k.a1,false);
 fill(c,tape([k.s,[(k.s[0]+k.p[0])*.5,(k.s[1]+k.p[1])*.5],k.p],[k.body[0],k.body[0]-1,k.body[1]]),grad(c,k.s[0]-5,k.s[1]-4,k.p[0]+8,k.p[1]+5,['#d2d8e7','#a0b0d1','#7d92ba','#4c6693']),.1);
 // A light seam on a genuinely broad short-sleeved shirt, not a bare line skeleton.
 line(c,[k.s,[(k.s[0]+k.p[0])*.5-2,(k.s[1]+k.p[1])*.5+1],k.p],'rgba(229,232,240,.65)',1.6);
 arm(c,k.a2,true);limb(c,[k.s,k.h],[6,4.4],'#65799f');head(c,k);
}
function draw(c,t){if(!Number.isFinite(t)||t<START||t>=END||H.shot99SourceOff)return false;const k=sample(t);
 c.save();try{c.fillStyle='#000';c.fillRect(0,0,W,HEIGHT);c.scale(2,2);c.beginPath();c.rect(81,1,479,358);c.clip();scene(c);
 // Dancer remains within the real opening: no oversized foreground portrait.
 c.save();try{c.clip(archPath(236,420,54,297,302,136,327));dancer(c,k)}finally{c.restore()}
 }finally{c.restore()}return true;}
function compose(ctx,t,base,makeSurface){if(!Number.isFinite(t)||t<START||t>=END||H.shot99SourceOff)return base(ctx,t);try{let s=makeSurface();if(draw(s.getContext('2d'),t)){ctx.save();try{ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.drawImage(s,0,0)}finally{ctx.restore()}return H.storyboard.shots[98]}}catch(_){}return base(ctx,t)}
let layer=null,fault=null;
function renderLayer(ctx,t){
 if(H.shot99SourceOff||fault||!Number.isFinite(t)||t<145.713||t>=147.279)return false;
 try{if(!layer){layer=typeof OffscreenCanvas==='function'?new OffscreenCanvas(1280,720):root.document.createElement('canvas');layer.width=1280;layer.height=720;}
 const lc=layer.getContext('2d');if(!lc)throw Error('shot99 layer unavailable');
 lc.setTransform(1,0,0,1,0,0);lc.globalAlpha=1;lc.globalCompositeOperation='source-over';lc.clearRect(0,0,1280,720);
 if(!draw(lc,t))return false;
 ctx.save();try{ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.drawImage(layer,0,0);}finally{ctx.restore()}
 return true;}catch(e){fault=e&&e.message?e.message:String(e);layer=null;return false}
}
H.shot99SourceStage={sample,draw:renderLayer,status:()=>({active:!H.shot99SourceOff&&!fault,fault})};

})(typeof window!=='undefined'?window:globalThis);
