/* S07 seed-head artistic redraw. Local photographic-derived old dandelion
   paths and timeline/r10 evidence establish central crown/curved peduncle and
   right-bottom dispersal; a separate source photo was not locally present.
   Each seed is one achene + beak + projected pappus (real 3D geometry projected
   to a pure Canvas 2D vector field). No bitmap or accumulated time. */
(function(root){
 'use strict';
 var W=1280,H=720,T0=15.433,T1=16.8,model=null;
 var clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
 var rnd=n=>{var z=Math.sin(n*127.1+311.7)*43758.5453123;return z-Math.floor(z)};
 function gold(lit,a){lit=clamp(lit,0,1);return 'rgba('+Math.round(mix(136,250,lit))+','+Math.round(mix(87,225,lit))+','+Math.round(mix(46,176,lit))+','+clamp(a,0,1).toFixed(3)+')'}
 function norm(v){var m=Math.hypot(v[0],v[1],v[2])||1;return v.map(x=>x/m)}
 function cross(a,b){return[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]}
 function plus(a,b,q){return[a[0]+b[0]*q,a[1]+b[1]*q,a[2]+b[2]*q]}
 function line(c,arr,s,w){c.beginPath();c.moveTo(arr[0],arr[1]);c.bezierCurveTo(arr[2],arr[3],arr[4],arr[5],arr[6],arr[7]);c.strokeStyle=s;c.lineWidth=w;c.stroke()}
 function stroke(c,p,s,w){c.strokeStyle=s;c.lineWidth=w;c.stroke(p)}
 // Projection slight vertical compression; no flat disk/ring is painted.
 function project(v){return[v[0],v[1]*.91]}
 function unit(dir,seed,detail){
   dir=norm(dir);
   var z=dir[2],back=z<-.12;
   var baseR=16+rnd(seed+6)*8,span=201+rnd(seed+9)*15;
   var root=dir.map(x=>x*baseR),q=dir.map(x=>x*span),rp=project(root),tip=project(q);
   var basis=norm(cross(dir,Math.abs(dir[1])>.85?[1,0,0]:[0,1,0])),other=norm(cross(dir,basis));
   var body=new Path2D(),axis=new Path2D(),awn=new Path2D(),fine=new Path2D(),seedLine=new Path2D(),hub=new Path2D();
   var nx=-dir[1],ny=dir[0],nm=Math.hypot(nx,ny)||1,nx=nx/nm,ny=ny/nm;
   var elong=11+6*rnd(seed+11),sp=project(plus(root,dir,elong)),w=2.5+rnd(seed+7)*1.6;
   body.moveTo(rp[0]-nx*w*.50,rp[1]-ny*w*.50);
   body.quadraticCurveTo((rp[0]+sp[0])*.5-nx*w,(rp[1]+sp[1])*.5-ny*w,sp[0],sp[1]);
   body.quadraticCurveTo((rp[0]+sp[0])*.5+nx*w,(rp[1]+sp[1])*.5+ny*w,rp[0]+nx*w*.5,rp[1]+ny*w*.5);body.closePath();
   seedLine.moveTo(rp[0],rp[1]);seedLine.quadraticCurveTo((rp[0]+sp[0])*.5+nx*.5,(rp[1]+sp[1])*.5+ny*.5,sp[0],sp[1]);
   axis.moveTo(sp[0],sp[1]);axis.quadraticCurveTo((sp[0]+tip[0])*.51+nx*2,(sp[1]+tip[1])*.51+ny*2,tip[0],tip[1]);
   // Pappus: outward-facing cone of fine hairs. Project the plane normal to
   // seed beak; on silhouette appears feather fan, front appears small circular tuft.
   var hairCount=detail?(back?12:19):(back?7:10),rad=(detail?29:24)+rnd(seed+14)*9;
   for(var i=0;i<hairCount;i++){
     var a=i/hairCount*Math.PI*2+.09*(rnd(seed+i*31)-.5),r=rad*(.77+.32*rnd(seed+i*13+90));
     var vec=basis.map((n,j)=>n*Math.cos(a)*r+other[j]*Math.sin(a)*r);
     var fan=plus(plus(q,dir,13+5*rnd(seed+i+3)),vec,1);
     var bend=plus(plus(q,dir,6),vec,.63),end=project(fan),middle=project(bend);
     var start=tip;
     awn.moveTo(start[0],start[1]);awn.quadraticCurveTo((start[0]+middle[0])*.5,(start[1]+middle[1])*.5,middle[0],middle[1]);
     fine.moveTo(middle[0],middle[1]);fine.quadraticCurveTo((middle[0]+end[0])*.5,(middle[1]+end[1])*.5,end[0],end[1]);
   }
   hub.ellipse(tip[0],tip[1],1.7,1.3,0,0,Math.PI*2);
   return {z:z,dir:dir,root:rp,tip:tip,body:body,seedLine:seedLine,axis:axis,awn:awn,fine:fine,hub:hub,
      lit:clamp(.84-dir[0]*.20-dir[1]*.12+z*.07,.43,.99),
      opacity:back?.44+.20*(z+1):.76+.13*z,detail:detail,seed:seed};
 }
 function build(){
   var crown=[],far=[];
   var n=93,ga=Math.PI*(3-Math.sqrt(5));
   for(var i=0;i<n;i++){
     var yy=1-(i+.5)*2/n,rr=Math.sqrt(1-yy*yy),a=i*ga+.23,dir=[Math.cos(a)*rr,yy,Math.sin(a)*rr];
     // The old crown has missing seeds around the lower right. A modest gap,
     // not a broad empty hole; the two actual flying units are drawn separately.
     if(dir[0]>.53&&dir[1]>.37&&dir[2]>.02&&i%3!==0)continue;
     crown.push(unit(dir,111+i*19,true));
   }
   for(var i=0;i<32;i++){var yy=1-(i+.5)*2/32,rr=Math.sqrt(1-yy*yy),a=i*ga+.17;far.push(unit([Math.cos(a)*rr,yy,Math.sin(a)*rr],409+i*17,false));}
   crown.sort((a,b)=>a.z-b.z);far.sort((a,b)=>a.z-b.z);
   return {crown:crown,far:far,flying:[unit([.92,.17,.30],921,true),unit([.70,.63,-.23],947,true)]};
 }
 function renderUnit(c,s,energy){
   var a=s.opacity*energy,L=s.lit;
   // Stem brightens toward the feathery crown, but dark back axes recede.
   var g=c.createLinearGradient(s.root[0],s.root[1],s.tip[0],s.tip[1]);
   g.addColorStop(0,gold(L*.61,a*.55));g.addColorStop(.55,gold(L*.81,a*.66));g.addColorStop(1,gold(L,a*.91));
   c.fillStyle='rgba(7,4,1,.87)';c.fill(s.body);
   stroke(c,s.body,gold(L*.75,a*.71),s.detail?.83:.69);
   stroke(c,s.seedLine,gold(L*.89,a*.67),s.detail?.49:.41);
   stroke(c,s.axis,g,s.detail?.77:.64);
   // Main hair and vanishing fine tips are drawn separately for true taper.
   stroke(c,s.awn,gold(L,a*.88),s.detail?.66:.76);
   stroke(c,s.fine,gold(L,a*.68),s.detail?.35:.47);
   c.fillStyle=gold(L,a*.84);c.fill(s.hub);
 }
 function stem(c,x,y,rootX,rootY,lit,w){
   var p=new Path2D();p.moveTo(x-w*.30,y);p.bezierCurveTo(x-2,y+86,rootX+16,rootY-112,rootX-w*.47,rootY);
   p.lineTo(rootX+w*.46,rootY);p.bezierCurveTo(rootX+27,rootY-107,x+w,y+84,x+w*.38,y);p.closePath();
   var g=c.createLinearGradient(x-w,0,x+w,0);g.addColorStop(0,'#30200c');g.addColorStop(.5,'#120b04');g.addColorStop(1,'#040301');c.fillStyle=g;c.fill(p);
   stroke(c,p,gold(lit,.72),1.35);
   line(c,[x-1,y+2,x-3,y+88,rootX+20,rootY-106,rootX-1,rootY],gold(lit,.68),1.02);
   line(c,[x+w*.27,y,x+w*.56,y+99,rootX+22,rootY-112,rootX+w*.31,rootY],gold(lit*.54,.48),.66);
 }
 function calyx(c,x,y,lit){
   c.save();c.translate(x,y);
   // Receptacle/stem tip visible inside the transparent crown, curved bracts.
   var bulb=new Path2D();bulb.ellipse(0,7,17,14,-.1,0,Math.PI*2);
   c.fillStyle='#1b1005';c.fill(bulb);stroke(c,bulb,gold(lit,.83),1.2);
   for(var i=0;i<7;i++){
     var a=(i/6-.5)*2.5,ex=Math.sin(a)*30,ey=12+Math.cos(a)*21,p=new Path2D();
     p.moveTo(-4+i*1.2,6);p.quadraticCurveTo(ex*.44,ey*.53,ex,ey);p.quadraticCurveTo(ex*.34,ey*.78,2-i*.4,7);p.closePath();
     c.fillStyle='#0d0802';c.fill(p);stroke(c,p,gold(lit*.83,.68),.75);
   }
   var p=new Path2D();p.ellipse(0,-2,21,13,-.13,0,Math.PI*2);c.fillStyle='#1b1005';c.fill(p);stroke(c,p,gold(lit,.73),.95);
   for(var i=0;i<17;i++){var a=i*2.399,rr=4+13*rnd(i+32),xx=Math.cos(a)*rr,yy=Math.sin(a)*rr*.58;c.beginPath();c.ellipse(xx,yy,1.6,1.3,0,0,Math.PI*2);c.strokeStyle=gold(lit,.54);c.lineWidth=.59;c.stroke()}
   c.restore();
 }
 function distant(c,t){
   // Low coherent field stems, lean slightly as a group, no randomly free scraps.
   for(var i=0;i<37;i++){
     var x=-35+i*37+rnd(i+81)*17,rootY=735,topY=470+rnd(i+17)*154,topX=x+12+rnd(i+29)*35;
     line(c,[x,rootY,x+4,topY+100,topX-8,topY+35,topX,topY],gold(.30+(i%5)*.035,.22+rnd(i+7)*.18),.82);
     for(var j=0;j<4;j++){var y=topY+5+j*8,xx=topX-2-j*2;line(c,[xx,y,xx-6,y-5,xx-8,y-12,xx-4,y-16],gold(.39,.21),.62);}
   }
   stem(c,220,512,155,737,.55,7);stem(c,1080,554,1125,735,.40,5);
   // Two more distant coherent heads of unequal scale; reduced detail and contrast.
   c.save();c.translate(220,477);c.scale(.39,.39);model.far.forEach(s=>renderUnit(c,s,.47));c.restore();
   c.save();c.translate(1080,531);c.scale(.25,.25);model.far.forEach(s=>renderUnit(c,s,.35));c.restore();
 }
 function flying(c,s,u,k){
   var cut=k===0?.21:.51,p=clamp((u-cut)/(1-cut),0,1);
   if(p<=0){renderUnit(c,s,1);return;}
   // The whole fruit/beak/pappus is detached as one object. Begin at the
   // exact attached position; shrink slowly as perspective carries it away.
   var hub=s.tip,dx=(k===0?185:125)*p,dy=(k===0?25:120)*p-20*Math.sin(p*Math.PI),sc=1-.51*p;
   c.save();c.translate(hub[0]+dx,hub[1]+dy);c.rotate(p*(k===0?.30:-.34));c.scale(sc,sc);c.translate(-hub[0],-hub[1]);renderUnit(c,s,1-.13*p);c.restore();
 }
 function draw(c,t){
   if(!model)model=build();
   var u=clamp((t-T0)/(T1-T0),0,1),cx=642+3.6*Math.sin(u*1.8),cy=307+1.8*Math.sin(u*2.1);
   c.save();c.lineCap='round';c.lineJoin='round';distant(c,t);
   stem(c,cx,cy+8,551,735,.83,17);
   c.save();c.translate(cx,cy);c.rotate((u-.5)*.016);c.scale(1+u*.014,1+u*.014);
   var back=model.crown.filter(s=>s.z<0),front=model.crown.filter(s=>s.z>=0);
   back.forEach(s=>renderUnit(c,s,.85));
   // Central column occupies only the actual receptacle. Back axes lie behind it.
   calyx(c,0,0,1);
   front.forEach(s=>renderUnit(c,s,1));
   model.flying.forEach((s,i)=>flying(c,s,u,i));
   c.restore();c.restore();
 }
 root.HejiDandelionS07Semantic={draw:draw,range:[T0,T1],seedUnits:93,flyingUnits:2};
})(typeof window!=='undefined'?window:globalThis);
