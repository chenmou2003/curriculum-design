/* #83 only: single foreground pants + shoe + shadow renderer, from 5 source PTS.
 * Existing 31-frame pants boundaries supply the upper legs; measured lower
 * boundaries, cuffs, footwear and ground shade replace (not overlay) the old props.
 * 960x720 effective source coordinates are transformed once to canvas x+160+camX.
 * Geometry is deterministic in absolute t; no audio, raster, clock or network. */
(function(global){
  'use strict';
  var H=global.Heji;
  if(!H||!H.shoe83Anchors)return;
  var PTS=H.shoe83Anchors.pts;
  var START=118.946,END=119.946;
  function clamp(x,a,b){return Math.max(a,Math.min(b,x));}
  function mix(a,b,u){return a+(b-a)*u;}
  function pt(a,b,u){return [mix(a[0],b[0],u),mix(a[1],b[1],u)];}
  function copy(p){return p.map(function(v){return [v[0],v[1]];});}
  function lengths(arr){var d=[0];for(var i=1;i<arr.length;i++)d.push(d[i-1]+Math.hypot(arr[i][0]-arr[i-1][0],arr[i][1]-arr[i-1][1]));return d;}
  function resample(arr,n,closed){
    if(!arr||!arr.length)return null;
    var a=closed?arr.concat([arr[0]]):arr,d=lengths(a),total=d[d.length-1],out=[];
    if(total<.01){for(var i=0;i<n;i++)out.push(a[0].slice());return out;}
    var j=1;
    for(var k=0;k<n;k++){var q=total*k/(closed?n:Math.max(1,n-1));while(j<d.length-1&&d[j]<q)j++;out.push(pt(a[j-1],a[j],(q-d[j-1])/Math.max(.0001,d[j]-d[j-1])));}
    return out;
  }
  function curves(a,b,u,closed){
    if(!a||!b)return a||b||null;if(u<=.00001)return copy(a);if(u>=.99999)return copy(b);
    var n=Math.max(a.length,b.length),aa=resample(a,n,closed),bb=resample(b,n,closed);
    return aa.map(function(v,i){return pt(v,bb[i],u);});
  }
  function vec(a,b,u){if(!a||!b)return a||b||null;return a.map(function(v,i){return mix(v,b[i],u);});}
  function getLeg(rec,side){return (rec.legs||[]).find(function(l){return l.side===side;});}
  function leftToRight(p){if(!p||p.length<2)return p;return p[0][0]<=p[p.length-1][0]?p:p.slice().reverse();}
  function interLeg(a,b,u){
    if(!a||!b)return a||b;
    var noA=a.occluded===true,noB=b.occluded===true;
    // Visibility is never additive. A shoe fully absent in a source frame is
    // absent there; in the ambiguous interval hold absence through its first half.
    var show=!(noA&&noB)&&!(noA&&u<.5)&&!(noB&&u>=.5);
    var m={side:a.side,occluded:show?(a.occluded==='partial'||b.occluded==='partial'?'partial':false):true,
      cuff:vec(a.cuff,b.cuff,u),ankle:vec(a.ankle,b.ankle,u),
      pantsBottom:{left:curves(a.pantsBottom.left,b.pantsBottom.left,u,false),right:curves(a.pantsBottom.right,b.pantsBottom.right,u,false)},
      ybot:mix(a.ybot,b.ybot,u)};
    if(show){['toe','heel','contact'].forEach(function(k){m[k]=vec(a[k],b[k],u);});m.upper=curves(leftToRight(a.upper),leftToRight(b.upper),u,false);m.sole=curves(leftToRight(a.sole),leftToRight(b.sole),u,false);m.soleY=mix(a.soleY==null?b.soleY:a.soleY,b.soleY==null?a.soleY:b.soleY,u);}
    return m;
  }
  function sample(t){
    if(t<=PTS[0].t)return PTS[0];if(t>=PTS[PTS.length-1].t)return PTS[PTS.length-1];
    for(var i=0;i<PTS.length-1;i++){
      var a=PTS[i],b=PTS[i+1];if(t===a.t)return a;if(t===b.t)return b;
      if(t>a.t&&t<b.t){var u=(t-a.t)/(b.t-a.t);return {t:t,cam:vec(a.cam,b.cam,u),shadow:curves(a.shadow,b.shadow,u,true),legs:['L','R'].map(function(s){return interLeg(getLeg(a,s),getLeg(b,s),u);})};}
    }
    return null;
  }
  function path(ctx,p,closed){
    if(!p||p.length<2)return false;var n=p.length;
    function get(i){return p[closed?((i+n)%n):clamp(i,0,n-1)];}
    ctx.beginPath();ctx.moveTo(p[0][0],p[0][1]);
    for(var i=0;i<(closed?n:n-1);i++){var a=get(i-1),b=get(i),c=get(i+1),d=get(i+2);ctx.bezierCurveTo(b[0]+(c[0]-a[0])*.12,b[1]+(c[1]-a[1])*.12,c[0]-(d[0]-b[0])*.12,c[1]-(d[1]-b[1])*.12,c[0],c[1]);}
    if(closed)ctx.closePath();return true;
  }
  function stroke(ctx,p,color,width){if(path(ctx,p,false)){ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();}}
  function fill(ctx,p,color){if(path(ctx,p,true)){ctx.fillStyle=color;ctx.fill();}}
  function shapeFromBase(s){
    if(!s||!s.sil||s.sil.length<6||(s.area!=null&&s.area<400))return null;
    // Legacy silhouettes are used only before the first hand-measured PTS.
    var sil=s.sil,x0=Math.min.apply(null,sil.map(function(v){return v[0];})),x1=Math.max.apply(null,sil.map(function(v){return v[0];}));
    var top=[],bottom=[];
    for(var k=0;k<=9;k++){
      var x=mix(x0+.01,x1-.01,k/9),ys=[];
      for(var i=0;i<sil.length;i++){var a=sil[i],b=sil[(i+1)%sil.length];if((x>=a[0]&&x<=b[0]||x>=b[0]&&x<=a[0])&&Math.abs(a[0]-b[0])>.0001)ys.push(mix(a[1],b[1],(x-a[0])/(b[0]-a[0])));}
      if(ys.length){top.push([x,Math.min.apply(null,ys)]);bottom.push([x,Math.max.apply(null,ys)]);}
    }
    return top.length>2?{upper:top,sole:bottom,toe:s.toe,heel:s.heel,contact:s.contact,soleY:s.soleY,occluded:false}:null;
  }
  function mixBefore(base,m,u){
    var b={side:base.side,occluded:false,cuff:base.cuff||null,ankle:m.ankle,pantsBottom:{left:base.pantsL.slice(-2),right:base.pantsR.slice(-2)},ybot:base.ybot};
    var shoe=shapeFromBase(base.shoe);if(shoe)Object.assign(b,shoe);else b.occluded=true;
    return interLeg(b,m,u);
  }
  function patchBottom(base,which,m){
    var out=copy(base),dst=m.pantsBottom[which];
    if(!dst||dst.length<2||out.length<3)return out;
    var last=out[out.length-1],goal=dst[dst.length-1],dx=goal[0]-last[0],dy=goal[1]-last[1],n=out.length;
    // Keep measured upper-leg movement; distribute lower ankle correction only
    // along the final 48% of the same existing contour, not by drawing a second leg.
    for(var i=0;i<n-2;i++){var f=clamp((i/(n-1)-.52)/.48,0,1);f=f*f*(3-2*f);out[i][0]+=dx*f;out[i][1]+=dy*f;}
    out[n-2]=dst[dst.length-2].slice();out[n-1]=goal.slice();return out;
  }
  function xAtY(points,y){
    var best=points[0],closest=Math.abs(best[1]-y);
    for(var i=1;i<points.length;i++){
      var a=points[i-1],b=points[i];if(Math.abs(b[1]-y)<closest){best=b;closest=Math.abs(b[1]-y);}
      if((a[1]<=y&&b[1]>=y||a[1]>=y&&b[1]<=y)&&Math.abs(b[1]-a[1])>.001)return mix(a[0],b[0],(y-a[1])/(b[1]-a[1]));
    }return best[0];
  }
  function hideRearBehindFront(paired){
    // For a source-confirmed wholly hidden shoe, the two measured lower-edge
    // points may collapse to a 2px tip. End that rear leg under the nearer
    // existing pants silhouette instead of manufacturing an exposed spike.
    var rear=paired.find(function(l){return l.manual.occluded===true;}),front=paired.find(function(l){return l.manual.occluded!==true;});
    if(!rear||!front||!rear.manual.ankle)return;
    var m=rear.manual,f=front.manual,pb=f.pantsBottom;
    var y=Math.min(m.ankle[1]+6,Math.min(pb.left[pb.left.length-1][1],pb.right[pb.right.length-1][1])-14);
    var L=patchBottom(front.base.pantsL,'left',f),R=patchBottom(front.base.pantsR,'right',f);
    var xl=xAtY(L,y),xr=xAtY(R,y),lo=Math.min(xl,xr),hi=Math.max(xl,xr);
    if(hi-lo<16)return;
    var w=Math.min(36,(hi-lo)*.50),center=clamp(m.ankle[0],lo+w*.7,hi-w*.7),left=center-w*.5,right=center+w*.5;
    var oldL=m.pantsBottom.left,oldR=m.pantsBottom.right;
    rear.manual=Object.assign({},m,{pantsBottom:{left:[[mix(oldL[0][0],left,.5),y-31],[left,y]],right:[[mix(oldR[0][0],right,.5),y-31],[right,y]]}});
  }
  function collar(ctx,m,sh){
    if(m.occluded===true||!m.heel||!m.upper||!m.upper.length)return;
    var l=m.pantsBottom.left,r=m.pantsBottom.right,a=l[l.length-1],b=r[r.length-1];
    if(a[0]>b[0]){var tmp=a;a=b;b=tmp;}
    var width=b[0]-a[0];if(width<10)return;
    // Shoe outline/heel remains the measured source geometry: connect only the
    // small bare gap between the existing trouser bottom and the ankle opening.
    var heel=m.heel,p=m.upper.reduce(function(best,q){return Math.hypot(q[0]-heel[0],q[1]-heel[1])<Math.hypot(best[0]-heel[0],best[1]-heel[1])?q:best;},m.upper[0]);
    var sx=mix(p[0],heel[0],.33),sy=Math.min(p[1],heel[1]);
    var shoeMin=Math.min.apply(null,m.upper.map(function(q){return q[0];})),shoeMax=Math.max.apply(null,m.upper.map(function(q){return q[0];}));
    var w=clamp(Math.min(width*.64,(shoeMax-shoeMin)*.42),22,61),px=clamp(sx,a[0]+w*.42,b[0]-w*.42);
    var py=mix(a[1],b[1],clamp((px-a[0])/width,0,1));
    var gap=sy-py;if(gap < -7 || gap > 56 || Math.abs(px-sx)>width*.65)return;
    var bottomW=Math.min(w*.78,Math.max(17,(shoeMax-shoeMin)*.33));
    var topY=py-9,endY=sy+10;
    if(endY<=topY+2)return;
    var poly=sh([[px-w*.5,topY],[px+w*.5,topY],[sx+bottomW*.52,endY],[sx-bottomW*.52,endY]]);
    var g=ctx.createLinearGradient(poly[0][0],poly[0][1],poly[2][0],poly[2][1]);g.addColorStop(0,'#777478');g.addColorStop(.42,'#c4c0b8');g.addColorStop(.8,'#a39f99');g.addColorStop(1,'#646169');
    fill(ctx,poly,g);
    var f=clamp(m.cuff?(m.cuff[2]-topY)/(endY-topY):.66,.32,.73),mx=mix(px,sx,f),my=mix(topY,endY,f),mw=mix(w,bottomW,f);
    stroke(ctx,sh([[mx-mw*.46,my-2],[mx,my+3],[mx+mw*.46,my-1]]),'rgba(231,224,211,.83)',5);
    stroke(ctx,sh([[sx-bottomW*.50,endY-3],[sx,endY+1],[sx+bottomW*.46,endY-3]]),'rgba(42,39,43,.75)',3);
  }
  function stableNearBody(m,t){
    // The near L foot turns at 119.779, and the two hand-measured chains
    // overlap in parts rather than forming independently separated edges.
    // Keep toe/heel/contact and the actual lower observations; construct a
    // single conservative closed leather body in the shoe's local axis.
    // This is only a localized shape fix, tapering to zero at both adjacent PTS.
    if(m.side!=='L'||!m.toe||!m.heel||t<=119.613||t>=119.913)return null;
    var k=t<=119.779?(t-119.613)/.166:(119.913-t)/.134;k=clamp(k,0,1);
    var ox=m.toe[0],oy=m.toe[1],dx=m.heel[0]-ox,dy=m.heel[1]-oy,len=Math.hypot(dx,dy);
    if(len<30)return null;dx/=len;dy/=len;
    // n points towards the top of the shoe; no translation of the measured shoe.
    var nx=dy,ny=-dx;if(ny>0){nx=-nx;ny=-ny;}
    function project(p){var x=p[0]-ox,y=p[1]-oy;return [x*dx+y*dy,x*nx+y*ny];}
    function world(s,v){return [ox+dx*s+nx*v,oy+dy*s+ny*v];}
    function chain(p){return p.map(project).sort(function(a,b){return a[0]-b[0];});}
    function at(p,s){if(s<=p[0][0])return p[0][1];if(s>=p[p.length-1][0])return p[p.length-1][1];for(var j=1;j<p.length;j++)if(s<=p[j][0])return mix(p[j-1][1],p[j][1],(s-p[j-1][0])/Math.max(.001,p[j][0]-p[j-1][0]));return p[p.length-1][1];}
    var u=chain(m.upper),v=chain(m.sole),s0=Math.min(u[0][0],v[0][0],0),s1=Math.max(u[u.length-1][0],v[v.length-1][0],len);
    if(s1-s0<30)return null;
    var upper=[],lower=[];
    for(var i=0;i<=14;i++){
      var q=i/14,s=mix(s0,s1,q),a=at(u,s),b=at(v,s),lo=Math.min(a,b),hi=Math.max(a,b);
      // Retain the measured lower contour. Lift only the vamp when actual
      // observations overlap; ~40px thickness in the core, tapering at tips.
      var want=(4+38*Math.pow(Math.sin(Math.PI*q),.82))*k;
      hi=Math.max(hi,lo+want);
      upper.push(world(s,hi));lower.push(world(s,lo));
    }
    return upper.concat(lower.reverse());
  }
  function footwear(ctx,m,sh,t){
    if(m.occluded===true||!m.upper||!m.sole||m.upper.length<3||m.sole.length<3)return;
    // The 119.779 upper is heel→toe while its sole is left→right. Normalize
    // the direction (not the coordinates) before joining, to prevent self-crossing.
    var up=sh(leftToRight(m.upper)),sole=sh(leftToRight(m.sole)),thick=stableNearBody(m,t),poly=thick?sh(thick):up.concat(sole.slice().reverse()),xs=poly.map(function(v){return v[0];}),ys=poly.map(function(v){return v[1];});
    var left=Math.min.apply(null,xs),right=Math.max.apply(null,xs),top=Math.min.apply(null,ys),bottom=Math.max.apply(null,ys);
    if(right-left<6||bottom-top<5)return;
    var g=ctx.createLinearGradient(left,top,right,bottom);
    g.addColorStop(0,'#16151b');g.addColorStop(.28,'#444651');g.addColorStop(.56,'#24262f');g.addColorStop(1,'#100f12');
    fill(ctx,poly,g);
    ctx.save();if(path(ctx,poly,true))ctx.clip();
    // A subdued source-like reflected leather highlight, clipped to ONE shoe.
    var t=m.toe?sh([m.toe])[0]:up[0],h=m.heel?sh([m.heel])[0]:up[up.length-1],dx=h[0]-t[0],dy=h[1]-t[1];
    var shine=ctx.createLinearGradient(0,top,0,bottom);shine.addColorStop(0,'rgba(215,213,221,.3)');shine.addColorStop(.55,'rgba(194,190,210,.13)');shine.addColorStop(1,'rgba(100,95,115,0)');
    stroke(ctx,[[t[0]+dx*.10,t[1]+dy*.10-7],[t[0]+dx*.37,t[1]+dy*.37-15],[t[0]+dx*.72,t[1]+dy*.72-12]],shine,Math.max(3,(bottom-top)*.10));
    stroke(ctx,up,'rgba(152,153,167,.28)',2.2);ctx.restore();
    stroke(ctx,sole,'#17151a',6);stroke(ctx,sole.map(function(p){return [p[0],p[1]-2];}),'rgba(107,101,104,.66)',2);
  }
  function pants(ctx,b,m,sh){
    var L=sh(patchBottom(b.pantsL,'left',m)),R=sh(patchBottom(b.pantsR,'right',m));
    if((L[0][1]+R[0][1])*.5>0){L.unshift([L[0][0],-6]);R.unshift([R[0][0],-6]);}
    var p=L.concat(R.slice().reverse()),min=Math.min.apply(null,p.map(function(v){return v[0];})),max=Math.max.apply(null,p.map(function(v){return v[0];}));
    var g=ctx.createLinearGradient(min,0,Math.max(min+1,max),0);g.addColorStop(0,'#24242c');g.addColorStop(.30,'#3d404d');g.addColorStop(.58,'#2a2c36');g.addColorStop(.89,'#1a1b23');g.addColorStop(1,'#111219');fill(ctx,p,g);
    ctx.save();if(path(ctx,p,true))ctx.clip();
    var mid=[];for(var i=0;i<Math.min(L.length,R.length);i++)mid.push([(L[i][0]+R[i][0])*.5,(L[i][1]+R[i][1])*.5]);
    stroke(ctx,mid,'rgba(150,153,171,.14)',12);stroke(ctx,L,'rgba(145,148,160,.20)',3.5);stroke(ctx,R,'rgba(8,9,14,.42)',7);
    var n=mid.length;
    for(var j=2;j<=4;j++){var k=clamp(Math.floor(n*(.38+j*.12)),1,n-2),x=mid[k][0],y=mid[k][1],w=Math.max(14,Math.abs(R[k][0]-L[k][0])*.33);stroke(ctx,[[x-w,y-5],[x+w*.1,y+4],[x+w,y-7]],'rgba(9,11,18,.27)',5);stroke(ctx,[[x-w,y-8],[x+w*.2,y],[x+w,y-10]],'rgba(159,161,176,.17)',2);}
    ctx.restore();
    // Cuff is the measured light fold on the fabric, not a detached ring.
    if(m.cuff){var c=sh([[m.cuff[0],m.cuff[2]],[m.cuff[1],m.cuff[2]]]),cx=(c[0][0]+c[1][0])*.5,cy=c[0][1];ctx.save();if(path(ctx,p,true))ctx.clip();stroke(ctx,[[c[0][0],cy-1],[cx,cy+9],[c[1][0],cy-2]],'rgba(169,163,160,.85)',8);stroke(ctx,[[c[0][0],cy-5],[cx,cy+4],[c[1][0],cy-6]],'rgba(205,201,194,.36)',2);ctx.restore();}
  }
  function draw(ctx,t,base){
    if(t<=START||t>=END||!base||!base.legs||base.legs.length<2||!PTS||PTS.length!==5)return false;
    var manual=sample(t);if(!manual)return false;
    var a=PTS[0],u=t<a.t?clamp((t-START)/(a.t-START),0,1):1;u=u*u*(3-2*u);
    var paired=['L','R'].map(function(s){var b=getLeg(base,s),m=getLeg(manual,s);return {base:b,manual:b&&m&&u<1?mixBefore(b,m,u):m};});
    if(paired.some(function(l){return !l.base||!l.manual||!l.base.pantsL||!l.base.pantsR;}))return false;
    hideRearBehindFront(paired);
    var cam=u<1?vec(base.cam||[0,0],manual.cam,u):manual.cam,cx=cam[0],cy=cam[1];
    function sh(p){return p.map(function(v){return [v[0]+160+cx,v[1]+cy];});}
    var shadow=u<1?curves(base.shadow,manual.shadow,u,true):manual.shadow;
    ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.beginPath();ctx.rect(160,0,960,720);ctx.clip();ctx.lineJoin='round';ctx.lineCap='round';
    if(shadow&&shadow.length>2){ctx.save();ctx.filter='blur(2.2px)';fill(ctx,sh(shadow),'rgba(46,40,38,.76)');ctx.restore();}
    // SoleY larger means nearer, so the whole nearer leg/shoe obscures farther objects.
    paired.sort(function(a,b){var x=a.manual,y=b.manual;return (x.soleY==null?x.ybot:x.soleY)-(y.soleY==null?y.ybot:y.soleY);});
    paired.forEach(function(l){
      var m=l.manual;if(m.occluded!==true&&m.contact){var c=sh([m.contact])[0];ctx.save();ctx.fillStyle='rgba(32,28,26,.42)';ctx.beginPath();ctx.ellipse(c[0],c[1]+2,15,4,0,0,Math.PI*2);ctx.fill();ctx.restore();}
      collar(ctx,m,sh);footwear(ctx,m,sh,t);pants(ctx,l.base,m,sh); // one leg, connected sock behind its unchanged shoe/hem
    });
    ctx.restore();return true;
  }
  H.shoe83Stage={draw:draw,sample:sample};
})(typeof window!=='undefined'?window:globalThis);
