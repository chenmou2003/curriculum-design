/* Source-anchored close medium shot #121; single man, fixed microphone, fixed pale leaded window. */
(function(root){
'use strict';const H=root.Heji;if(!H)return;
const START=186.879,END=189.013,W=1280,HEIGHT=720;
const F=[
{t:186.913,head:[327,139,83,110,.025],eyes:[.20,-.15],mouth:.35,s:[330,221],p:[337,347],lr:[[228,225],[425,225]],a1:[[228,228],[211,300],[201,359],[203,382]],a2:[[425,228],[448,283],[456,318],[443,319]],width:[44,38,29],collar:[288,197,354,234],belt:[328,359,70,8],mic:[339,162,22,39]},
{t:187.146,head:[317,133,82,111,.025],eyes:[.72,.05],mouth:.18,s:[316,214],p:[322,351],lr:[[231,220],[406,224]],a1:[[231,222],[206,295],[187,356],[180,375]],a2:[[406,225],[420,292],[421,352],[420,372]],width:[43,36,26],collar:[282,191,349,233],belt:[301,359,59,8],mic:[339,162,22,39]},
{t:187.413,head:[309,96,91,125,.015],eyes:[.63,.14],mouth:.02,s:[303,182],p:[309,339],lr:[[207,188],[385,195]],a1:[[207,191],[172,276],[162,341],[157,366]],a2:[[385,195],[392,272],[387,350],[388,370]],width:[47,36,28],collar:[274,159,343,192],belt:[305,349,60,8],mic:[339,162,22,39]},
{t:187.646,head:[305,105,86,118,-.13],eyes:[.23,-.04],mouth:.62,s:[307,190],p:[314,342],lr:[[213,201],[390,194]],a1:[[213,205],[190,280],[181,349],[181,368]],a2:[[390,197],[402,274],[411,350],[412,373]],width:[45,37,27],collar:[270,162,344,203],belt:[308,353,58,8],mic:[339,162,22,39]},
{t:187.913,head:[308,116,83,111,-.16],eyes:[.61,-.65],mouth:.38,s:[323,201],p:[337,350],lr:[[238,217],[412,207]],a1:[[238,219],[214,308],[243,334],[252,316]],a2:[[412,211],[439,299],[460,331],[472,317]],width:[44,36,27],collar:[289,179,354,215],belt:[310,358,64,8],mic:[339,162,22,39]},
{t:188.146,head:[335,130,84,115,.015],eyes:[.55,-.1],mouth:.05,s:[352,213],p:[360,352],lr:[[263,226],[448,214]],a1:[[263,226],[221,330],[277,267],[291,257]],a2:[[448,214],[468,321],[403,272],[391,255]],width:[45,39,27],collar:[311,187,380,226],belt:[333,350,60,8],mic:[339,162,22,39]},
{t:188.413,head:[356,104,87,123,.04],eyes:[.7,.12],mouth:.83,s:[369,181],p:[376,340],lr:[[282,191],[470,171]],a1:[[282,191],[265,307],[285,288],[290,273]],a2:[[470,171],[495,298],[426,272],[417,253]],width:[45,40,29],collar:[333,157,397,191],belt:[340,331,75,10],mic:[339,162,22,39]},
{t:188.646,head:[356,99,87,130,.035],eyes:[.80,.02],mouth:.9,s:[372,179],p:[379,340],lr:[[267,183],[466,178]],a1:[[267,184],[248,289],[290,305],[299,287]],a2:[[466,178],[485,310],[435,282],[428,263]],width:[47,39,28],collar:[333,152,392,190],belt:[345,339,68,11],mic:[339,162,22,39]},
{t:188.913,head:[342,123,83,112,-.09],eyes:[.48,-.42],mouth:.47,s:[356,205],p:[345,350],lr:[[254,220],[442,199]],a1:[[254,221],[239,320],[194,357],[193,351]],a2:[[442,199],[459,319],[377,281],[355,263]],width:[45,39,29],collar:[310,176,376,224],belt:[322,358,63,8],mic:[339,162,22,39]},
{t:188.979,head:[337,126,83,114,-.1],eyes:[.45,-.45],mouth:.25,s:[350,207],p:[342,353],lr:[[250,223],[442,206]],a1:[[250,223],[225,320],[197,339],[192,327]],a2:[[442,207],[457,321],[381,293],[353,283]],width:[45,39,29],collar:[304,180,376,226],belt:[320,359,63,8],mic:[339,162,22,39]}
];
const lerp=(a,b,u)=>a+(b-a)*u;
function sample(t){if(!Number.isFinite(t))return null;let i=0;while(i<F.length-2&&t>F[i+1].t)i++;const a=F[i],b=F[i+1],u=Math.max(0,Math.min(1,(t-a.t)/(b.t-a.t)));const blend=(x,y)=>Array.isArray(x)?x.map((v,j)=>blend(v,y[j])):lerp(x,y,u);return Object.fromEntries(Object.keys(a).map(k=>[k,blend(a[k],b[k])]))}
function path(p,s=.12){const q=new Path2D();q.moveTo(...p[0]);for(let i=0;i<p.length;i++){const a=p[(i+p.length-1)%p.length],b=p[i],c=p[(i+1)%p.length],d=p[(i+2)%p.length];q.bezierCurveTo(b[0]+(c[0]-a[0])*s,b[1]+(c[1]-a[1])*s,c[0]-(d[0]-b[0])*s,c[1]-(d[1]-b[1])*s,...c)}q.closePath();return q}
function fill(c,p,color,s=.12){c.fillStyle=color;c.fill(path(p,s))}
function grad(c,x,y,x2,y2,colors){const g=c.createLinearGradient(x,y,x2,y2);colors.forEach((co,i)=>g.addColorStop(i/(colors.length-1),co));return g}
function line(c,p,color,w=1){c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(...p[0]);p.slice(1).forEach(v=>c.lineTo(...v));c.stroke()}
function curve(c,p,color,w=1){c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(...p[0]);c.bezierCurveTo(...p[1],...p[2],...p[3]);c.stroke()}
function ellipse(c,x,y,rx,ry,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill()}
function background(c){
 c.fillStyle=grad(c,80,0,560,360,['#b7b5c9','#c9c4d6','#bcb7cb','#b9bfcb']);c.fillRect(80,0,480,360);
 for(let x=84;x<560;x+=12)line(c,[[x,2],[x,356]],'rgba(104,118,142,.16)',.8);
 for(let y=8;y<360;y+=11)line(c,[[80,y],[560,y]],'rgba(99,113,132,.19)',.7);
 // Broad projection of the Gothic rose: thick, cool grey lead tracery over the tiny window panes.
 const dark='rgba(99,104,132,.38)';
 for(const p of [[[84,147],[109,87],[158,21],[218,0]],[[560,146],[525,80],[481,20],[422,0]],
 [[226,1],[210,112],[234,241],[222,358]],[[411,0],[432,112],[415,236],[430,360]],
 [[116,53],[133,146],[121,236],[127,359]],[[531,40],[517,151],[523,256],[519,359]],
 [[177,0],[196,94],[168,175],[166,360]],[[469,0],[442,99],[480,199],[470,360]],
 [[103,253],[211,247],[428,252],[551,247]]])curve(c,p,dark,13);
 const cx=320,cy=188;
 for(let i=0;i<12;i++){
  const a=-Math.PI*.94+i*Math.PI/10.8;
  const p=(r,offset)=>[cx+Math.cos(a+offset)*r,cy+Math.sin(a+offset)*r*.88];
  curve(c,[p(20,-.04),p(90,-.12),p(163,.22),p(244,.04)],'rgba(109,108,132,.34)',17);
  const [x,y]=p(149,.14);
  const rx=18+(i%3)*4,ry=15+(i%4)*3;
  // Hand-formed trefoil/quatrefoil shapes rather than flat crosses.
  c.strokeStyle='rgba(102,106,133,.32)';c.lineWidth=7;c.beginPath();c.moveTo(x-rx,y);
  c.bezierCurveTo(x-rx*1.25,y-ry,x-rx*.45,y-ry*1.35,x,y-ry*.65);
  c.bezierCurveTo(x+rx*.65,y-ry*1.5,x+rx*1.3,y-ry,x+rx,y);
  c.bezierCurveTo(x+rx*1.4,y+ry,x+rx*.7,y+ry*1.2,x,y+ry*.55);
  c.bezierCurveTo(x-rx*.65,y+ry*1.25,x-rx*1.4,y+ry,x-rx,y);c.stroke();
 }
 c.strokeStyle='rgba(103,107,133,.26)';c.lineWidth=16;c.beginPath();c.ellipse(320,180,208,188,0,Math.PI,Math.PI*2);c.stroke();
 c.fillStyle=grad(c,80,360,560,30,['rgba(214,216,226,.20)','rgba(219,199,217,.05)','rgba(216,205,230,.22)']);c.fillRect(80,0,480,360);
}
function drawHead(c,k){
 const [x,y,w,h,r]=k.head;c.save();try{c.translate(x,y);c.rotate(r);c.scale(w/72,h/95);
 const skin=grad(c,-33,-22,32,43,['#bd7866','#ca927d','#b57b6e','#976265']);
 fill(c,[[-29,-8],[-36,-13],[-38,-4],[-35,8],[-29,12],[-25,5]],'#b26b64');
 fill(c,[[26,-6],[30,-9],[34,-5],[32,7],[28,13],[24,7]],'#aa6c62');
 fill(c,[[-30,-27],[-23,-34],[-8,-37],[10,-35],[24,-27],[30,-14],[29,5],[24,20],[15,32],[2,41],[-9,39],[-21,30],[-27,16],[-31,1]],skin,.16);
 // Side shading, cheek and jaw, forehead edge, distinct brown auburn quiff.
 fill(c,[[-29,-9],[-23,-16],[-19,8],[-15,29],[-6,38],[-22,29],[-28,13]],'rgba(115,67,67,.28)',.17);
 fill(c,[[19,-21],[27,-17],[27,7],[20,21],[14,28],[19,8]],'rgba(132,78,70,.18)');
 const hp=path([[-31,-3],[-36,-23],[-33,-34],[-24,-43],[-13,-47],[4,-49],[17,-46],[29,-38],[35,-29],[34,-15],[27,-3],[25,-20],[16,-26],[0,-29],[-18,-26],[-27,-17]],.14);
 c.fillStyle=grad(c,-33,-48,31,-8,['#c68432','#884317','#63361f','#422a20']);c.fill(hp);c.save();try{c.clip(hp);for(let i=0;i<12;i++){const u=i/11;curve(c,[[-30,-28+u*12],[-24,-49+u*13],[8,-50+u*20],[31,-28+u*16]],i%3?'rgba(182,113,52,.30)':'rgba(234,162,61,.48)',.9+u*.6)}}finally{c.restore()}
 const e=k.eyes[0],look=k.eyes[1];
 for(const ex of [-15,14]){
  curve(c,[[ex-9,-10],[ex-5,-14],[ex+3,-13],[ex+8,-10]],'#684940',1.8);
  fill(c,[[ex-8,-4],[ex-4,-4-e*3],[ex+4,-4-e*3],[ex+8,-4],[ex+4,-4+e*2],[ex-4,-4+e*2]],'#e2c3a9',.2);
  if(e>.25)ellipse(c,ex+look*3,-4,1.7,Math.max(.5,e*2.2),'#594b43');
  curve(c,[[ex-8,-4],[ex-4,-5-e*2],[ex+4,-5-e*2],[ex+8,-4]],'#664b45',.95);
 }
 fill(c,[[0,-7],[-3,3],[-5,9],[-1,13],[6,11],[4,2]],'rgba(129,67,61,.25)',.14);
 line(c,[[-5,10],[-1,12],[5,10]],'#985a52',.85);
 let m=k.mouth;fill(c,[[-10,22],[-3,20],[2,20],[9,21],[5,23+m*9],[-1,24+m*9],[-7,23+m*6]],'#985b58',.16);
 line(c,[[-8,22],[-1,22+m],[8,22]],'#714644',.8);
 }finally{c.restore()}
}
function hand(c,p){const [x,y]=p[0];fill(c,p,grad(c,x-6,y-6,x+28,y+25,['#d09a83','#bd7968','#a96160','#9b5755']),.12);
 curve(c,[p[2],p[3],p[4],p[5]],'rgba(116,64,54,.26)',.85)}
function microphone(c,k){const [x,y,w,h]=k.mic;c.fillStyle=grad(c,x-2,y,x+3,y,['#6d716a','#c8c8b6','#777f77']);c.fillRect(x-2,y+h,4,360-y-h);c.fillStyle='#989b8f';c.fillRect(x-4,y+h-2,8,13);let p=new Path2D();p.roundRect(x-w/2,y,w,h,1.6);c.fillStyle=grad(c,x-w/2,y,x+w/2,y,['#bebdae','#6b716b','#898e85','#9e9e8e']);c.fill(p);c.save();try{c.clip(p);for(let j=-12;j<45;j+=2.3){line(c,[[x-w/2,y+j],[x+w/2,y+j+12]],'rgba(35,42,39,.6)',.5);line(c,[[x+w/2,y+j],[x-w/2,y+j+12]],'rgba(236,224,200,.47)',.5)}}finally{c.restore()}c.strokeStyle='#c5c6b4';c.lineWidth=1.1;c.stroke(p)}
function normal(a,b){let x=b[0]-a[0],y=b[1]-a[1],m=Math.hypot(x,y);return m>1e-4?[-y/m,x/m]:[0,1]}
function tape(points,widths){const L=[],R=[];for(let i=0;i<points.length;i++){const p=points[i],n=normal(points[Math.max(0,i-1)],points[Math.min(points.length-1,i+1)]),w=widths[i]*.5;L.push([p[0]+n[0]*w,p[1]+n[1]*w]);R.push([p[0]-n[0]*w,p[1]-n[1]*w])}return L.concat(R.reverse())}
function arm(c,a,w,near){const [s,e,wr,h]=a;
fill(c,tape([s,e,wr],w),near?grad(c,s[0]-20,s[1],wr[0]+20,wr[1],['#2e2524','#172121','#10171b','#263233']):grad(c,s[0]+10,s[1],wr[0]-10,wr[1],['#2f201f','#151e1e','#1c282b']),.17);
line(c,[s,e,wr],'rgba(91,66,63,.24)',1.5);
const n=normal(wr,h),f=[h[0]+(h[0]-wr[0])*.35,h[1]+(h[1]-wr[1])*.35],q=12;
fill(c,[[wr[0]+n[0]*8,wr[1]+n[1]*8],[h[0]+n[0]*q,h[1]+n[1]*q],[f[0]+n[0]*q*.7,f[1]+n[1]*q*.7],[f[0]-n[0]*q*.7,f[1]-n[1]*q*.7],[h[0]-n[0]*q,h[1]-n[1]*q],[wr[0]-n[0]*8,wr[1]-n[1]*8]],grad(c,h[0]-12,h[1]-9,h[0]+12,h[1]+10,['#d69c8c','#b97770','#985952']),.19);
for(let i=0;i<3;i++){let u=.18+i*.19,x=h[0]+n[0]*(i-1)*5,y=h[1]+n[1]*(i-1)*5;line(c,[[x,y],[x+(f[0]-h[0])*u,y+(f[1]-h[1])*u]],'rgba(116,65,57,.36)',1.1)}
}
function set(c){
c.fillStyle=grad(c,80,0,560,360,['#a5a0b5','#b9b1c5','#afb3c5','#c9c5ce']);c.fillRect(80,0,480,360);
for(let x=92;x<560;x+=14)line(c,[[x,2],[x,356]],'rgba(125,129,152,.19)',.8);
for(let y=4;y<360;y+=13)line(c,[[80,y],[560,y+1]],'rgba(114,118,143,.18)',.8);
for(const x of [148,262,370,481]){line(c,[[x,12],[x+5,145],[x+8,358]],'rgba(128,126,149,.32)',17);line(c,[[x-52,149],[x+52,150]],'rgba(123,122,144,.29)',10)}
const lead='rgba(123,120,147,.36)';
for(const [x,y] of [[148,134],[262,126],[370,126],[481,134]]){
curve(c,[[x-61,y+45],[x-40,y-12],[x-16,y-95],[x,y-111]],lead,13);curve(c,[[x+61,y+45],[x+40,y-12],[x+16,y-95],[x,y-111]],lead,13);
curve(c,[[x-47,y+2],[x-17,y-10],[x-23,y-50],[x,y-45]],lead,8);curve(c,[[x+47,y+2],[x+17,y-10],[x+23,y-50],[x,y-45]],lead,8);
curve(c,[[x-26,y+9],[x-35,y-4],[x-13,y-22],[x,y-9]],'rgba(128,126,151,.26)',4);curve(c,[[x+26,y+9],[x+35,y-4],[x+13,y-22],[x,y-9]],'rgba(128,126,151,.26)',4);
}
for(const p of [[[80,104],[143,46],[267,29],[320,10]],[[560,95],[492,50],[367,27],[320,10]],[[82,295],[112,265],[139,214],[181,186]],[[559,295],[520,261],[490,208],[453,184]],[[84,179],[213,181],[426,180],[555,178]]])curve(c,p,lead,15);
c.fillStyle=grad(c,80,360,560,0,['rgba(220,216,232,.36)','rgba(212,205,229,.09)','rgba(199,191,211,.19)']);c.fillRect(80,0,480,360);
}
function draw(c,t){
if(!Number.isFinite(t)||t<START||t>=END||H.shot121SourceOff)return false;
const k=sample(t);c.save();try{c.fillStyle='#000';c.fillRect(0,0,W,HEIGHT);c.scale(2,2);c.beginPath();c.rect(80,1,480,358);c.clip();set(c);
let [L,R]=k.lr,[px,py]=k.p,[sx,sy]=k.s,[cx,cy,cr,cb]=k.collar;
const [hx,hy,hw,hh]=k.head;
const body=[[cx,cy-9],L,[L[0]-4,L[1]+30],[px-72,py-15],[px-76,360],[px+78,360],[px+82,py-14],[R[0]+3,R[1]+35],R,[cr,cy-12]];
fill(c,body,grad(c,L[0],L[1],R[0],360,['#342729','#1a2222','#131e1e','#222b2c']),.10);
const shirt=[[cx+6,cb-6],[cr-8,cb-8],[px+36,py+4],[px-28,py+4]];
fill(c,shirt,'#1c2322',.04);c.save();try{c.clip(path(shirt,.04));for(let y=cb-9;y<=360;y+=7.3)line(c,[[cx-18,y],[px+70,y+1]],'#d1c7bc',3.1)}finally{c.restore()}
if(k.belt[1]<355){const [bx,by,bw,bh]=k.belt;fill(c,[[bx-15,by+4],[bx+bw,by+4],[bx+bw+4,360],[bx-17,360]],'#c2bbb2',.02);c.fillStyle='#42362f';c.fillRect(bx-12,by,bw,bh);c.strokeStyle='#897d5e';c.lineWidth=1.5;c.strokeRect(bx+10,by+1,13,bh-2)}
fill(c,[[hx-hw*.29,hy+hh*.29],[hx+hw*.28,hy+hh*.29],[cr-4,cy+11],[sx,cb],[cx+3,cy+11]],grad(c,cx,cy-13,cr,cb,['#bf8273','#b77a6f','#985d60']),.14);
fill(c,[[cx,cy],[cx-4,cb-7],[sx-9,cb],[sx-2,cb-6],[cr-12,cb],[cr+2,cb-11],[cr,cy]],grad(c,cx,cy,cr,cb,['#e7ded8','#e6dfdb','#b6b5b7']),.05);
fill(c,[[cx,cy-4],L,[L[0]+47,sy+73],[px-36,py+10],[px-30,360],[px-10,360],[px-26,py-54],[cx+4,cb-2]],grad(c,L[0],sy,px,360,['#34292a','#222a28','#151e1d']),.05);
fill(c,[[cr,cy-5],R,[R[0]-48,sy+78],[px+44,py+5],[px+58,360],[px+36,360],[px+26,py-58],[cr-8,cb-2]],grad(c,R[0],sy,px,360,['#2b2526','#202a2a','#14201e']),.05);
arm(c,k.a1,k.width,true);arm(c,k.a2,k.width,false);drawHead(c,k);microphone(c,k);
}finally{c.restore()}return true;
}
function compose(ctx,t,base,makeSurface){if(!Number.isFinite(t)||t<START||t>=END||H.shot121SourceOff)return base(ctx,t);try{let s=makeSurface();if(draw(s.getContext('2d'),t)){ctx.save();try{ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.drawImage(s,0,0)}finally{ctx.restore()}return H.storyboard.shots[120]}}catch(_){}return base(ctx,t)}
let layer=null,fault=null;
function renderLayer(ctx,t){
 if(H.shot121SourceOff||fault||!Number.isFinite(t)||t<186.879||t>=189.013)return false;
 try{if(!layer){layer=typeof OffscreenCanvas==='function'?new OffscreenCanvas(1280,720):root.document.createElement('canvas');layer.width=1280;layer.height=720;}
 const lc=layer.getContext('2d');if(!lc)throw Error('shot121 layer unavailable');
 lc.setTransform(1,0,0,1,0,0);lc.globalAlpha=1;lc.globalCompositeOperation='source-over';lc.clearRect(0,0,1280,720);
 if(!draw(lc,t))return false;
 ctx.save();try{ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.drawImage(layer,0,0);}finally{ctx.restore()}
 return true;}catch(e){fault=e&&e.message?e.message:String(e);layer=null;return false}
}
H.shot121SourceStage={sample,draw:renderLayer,status:()=>({active:!H.shot121SourceOff&&!fault,fault})};

})(typeof window==='object'?window:globalThis);
