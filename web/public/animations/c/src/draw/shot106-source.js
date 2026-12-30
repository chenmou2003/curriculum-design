/* #106 independent source-scale low-angle aerial rotation, landing and recovery.
 * Real observed pose anchors; white long-sleeve striped shirt, black shorts, single body. */
(function(root){
'use strict';const H=root.Heji;if(!H)return;const START=165.879,END=169.346,W=1280,HEIGHT=720;
// h head, s shoulder midpoint, p pelvis; connected arms/legs, toe points from actual source.
// aVis and lVis reduce only overlapping far limbs during true occlusion, not source limbs.
const F=[
{t:165.979,h:[399,160],s:[383,176],p:[369,213],a1:[[369,174],[355,159],[369,137],[373,134]],a2:[[395,178],[421,188],[433,202],[434,208]],l1:[[363,213],[342,217],[323,234],[314,236]],l2:[[375,216],[366,259],[384,295],[390,304]],body:[30,20],face:-.6,aVis:[1,1],lVis:[1,1],shadow:[348,265,28,12,.24]},
{t:166.213,h:[382,151],s:[369,166],p:[342,194],a1:[[361,171],[337,177],[312,174],[308,172]],a2:[[378,165],[386,153],[391,150],[393,149]],l1:[[338,194],[308,204],[320,227],[330,238]],l2:[[345,197],[319,201],[308,225],[300,233]],body:[30,21],face:-.25,aVis:[1,.27],lVis:[1,.8],shadow:[280,218,38,10,.39]},
{t:166.479,h:[378,145],s:[362,158],p:[335,172],a1:[[362,153],[360,134],[362,119],[363,112]],a2:[[357,165],[338,184],[326,196],[321,201]],l1:[[331,169],[306,149],[290,161],[278,163]],l2:[[337,175],[320,193],[309,219],[302,227]],body:[29,21],face:-.15,aVis:[1,1],lVis:[1,1],shadow:[293,209,42,17,.43]},
{t:166.746,h:[392,151],s:[372,145],p:[336,144],a1:[[371,151],[357,169],[348,181],[343,187]],a2:[[376,140],[380,130],[382,131],[382,133]],l1:[[332,144],[310,134],[294,148],[285,145]],l2:[[335,148],[321,153],[318,168],[315,174]],body:[29,21],face:.2,aVis:[1,.35],lVis:[1,.88],shadow:[276,149,29,12,.32]},
{t:167.046,h:[402,173],s:[383,155],p:[352,132],a1:[[389,151],[414,132],[430,126],[435,124]],a2:[[378,158],[374,168],[383,176],[388,175]],l1:[[348,129],[328,113],[317,134],[310,140]],l2:[[357,131],[367,101],[347,96],[338,92]],body:[30,21],face:.8,aVis:[1,.65],lVis:[1,1],shadow:[347,185,31,16,.18]},
{t:167.313,h:[403,195],s:[394,176],p:[392,145],a1:[[389,178],[384,167],[379,150],[377,145]],a2:[[399,175],[419,151],[429,127],[429,119]],l1:[[387,144],[377,133],[382,100],[372,91]],l2:[[397,143],[410,136],[396,109],[391,102]],body:[30,21],face:.2,aVis:[1,1],lVis:[1,.9],shadow:[371,205,23,10,.12]},
{t:167.613,h:[399,211],s:[405,192],p:[430,163],a1:[[397,188],[367,165],[351,149],[344,142]],a2:[[416,192],[423,174],[420,167],[416,166]],l1:[[431,158],[448,175],[474,180],[483,188]],l2:[[435,164],[437,203],[466,208],[477,216]],body:[30,21],face:-.75,aVis:[1,.34],lVis:[1,1],shadow:[412,243,29,11,.19]},
{t:167.879,h:[402,229],s:[423,216],p:[461,218],a1:[[423,207],[416,199],[433,181],[439,177]],a2:[[430,224],[441,224],[447,224],[449,224]],l1:[[460,214],[469,263],[489,305],[496,321]],l2:[[463,222],[467,270],[480,310],[487,327]],body:[29,22],face:-1,aVis:[1,.22],lVis:[1,.66],shadow:[469,330,25,10,.37]},
{t:168.213,h:[429,228],s:[450,242],p:[497,267],a1:[[442,245],[439,277],[432,302],[430,309]],a2:[[459,244],[484,254],[483,282],[481,294]],l1:[[489,266],[462,294],[501,324],[523,341]],l2:[[501,270],[483,302],[508,326],[515,341]],body:[34,23],face:-1,aVis:[1,.72],lVis:[1,.83],shadow:[495,340,34,8,.48]},
{t:168.479,h:[442,200],s:[461,222],p:[493,261],a1:[[449,227],[440,253],[422,268],[413,269]],a2:[[470,226],[491,245],[485,269],[484,281]],l1:[[486,260],[458,286],[480,326],[492,338]],l2:[[497,264],[494,304],[514,342],[520,351]],body:[35,24],face:-1,aVis:[1,1],lVis:[1,1],shadow:[488,344,36,8,.53]},
{t:168.813,h:[451,172],s:[470,195],p:[482,246],a1:[[455,200],[438,230],[430,245],[425,250]],a2:[[484,196],[503,221],[492,244],[487,249]],l1:[[471,245],[459,283],[446,321],[435,333]],l2:[[493,245],[512,286],[535,331],[543,348]],body:[41,24],face:-.55,aVis:[1,1],lVis:[1,1],shadow:[487,344,59,8,.58]},
{t:169.246,h:[459,174],s:[469,198],p:[477,245],a1:[[450,201],[447,230],[436,254],[435,258]],a2:[[486,198],[504,225],[521,245],[529,249]],l1:[[466,244],[456,286],[441,328],[430,340]],l2:[[489,245],[510,286],[535,334],[548,350]],body:[42,25],face:-.35,aVis:[1,1],lVis:[1,1],shadow:[487,345,61,8,.59]}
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
// Low camera, perspective wall and ceiling with near/middle/far openings.
function project(u,v){return[80+480*u,(-27+145*u)+(355-204*u)*v]}
let masonryCache;
function masonry(){
 if(masonryCache)return masonryCache;
 const cols=['rgba(82,107,163,.24)','rgba(26,40,85,.38)','rgba(141,158,173,.14)','rgba(59,80,130,.27)','rgba(18,35,68,.27)','rgba(118,142,177,.16)'],groups=cols.map(()=>new Path2D()),scratch=new Path2D();
 for(let r=0;r<33;r++){let v=r/32,u=-(r%2)*.018,j=0;while(u<1){let z=r*61+j,du=(.045-.019*Math.max(0,u))*(.85+rng(z)*.28),a=project(u+.0015,v+.0026),b=project(u+du-.0012,v+.0026),c=project(u+du-.0012,v+.0285),d=project(u+.0015,v+.0285),p=groups[z%6];p.moveTo(...a);p.lineTo(...b);p.lineTo(...c);p.lineTo(...d);p.closePath();if(z%2===0){let q=project(u+du*.18,v+.014),s=project(u+du*.50,v+.015);scratch.moveTo(...q);scratch.lineTo(...s)}u+=du;j++}}
 let ceiling=new Path2D();for(let i=0;i<110;i++){let u=rng(i+7),x=82+478*u,y=(118*u)*rng(i+17)-7;ceiling.moveTo(x,y);ceiling.lineTo(x+2+rng(i+4)*5,y+1.5);}
 const floor=new Path2D();for(let i=0;i<130;i++){let x=82+rng(i+301)*477,y=273+rng(i+599)*85;floor.moveTo(x,y);floor.lineTo(x+3+rng(i+43)*8,y+.7)}
 masonryCache={cols,groups,scratch,ceiling,floor};return masonryCache;
}
function arch(x1,x2,top,cx,edgeY,y1,y2){const p=new Path2D();p.moveTo(x1,y1);p.lineTo(x1,edgeY);p.bezierCurveTo(x1,edgeY-(edgeY-top)*.55,cx-(x2-x1)*.28,top,cx,top);p.bezierCurveTo(cx+(x2-x1)*.28,top,x2,edgeY-(edgeY-top)*.51,x2,edgeY);p.lineTo(x2,y2);p.closePath();return p}
function opening(c,o){
 const [x1,x2,top,cx,eY,y1,y2,depth,warm]=o;
 c.fillStyle=warm?'#25212a':'#071426';c.fill(arch(x1,x2,top,cx,eY,y1,y2));
 const inner=arch(x1-depth*.24,x2-depth,top+depth*.41,cx-depth*.45,eY+depth*.25,y1-3,y2-3);
 c.save();try{c.clip(inner);
 c.fillStyle=warm?grad(c,cx,top,cx,y2,['#071220','#101e35','#574232','#b07935','#ac7332']):grad(c,cx,top,cx,y2,['#0a1427','#0d1a2d','#142238']);c.fillRect(x1-depth,top,x2-x1+depth,y2-top);
 if(warm){for(let y=top+3;y<y2-13;y+=5.4){line(c,[[x1-depth,y],[x2,y+1]],'rgba(91,63,38,.28)',.75);for(let x=x1+(Math.floor(y)%2)*8;x<x2;x+=14)line(c,[[x,y],[x+.4,y+4]],'rgba(64,46,43,.22)',.6)}}
 c.fillStyle=grad(c,x1,y1-30,x2,y2,['#888694','#687c9d','#596a83']);c.fillRect(x1-depth,y1-39,x2-x1+depth,44);
 if(warm)line(c,[[x1-depth,y1-36],[x2,y2-33]],'rgba(220,160,91,.4)',.75);
 }finally{c.restore()}
 // Blue lit inner reveal to right and soffit, near arch larger in perspective.
 c.strokeStyle='#222c40';c.lineWidth=depth*.70;c.stroke(arch(x1,x2,top,cx,eY,y1,y2));
 const lx=x2-depth,cc=cx-depth*.45;
 curve(c,[[lx,y2-3],[lx,eY+depth*.25],[cc+((lx-cc)*.7),top+depth*.45],[cc,top+depth*.41]],warm?'#7696bc':'#425f8c',Math.max(2,depth*.58));
 line(c,[[lx,eY+depth*.25],[lx,y2-3]],warm?'#7194b9':'#425f8c',Math.max(2,depth*.55));
 curve(c,[[x1,eY],[x1,top+depth*.25],[cx-(x2-x1)*.28,top],[cx,top]],'rgba(115,147,194,.48)',Math.max(2,depth*.32));
 // sill/floor edge slanted to vanishing point.
 line(c,[[x1,y1],[x2,y2]],'#22324b',Math.max(2,depth*.23));
}
function scene(c){const m=masonry();
 c.fillStyle=grad(c,80,0,560,180,['#2c3d69','#595652','#55544f','#37465d']);c.fillRect(80,0,480,360);
 c.strokeStyle='rgba(190,184,166,.13)';c.lineWidth=.65;c.stroke(m.ceiling);
 fill(c,[project(0,0),project(1,0),project(1,1),project(0,1)],grad(c,80,45,560,285,['#354b80','#3b537e','#253b65','#58779c']),0);
 c.save();try{c.clip(path([project(0,0),project(1,0),project(1,1),project(0,1)],0));for(let i=0;i<m.cols.length;i++){c.fillStyle=m.cols[i];c.fill(m.groups[i])}c.strokeStyle='rgba(151,166,183,.23)';c.lineWidth=.6;c.stroke(m.scratch)}finally{c.restore()}
 line(c,[[82,1],[490,118],[556,146]],'#30445c',4);
 line(c,[[92,3],[488,119],[552,144]],'rgba(132,151,169,.50)',1.8);
 // Descending real visible arches: near left cropped, middle warmed, narrow right dark.
 opening(c,[59,242,49,146,139,311,303,24,1]);
 opening(c,[347,428,117,381,167,288,279,15,1]);
 opening(c,[475,521,151,495,183,271,264,7,0]);
 // Dark edge of a fourth opening just at far-right crop.
 opening(c,[553,574,141,563,159,262,258,4,0]);
 // Two horizontal ridges from the same wall/plinth and low oblique floor.
 line(c,[[81,218],[246,207],[430,211],[556,220]],'rgba(69,103,155,.28)',3);
 line(c,[[81,324],[240,307],[429,283],[559,267]],'#7f8a93',3.2);
 fill(c,[[80,333],[242,310],[430,285],[560,269],[560,360],[80,360]],grad(c,90,330,560,360,['#14253e','#364354','#49535a','#28383d']),0);
 c.save();try{c.clip(path([[80,333],[242,310],[430,285],[560,269],[560,360],[80,360]],0));c.strokeStyle='rgba(164,172,159,.23)';c.lineWidth=.7;c.stroke(m.floor)}finally{c.restore()}
 // Top right hanging light and cable matching source high background.
 curve(c,[[489,121],[497,111],[520,113],[530,105]],'rgba(12,23,45,.64)',1.9);line(c,[[489,121],[497,128],[502,134]],'#1c2b46',1.8);
 ellipse(c,506,137,4,6,'#15253e');
}
function sock(c,ank,toe,near){let n=normal(ank,toe);const p=[[ank[0]+n[0]*4.5,ank[1]+n[1]*4.5],[ank[0]-n[0]*4.5,ank[1]-n[1]*4.5],[toe[0]-n[0]*3.8,toe[1]-n[1]*3.8],[toe[0]+n[0]*4.5,toe[1]+n[1]*4.5]];fill(c,p,near?'#d9d7d2':'#9ba6ae',.11);line(c,[p[0],p[3]],near?'#bd6d5b':'#9e695d',1.7)}
function leg(c,l,near,a){if(a<.01)return;c.save();try{c.globalAlpha*=a;
 const [p,k,ank,toe]=l;
 const mid=p.map((v,i)=>v+(k[i]-v)*.42);const shin=grad(c,p[0]-6,p[1],ank[0]+4,ank[1],near?['#b77f65','#9a604e','#6d4240']:['#956253','#754b46','#533b3e']);
 limb(c,[p,k,ank],[14.5,10.5,6.4],shin);
 limb(c,[p,mid],[18,15],near?'#101722':'#0a111c');line(c,[p,mid],'rgba(127,151,177,.22)',1.9);
 const sockTop=ank.map((v,i)=>v+(k[i]-v)*.12);limb(c,[sockTop,ank],[7,6.3],near?'#e5e1dc':'#bcc3cc');sock(c,ank,toe,near);
 }finally{c.restore()}}
function arm(c,a,near,alpha){if(alpha<.01)return;c.save();try{c.globalAlpha*=alpha;const [s,e,w,h]=a;
 limb(c,[s,e,w],[10,8,6],near?grad(c,s[0],s[1],w[0],w[1],['#ece8e4','#d7cdd0','#a4b2cc']):grad(c,s[0],s[1],w[0],w[1],['#bebcc5','#8fa1bd','#6f84a6']));
 line(c,[s,e,w],'rgba(230,231,241,.40)',1.3);limb(c,[w,h],[6,5],near?'#a26855':'#835044');ellipse(c,h[0],h[1],3.1,3.9,near?'#a86d59':'#86514b');
 }finally{c.restore()}}
function torso(c,k){
 const v=[k.p[0]-k.s[0],k.p[1]-k.s[1]],n=normal(k.s,k.p),center=[(k.s[0]+k.p[0])/2,(k.s[1]+k.p[1])/2];
 const pp=tape([k.s,center,k.p],[k.body[0],k.body[0]*.86,k.body[1]]);
 fill(c,pp,grad(c,k.s[0]-8,k.s[1]-5,k.p[0]+6,k.p[1]+5,['#ede7e5','#d1c9cb','#b6b9c9','#8898b6']),.11);
 c.save();try{c.clip(path(pp,.11));for(let u=.15;u<=.93;u+=.095){let x=k.s[0]+v[0]*u,y=k.s[1]+v[1]*u;line(c,[[x+n[0]*k.body[0],y+n[1]*k.body[0]],[x-n[0]*k.body[0],y-n[1]*k.body[0]]],'rgba(109,88,93,.45)',1.15)}}finally{c.restore()}
 const low=k.p.map((p,i)=>p+v[i]*.10);limb(c,[k.p,low],[k.body[1]+2,k.body[1]],'#171d28');
}
function head(c,k){let h=k.h,s=k.s;const a=Math.atan2(h[0]-s[0],-(h[1]-s[1]));
 c.save();try{c.translate(h[0],h[1]);c.rotate(a);
 ellipse(c,0,0,8.8,11.8,grad(c,-8,-10,8,11,['#b47b61','#a46d55','#754943','#624047']));
 fill(c,[[-8,-2],[-10,-7],[-7,-12],[2,-13],[8,-10],[9,-3],[5,-4],[2,-7],[-4,-6],[-7,-1]],'#392d2a',.13);
 line(c,[[-6,-9],[-1,-10],[4,-9]],'#79584a',1.4);
 if(Math.abs(k.face)>.1){const d=k.face<0?-1:1;
 fill(c,[[d*3,-5],[d*7,-3],[d*9,0],[d*7,3],[d*5,6],[d*2,7]],'rgba(204,145,116,.7)',.12);line(c,[[d*3,-2],[d*6,-2]],'#4a3331',1.0)}
 }finally{c.restore()}}
function dancer(c,k){
 let [x,y,rx,ry,a]=k.shadow;c.save();try{c.globalAlpha*=a;ellipse(c,x,y,rx,ry,'rgba(4,14,28,.65)');ellipse(c,x-3,y+1,rx*.65,ry*.6,'rgba(2,10,20,.55)')}finally{c.restore()}
 leg(c,k.l2,false,k.lVis[1]);leg(c,k.l1,true,k.lVis[0]);
 arm(c,k.a1,false,k.aVis[0]);torso(c,k);limb(c,[k.s,k.h],[9,7],'#a06c57');head(c,k);arm(c,k.a2,true,k.aVis[1]);
}
function draw(c,t){if(!Number.isFinite(t)||t<START||t>=END||H.shot106SourceOff)return false;let k=sample(t);c.save();try{c.fillStyle='#000';c.fillRect(0,0,W,HEIGHT);c.scale(2,2);c.beginPath();c.rect(80,1,480,358);c.clip();scene(c);dancer(c,k)}finally{c.restore()}return true}
function compose(ctx,t,base,makeSurface){if(!Number.isFinite(t)||t<START||t>=END||H.shot106SourceOff)return base(ctx,t);try{let s=makeSurface();if(draw(s.getContext('2d'),t)){ctx.save();try{ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.drawImage(s,0,0)}finally{ctx.restore()}return H.storyboard.shots[105]}}catch(_){}return base(ctx,t)}
let layer=null,fault=null;
function renderLayer(ctx,t){
 if(H.shot106SourceOff||fault||!Number.isFinite(t)||t<165.879||t>=169.346)return false;
 try{if(!layer){layer=typeof OffscreenCanvas==='function'?new OffscreenCanvas(1280,720):root.document.createElement('canvas');layer.width=1280;layer.height=720;}
 const lc=layer.getContext('2d');if(!lc)throw Error('shot106 layer unavailable');
 lc.setTransform(1,0,0,1,0,0);lc.globalAlpha=1;lc.globalCompositeOperation='source-over';lc.clearRect(0,0,1280,720);
 if(!draw(lc,t))return false;
 ctx.save();try{ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.drawImage(layer,0,0);}finally{ctx.restore()}
 return true;}catch(e){fault=e&&e.message?e.message:String(e);layer=null;return false}
}
H.shot106SourceStage={sample,draw:renderLayer,status:()=>({active:!H.shot106SourceOff&&!fault,fault})};

})(typeof window!=='undefined'?window:globalThis);
