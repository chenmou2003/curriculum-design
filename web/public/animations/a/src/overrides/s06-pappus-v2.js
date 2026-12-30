/* S06 source-observed airy botanical macro. Original visual stills show
 * broad translucent fans of filaments meeting at (318,178), long stalk towards
 * lower right, multiple defocused neighboring seed umbrellas. We translate
 * into botanical pappus with recognisable filament hubs and stems, NOT a
 * symmetric star flower. No white reference circle, images or media. */
(function(root){'use strict';const A=root.HejiA;if(!A?.scenes?.petalSpiral)return;
const old=A.scenes.petalSpiral;let model=null,layer=null,lc=null,fault=null;
const T0=14.2,T1=15.433,cl=(x,a,b)=>Math.max(a,Math.min(b,x)),rng=s=>()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
function P(d){return new Path2D(d);}
function grad(c,x,y,X,Y,cols){let g=c.createLinearGradient(x,y,X,Y);cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g;}
function radial(c,x,y,r,a,b){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,a);g.addColorStop(1,b);return g;}
function stroke(c,p,col,w,a=1){c.save();c.globalAlpha*=a;c.strokeStyle=col;c.lineWidth=w;c.stroke(p);c.restore();}
function fill(c,p,col,a=1){c.save();c.globalAlpha*=a;c.fillStyle=col;c.fill(p);c.restore();}
function ellipse(x,y,rx,ry,rot=0){let p=new Path2D();p.ellipse(x,y,rx,ry,rot,0,Math.PI*2);return p;}
function hairGroup(cx,cy,angle,spread,length,n,seed,flatten){let r=rng(seed),main=new Path2D(),fine=new Path2D(),glints=new Path2D(),bases=new Path2D(),tips=new Path2D(),envelope=[],rad=angle*Math.PI/180,arc=spread*Math.PI/180;
 for(let k=0;k<n;k++){let q=k/(n-1),an=rad+arc*(q-.5)+(r()-.5)*.044,L=length*(.72+r()*.31)*(0.82+Math.sin(q*Math.PI)*.18),sx=cx+(r()-.5)*3.8,sy=cy+(r()-.5)*3.4;
 let dx=Math.cos(an)*L,dy=Math.sin(an)*L*flatten,nx=-Math.sin(an),ny=Math.cos(an),bend=(r()-.5)*(9+L*.11),ex=sx+dx+nx*bend*.62,ey=sy+dy+ny*bend*.6;
 let c1=[sx+dx*.21+nx*bend*.32,sy+dy*.23+ny*bend*.18],c2=[sx+dx*.68+nx*bend,sy+dy*.72+ny*bend*.65],path=k%4===0?main:fine;
 path.moveTo(sx,sy);path.bezierCurveTo(...c1,...c2,ex,ey);
 if(k%5===0){glints.moveTo(sx+dx*.35+nx*bend*.53,sy+dy*.35+ny*bend*.35);glints.quadraticCurveTo(sx+dx*.64+nx*bend*.92,sy+dy*.68+ny*bend*.60,ex,ey);}
 if(k%3===0){bases.moveTo(sx,sy);bases.quadraticCurveTo(sx+dx*.05,sy+dy*.05,sx+dx*.16+nx*bend*.16,sy+dy*.16+ny*bend*.15);}
 if(k%6===0){tips.moveTo(ex,ey);tips.lineTo(ex+nx*(1+r()*2),ey+ny*(1+r()*2));}
 envelope.push([ex,ey]);
 }
 return {cx,cy,main,fine,glints,bases,tips,envelope};}
function groupDraw(c,m,depth){let col=grad(c,m.cx-250,m.cy-180,m.cx+230,m.cy+190,depth===2?['#fff1cb','#d9b57b','#76502c']:depth===1?['#cfa56e','#91673b','#472917']:['#8a6745','#684828','#34200f']);
 let a=depth===2?.96:depth===1?.68:.39;
 // Transparent open filaments only; no solid polygon fan or regular circle.
 stroke(c,m.fine,col,depth===2?.49:depth===1?.44:.33,a*.82);stroke(c,m.main,col,depth===2?.78:depth===1?.60:.43,a);
 stroke(c,m.glints,depth===2?'#f5dbac':'#b98c58',depth===2?.44:.31,a*.75);
 stroke(c,m.bases,col,depth===2?.91:.55,a*.92);stroke(c,m.tips,col,.35,a*.35);}
function node(c,x,y,s,depth){let g=grad(c,x-6*s,y-8*s,x+7*s,y+9*s,depth===2?['#f6d494','#b9894d','#4e2b12']:['#b48c54','#73502e','#36200e']);
 let body=P('M'+(x-3*s)+' '+(y-4*s)+' Q'+(x+2*s)+' '+(y-7*s)+' '+(x+5*s)+' '+(y-2*s)+' Q'+(x+7*s)+' '+(y+3*s)+' '+(x+3*s)+' '+(y+5*s)+' Q'+(x-6*s)+' '+(y+4*s)+' '+(x-3*s)+' '+(y-4*s)+' Z');
 fill(c,body,radial(c,x-2*s,y-2*s,9*s,'#ab7e44','#190d06'),.85);stroke(c,body,g,.65*s,.90);
 let neck=new Path2D();for(let i=0;i<11;i++){let a=-2.6+i*.29,xx=x+Math.cos(a)*5*s,yy=y+Math.sin(a)*4*s;neck.moveTo(xx,yy);neck.quadraticCurveTo(x+(xx-x)*.3,y+(yy-y)*.3,x+1*s,y+2*s);}
 stroke(c,neck,g,.43*s,.87);}
function stem(c,x,y,X,Y,s,depth){let p=new Path2D();p.moveTo(x,y);p.bezierCurveTo(x+(X-x)*.33,y+(Y-y)*.32-2*s,x+(X-x)*.70,y+(Y-y)*.72+1*s,X,Y);
 let col=grad(c,x-8,y-7,X+6,Y+7,depth===2?['#d8b77f','#936231','#513019']:['#ac8556','#75502f','#35200e']);
 stroke(c,p,'#513318',2.8*s,depth===2?.94:.55);c.save();c.translate(-.7*s,-.45*s);stroke(c,p,col,1.23*s,depth===2?.94:.69);c.restore();}
function seed(c,x,y,angle,s,a){c.save();c.translate(x,y);c.rotate(angle);c.scale(s,s);c.globalAlpha*=a;
 let p=P('M0 -17 C-2 -17 -5 -11 -5 -2 C-6 8 -4 15 0 20 C4 17 6 9 5 0 C5 -8 3 -15 0 -17 Z');
 let col=grad(c,-6,-18,8,19,['#e9c58a','#a4723d','#503017']);fill(c,p,grad(c,-6,-18,7,20,['#75502a','#2d190b','#080402']),.92);stroke(c,p,col,.88,.92);
 let ribs=new Path2D();for(let i=-2;i<=2;i++){ribs.moveTo(i*.8,-15);ribs.quadraticCurveTo(i*2.0,0,i*.56,15);}stroke(c,ribs,col,.43,.75);c.restore();}
function tuft(x,y,ang,spread,len,num,seedId,stemX,stemY,depth){let groups=[];for(let j=0;j<3;j++){groups.push(hairGroup(x,y,ang+(j-1)*spread*.29,spread*.52,len*(.83+.09*j),Math.round(num*.42),seedId+j*19,.90+.04*j));}
return {x,y,groups,stemX,stemY,depth};}
function make(){let far=[tuft(110,90,-115,135,108,40,100,-5,236,0),tuft(542,169,-87,145,141,54,226,642,248,0),tuft(418,248,172,146,88,37,339,515,348,0),tuft(174,280,-130,111,100,34,448,269,390,0)];
 let mid=[tuft(496,115,-105,144,122,60,501,610,235,1),tuft(91,304,-97,128,131,58,610,179,388,1),tuft(571,271,-118,108,97,38,722,644,360,1)];
 let hero={x:318,y:178,groups:[
 hairGroup(318,178,-104,23,225,44,800,1),
 hairGroup(318,178,-128,37,253,49,811,1),
 hairGroup(318,178,157,31,363,69,831,1),
 hairGroup(318,178,175,18,310,42,859,1),
 hairGroup(318,178,-155,27,263,43,879,1),
 hairGroup(318,178,-60,35,203,24,901,.85)
 ],stemX:638,stemY:353,depth:2};
 return {far,mid,hero};}
function hairWind(m,j,t){const d=m.depth===2?1:m.depth===1?.65:.30,local=t-T0,phase=m.x*.007+m.y*.011+j*.79;return {angle:d*(.037*Math.sin(local*4.9+phase)+.010*Math.sin(local*8.2+phase*.8)),shear:d*.025*Math.sin(local*5.7+phase+.5)};}
function drawTuft(c,m,t){if(m.depth===0){c.save();c.globalAlpha*=.80;}
 stem(c,m.x,m.y,m.stemX,m.stemY,m.depth===2?1.12:.62,m.depth);m.groups.forEach((g,j)=>{let f=hairWind(m,j,t);c.save();c.translate(m.x,m.y);c.rotate(f.angle);c.transform(1,0,f.shear,1,0,0);c.translate(-m.x,-m.y);groupDraw(c,g,m.depth);c.restore();});node(c,m.x,m.y,m.depth===2?1.2:.65,m.depth);
 if(m.depth===0)c.restore();}
function draw(c,t){if(!model)model=make();c.save();c.scale(2,2);c.lineCap='round';c.lineJoin='round';let u=cl((t-T0)/(T1-T0),0,1);
 // Sparse underlying diffuse filament silhouettes, corresponding to authentic
 // background seed umbrellas. Because no bitmap is used, depth uses contrast.
 model.far.forEach(m=>drawTuft(c,m,t));model.mid.forEach(m=>drawTuft(c,m,t));
 c.save();c.translate(318,178);c.rotate((u-.5)*.012);c.scale(1+u*.018,1+u*.018);c.translate(-318,-178);
 let m=model.hero;
 // The two major bundles are almost translucent; fine gold directionality
 // reveals individual filaments, not pointed petal wedges.
 let upper=P('M318 178 C302 113 274 55 246 -10 C273 -2 304 -4 321 -5 C337 39 332 106 318 178 Z'),
 left=P('M318 178 C264 216 160 280 -9 332 L-9 301 C140 234 243 186 318 178 Z');
 fill(c,upper,grad(c,249,0,318,180,['#8a623722','#52301310','#10050000']),.70);
 fill(c,left,grad(c,0,286,318,178,['#9c744820','#54351b12','#12070300']),.60);
 drawTuft(c,m,t);seed(c,575,321,-1.07,.65,.60);c.restore();
 c.restore();}
function get(){if(!layer){layer=typeof root.OffscreenCanvas==='function'?new root.OffscreenCanvas(1280,720):root.document.createElement('canvas');layer.width=1280;layer.height=720;lc=layer.getContext('2d');if(!lc)throw Error('S06 composition unavailable');}return lc;}
A.scenes.petalSpiral=function(ctx,t,alpha,u,flashes){if(A.s06PappusV2Off||A.hifiOff||fault||!Number.isFinite(t)||t<T0||t>=T1||!Number.isFinite(alpha))return old.apply(this,arguments);if(alpha<=.005)return;try{
 // Crossfade back to unchanged neighboring adapter within the original S06
 // window, not extending the new drawing beyond either exact authored cut.
 let edge=Math.min(cl((t-T0)/.075,0,1),cl((T1-t)/.075,0,1));if(edge<1)old(ctx,t,alpha*(1-edge),u,flashes);if(edge<=.001)return;
 let g=get();g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,1280,720);g.globalAlpha=1;g.globalCompositeOperation='source-over';draw(g,t);
 ctx.save();try{ctx.globalCompositeOperation='screen';ctx.globalAlpha*=alpha*edge;ctx.drawImage(layer,0,0,1280,720);}finally{ctx.restore();}
 }catch(e){fault=String(e?.message||e);return old.apply(this,arguments);}};
