/* #44: source-specific portrait with independent measured eyes, nose, lip and outline anchors. */
(function(root){'use strict';const H=root.Heji;if(!H)return;
const F=[{"t":62.313,"box":[185,60,170,222],"arch":[465,552,594],"eye":[[216,180,252,188],[284,184,318,175]],"open":0.09,"brow":[[226,157],[296,151]],"nose":[[278,188],[293,222],[278,229]],"mouth":[[247,250],[276,245],[308,247],[279,264]],"ears":[[203,205],[348,195]],"face":[[202,148.8],[227.5,113.28],[266.6,112.16999999999999],[304,107.72999999999999],[332,126.6],[334,130],[334,208],[320,251],[285,282],[226,255],[203,215],[208,175]],"hair":[[200,175],[192,158],[186,116],[207,74],[255,62],[296,63],[330,92],[340,143],[334,130],[317.6,119.94],[290.4,109.95],[258.1,124.38],[230.9,119.94],[202,142]],"neck":[[226,247],[320,251],[331,258],[322.4,315],[261.2,320],[217,270]],"coat":[[205,254],[178,264],[147,325],[147,360],[454,360],[437,333],[368,252],[340,240]],"shirt":[[227,259],[251,305],[332.6,295],[328,246],[335,360],[208,360]],"lapL":[[205,254],[181,266],[169,303],[187,360],[215,360],[221,284]],"lapR":[[340,240],[357,258],[375,277],[373,360],[343,360],[328,265]]},{"t":62.779,"box":[205,25,165,231],"arch":[470,552,594],"eye":[[230,145,265,153],[294,149,327,140]],"open":0.34,"brow":[[238,124],[304,118]],"nose":[[298,154],[326,192],[310,199]],"mouth":[[302,214],[320,212],[342,219],[322,229]],"ears":[[222,190],[365,175]],"face":[[221,117.4],[246.25,80.44],[284.2,79.285],[320.5,74.66499999999999],[344,94.3],[345,118],[348,180],[338,232],[304,256],[240,224],[222,180],[222,162]],"hair":[[214,162],[208,145],[205,92],[210,42],[252,25],[318,30],[345,62],[352,128],[345,118],[333.70000000000005,87.37],[307.3,76.975],[275.95,91.99],[249.55,87.37],[212,130]],"neck":[[240,216],[338,232],[351,246],[340.3,289],[280.9,294],[224,251]],"coat":[[212,235],[185,245],[112,332],[112,360],[494,360],[477,340],[388,240],[360,228]],"shirt":[[234,240],[271,279],[350.2,269],[348,234],[355,360],[215,360]],"lapL":[[212,235],[188,247],[176,284],[194,360],[222,360],[228,265]],"lapR":[[360,228],[377,246],[395,265],[393,360],[363,360],[348,253]]},{"t":63.279,"box":[190,85,165,227],"arch":[448,552,594],"eye":[[214,208,252,213],[284,210,318,203]],"open":0.78,"brow":[[226,188],[296,184]],"nose":[[280,213],[288,250],[272,257]],"mouth":[[263,280],[285,274],[309,279],[286,299]],"ears":[[190,238],[351,234]],"face":[[206,175.8],[231.25,139.48],[269.2,138.345],[305.5,133.805],[342,153.1],[344,168],[340,240],[326,282],[289,312],[224,283],[204,242],[203,215]],"hair":[[195,215],[192,195],[190,142],[207,105],[265,85],[310,88],[342,120],[350,185],[344,168],[318.70000000000005,146.29000000000002],[292.3,136.075],[260.95,150.82999999999998],[234.55,146.29000000000002],[196,175]],"neck":[[224,275],[326,282],[341,306],[325.3,345],[265.9,350],[197,306]],"coat":[[185,290],[158,300],[112,335],[112,360],[434,360],[417,343],[378,300],[350,288]],"shirt":[[207,295],[256,335],[335.2,325],[338,294],[345,360],[188,360]],"lapL":[[185,290],[161,302],[149,339],[167,360],[195,360],[201,320]],"lapR":[[350,288],[367,306],[385,325],[383,360],[353,360],[338,313]]},{"t":63.779,"box":[190,4,188,236],"arch":[420,515,557],"eye":[[216,124,254,128],[290,124,326,117]],"open":0.88,"brow":[[232,104],[316,99]],"nose":[[290,128],[300,166],[282,172]],"mouth":[[255,190],[288,184],[321,188],[288,210]],"ears":[[195,152],[368,152]],"face":[[208,98.4],[237,60.64],[280.24,59.459999999999994],[321.6,54.74],[362,74.8],[362,104],[356,158],[340,204],[294,240],[224,208],[204,160],[202,148]],"hair":[[194,148],[192,122],[192,70],[212,28],[280,4],[336,8],[364,52],[370,118],[362,104],[336.64,67.72],[306.56,57.1],[270.84000000000003,72.44],[240.76,67.72],[198,106]],"neck":[[224,200],[340,204],[343,233],[335.36,273],[267.68,278],[192,226]],"coat":[[180,210],[153,220],[57,335],[57,360],[539,360],[522,343],[380,227],[352,215]],"shirt":[[202,215],[256.4,263],[346.64,253],[340,221],[347,360],[183,360]],"lapL":[[180,210],[156,222],[144,259],[162,360],[190,360],[196,240]],"lapR":[[352,215],[369,233],[387,252],[385,360],[355,360],[340,240]]},{"t":64.246,"box":[130,50,178,228],"arch":[410,500,542],"eye":[[155,171,190,177],[222,173,258,166]],"open":0.7,"brow":[[166,152],[242,150]],"nose":[[226,177],[240,210],[224,216]],"mouth":[[205,240],[232,234],[258,238],[232,252]],"ears":[[140,212],[302,215]],"face":[[148,141.2],[174.5,104.72],[215.44,103.58],[254.6,99.02],[296,118.39999999999999],[296,146],[285,205],[272,248],[232,278],[168,250],[148,208],[148,190]],"hair":[[140,190],[135,168],[132,110],[152,72],[205,50],[272,58],[298,98],[304,160],[296,146],[268.84000000000003,111.56],[240.36,101.30000000000001],[206.54,116.11999999999999],[178.06,111.56],[140,148]],"neck":[[168,242],[272,248],[269,286],[271.16,311],[207.07999999999998,316],[137,288]],"coat":[[125,272],[98,282],[57,335],[57,360],[394,360],[377,343],[306,280],[278,268]],"shirt":[[147,277],[196.4,301],[281.84000000000003,291],[266,274],[273,360],[128,360]],"lapL":[[125,272],[101,284],[89,321],[107,360],[135,360],[141,302]],"lapR":[[278,268],[295,286],[313,305],[311,360],[281,360],[266,293]]}];
const mix=(a,b,u)=>a+(b-a)*u;
function sample(t){if(!Number.isFinite(t))return null;let i=0;while(i<F.length-2&&t>F[i+1].t)i++;let a=F[i],b=F[i+1],u=Math.max(0,Math.min(1,(t-a.t)/(b.t-a.t)));let o={};const m=(x,y)=>Array.isArray(x)?x.map((v,j)=>m(v,y[j])):mix(x,y,u);for(const k in a)o[k]=m(a[k],b[k]);return o}
function path(p,s=.12){let q=new Path2D();q.moveTo(p[0][0],p[0][1]);for(let i=0;i<p.length;i++){let a=p[(i-1+p.length)%p.length],b=p[i],c=p[(i+1)%p.length],d=p[(i+2)%p.length];q.bezierCurveTo(b[0]+(c[0]-a[0])*s,b[1]+(c[1]-a[1])*s,c[0]-(d[0]-b[0])*s,c[1]-(d[1]-b[1])*s,c[0],c[1])}q.closePath();return q}
function fill(c,p,col,s=.12){c.fillStyle=col;c.fill(path(p,s))}
function grad(c,x,y,x1,y1,col){let g=c.createLinearGradient(x,y,x1,y1);col.forEach((v,i)=>g.addColorStop(i/(col.length-1),v));return g}
function radial(c,x,y,r,col){let g=c.createRadialGradient(x,y,0,x,y,r);col.forEach((v,i)=>g.addColorStop(i/(col.length-1),v));return g}
function line(c,p,col,w=1){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(...p[0]);for(let i=1;i<p.length;i++)c.lineTo(...p[i]);c.stroke()}
function curve(c,p,col,w=1){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(...p[0]);c.bezierCurveTo(...p[1],...p[2],...p[3]);c.stroke()}
function ellipse(c,x,y,rx,ry,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill()}
function rng(v){let x=Math.sin(v*127.1+53.72)*43758.5453;return x-Math.floor(x)}
function background(c,k){
 const [a,b,d]=k.arch;
 c.fillStyle=grad(c,80,0,560,360,['#303e63','#344b73','#233b6c','#2a3745']);c.fillRect(120,0,480,360);
 // Left blue brick wall, photographed soft broad horizontal courses.
 for(let row=0,y=-12;y<360;row++,y+=14){for(let col=0,x=80-(row%2)*40;x<a+25;col++,x+=54){
 c.fillStyle=rng(row*13+col)>.5?'rgba(116,140,194,.049)':'rgba(7,18,44,.068)';c.fillRect(x,y,53,13);
 line(c,[[x,y],[x+54,y+1]],'rgba(97,127,183,.19)',2.2);
 line(c,[[x,y+2],[x,y+12]],'rgba(39,61,103,.13)',1.6);
 }}
 const recess=[[a+12,-10],[b-20,-10],[b+2,74],[b+4,216],[b-16,239],[b-25,280],[b-20,360],[a+26,360],[a+27,286],[a+4,275],[a-11,260],[a-10,95]];
 fill(c,recess,grad(c,a,0,a+45,360,['#171520','#2d2330','#77532b','#926e39','#745235']),.075);
 const arch=[[b-26,-8],[d-36,-8],[d-1,54],[d+10,140],[d+5,294],[d-1,339],[d-25,352],[d-29,385],[d-29,360],[b-20,360],[b-20,383],[b-4,342],[b+6,315],[b+6,120],[b-5,53]];
 const p=path(arch,.09);c.fillStyle=grad(c,b,0,d,510,['#486c84','#3b729c','#477ba5','#315a83']);c.fill(p);
 c.save();try{c.clip(p);for(let y=-4;y<550;y+=17){line(c,[[b-35,y],[d+15,y+3]],'rgba(32,54,82,.16)',2.3);line(c,[[b-35,y+2],[d+15,y+5]],'rgba(143,183,212,.10)',1.1)}}finally{c.restore()}
 fill(c,[[d-36,-10],[560,-10],[560,360],[d-28,360],[d-25,373],[d,350],[d+10,300],[d+10,80]],grad(c,d,0,560,360,['#10151a','#1b2322','#353a34']),.09);
}

function wardrobe(c,k){let [x,y,w,h]=k.box;
 fill(c,k.coat,grad(c,x-70,y+h,x+w+75,360,['#d7c8b9','#b3aaa6','#bbbec9','#959eab']),.10);
 fill(c,k.shirt,grad(c,x,y+h,x+w,360,['#10202a','#131e27','#09131d']),.12);
 fill(c,k.lapL,grad(c,x-40,y+h,x,360,['#d8cbbd','#aaa39b','#cecbc9']),.08);
 fill(c,k.lapR,grad(c,x+w,y+h,x+w+45,360,['#ddd0bf','#9f9c9f','#bec2c7']),.08);
}
function portrait(c,k){const [x,y,w,h]=k.box;
 fill(c,k.neck,grad(c,x,y+h*.7,x+w,y+h+20,['#ae7565','#91584d','#89534d','#776b8c']),.12);
 for(let i=0;i<2;i++){let [ex,ey]=k.ears[i],v=i?1:-1;fill(c,[[ex-v*5,ey-20],[ex+v*9,ey-17],[ex+v*11,ey-4],[ex+v*5,ey+16],[ex-v*3,ey+20]],i?'#b86d6d':'#bd7b70',.14);curve(c,[[ex-v*2,ey-8],[ex+v*7,ey-9],[ex+v*8,ey+5],[ex,ey+10]],'rgba(111,48,48,.42)',1.5)}
 let fp=path(k.face,.14);c.fillStyle=grad(c,x,y+h*.32,x+w,y+h*.55,['#b27a68','#c68c7d','#c18a7e','#b07978','#7f8fac']);c.fill(fp);
 c.save();try{c.clip(fp);
 for(let [xx,yy,rr,col] of [[x+w*.20,y+h*.58,w*.38,'rgba(117,56,47,.24)'],[x+w*.79,y+h*.50,w*.31,'rgba(86,112,170,.42)'],[x+w*.49,y+h*.55,w*.49,'rgba(235,156,135,.15)']]){c.fillStyle=radial(c,xx,yy,rr,[col,col.slice(0,col.lastIndexOf(',')+1)+'0)']);c.fillRect(x,y,w,h)}
 for(let i=0;i<2;i++){let [l,ly,r,ry]=k.eye[i],ex=(l+r)/2,ey=(ly+ry)/2,ew=(r-l)/2,op=k.open*5.6+.3,[bx,by]=k.brow[i];
 curve(c,[[bx-ew,by+3],[bx-ew*.35,by-5],[bx+ew*.35,by-6],[bx+ew,by+1]],'#835647',3.5);
 c.fillStyle=radial(c,ex,ey-4,ew*1.6,['rgba(107,59,51,.25)','rgba(107,59,51,0)']);c.fillRect(l-ew,ey-ew,4*ew,ew*2.6);
 fill(c,[[l,ly],[ex-ew*.30,ey-op],[ex+ew*.35,ey-op],[r,ry],[ex+ew*.34,ey+op*.73],[ex-ew*.3,ey+op*.6]],k.open>.45?'#cbb2a5':'#b28578',.10);
 if(k.open>.28){ellipse(c,ex+.5,ey,3.7,Math.max(1.2,op*.77),'#4c4037');ellipse(c,ex+.5,ey,1.7,Math.max(.6,op*.48),'#28272a')}
 curve(c,[[l,ly],[ex-ew*.45,ey-op],[ex+ew*.45,ey-op],[r,ry]],'rgba(88,48,43,.72)',1.55);
 curve(c,[[l+1,ly+4],[ex-ew*.25,ey+8],[ex+ew*.35,ey+5],[r-2,ry+4]],'rgba(123,63,59,.24)',1.1);
 }
 let [nb,nt,ns]=k.nose,[nx,ny]=nt;fill(c,[[nb[0]-6,nb[1]-6],[nb[0]-8,nb[1]+17],[ns[0]-9,ny-1],[ns[0],ns[1]+1],[nx+2,ny+7],[nx+10,ny-4],[nx+1,ny-10]],grad(c,nb[0]-12,nb[1],nx+15,ny,['rgba(117,61,58,.22)','rgba(231,151,132,.19)','rgba(74,69,112,.40)']),.16);
 curve(c,[[ns[0]-8,ns[1]],[ns[0]-3,ns[1]+4],[ns[0]+4,ns[1]+4],[ns[0]+7,ns[1]]],'#88504b',1.5);
 curve(c,[[nx+2,ny+5],[nx+6,ny+8],[nx+10,ny+4],[nx+11,ny]],'#745161',1.4);
 let [ml,mu,mr,mb]=k.mouth,mx=mu[0],mm=mu[1],mw=mr[0]-ml[0],mh=Math.max(1,mb[1]-mm);
 let m=path([ml,[mx-mw*.2,mm-2],mu,[mx+mw*.2,mm+1],mr,[mx+mw*.29,mb[1]-mh*.23],mb,[mx-mw*.28,mb[1]-mh*.20]],.13);c.fillStyle='#702f39';c.fill(m);
 c.save();try{c.clip(m);if(mh>8)fill(c,[[ml[0]+5,ml[1]+4],[mx-mw*.18,mm+4],[mx+mw*.18,mm+5],[mr[0]-5,mr[1]+4],[mx+mw*.23,mm+mh*.44],[mx-mw*.22,mm+mh*.42]],'#dfc4b0',.09);
 fill(c,[[mx-mw*.22,mb[1]-mh*.18],[mx,mb[1]-mh*.31],[mx+mw*.23,mb[1]-mh*.13],mb],'#b97077',.13)}finally{c.restore()}
 curve(c,[ml,[mx-mw*.15,mm-5],[mx+mw*.15,mm-4],mr],'rgba(138,68,64,.72)',1.45);
 }finally{c.restore()}
 let hp=path(k.hair,.09);c.fillStyle=grad(c,x,y,x+w,y+h*.48,['#2b1d17','#513b2b','#402a20','#6e6454','#503f31']);c.fill(hp);
 c.save();try{c.clip(hp);for(let i=0;i<38;i++){let q=i/37,v=rng(i+19);curve(c,[[x+w*(.04+.06*q),y+h*(.38-.1*q)],[x+w*(.12+.19*q),y+h*(.01+.06*v)],[x+w*(.55+.13*q),y+h*(.01+.19*q)],[x+w*(.85+.08*q),y+h*(.1+.2*q)]],i%4===0?'rgba(168,129,79,.27)':i%3===0?'rgba(20,13,10,.3)':'rgba(133,102,66,.18)',1.2+v*2.9);}
 for(let i=0;i<10;i++){let q=i/9;curve(c,[[x+w*(.72+.16*q),y+h*(.06+.06*q)],[x+w*(.9+.04*q),y+h*.22],[x+w*(.94+.02*q),y+h*.31],[x+w*(.92+.025*q),y+h*.53]],'rgba(169,151,113,.20)',1.4)}
 }finally{c.restore()}
}
function draw(c,t){if(!Number.isFinite(t)||t<62.213||t>=64.346||H.shot44SourceOff)return false;let k=sample(t);c.save();try{c.fillStyle='#000';c.fillRect(0,0,1280,720);c.scale(2,2);c.beginPath();c.rect(80,0,480,360);c.clip();background(c,k);wardrobe(c,k);portrait(c,k)}finally{c.restore()}return true}
let layer=null,fault=null;
function renderLayer(ctx,t){
 if(H.shot44SourceOff||fault||!Number.isFinite(t)||t<62.213||t>=64.346)return false;
 try{if(!layer){layer=typeof OffscreenCanvas==='function'?new OffscreenCanvas(1280,720):root.document.createElement('canvas');layer.width=1280;layer.height=720;}
 const lc=layer.getContext('2d');if(!lc)throw Error('shot44 layer unavailable');
 lc.setTransform(1,0,0,1,0,0);lc.globalAlpha=1;lc.globalCompositeOperation='source-over';lc.clearRect(0,0,1280,720);
 if(!draw(lc,t))return false;
 ctx.save();try{ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.drawImage(layer,0,0);}finally{ctx.restore()}
 return true;}catch(e){fault=e&&e.message?e.message:String(e);layer=null;return false}
}
H.shot44SourceStage={sample,draw:renderLayer,status:()=>({active:!H.shot44SourceOff&&!fault,fault})};

})(typeof window!=='undefined'?window:globalThis);
