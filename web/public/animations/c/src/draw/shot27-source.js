/* #27 night arcade / forward camera and full-body trench-coat dancer.
 * Seven real source PTS hand anchors; all drawing in 1280x720, effective x160..1120.
 * No raster dependency, no subtitles/music; independent complete-layer commit. */
(function(root){'use strict';const H=root.Heji;if(!H)return;const START=34.613,END=36.313;
const F=[
{t:34.646,arch:[[183,402,213,311,505],[542,668,245,317,475],[751,830,270,313,444]],lamp:[879,441,890,258],wall:[108,550,445],head:[590,332,14,19,-.28],neck:[602,351],shL:[576,363],shR:[639,356],elL:[572,407],elR:[649,388],handL:[581,421,-.3],handR:[636,405,.4],waist:[616,437],hip:[622,470],kneL:[599,518],kneR:[658,526],footL:[597,561,-.08],footR:[670,559,.03],hemL:[584,529],hemR:[678,505]},
{t:34.913,arch:[[156,396,211,313,520],[545,677,248,319,492],[764,844,275,320,455]],lamp:[895,457,906,265],wall:[98,565,459],head:[614,337,15,20,-.24],neck:[626,356],shL:[593,368],shR:[660,365],elL:[587,411],elR:[676,399],handL:[590,438,-.4],handR:[642,420,.15],waist:[625,448],hip:[630,482],kneL:[606,536],kneR:[667,540],footL:[603,590,-.10],footR:[677,588,.02],hemL:[579,544],hemR:[691,536]},
{t:35.213,arch:[[133,390,205,307,535],[548,688,248,318,502],[774,858,276,321,463]],lamp:[911,467,924,265],wall:[87,579,469],head:[641,320,18,23,-.03],neck:[644,343],shL:[599,363],shR:[686,354],elL:[589,397],elR:[706,395],handL:[630,412,.24],handR:[692,408,.34],waist:[646,448],hip:[643,484],kneL:[615,556],kneR:[687,558],footL:[598,612,-.10],footR:[685,612,.06],hemL:[586,542],hemR:[711,542]},
{t:35.479,arch:[[106,377,197,301,553],[545,691,241,310,510],[784,871,270,315,469]],lamp:[928,467,940,258],wall:[78,594,469],head:[641,327,18,23,-.04],neck:[640,348],shL:[590,370],shR:[684,360],elL:[578,420],elR:[695,415],handL:[630,430,.17],handR:[704,437,.12],waist:[637,455],hip:[640,507],kneL:[607,584],kneR:[678,583],footL:[597,657,-.08],footR:[687,652,.07],hemL:[574,572],hemR:[704,572]},
{t:35.779,arch:[[78,359,185,294,570],[537,694,230,303,515],[791,882,258,306,472]],lamp:[943,468,956,247],wall:[67,607,471],head:[620,330,21,27,-.08],neck:[620,354],shL:[566,378],shR:[674,373],elL:[553,446],elR:[687,430],handL:[591,449,.1],handR:[672,451,-.15],waist:[618,475],hip:[620,535],kneL:[590,622],kneR:[674,621],footL:[573,713,-.12],footR:[695,713,.1],hemL:[550,619],hemR:[716,615]},
{t:36.079,arch:[[46,340,171,286,581],[537,704,218,295,515],[804,895,249,299,469]],lamp:[959,460,972,233],wall:[57,623,464],head:[596,326,25,32,-.18],neck:[603,356],shL:[552,380],shR:[659,373],elL:[533,443],elR:[691,435],handL:[573,456,.04],handR:[686,453,.1],waist:[610,479],hip:[607,541],kneL:[574,646],kneR:[670,640],footL:[555,719,-.12],footR:[691,719,.09],hemL:[536,628],hemR:[697,622]},
{t:36.279,arch:[[18,321,158,272,596],[538,718,205,282,519],[819,920,236,291,466]],lamp:[983,462,999,218],wall:[46,642,460],head:[565,292,26,33,-.38],neck:[590,330],shL:[524,357],shR:[631,343],elL:[511,433],elR:[669,373],handL:[576,457,-.05],handR:[707,388,.42],waist:[600,461],hip:[602,529],kneL:[569,626],kneR:[672,631],footL:[535,721,-.1],footR:[694,723,.11],hemL:[524,628],hemR:[698,633]}
];
const mix=(a,b,u)=>a+(b-a)*u,blend=(a,b,u)=>Array.isArray(a)?a.map((x,i)=>blend(x,b[i],u)):mix(a,b,u);
function sample(t){if(!Number.isFinite(t))return null;let i=0;while(i<F.length-2&&t>F[i+1].t)i++;let a=F[i],b=F[i+1],u=Math.max(0,Math.min(1,(t-a.t)/(b.t-a.t))),o={};for(const k of Object.keys(a))o[k]=blend(a[k],b[k],u);return o;}
function path(p,s=.1){const q=new Path2D();q.moveTo(...p[0]);for(let i=0;i<p.length;i++){let a=p[(i+p.length-1)%p.length],b=p[i],c=p[(i+1)%p.length],d=p[(i+2)%p.length];q.bezierCurveTo(b[0]+(c[0]-a[0])*s,b[1]+(c[1]-a[1])*s,c[0]-(d[0]-b[0])*s,c[1]-(d[1]-b[1])*s,c[0],c[1]);}q.closePath();return q}
function fill(c,p,v,s=.1){c.fillStyle=v;c.fill(path(p,s))}
function grad(c,x,y,X,Y,colors){let g=c.createLinearGradient(x,y,X,Y);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
function ln(c,p,v,w=1){c.strokeStyle=v;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(...p[0]);for(let i=1;i<p.length;i++)c.lineTo(...p[i]);c.stroke()}
function cv(c,p,v,w=1){c.strokeStyle=v;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(...p[0]);c.bezierCurveTo(...p[1],...p[2],...p[3]);c.stroke()}
function rnd(i){let v=Math.sin(i*127.1+72.9)*43758.5453;return v-Math.floor(v)}
function archPath(a){const [l,r,top,s,base]=a,x=(l+r)/2,rx=(r-l)/2,ry=s-top,q=new Path2D();q.moveTo(l,base);q.lineTo(l,s);q.bezierCurveTo(l,s-ry*.552,x-rx*.552,top,x,top);q.bezierCurveTo(x+rx*.552,top,r,s-ry*.552,r,s);q.lineTo(r,base);q.closePath();return q;}
function arch(c,a,index){const [l,r,top,s,base]=a,w=r-l,depth=w*.15;
 c.fillStyle=grad(c,l,top,r,base,['#292a35','#252524','#302719','#1c1c20']);c.fill(archPath(a));
 const inside=[l+3,r-depth,top+8,s+4,base-13],op=archPath(inside);
 c.save();try{c.clip(op);c.fillStyle=grad(c,l,top,l,base,['#141828','#151823','#594329','#bc8a49','#9f7548']);c.fillRect(l,top,w,base-top);
 c.strokeStyle='rgba(57,43,38,.24)';c.lineWidth=1;for(let y=s+4,row=0;y<base-16;y+=7,row++){c.beginPath();c.moveTo(l,y);c.lineTo(r,y-1);for(let x=l+((row%2)*13);x<r;x+=26){c.moveTo(x,y);c.lineTo(x,y+6)}c.stroke();}
 c.fillStyle=grad(c,l,base-45,l,base,['#9bafdc','#627ba7','#514d5b']);c.fillRect(l,base-44,w,44);
 }finally{c.restore()}
 let rim=new Path2D();rim.moveTo((l+r)/2,top+7);rim.bezierCurveTo(r-w*.24,top+23,r-depth+15,s-46,r-depth+15,s+4);rim.lineTo(r-depth+15,base-16);rim.lineTo(r-depth,base-16);rim.lineTo(r-depth,s+4);rim.bezierCurveTo(r-depth,s-48,(l+r)/2+16,top+11,(l+r)/2,top+7);rim.closePath();
 c.fillStyle=grad(c,l,top,r,base,['#b3c5df','#7e9fd1','#5a739d']);c.fill(rim);
 ln(c,[[l,base],[r,base]],'#34333a',3);ln(c,[[l,base-12],[r-depth,base-12]],'rgba(163,189,225,.34)',2);
}
function background(c,k){const [roofY,leftBase,rightBase]=k.wall,[poleX,poleY,bulbX,bulbY]=k.lamp,edge=poleX+26;
 c.fillStyle=grad(c,160,0,1120,720,['#273a72','#171a35','#12152b','#141b25']);c.fillRect(160,0,960,720);
 // Back street visible only beyond the right edge of arcade.
 fill(c,[[edge,211],[1120,145],[1120,414],[edge,445]],'#0c1423',.03);
 fill(c,[[edge+18,256],[1120,288],[1120,395],[edge+18,418]],'#181827',.01);
 ln(c,[[edge+15,258],[1120,291]],'rgba(98,49,45,.62)',7);
 for(let i=0;i<3;i++){let x=edge+54+i*69;c.fillStyle='#312b2c';c.fillRect(x,307+i*2,25,47);c.strokeStyle='rgba(149,126,104,.42)';c.lineWidth=1.8;c.strokeRect(x+1,309+i*2,23,44);ln(c,[[x+12,309+i*2],[x+12,354+i*2]],'#211f24',2)}
 const pinX=Math.min(1117,poleX+178);ln(c,[[pinX,Math.max(133,roofY+20)],[pinX+10,396]],'#8e8790',3);
 // Thick blue lit masonry ceiling curving away above the right street mouth.
 const roof=path([[160,3],[1120,3],[1120,146],[edge+8,207],[poleX-53,232],[160,roofY]],.07);
 c.fillStyle=grad(c,160,0,1120,225,['#294685','#304b8a','#293962','#1a1e37']);c.fill(roof);
 c.save();try{c.clip(roof);for(let i=0;i<48;i++){let r=i/47,y=8+r*226;cv(c,[[160,y-(1-r)*28],[430,y+10],[740,y+35],[1120,y-40]],i%3===0?'rgba(10,18,39,.24)':'rgba(119,151,204,.14)',1.1+r*.7)}
 for(let i=0;i<360;i++){let x=165+rnd(i*3)*960,y=rnd(i*3+1)*247,l=4+rnd(i*3+2)*24;ln(c,[[x,y],[x+l,y+3+rnd(i)*5]],i%2?'rgba(28,40,75,.16)':'rgba(101,134,186,.16)',.8+rnd(i+11));}
 }finally{c.restore()}
 // Wall plane has a true receding bottom and slightly descending top.
 const wall=path([[160,roofY-13],[poleX-76,197],[edge,210],[edge,rightBase],[160,leftBase]],.025);
 c.fillStyle=grad(c,160,145,edge,485,['#426db6','#6696db','#6d87b0','#8190a9']);c.fill(wall);
 c.save();try{c.clip(wall);
 for(let i=0;i<67;i++){let u=i/66,yl=mix(roofY-13,leftBase,u),yr=mix(208,rightBase,u);
  ln(c,[[160,yl],[edge,yr]],i%2?'rgba(42,64,113,.29)':'rgba(171,197,231,.38)',1.0+u*1.65);
  let step=38-u*3;for(let x=165+(i%2)*step*.45;x<edge;x+=step){let f=(x-160)/(edge-160),y=mix(yl,yr,f),dy=mix((leftBase-roofY)/66,(rightBase-208)/66,f);
  if(rnd(i*170+x)>.23)ln(c,[[x,y],[x,y+dy]],'rgba(39,66,113,.18)',1);}
 }
 for(let i=0;i<280;i++){let x=160+rnd(i*6)*Math.max(1,edge-160),y=roofY+rnd(i*6+1)*(leftBase-roofY),l=5+rnd(i*6+2)*38;let f=(x-160)/(edge-160);ln(c,[[x,y],[x+l,y-f*.8]],i%3?'rgba(37,65,115,.10)':'rgba(196,220,246,.13)',1.2);}
 }finally{c.restore()}
 k.arch.forEach((a,i)=>arch(c,a,i));
 // Ground plane and pavement narrow into the distance, with irregular wet reflections.
 const ground=path([[160,leftBase],[edge,rightBase],[1120,407],[1120,720],[160,720]],.015);
 c.fillStyle=grad(c,160,440,1120,720,['#172c48','#343a44','#5c5854','#202735']);c.fill(ground);
 c.save();try{c.clip(ground);
  for(let i=0;i<26;i++){let x=160+rnd(i+20)*960,y=440+rnd(i+50)*280,w=45+rnd(i+92)*242,h=8+rnd(i+138)*40;
  c.globalAlpha=.22+rnd(i+49)*.10;fill(c,[[x-w*.5,y],[x-w*.25,y-h*.4],[x+w*.23,y-h*.5],[x+w*.5,y],[x+w*.12,y+h*.55],[x-w*.26,y+h*.15]],i%3===0?'#8f8064':i%3===1?'#122235':'#596367',.19);}
 }finally{c.restore()}
 ln(c,[[160,leftBase-1],[edge,rightBase-1],[1120,409]],'rgba(167,190,220,.43)',4);
 // Actual red lamp, slender dark post and curved top.
 c.strokeStyle='#1a263c';c.lineWidth=8;c.lineCap='round';c.beginPath();c.moveTo(poleX,poleY);c.lineTo(poleX,bulbY-27);c.bezierCurveTo(poleX,bulbY-61,poleX+26,bulbY-55,poleX+24,bulbY-16);c.stroke();
 ln(c,[[poleX-4,poleY],[poleX-3,bulbY-13]],'rgba(156,177,208,.49)',1.4);
 let light=c.createRadialGradient(bulbX,bulbY,3,bulbX,bulbY,31);light.addColorStop(0,'#ffe2ce');light.addColorStop(.31,'#ff896f');light.addColorStop(.52,'rgba(240,57,46,.65)');light.addColorStop(1,'rgba(230,55,35,0)');c.fillStyle=light;c.fillRect(bulbX-32,bulbY-32,64,64);
 c.fillStyle='#ffb7a2';c.beginPath();c.ellipse(bulbX,bulbY,10,10,0,0,Math.PI*2);c.fill();
}
function limb(c,a,b,w0,w1,color){let dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L;fill(c,[[a[0]+nx*w0*.5,a[1]+ny*w0*.5],[b[0]+nx*w1*.5,b[1]+ny*w1*.5],[b[0]-nx*w1*.5,b[1]-ny*w1*.5],[a[0]-nx*w0*.5,a[1]-ny*w0*.5]],color,.12)}
function shoe(c,p,s){c.save();try{c.translate(p[0],p[1]);c.rotate(p[2]);fill(c,[[-6*s,-7*s],[8*s,-6*s],[11*s,2*s],[7*s,5*s],[-12*s,4*s],[-13*s,1*s]],'#1b222a',.11);cv(c,[[-10*s,0],[-5*s,3*s],[4*s,3*s],[9*s,1*s]],'rgba(162,178,193,.48)',s*.7);}finally{c.restore()}}
function hand(c,p,s){c.save();try{c.translate(p[0],p[1]);c.rotate(p[2]);fill(c,[[-7*s,-5*s],[-3*s,-10*s],[4*s,-8*s],[8*s,-3*s],[7*s,5*s],[0,9*s],[-7*s,6*s]],grad(c,-7*s,-7*s,8*s,7*s,['#bf8b7c','#aa7164','#79483f']),.16);for(let i=0;i<3;i++)ln(c,[[-5*s+i*3*s,-1*s],[-3*s+i*3*s,4*s]],'rgba(99,43,40,.45)',.65*s);}finally{c.restore()}}
function face(c,h){const [x,y,rx,ry,tilt]=h;c.save();try{c.translate(x,y);c.rotate(tilt);c.scale(rx/18,ry/23);
 fill(c,[[-15,-23],[-8,-26],[5,-27],[14,-22],[18,-12],[15,5],[10,18],[1,22],[-10,17],[-15,7]],grad(c,-17,-15,15,19,['#c78d7b','#e0a794','#c68c79','#9f6055']),.16);
 // Hair, short lifted quiff with warm red-brown highlights.
 fill(c,[[-18,-10],[-18,-21],[-12,-27],[-3,-30],[8,-29],[15,-25],[18,-18],[15,-12],[10,-16],[0,-14],[-10,-10],[-13,-5]],grad(c,-18,-28,18,-8,['#54392e','#9b5d42','#79513d','#3c2b29']),.12);
 for(let i=0;i<7;i++)cv(c,[[-15+i*2,-23+i*.4],[-8+i*1.7,-28],[2+i*1.5,-30],[10+i*.5,-24]],i%2?'rgba(190,131,94,.39)':'rgba(64,39,31,.32)',.9);
 fill(c,[[-13,-7],[-7,-9],[-3,-7],[-7,-4],[-13,-5]],'rgba(111,65,58,.45)',.14);fill(c,[[3,-7],[9,-9],[13,-6],[9,-3],[4,-4]],'rgba(111,65,58,.46)',.14);
 ln(c,[[-12,-6],[-5,-7]],'#66483e',1);ln(c,[[4,-6],[11,-6]],'#674a40',1);
 fill(c,[[-1,-4],[-3,5],[0,8],[5,6],[3,-3]],'rgba(178,107,93,.42)',.18);ln(c,[[-1,7],[3,7]],'rgba(111,55,51,.48)',.8);
 fill(c,[[-7,12],[0,11],[8,12],[6,16],[0,17],[-6,15]],'#9a5652',.13);ln(c,[[-5,12],[5,13]],'#d4a193',.82);
 fill(c,[[-13,2],[-11,13],[-6,17],[-5,10]],'rgba(153,92,81,.20)',.14);
 }finally{c.restore()}}
function actor(c,k){
 const s=k.head[2]/18,n=k.neck,w=k.waist,h=k.hip,L=k.shL,R=k.shR;
 // Contact shadow: follows actual foot placement rather than floating model.
 let sh=c.createRadialGradient((k.footL[0]+k.footR[0])/2,(k.footL[1]+k.footR[1])/2,1,k.footR[0]-20,(k.footL[1]+k.footR[1])/2,65*s);sh.addColorStop(0,'rgba(13,18,34,.70)');sh.addColorStop(1,'rgba(13,18,34,0)');c.fillStyle=sh;c.fillRect(h[0]-100*s,k.footL[1]-15*s,210*s,32*s);
 const trousers=grad(c,h[0]-45*s,h[1],h[0]+50*s,k.footL[1],['#0b1727','#0b131c','#131a22','#060d18']);
 limb(c,[h[0]-15*s,h[1]-5*s],k.kneL,31*s,24*s,trousers);limb(c,k.kneL,k.footL,24*s,14*s,trousers);
 limb(c,[h[0]+14*s,h[1]-5*s],k.kneR,31*s,23*s,trousers);limb(c,k.kneR,k.footR,24*s,14*s,trousers);shoe(c,k.footL,s);shoe(c,k.footR,s);
 const black=grad(c,L[0],n[1],R[0],h[1],['#15151a','#121117','#071019','#080f16']);
 fill(c,[[n[0]-11*s,n[1]-9*s],[n[0]+11*s,n[1]-9*s],[R[0]-9*s,R[1]+9*s],[w[0]+22*s,w[1]],[h[0]+25*s,h[1]+5*s],[h[0]-25*s,h[1]+5*s],[w[0]-21*s,w[1]],[L[0]+9*s,L[1]+8*s]],black,.08);
 const coat=grad(c,L[0]-13*s,L[1],R[0]+13*s,k.hemL[1],['#c7b6ac','#e0ccbc','#c4ad9b','#9b8e83','#c4b2a1']);
 const left=[[L[0]-8*s,L[1]-5*s],[n[0]-10*s,n[1]-3*s],[n[0]-5*s,n[1]+12*s],[w[0]-13*s,w[1]],[k.hemL[0]+13*s,k.hemL[1]],[k.hemL[0]-4*s,k.hemL[1]+1*s],[k.hemL[0]-9*s,k.hemL[1]-18*s],[h[0]-32*s,h[1]],[L[0]-8*s,L[1]+35*s]];
 const right=[[n[0]+12*s,n[1]-4*s],[R[0]+8*s,R[1]-1*s],[R[0]+11*s,R[1]+35*s],[h[0]+33*s,h[1]],[k.hemR[0]+4*s,k.hemR[1]],[k.hemR[0]-16*s,k.hemR[1]+3*s],[w[0]+13*s,w[1]],[n[0]+5*s,n[1]+12*s]];
 fill(c,left,coat,.11);fill(c,right,coat,.11);
 let lap=grad(c,n[0]-22*s,n[1],n[0]+30*s,w[1],['#dbc4b5','#bca99c','#d3c1b3']);
 fill(c,[[n[0]-10*s,n[1]-4*s],[L[0]+10*s,L[1]+7*s],[n[0]-13*s,n[1]+26*s],[w[0]-16*s,w[1]],[n[0]-4*s,n[1]+12*s]],lap,.04);
 fill(c,[[n[0]+9*s,n[1]-4*s],[R[0]-15*s,R[1]+8*s],[n[0]+18*s,n[1]+27*s],[w[0]+19*s,w[1]],[n[0]+5*s,n[1]+11*s]],lap,.04);
 cv(c,[L,[L[0]+9*s,L[1]+50*s],[h[0]-27*s,h[1]-5*s],[k.hemL[0],k.hemL[1]-13*s]],'rgba(101,83,80,.40)',1.2*s);
 cv(c,[R,[R[0]-4*s,R[1]+65*s],[h[0]+20*s,h[1]-7*s],[k.hemR[0]-12*s,k.hemR[1]-8*s]],'rgba(103,90,79,.35)',1.2*s);
 // Sleeves and bent hands track all seven actual PTS rather than generic swing.
 limb(c,L,k.elL,33*s,29*s,coat);limb(c,k.elL,k.handL,29*s,21*s,coat);limb(c,R,k.elR,33*s,28*s,coat);limb(c,k.elR,k.handR,28*s,20*s,coat);
 const sl=grad(c,L[0],L[1],k.elL[0],k.elL[1],['#d7c2b2','#b5a294','#d0bbab']);ln(c,[L,k.elL,k.handL],sl,2*s);
 ln(c,[R,k.elR,k.handR],'rgba(93,79,77,.29)',1.3*s);
 hand(c,k.handL,s);hand(c,k.handR,s);
 for(let i=0;i<3;i++){let y=w[1]-27*s+i*20*s,x=w[0]-19*s;c.fillStyle='#72655b';c.beginPath();c.ellipse(x,y,1.7*s,2*s,0,0,Math.PI*2);c.fill();}
 face(c,k.head);
}
function paint(c,t){const k=sample(t);c.save();try{c.setTransform(1,0,0,1,0,0);c.fillStyle='#000';c.fillRect(0,0,1280,720);c.beginPath();c.rect(160,3,960,714);c.clip();background(c,k);actor(c,k);}finally{c.restore();}}
let layer=null,lc=null,fault=null,lastDraw=null;
function draw(ctx,t){if(H.shot27SourceOff||fault||!Number.isFinite(t)||t<START||t>=END)return false;try{if(!layer){layer=typeof root.OffscreenCanvas==='function'?new root.OffscreenCanvas(1280,720):root.document.createElement('canvas');layer.width=1280;layer.height=720;lc=layer.getContext('2d');if(!lc)throw Error('shot27 layer unavailable');}paint(lc,t);ctx.save();try{ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.drawImage(layer,0,0,1280,720);}finally{ctx.restore();}lastDraw=t;return true;}catch(e){fault=String(e?.message||e);layer=null;lc=null;return false;}}
H.shot27SourceStage={sample,draw,status:()=>({fault,lastDraw,active:!fault&&!H.shot27SourceOff}),start:START,end:END};
})(typeof window!=='undefined'?window:globalThis);