if(A.scene&&typeof A.scene.render==="function"&&!A.scene.render.hejiObjectMotionClock){var render0=A.scene.render;var wrapped=function(ctx,t){var prev=A.userObjectMotionClock;A.userObjectMotionClock=t;try{return render0.apply(this,arguments);}finally{if(prev===undefined)delete A.userObjectMotionClock;else A.userObjectMotionClock=prev;}};wrapped.hejiObjectMotionClock=true;A.scene.render=wrapped;}
A.s06PappusLocalWind={point:(t,j=2)=>{if(!Number.isFinite(t)||t<T0||t>=T1)return null;if(!model)model=make();let m=model.hero,g=m.groups[j],p=g.envelope[Math.floor(g.envelope.length/2)],f=hairWind(m,j,t),dx=p[0]-m.x+f.shear*(p[1]-m.y),dy=p[1]-m.y;return {pivot:[m.x*2,m.y*2],unmoved:[p[0]*2,p[1]*2],tip:[(m.x+dx*Math.cos(f.angle)-dy*Math.sin(f.angle))*2,(m.y+dx*Math.sin(f.angle)+dy*Math.cos(f.angle))*2],angle:f.angle,shear:f.shear};}};
A.s06PappusV2={status:()=>({active:!A.s06PappusV2Off&&!fault,fault,window:[T0,T1]}),restore:()=>{A.scenes.petalSpiral=old;layer=lc=null;},source:()=>({pts:[14.2,14.267,14.467,14.7,14.9,15.133,15.367,15.4],observedMainNode:[318,178],observedStemEnd:[638,353],subject:'pappus/translucent seed filament macro',depthCount:3,neighborTufts:7,heroBundles:6,artisticTranslation:true})};
})(typeof window!=='undefined'?window:globalThis);
