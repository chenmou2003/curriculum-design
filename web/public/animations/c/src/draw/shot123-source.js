/* #123 isolated actual source pose and perspective, no source raster or audio. */
(function(root){
'use strict';const H=root.Heji;if(!H)return;const START=189.779,END=190.979,W=1280,HEIGHT=720;
const F=[
{t:189.813,h:[275,146],s:[286,169],p:[293,220],a1:[[270,171],[264,195],[271,186],[274,182]],a2:[[302,170],[316,190],[312,182],[310,180]],l1:[[286,219],[282,264],[281,302],[276,310]],l2:[[300,219],[311,263],[323,299],[329,308]],body:[39,27],coat:[[272,211],[259,257],[272,281],[292,279],[290,221],[307,221],[326,263],[331,265],[314,204]],head:[10,12],face:-.7,bg:[80,202,93,273,341,109,384,425,119,457,113,50,272]},
{t:189.979,h:[279,151],s:[294,171],p:[305,222],a1:[[278,172],[268,191],[275,199],[279,191]],a2:[[307,171],[320,187],[313,194],[308,194]],l1:[[300,221],[285,257],[288,290],[283,299]],l2:[[312,221],[320,254],[326,290],[332,299]],body:[38,26],coat:[[275,209],[274,260],[283,275],[292,268],[291,219],[308,220],[332,260],[338,259],[319,204]],head:[10.5,12],face:-.8,bg:[89,204,96,272,338,108,378,419,118,449,112,54,267]},
{t:190.146,h:[288,155],s:[303,176],p:[305,222],a1:[[289,177],[282,196],[286,202],[289,196]],a2:[[317,176],[328,190],[313,197],[307,195]],l1:[[297,221],[289,252],[293,281],[287,287]],l2:[[312,221],[321,249],[330,280],[331,286]],body:[34,25],coat:[[284,210],[285,252],[291,263],[298,257],[299,218],[312,219],[335,257],[342,256],[326,205]],head:[9,11],face:-.7,bg:[100,209,100,274,338,110,376,416,119,445,111,52,261]},
{t:190.313,h:[304,158],s:[311,176],p:[312,217],a1:[[296,176],[288,199],[293,204],[296,199]],a2:[[322,176],[328,191],[313,195],[307,192]],l1:[[306,216],[297,246],[302,273],[297,280]],l2:[[318,216],[321,244],[330,273],[334,279]],body:[31,23],coat:[[293,205],[291,247],[298,257],[304,253],[305,218],[317,217],[334,255],[342,251],[329,200]],head:[8.5,10.5],face:-.35,bg:[113,217,108,277,338,115,376,416,120,441,117,55,257]},
{t:190.479,h:[310,159],s:[317,175],p:[316,213],a1:[[306,175],[299,194],[302,189],[306,185]],a2:[[327,175],[338,190],[327,187],[321,186]],l1:[[310,212],[300,243],[304,270],[299,277]],l2:[[322,212],[325,242],[334,269],[337,276]],body:[29,21],coat:[[301,201],[297,239],[306,249],[311,241],[310,212],[322,215],[335,249],[345,246],[338,200]],head:[8,10],face:-.3,bg:[126,223,114,281,338,120,376,416,125,438,119,58,252]},
{t:190.646,h:[312,161],s:[317,177],p:[317,212],a1:[[307,177],[298,196],[302,193],[307,190]],a2:[[326,177],[338,191],[329,190],[325,187]],l1:[[310,211],[303,241],[303,268],[299,274]],l2:[[322,211],[324,241],[331,268],[335,273]],body:[28,20],coat:[[303,199],[298,239],[306,249],[310,240],[311,211],[321,214],[335,246],[343,244],[337,198]],head:[7.5,9.5],face:.1,bg:[136,226,120,281,338,126,376,414,132,436,125,61,248]},
{t:190.813,h:[312,166],s:[314,181],p:[313,215],a1:[[304,181],[294,199],[298,197],[304,192]],a2:[[323,181],[335,195],[331,194],[326,191]],l1:[[307,214],[301,242],[304,267],[300,273]],l2:[[319,214],[321,241],[329,267],[333,272]],body:[27,19],coat:[[300,203],[298,242],[306,249],[310,242],[310,214],[318,215],[331,248],[338,246],[332,202]],head:[7.4,9],face:.1,bg:[143,228,126,283,337,132,373,410,136,434,132,62,245]},
{t:190.946,h:[310,172],s:[313,184],p:[313,216],a1:[[304,184],[295,202],[300,199],[304,196]],a2:[[322,184],[332,201],[329,204],[325,199]],l1:[[307,215],[301,244],[301,267],[297,273]],l2:[[319,215],[320,243],[324,267],[328,272]],body:[26,18],coat:[[300,207],[296,244],[304,250],[309,241],[310,215],[318,216],[327,249],[333,247],[329,205]],head:[7,9],face:.2,bg:[148,230,131,284,337,136,372,405,142,432,136,76,242]}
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
function scene(c,k){
const [x1,x2,y,x3,x4,y3,x5,x6,y5,lx,ly,roof,bottom]=k.bg;
const wall=[[80,roof],[560,roof+42],[560,180],[80,bottom]];
c.fillStyle=grad(c,80,0,480,190,['#18315b','#415a90','#333347','#150d1b']);c.fillRect(80,0,480,360);
fill(c,wall,grad(c,80,roof,560,200,['#344b83','#476398','#283c65','#5f7590']),0);
c.save();try{c.clip(path(wall,0));for(let r=0;r<37;r++){let v=r/36;let yA=roof+(bottom-roof)*v,yB=(roof+42)+(180-roof-42)*v;line(c,[[80,yA],[560,yB]],'rgba(9,22,54,.28)',.66);for(let j=0;j<39;j++){let u=(j+(r%2)*.5)/39;let xx=80+480*u,yy=yA+(yB-yA)*u;line(c,[[xx,yy],[xx+.2,yy+3.6*(1-u*.46)]],'rgba(173,193,214,.13)',.6)}}}finally{c.restore()}
for(let i=0;i<150;i++){let x=80+rng(i+57)*480,y=rng(i+17)*(roof+(x-80)*.086);line(c,[[x,y],[x+3+rng(i+9)*10,y+1]],'rgba(113,129,159,.15)',.6)}
const sill=(x)=>bottom+(180-bottom)*(x-80)/480;
const o=(a,b,top,d,warm)=>[a,b,top,(a+b)*.5,top+(b-a)*.44,sill(a)-6,sill(b)-5,d,warm];
opening(c,o(x1,x2,y,(x2-x1)*.18,1));opening(c,o(x3,x4,y3,(x4-x3)*.24,1));opening(c,o(x5,x6,y5,8,1));
// Far-right arch opens to dark street: building inset, narrow windows, curb and blue-lit column.
const q=new Path2D();q.moveTo(lx+4,203);q.lineTo(lx+4,ly+9);q.bezierCurveTo(lx+12,ly-17,525,ly-56,560,ly-56);q.lineTo(560,190);q.closePath();
c.fillStyle='#0c1526';c.fill(q);c.save();try{c.clip(q);fill(c,[[lx+6,ly+5],[535,ly+34],[535,184],[lx+6,194]],'#1e1721',0);line(c,[[lx+8,ly+9],[528,ly+33]],'#53333b',2);for(let x=lx+19;x<552;x+=31){c.fillStyle='#504147';c.fillRect(x,ly+32,10,16);line(c,[[x+5,ly+32],[x+5,ly+48]],'#171321',.9)}line(c,[[532,ly-50],[534,178]],'#76738b',1.5);line(c,[[lx+5,193],[559,176]],'#415171',4)}finally{c.restore()}
line(c,[[lx-4,ly+4],[lx-2,202]],'#9db4c7',6);
line(c,[[80,bottom],[560,180]],'#121729',4.2);
fill(c,[[80,bottom+3],[560,184],[560,360],[80,360]],grad(c,85,330,540,230,['#07192e','#202d35','#454944','#7a7666']),0);
for(let i=0;i<35;i++){const x=80+rng(i+101)*470,y0=210+rng(i+303)*150;if(y0<sill(x)+2)continue;let dx=30+rng(i+12)*120;fill(c,[[x,y0],[x+dx,y0-12],[x+dx+8,y0-7],[x+33,y0+6]],i%4?'rgba(7,17,33,.19)':'rgba(198,190,151,.13)',.03)}
fill(c,[[80,285],[560,220],[560,228],[80,306]],'rgba(2,14,30,.48)',0);
fill(c,[[80,315],[560,287],[560,303],[80,330]],'rgba(6,14,28,.51)',0);
for(let i=0;i<120;i++){let x=80+rng(i+901)*480,y0=220+rng(i+876)*135;if(y0<sill(x)+1)continue;line(c,[[x,y0],[x+2+rng(i+31)*9,y0+.8]],'rgba(188,179,159,.15)',.7)}
curve(c,[[lx-4,ly+8],[lx-12,ly-22],[lx+1,ly-29],[lx+1,ly-8]],'#17263f',1.8);
ellipse(c,lx,ly,10,7,'rgba(237,42,52,.22)');ellipse(c,lx,ly,7.8,6.1,'#dd5157');ellipse(c,lx-2,ly-1,4.3,3.6,'#ffc4a5');
const sx=lx-61,sy=ly-17;curve(c,[[sx,sy],[sx+5,sy-9],[sx+27,sy-16],[sx+32,sy-13]],'#303042',1.8);line(c,[[sx,sy],[sx+6,sy+9]],'#302c37',1.6);ellipse(c,sx+5,sy+9,4.2,5.3,'#312c36')
}
function actor(c,k){
const [sw,pw]=k.body, ratio=sw/39, [hx,hy]=k.head;
const toeY=Math.max(k.l1[3][1],k.l2[3][1]), toeX=(k.l1[3][0]+k.l2[3][0])*.5;
ellipse(c,toeX-10,toeY+1,32*ratio,6*ratio,'rgba(7,11,18,.60)');
for(const [leg,near] of [[k.l2,false],[k.l1,true]]){const [hip,knee,ank,toe]=leg;
limb(c,[hip,knee,ank],[pw*.66,pw*.46,pw*.27],near?grad(c,hip[0]-5,knee[1],ank[0]+5,ank[1],['#1c2527','#071316','#13242a']):'#060d14');
line(c,[knee,ank],near?'rgba(108,119,111,.35)':'rgba(78,95,109,.22)',Math.max(.6,ratio));
limb(c,[ank,toe],[8*ratio,6*ratio],near?'#3a3936':'#22252a');ellipse(c,toe[0],toe[1],4*ratio,2.1*ratio,'#918274');
}
const [a,b,d,e,f,g,h,i,j]=k.coat;
// Two separate full-length loose trench panels, connected to shoulders and open at the center.
fill(c,[k.a1[0],a,b,d,e,f,[k.s[0]-sw*.12,k.s[1]+2]],grad(c,a[0]-6,a[1],f[0]+6,f[1],['#c6baaa','#827e6b','#b0a795','#6c6c60']),.08);
fill(c,[[k.s[0]+sw*.08,k.s[1]],k.a2[0],j,i,h,g,[k.s[0]+3,k.p[1]-3]],grad(c,g[0]-6,g[1],i[0]+2,i[1],['#ad988a','#d8a899','#f2b0a3','#c87472']),.08);
const mid=[(k.s[0]+k.p[0])*.5,(k.s[1]+k.p[1])*.5];
limb(c,[k.s,mid,k.p],[sw*.54,sw*.48,pw*.64],'#0c151b');
line(c,[k.a1[0],[k.s[0]-sw*.22,k.s[1]+sw*.65],f],'#d9d0bd',1.2*ratio);
line(c,[k.a2[0],[k.s[0]+sw*.22,k.s[1]+sw*.58],g],'#e4bbad',1.3*ratio);
line(c,[a,d],'rgba(54,55,47,.45)',1.1*ratio);line(c,[j,h],'rgba(134,70,66,.58)',1.3*ratio);
for(const [arm,near] of [[k.a2,false],[k.a1,true]]){let [s,el,wrist,hand]=arm;
limb(c,[s,el,wrist],[sw*.39,sw*.32,sw*.19],near?grad(c,s[0]-4,s[1],wrist[0]+5,wrist[1],['#d3cbbb','#a69d8d','#b6aaa0']):grad(c,s[0]-3,s[1],wrist[0]+5,wrist[1],['#c7b7a6','#a88c80','#d1a894']));
line(c,[s,el,wrist],near?'rgba(218,211,190,.45)':'rgba(231,200,183,.52)',1.3*ratio);
ellipse(c,hand[0],hand[1],3.4*ratio,4.5*ratio,'#ad7765');line(c,[hand,[hand[0]+1.4*ratio,hand[1]+2.4*ratio]],'#e5b19a',1.1*ratio)
}
limb(c,[k.s,k.h],[10*ratio,7*ratio],'#ac7360');
c.save();try{c.translate(k.h[0],k.h[1]);c.rotate(Math.atan2(k.h[0]-k.s[0],-(k.h[1]-k.s[1])));c.scale(hx/10,hy/12);
ellipse(c,0,0,9.4,11.7,grad(c,-8,-9,8,11,['#d7a184','#c1836b','#8c564e']));
fill(c,[[-9,-2],[-11,-6],[-9,-13],[-3,-14],[5,-12],[9,-9],[8,-4],[3,-7],[-4,-6],[-7,-3]],'#59362b',.12);
line(c,[[-8,-10],[-3,-12],[4,-10]],'#b37b4e',1.8);
let u=k.face*2;line(c,[[-5+u,-2],[-2+u,-2]],'#5a3732',1.2);line(c,[[2+u,-2],[5+u,-2]],'#5a3732',1.2);line(c,[[u,-1],[u-1,3],[u+1,3]],'#9e6254',.9);line(c,[[-2+u,6],[3+u,5.6]],'#743e40',1.1)
}finally{c.restore()}
}
function draw(c,t){if(!Number.isFinite(t)||t<START||t>=END||H.shot123SourceOff)return false;let k=sample(t);c.save();try{c.fillStyle='#000';c.fillRect(0,0,W,HEIGHT);c.scale(2,2);c.beginPath();c.rect(80,1,480,358);c.clip();scene(c,k);actor(c,k)}finally{c.restore()}return true}
function compose(ctx,t,base,makeSurface){if(!Number.isFinite(t)||t<START||t>=END||H.shot123SourceOff)return base(ctx,t);try{let s=makeSurface();if(draw(s.getContext('2d'),t)){ctx.save();try{ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.drawImage(s,0,0)}finally{ctx.restore()}return H.storyboard.shots[122]}}catch(_){}return base(ctx,t)}
let layer=null,fault=null;
function renderLayer(ctx,t){
 if(H.shot123SourceOff||fault||!Number.isFinite(t)||t<189.779||t>=190.979)return false;
 try{if(!layer){layer=typeof OffscreenCanvas==='function'?new OffscreenCanvas(1280,720):root.document.createElement('canvas');layer.width=1280;layer.height=720;}
 const lc=layer.getContext('2d');if(!lc)throw Error('shot123 layer unavailable');
 lc.setTransform(1,0,0,1,0,0);lc.globalAlpha=1;lc.globalCompositeOperation='source-over';lc.clearRect(0,0,1280,720);
 if(!draw(lc,t))return false;
 ctx.save();try{ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.drawImage(layer,0,0);}finally{ctx.restore()}
 return true;}catch(e){fault=e&&e.message?e.message:String(e);layer=null;return false}
}
H.shot123SourceStage={sample,draw:renderLayer,status:()=>({active:!H.shot123SourceOff&&!fault,fault})};

})(typeof window==='object'?window:globalThis);
