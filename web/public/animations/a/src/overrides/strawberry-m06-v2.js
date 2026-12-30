/* Isolated M06 strawberry field/macro semantic composition.
 * The three fruit positions/selected edges come from current endsrc strawberry
 * asset. The rest is coherent botanical artwork, not a recovered CC0 photo.
 * Runtime: paths only; no images/video/audio. Preserve asset and final stroke map.
 */
(function(root){
'use strict';var A=root.HejiA;if(!A||!A.scenes||!A.scenes.strawberry||!A.endsrc)return;
var old=A.scenes.strawberry,T0=20.8,T1=20.967,model=null,fault=null;
function clamp(x,l,h){return Math.max(l,Math.min(h,x))}function mix(a,b,t){return a+(b-a)*t}
function rng(seed){return function(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}}
function grad(ctx,x0,y0,x1,y1,c){var q=ctx.createLinearGradient(x0,y0,x1,y1);q.addColorStop(0,c[0]);q.addColorStop(.52,c[1]);q.addColorStop(1,c[2]);return q;}
function stroke(ctx,p,co,w,a){ctx.save();ctx.globalAlpha*=a==null?1:a;ctx.strokeStyle=co;ctx.lineWidth=w;ctx.stroke(p);ctx.restore();}
function path(pts,close){var p=new Path2D();p.moveTo(pts[0][0],pts[0][1]);for(var i=1;i<pts.length;i++)p.lineTo(pts[i][0],pts[i][1]);if(close)p.closePath();return p;}
function smooth(p,pts,closed){var n=pts.length;for(var i=0;i<(closed?n:n-1);i++){var a=pts[closed?(i+n-1)%n:Math.max(0,i-1)],b=pts[i],d=pts[(i+1)%n],e=pts[closed?(i+2)%n:Math.min(n-1,i+2)];p.bezierCurveTo(b[0]+(d[0]-a[0])/6,b[1]+(d[1]-a[1])/6,d[0]-(e[0]-b[0])/6,d[1]-(e[1]-b[1])/6,d[0],d[1]);}}
function line(ctx,c,co,w,a){var p=new Path2D();p.moveTo(c[0],c[1]);p.bezierCurveTo(c[2],c[3],c[4],c[5],c[6],c[7]);stroke(ctx,p,co,w,a);}
function makeFruit(name,co,cap,rank,seed){
 A.assets.init();var e=A.endsrc.EDGES.find(function(x){return x.asset==='strawberry'&&x.role===name;});if(!e)throw Error('missing source fruit '+name);
 var pts=A.endsrc.decodeEdge(A.assets,e),p=new Path2D(),clean=[];
 // Keep original outline geometry as a subordinate edge; smooth a few
 // subpixel sawtooth facets into the frontal fruit shell. No source index edit.
 for(var i=0;i<pts.length;i++){var a=pts[Math.max(0,i-1)],b=pts[i],c=pts[Math.min(pts.length-1,i+1)];clean.push(i===0||i===pts.length-1?b.slice():[(a[0]+2*b[0]+c[0])/4,(a[1]+2*b[1]+c[1])/4]);}
 p.moveTo(clean[0][0],clean[0][1]);smooth(p,clean,false);for(var j=0;j<co.length;j++)p.bezierCurveTo.apply(p,co[j]);p.closePath();
 var xs=pts.map(function(v){return v[0]}),ys=pts.map(function(v){return v[1]}),b=[Math.min.apply(null,xs),Math.min.apply(null,ys),Math.max.apply(null,xs),Math.max.apply(null,ys)],w=b[2]-b[0],h=b[3]-b[1],cx=(b[0]+b[2])/2,cy=(b[1]+b[3])/2,r=rng(seed),pits=[],creases=new Path2D();
 var rows=rank===2?8:rank===1?6:5;
 for(var y=0;y<rows;y++){var v=(y+.63)/(rows+.6),yy=b[1]+h*v,half=w*(.49-.22*Math.pow(v,1.7))*Math.pow(Math.sin(Math.PI*Math.min(.96,v+.08)),.36),cols=rank===2?8:rank===1?6:5;
  for(var x=0;x<cols;x++){var u=(x+.50+(y%2)*.35)/cols,xx=cx+(u*2-1)*half*1.86+(r()-.5)*w*.055,dy=(r()-.5)*h*.05;
   if(u>.94)continue;var lean=(xx-cx)/w*.9+(r()-.5)*.35,rx=(rank===2?2.2:rank===1?1.75:1.35)*(.75+.5*r()),ry=rx*(1.55+.35*r()),phase=r();
   pits.push({x:xx,y:yy+dy,rx:rx,ry:ry,angle:lean,phase:phase});
  }
 }
 for(var i2=0;i2<(rank===2?14:7);i2++){var f=(i2+1)/(rank===2?15:8),xx=b[0]+w*f,x1=xx+(r()-.5)*w*.06;creases.moveTo(xx,b[1]+h*.10);creases.bezierCurveTo(x1-w*.03,b[1]+h*.37,x1+w*.045,b[1]+h*.66,xx+w*.04,b[1]+h*.92);}
 var scale=rank===2?1.02:rank===1?.70:.60,calyx=[-165,-115,-65,-7,55].map(function(angle,k){return makeLeaf(cap[0],cap[1],angle+(k%2?8:-4),(26+k%3*9)*scale,(8+k%2*4)*scale,817+rank*31+k);});
 return {edge:path(pts,false),outline:p,bbox:b,cap:cap,rank:rank,w:w,h:h,cx:cx,cy:cy,pits:pits,creases:creases,calyx:calyx,sourceKey:[e.layer,e.pathId,e.i0,e.i1]};
}
function makeLeaf(cx,cy,angle,len,width,seed){
 var r=rng(seed),n=32,outline=[],mid=[],veins=new Path2D(),texture=new Path2D(),th=angle*Math.PI/180,ux=Math.cos(th),uy=Math.sin(th),nx=-uy,ny=ux,bend=(r()-.5)*len*.17;
 function pos(t,v){var d=t*len,b=Math.sin(Math.PI*t)*bend,radius=Math.pow(Math.sin(Math.PI*t),.77)*width*(1.08-.12*t);return [cx+ux*d+nx*(b+v*radius),cy+uy*d+ny*(b+v*radius)];}
 for(var i=0;i<=n;i++){var t=i/n,serr=1-(i%3===1?.15:0)+(r()-.5)*.035;outline.push(pos(t,-serr));}
 for(var i2=n-1;i2>=0;i2--){var t=i2/n,serr=1-(i2%3===1?.15:0)+(r()-.5)*.035;outline.push(pos(t,serr));}
 for(var i3=0;i3<=22;i3++)mid.push(pos(i3/22,0));
 for(var j=1;j<=7;j++){var t=.10+j*.095;[-1,1].forEach(function(side){var a=pos(t,0),b=pos(t+.025,side*.33),c=pos(Math.min(.98,t+.10),side*.64),d=pos(Math.min(.995,t+.135),side*.93);veins.moveTo(a[0],a[1]);veins.bezierCurveTo(b[0],b[1],c[0],c[1],d[0],d[1]);for(var k=1;k<=3;k++){var u=t+k*.028,p0=pos(u,side*(k*.19)),p1=pos(Math.min(.98,u+.038),side*(k*.19+.20));texture.moveTo(p0[0],p0[1]);texture.lineTo(p1[0],p1[1]);}});}
 return {outline:path(outline,true),rib:path(mid,false),veins:veins,texture:texture,x:cx,y:cy,len:len,w:width};
}
function foliage(ctx,l,depth,u=0){var a=[.29,.56,.91][depth],co=grad(ctx,l.x-40,l.y-65,l.x+l.len*.43,l.y+l.len*.45,depth===2?['#f8dbaa','#b18a50','#614022']:depth===1?['#bf9c61','#8f653a','#3e2815']:['#8a6b43','#5d3c23','#27180c']);
 ctx.save();ctx.translate(l.x,l.y);ctx.rotate((depth===2?.026:depth===1?.017:.011)*(Math.sin(u*1.75+l.x*.014)-Math.sin(l.x*.014)));ctx.translate(-l.x,-l.y);ctx.globalAlpha*=a;ctx.fillStyle=grad(ctx,l.x-30,l.y-30,l.x+80,l.y+80,['#1b1107','#090603','#020100']);ctx.fill(l.outline);stroke(ctx,l.outline,co,depth===2?1.9:1.15,.92);stroke(ctx,l.rib,co,depth===2?1.75:1.1,.98);stroke(ctx,l.veins,co,depth===2?1.06:.72,.60);stroke(ctx,l.texture,co,.47,.40);ctx.restore();
}
function fruit(ctx,f,u=0){var rank=f.rank,co=grad(ctx,f.bbox[0],f.bbox[1],f.bbox[2],f.bbox[3],['#fae4b5','#c99b5b','#74502b']),dark=grad(ctx,f.bbox[0],f.bbox[1],f.bbox[2],f.bbox[3],rank===2?['#493019','#21130a','#080402']:rank===1?['#382611','#170d06','#060301']:['#2c1b0b','#130b05','#030201']),a=rank===2?1:rank===1?.87:.64;
 ctx.save();ctx.translate(f.cap[0],f.cap[1]);ctx.rotate((rank===2?.008:.006)*(Math.sin(u*1.5+rank*.6)-Math.sin(rank*.6)));ctx.translate(-f.cap[0],-f.cap[1]);ctx.globalAlpha*=a;ctx.fillStyle=dark;ctx.fill(f.outline);ctx.save();ctx.clip(f.outline);
 stroke(ctx,f.creases,co,rank===2?.55:.39,.24);
 for(var i=0;i<f.pits.length;i++){var s=f.pits[i];ctx.save();ctx.translate(s.x,s.y);ctx.rotate(s.angle);var seed=new Path2D();seed.ellipse(0,0,s.rx,s.ry,0,0,Math.PI*2);ctx.fillStyle='#100a04';ctx.fill(seed);stroke(ctx,seed,co,rank===2?.82:.57,.58+s.phase*.23);var g=new Path2D();g.moveTo(-s.rx*.30,-s.ry*.45);g.quadraticCurveTo(-s.rx*.65,-s.ry*.10,-s.rx*.17,s.ry*.30);stroke(ctx,g,'#f2d6a0',rank===2?.6:.42,.47+s.phase*.22);ctx.restore();}
 ctx.restore();stroke(ctx,f.outline,co,rank===2?2.5:rank===1?1.9:1.55,.95);stroke(ctx,f.edge,co,rank===2?1.25:.85,.60);
 // Naturally splayed calyx leaves hug the shoulder and attach to the peduncle.
 f.calyx.forEach(function(l){foliage(ctx,l,rank===2?2:1,u);});ctx.restore();
}
function initialize(){
 var fruits=[
 makeFruit('禾·捺',[[1024,253,989,249,957,228],[942,214,932,197,930,183]],[992,66],0,811),
 makeFruit('集·点',[[538,276,518,287,493,282],[466,279,440,268,427,251]],[487,132],1,757),
 makeFruit('集·木捺',[[455,477,515,474,575,488],[590,493,599,499,603,504]],[503,489],2,691)];
 var far=[],middle=[],front=[];
 var F=[[45,235,305,165,57],[183,160,345,201,62],[805,240,240,150,53],[950,240,319,147,51],[1090,305,260,135,47],[1170,390,205,162,54],[700,160,265,154,48],[557,315,190,151,58],[150,410,310,190,66],[1050,550,220,167,58]];
 var M=[[620,328,200,220,76],[620,328,252,160,60],[620,328,315,195,63],[830,339,190,181,60],[830,339,274,174,62],[830,339,340,220,68],[295,480,230,187,65],[295,480,282,153,57],[295,480,342,167,65],[990,428,205,195,70],[990,428,268,159,54],[990,428,338,185,64]];
 var N=[[1120,720,211,313,105],[1120,720,255,242,90],[1120,720,313,221,83],[72,710,315,182,58]];
 [F,M,N].forEach(function(arr,j){arr.forEach(function(v,i){[far,middle,front][j].push(makeLeaf(v[0],v[1],v[2],v[3],v[4],100+j*127+i*39));});});
 return {fruits:fruits,far:far,middle:middle,front:front};
}
function draw(ctx,t,alpha){
 if(!model)model=initialize();ctx.save();try{
 ctx.globalAlpha*=alpha==null?1:alpha;ctx.lineCap='round';ctx.lineJoin='round';
 var u=clamp((t-T0)/(T1-T0),0,1),cm=A.assets.camAt(A.assets.decode('strawberry'),t);ctx.transform(cm[0],cm[1],cm[2],cm[3],cm[4],cm[5]);
 model.far.forEach(function(l){foliage(ctx,l,0,u);});
 // Quiet back and middle stems connect strawberry flowers/berries, avoiding
 // an isolated collection of floating icons.
 var back=grad(ctx,185,50,1020,680,['#ad8249','#6f4928','#32200f']),mid=grad(ctx,290,115,1080,640,['#f0cc8b','#b08045','#5f3d20']);
 line(ctx,[600,680,578,570,692,355,807,218],back,2.4,.75);line(ctx,[315,690,315,570,416,413,620,328],back,2.2,.60);
 line(ctx,[810,643,905,515,1006,388,990,428],back,2.1,.64);
 line(ctx,[807,218,874,167,938,99,992,66],mid,2.6,.68);line(ctx,[620,328,579,263,515,165,487,132],mid,2.9,.83);line(ctx,[605,410,575,437,538,472,503,489],mid,3.35,.93);
 model.fruits.slice(0,1).forEach(function(f){fruit(ctx,f,u);});
 model.middle.forEach(function(l){foliage(ctx,l,1,u);});
 fruit(ctx,model.fruits[1],u);fruit(ctx,model.fruits[2],u);
 model.front.forEach(function(l){foliage(ctx,l,2,u);});
 }finally{ctx.restore();}
}
A.m06StrawberrySemantic={draw:draw,source:function(){if(!model)model=initialize();return model.fruits.map(function(f){return {sourceKey:f.sourceKey,bbox:f.bbox,rank:f.rank,pits:f.pits.length};});},status:function(){return {fault:fault,active:!fault&&!A.m06StrawberryOff};},restore:function(){A.scenes.strawberry=old;}};
A.scenes.strawberry=function(ctx,t,alpha,u,flashes){if(A.m06StrawberryOff||fault||!Number.isFinite(t)||t<T0||t>=T1)return old.apply(this,arguments);if(alpha<=.005)return;try{return draw(ctx,t,alpha);}catch(e){fault=String(e&&e.message||e);return old.apply(this,arguments);}};
})(typeof window!=='undefined'?window:globalThis);
