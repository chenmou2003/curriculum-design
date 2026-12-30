/* #111 independent white-shirt pale-blue trousers jump→wide crouch, real panning arch corridor. */
(function(root){
'use strict';const H=root.Heji;if(!H)return;
const START=173.713,END=174.879,W=1280,HEIGHT=720;
// Camera movement and pose measurements at real source frame timestamps, screen coordinates 640x360.
const F=[
{t:173.746,pan:0,h:[264,77],s:[266,101],p:[260,153],a1:[[249,97],[229,66],[235,35],[234,25]],a2:[[282,101],[301,79],[288,54],[286,46]],l1:[[253,154],[230,201],[243,211],[249,192]],l2:[[267,156],[269,209],[260,260],[261,278]],body:[36,25],face:-.55,shadow:[289,274,64,13,.43]},
{t:173.913,pan:11,h:[273,77],s:[273,100],p:[269,153],a1:[[255,97],[242,70],[242,23],[242,12]],a2:[[289,98],[307,63],[297,17],[297,8]],l1:[[261,154],[228,205],[242,212],[253,192]],l2:[[277,155],[274,214],[265,266],[270,282]],body:[38,26],face:-.4,shadow:[293,278,66,13,.48]},
{t:174.079,pan:24,h:[286,89],s:[286,115],p:[272,167],a1:[[269,113],[254,139],[256,163],[258,166]],a2:[[302,114],[322,139],[317,154],[312,157]],l1:[[263,166],[224,214],[236,225],[256,210]],l2:[[281,168],[284,225],[276,273],[283,286]],body:[42,27],face:-.20,shadow:[299,282,67,14,.53]},
{t:174.246,pan:38,h:[305,114],s:[291,141],p:[272,187],a1:[[271,139],[243,153],[226,179],[221,192]],a2:[[311,141],[325,179],[331,166],[334,156]],l1:[[264,189],[234,223],[192,266],[180,277]],l2:[[282,190],[306,246],[292,274],[305,287]],body:[42,28],face:-.17,shadow:[293,285,83,15,.60]},
{t:174.413,pan:47,h:[305,137],s:[286,163],p:[270,208],a1:[[266,162],[234,167],[207,175],[198,178]],a2:[[307,161],[326,187],[321,163],[319,156]],l1:[[260,209],[230,247],[189,275],[179,290]],l2:[[281,210],[312,228],[305,273],[319,289]],body:[43,28],face:-.45,shadow:[293,286,91,16,.66]},
{t:174.579,pan:53,h:[283,150],s:[274,178],p:[267,220],a1:[[254,176],[218,184],[209,218],[213,227]],a2:[[293,177],[309,207],[305,182],[304,175]],l1:[[257,220],[211,253],[202,278],[189,294]],l2:[[278,221],[319,244],[316,278],[332,293]],body:[45,29],face:-.3,shadow:[292,288,98,17,.68]},
{t:174.746,pan:62,h:[255,147],s:[261,175],p:[263,223],a1:[[242,175],[222,193],[214,201],[210,201]],a2:[[281,175],[321,199],[325,225],[325,234]],l1:[[252,224],[207,251],[211,279],[226,291]],l2:[[274,225],[325,260],[332,281],[347,293]],body:[45,29],face:.18,shadow:[292,287,104,18,.70]},
{t:174.846,pan:68,h:[253,143],s:[263,172],p:[265,221],a1:[[243,173],[216,199],[210,176],[208,167]],a2:[[283,175],[315,187],[342,205],[350,212]],l1:[[254,222],[210,246],[219,279],[233,290]],l2:[[276,222],[329,254],[338,282],[354,293]],body:[45,29],face:.1,shadow:[296,288,110,18,.70]}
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
function normal(a,b){let x=b[0]-a[0],y=b[1]-a[1],m=Math.hypot(x,y);if(m<1e-6)return[0,1];return[-y/m,x/m]}
function tape(points,widths){const L=[],R=[];for(let i=0;i<points.length;i++){let p=points[i],v=normal(points[Math.max(0,i-1)],points[Math.min(points.length-1,i+1)]),w=widths[i]/2;L.push([p[0]+v[0]*w,p[1]+v[1]*w]);R.push([p[0]-v[0]*w,p[1]-v[1]*w])}return L.concat(R.reverse())}
function limb(c,pts,widths,color){fill(c,tape(pts,widths),color,.12)}
let cache;
function masonry(){if(cache)return cache;const col=['rgba(74,102,157,.25)','rgba(20,41,84,.28)','rgba(142,162,182,.2)','rgba(56,82,138,.23)','rgba(21,39,68,.18)','rgba(117,145,181,.17)'],groups=col.map(()=>new Path2D()),detail=new Path2D(),ground=new Path2D();
 for(let row=0;row<31;row++){let y=row*7.7-1,x=-330-(row%2)*10,j=0;while(x<910){let z=row*153+j,w=15+Math.floor(rng(z)*17);groups[z%6].roundRect(x+.6,y+.5,w-1.05,6.65,.7);if(z%2===0){let rx=x+2+rng(z+7)*(w-4);detail.moveTo(rx,y+3.2);detail.lineTo(rx+2+rng(z+29)*5,y+3.8)}x+=w;j++}}
 for(let j=0;j<170;j++){let x=82+rng(j+90)*479,y=229+rng(j+230)*128;ground.moveTo(x,y);ground.lineTo(x+2+rng(j+34)*9,y+.8)}
 cache={col,groups,detail,ground};return cache
}
function opening(c,x1,x2,top,cx,eY,depth){
 c.fillStyle='#0b1422';c.fill(archPath(x1,x2,top,225,228,eY,cx));
 const ix1=x1+depth,ix2=x2-6,ic=(ix1+ix2)/2;
 const inner=archPath(ix1,ix2,top+18,211,217,eY+6,ic);c.save();try{c.clip(inner);
 c.fillStyle=grad(c,ic,15,ic,175,['#030b1a','#111b30','#332e2b','#865c35','#a06a32']);c.fillRect(x1,0,x2-x1,189);
 for(let y=20;y<174;y+=6){line(c,[[x1,y],[x2,y+.5]],'rgba(58,45,44,.24)',.65);for(let x=x1+(Math.floor(y/6)%2)*8;x<x2;x+=15)line(c,[[x,y],[x,y+4]],'rgba(78,51,34,.23)',.55)}
 // Real blue overhead projector pool/shaft, broad and translucent rather than flat white shapes.
 for(let i=0;i<5;i++){const w=28-i*3;fill(c,[[ic-w*.7,34],[ic+w*.7,34],[ic+w,160],[ic-w,169]],'rgba(116,167,222,.075)',.10)}
 line(c,[[ic-31,34],[ic+28,34]],'rgba(142,182,225,.66)',3.2);
 c.fillStyle=grad(c,ix1,168,ix2,221,['#887f81','#66798f','#53677c']);c.fillRect(x1,169,x2-x1,52);
 line(c,[[ix1,169],[ix2,170]],'rgba(221,169,102,.35)',1);
 }finally{c.restore()}
 curve(c,[[x1+3,224],[x1+1,eY-10],[cx-50,top+4],[cx,top+1]],'rgba(124,158,207,.56)',depth*.67);
 line(c,[[x1+3,eY],[x1+3,222]],'rgba(124,157,202,.62)',depth*.72);
 curve(c,[[cx,top+4],[cx+47,top+10],[x2-6,eY-16],[x2-7,134]],'#101d34',5);
 line(c,[[x2-5,132],[x2-5,222]],'#081429',6);
 line(c,[[ix1,208],[ix2,215]],'rgba(28,36,49,.76)',2.8);
}
function scene(c,k){const g=masonry();
 c.fillStyle=grad(c,80,0,560,231,['#435987','#526ea5','#2b426b','#42638b']);c.fillRect(80,0,480,229);
 c.save();try{c.translate(k.pan,0);for(let i=0;i<g.col.length;i++){c.fillStyle=g.col[i];c.fill(g.groups[i])}c.strokeStyle='rgba(161,174,186,.17)';c.lineWidth=.7;c.stroke(g.detail);
 opening(c,-105,64,1,-21,79,19);
 opening(c,199,362,0,281,88,22);
 opening(c,505,677,4,588,92,20);
 for(const [l,r] of [[-330,-105],[64,199],[362,505],[677,910]]){line(c,[[l,132],[r,134]],'rgba(138,151,164,.44)',2.3);line(c,[[l,135],[r,137]],'rgba(29,45,70,.43)',1)}
 // Preserve the sill edges by drawing only a short base of masonry at front.
 line(c,[[-100,225],[699,230]],'#18283e',4);
 }finally{c.restore()}
 c.fillStyle=grad(c,80,230,560,360,['#3d4143','#34383e','#191f2a','#2d3436']);c.fillRect(80,230,480,130);
 c.strokeStyle='rgba(138,132,109,.24)';c.lineWidth=.8;c.stroke(g.ground);
 fill(c,[[82,247],[170,235],[241,269],[130,304],[220,359],[80,359]],'rgba(129,117,89,.13)',.07);
 fill(c,[[432,237],[557,235],[559,329],[484,307],[398,276]],'rgba(96,105,102,.13)',.10);
 const [x,y,rx,ry,a]=k.shadow;c.save();try{c.globalAlpha*=a;fill(c,[[x-12,y-9],[x+45,y-13],[x+rx+60,y+12],[x+rx+9,y+24],[x-5,y+15],[x-38,y+7]],'rgba(9,16,27,.58)',.19);ellipse(c,x,y,rx*.58,ry,'rgba(5,10,19,.35)')}finally{c.restore()}
}
function shoe(c,ank,toe,near){const n=normal(ank,toe),p=[[ank[0]+n[0]*5,ank[1]+n[1]*5],[ank[0]-n[0]*5,ank[1]-n[1]*5],[toe[0]-n[0]*4,toe[1]-n[1]*4],[toe[0]+n[0]*5,toe[1]+n[1]*5]];fill(c,p,near?'#283247':'#1e283b',.12);line(c,[p[1],p[2]],'#66778e',1.1)}
function leg(c,l,near){const [p,k,a,toe]=l;let col=grad(c,p[0]-12,p[1],k[0]+9, a[1],near?['#8ba8d0','#92acc8','#6587b8','#abc5d9']:['#526d9c','#678cb9','#3f5e8d','#91a9c5']);
 limb(c,[p,k,a],[25,21,13],col);line(c,[p,k,a],near?'rgba(40,67,113,.55)':'rgba(22,43,82,.40)',2.5);
 line(c,[[k[0]+3,k[1]-3],[k[0]+7,k[1]+9]],'rgba(200,219,236,.44)',2.3);
 shoe(c,a,toe,near)
}
function arm(c,a,near){const [s,e,w,h]=a;limb(c,[s,e,w],[12,9,6.5],near?grad(c,s[0],s[1],w[0],w[1],['#ca9b88','#b67b78','#87575c']):grad(c,s[0],s[1],w[0],w[1],['#b27d79','#98646a','#704d58']));
 const q=s.map((v,i)=>v+(e[i]-v)*.36);limb(c,[s,q],[18,16],near?'#dbe4ed':'#a7bed7');limb(c,[w,h],[6.7,6.4],near?'#b77e80':'#926269');ellipse(c,h[0],h[1],3.8,4.5,near?'#bb8c88':'#996c71')
}
function torso(c,k){const v=[k.p[0]-k.s[0],k.p[1]-k.s[1]],n=normal(k.s,k.p),center=[(k.s[0]+k.p[0])*.5,(k.s[1]+k.p[1])*.5];
 const p=tape([k.s,center,k.p],[k.body[0],k.body[0]*.86,k.body[1]]);
 fill(c,p,grad(c,k.s[0]-12,k.s[1]-4,k.p[0]+12,k.p[1]+6,['#dbe3ec','#e5e5ea','#adbfda','#759ac6']),.14);
 c.save();try{c.clip(path(p,.14));for(let i=1;i<6;i++){let u=(i-3)*.12;curve(c,[[k.s[0]+n[0]*u*k.body[0],k.s[1]+n[1]*u*k.body[0]],[center[0]+n[0]*u*k.body[0]*1.3,center[1]+n[1]*u*k.body[0]*1.3],[k.p[0]+n[0]*u*k.body[1],k.p[1]+n[1]*u*k.body[1]],[k.p[0]+n[0]*u*k.body[1],k.p[1]+n[1]*u*k.body[1]]],i%2?'rgba(129,147,179,.34)':'rgba(249,246,239,.40)',1.2)}}finally{c.restore()}
 const low=k.p.map((p,i)=>p+v[i]*.12);limb(c,[k.p,low],[k.body[1]+2,k.body[1]+2],'#7595bc');
 line(c,[[k.p[0]+n[0]*k.body[1]/2,k.p[1]+n[1]*k.body[1]/2],[k.p[0]-n[0]*k.body[1]/2,k.p[1]-n[1]*k.body[1]/2]],'#26364c',3)
}
function head(c,k){let h=k.h,s=k.s;let a=Math.atan2(h[0]-s[0],-(h[1]-s[1]));c.save();try{c.translate(h[0],h[1]);c.rotate(a);
 const skin=grad(c,-10,-14,11,15,['#e1ad9a','#bc8d83','#a66e70','#94636c']);
 fill(c,[[-10,-7],[-6,-13],[3,-13],[10,-6],[10,4],[7,11],[1,15],[-6,12],[-10,5]],skin,.16);
 fill(c,[[-10,-5],[-13,-10],[-8,-16],[1,-17],[9,-14],[12,-8],[8,-5],[3,-10],[-4,-10],[-8,-6]],'#ac9974',.15);
 curve(c,[[-9,-12],[-5,-17],[5,-17],[10,-11]],'rgba(237,219,167,.76)',2.35);
 const d=k.face;line(c,[[-5+d*2,-2],[-1+d*2,-1]],'#6b5151',1);line(c,[[3+d*2,-2],[7+d*2,-1]],'#6b5151',1);line(c,[[d*2,2],[2+d*2,5]],'rgba(124,68,71,.65)',1);line(c,[[-3+d*2,9],[3+d*2,9]],'#9b6164',1.1);
 }finally{c.restore()}}
function dancer(c,k){leg(c,k.l1,false);leg(c,k.l2,true);arm(c,k.a1,false);torso(c,k);limb(c,[k.s,k.h],[8.5,7.5],'#b48183');head(c,k);arm(c,k.a2,true)}
function draw(c,t){if(!Number.isFinite(t)||t<START||t>=END||H.shot111SourceOff)return false;const k=sample(t);c.save();try{c.fillStyle='#000';c.fillRect(0,0,W,HEIGHT);c.scale(2,2);c.beginPath();c.rect(82,1,478,358);c.clip();scene(c,k);dancer(c,k)}finally{c.restore()}return true}
function compose(ctx,t,base,makeSurface){if(!Number.isFinite(t)||t<START||t>=END||H.shot111SourceOff)return base(ctx,t);try{let s=makeSurface();if(draw(s.getContext('2d'),t)){ctx.save();try{ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.drawImage(s,0,0)}finally{ctx.restore()}return H.storyboard.shots[110]}}catch(_){}return base(ctx,t)}
let layer=null,fault=null;
function renderLayer(ctx,t){
 if(H.shot111SourceOff||fault||!Number.isFinite(t)||t<173.713||t>=174.879)return false;
 try{if(!layer){layer=typeof OffscreenCanvas==='function'?new OffscreenCanvas(1280,720):root.document.createElement('canvas');layer.width=1280;layer.height=720;}
 const lc=layer.getContext('2d');if(!lc)throw Error('shot111 layer unavailable');
 lc.setTransform(1,0,0,1,0,0);lc.globalAlpha=1;lc.globalCompositeOperation='source-over';lc.clearRect(0,0,1280,720);
 if(!draw(lc,t))return false;
 ctx.save();try{ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.drawImage(layer,0,0);}finally{ctx.restore()}
 return true;}catch(e){fault=e&&e.message?e.message:String(e);layer=null;return false}
}
H.shot111SourceStage={sample,draw:renderLayer,status:()=>({active:!H.shot111SourceOff&&!fault,fault})};

})(typeof window!=='undefined'?window:globalThis);
