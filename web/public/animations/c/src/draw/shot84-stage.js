/* #84 micro-crop. The five source PTS anchors contain measured skin masks and
 * brick horizontal seams; only BRIGHT shirt and dark pants pixel thresholds, so
 * wardrobe silhouettes below are manually completed against the saved source
 * thumbnails rather than treating fragment masks as extra clothes or body parts.
 * Coordinates of manual drawing: 480x360 source thumbnails, doubled ONCE to
 * 960x720 and offset +160 once to preserve the source 4:3 effective image.
 * No head/legs/fabricated finger landmarks, audio, bitmap or network. */
(function(global){
 'use strict';
 var H=global.Heji,src=H&&H.shot84Anchors;
 if(!src||!H.cropCloseup||!H.cropCloseup.draw)return;
 var original=H.cropCloseup.draw,frames=src.frames,START=119.946,END=120.813;
 function clamp(x,a,b){return Math.max(a,Math.min(b,x));}function mix(a,b,t){return a+(b-a)*t;}function lerp(a,b,t){return [mix(a[0],b[0],t),mix(a[1],b[1],t)];}
 function rng(seed){return function(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
 function color(s){return [parseInt(s.slice(1,3),16),parseInt(s.slice(3,5),16),parseInt(s.slice(5,7),16)];}
 function tint(s,q,w){var a=color(s),b=color(q);return 'rgb('+a.map(function(v,i){return Math.round(mix(v,b[i],w));}).join(',')+')';}
 // Manually followed full outer-garment edge, using the exact corresponding
 // source thumbnail in each row. Coordinates are anti-fragment completion,
 // not an assertion that the threshold-derived shirt mask is complete.
 var garments=[
  {shirt:[[195,-2],[480,-2],[480,214],[436,213],[367,205],[390,239],[348,251],[299,248],[253,236],[216,223],[184,211],[214,174],[210,119],[219,65],[192,49]],pants:[[191,209],[226,229],[280,247],[351,251],[371,291],[371,360],[123,360],[153,278]],cuff:[[364,207],[477,216]],fold:[[251,54],[273,146],[282,210]],arm:[[448,235],[364,251],[277,273],[188,289],[126,297]]},
  {shirt:[[200,-2],[480,-2],[480,188],[440,190],[371,185],[381,235],[353,255],[306,250],[251,241],[219,223],[185,217],[177,176],[202,112],[217,58],[194,41]],pants:[[194,214],[232,231],[283,254],[353,264],[374,281],[376,360],[124,360],[153,280]],cuff:[[370,185],[478,191]],fold:[[250,45],[265,140],[280,198]],arm:[[452,206],[380,231],[289,252],[196,258],[121,273]]},
  {shirt:[[178,-2],[475,-2],[460,188],[416,194],[351,188],[382,246],[376,287],[330,279],[279,266],[239,247],[184,241],[210,181],[209,120],[206,89],[166,72]],pants:[[190,237],[233,251],[293,267],[351,281],[381,294],[387,360],[140,360],[164,278]],cuff:[[348,185],[457,195]],fold:[[230,47],[250,139],[262,189]],arm:[[408,208],[351,212],[272,224],[187,218],[91,223]]},
  {shirt:[[218,-2],[464,-2],[441,122],[404,143],[375,109],[393,224],[380,268],[342,262],[289,249],[250,234],[215,220],[207,170],[202,123],[204,97],[203,86]],pants:[[211,217],[252,229],[302,241],[352,256],[379,273],[390,360],[128,360],[157,276]],cuff:[[293,104],[371,114]],fold:[[275,45],[285,134],[310,185]],arm:[[331,126],[293,164],[226,201],[140,231],[58,252]]},
  {shirt:[[221,-2],[439,-2],[434,106],[423,158],[413,192],[413,237],[409,247],[358,245],[306,230],[257,218],[205,205],[212,151],[229,119],[235,78],[209,99]],pants:[[204,205],[251,213],[305,222],[352,235],[401,254],[416,360],[151,360],[172,275]],cuff:[[236,76],[305,79]],fold:[[277,39],[314,117],[348,198]],arm:[[270,90],[243,145],[192,189],[122,222],[64,249]]}
 ];
 function path(ctx,pts,closed){if(!pts||pts.length<2)return false;var n=pts.length;function get(i){return pts[closed?(i+n)%n:clamp(i,0,n-1)];}ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1]);for(var i=0;i<(closed?n:n-1);i++){var a=get(i-1),b=get(i),c=get(i+1),d=get(i+2);ctx.bezierCurveTo(b[0]+(c[0]-a[0])*.11,b[1]+(c[1]-a[1])*.11,c[0]-(d[0]-b[0])*.11,c[1]-(d[1]-b[1])*.11,c[0],c[1]);}if(closed)ctx.closePath();return true;}
 function smoothLine(ctx,pts,col,w){if(path(ctx,pts,false)){ctx.strokeStyle=col;ctx.lineWidth=w;ctx.stroke();}}
 function fill(ctx,pts,col){if(path(ctx,pts,true)){ctx.fillStyle=col;ctx.fill();}}
 function mixPts(a,b,u){return a.map(function(p,i){return lerp(p,b[i],u);});}
 function bracket(t){if(t<=frames[0].t)return {a:0,b:0,u:0};for(var i=1;i<frames.length;i++){if(t<=frames[i].t)return {a:i-1,b:i,u:(t-frames[i-1].t)/(frames[i].t-frames[i-1].t)};}var n=frames.length-1;return {a:n,b:n,u:0};}
 function comp(f,kind){return (f.components||[]).filter(function(v){return v.kind===kind&&v.outline&&v.outline.length>2;}).sort(function(a,b){return b.areaPx-a.areaPx;});}
 // Three source frames contain a single threshold-connected skin component,
 // although the actual film shows TWO arms and visible negative space between
 // the palms. At these corresponding real PTS only, trace the distinct visible
 // contours at thumbnail scale. Proximal arm follows the same measured course;
 // lower clothing/wall are untouched. Each outline remains one attached arm.
 // No individual finger skeleton is manufactured for the motion-blur frames.
 var separated={
  2:{front:[[452,191],[433,232],[413,251],[386,259],[345,259],[294,252],[243,244],[190,236],[156,231],[137,237],[113,247],[87,253],[61,251],[42,245],[29,233],[25,224],[32,217],[47,215],[61,220],[80,222],[94,215],[103,201],[102,190],[110,182],[121,182],[135,188],[146,198],[163,201],[198,198],[236,198],[283,197],[326,191],[364,188],[412,187]],
     rear:[[180,76],[203,84],[216,100],[207,126],[190,148],[163,165],[142,177],[127,181],[117,177],[105,181],[87,178],[68,174],[53,169],[43,161],[32,154],[32,142],[35,130],[42,119],[53,110],[67,110],[83,117],[99,127],[109,127],[112,110],[109,104],[117,103],[124,115],[136,132],[145,121],[150,108],[160,89]],
     fdetail:[[[35,224],[52,232],[69,232]],[[58,237],[83,244],[104,240]],[[107,201],[118,194],[130,199]]],rdetail:[[[42,134],[58,139],[73,148]],[[53,151],[70,159],[87,161]],[[110,131],[120,142],[123,151]]]},
  3:{front:[[300,103],[344,105],[367,112],[355,144],[330,172],[299,197],[266,213],[227,230],[194,246],[154,263],[126,278],[102,291],[78,299],[61,298],[44,296],[28,288],[13,278],[7,267],[11,259],[8,252],[15,246],[11,239],[19,232],[16,225],[28,217],[48,212],[71,209],[104,205],[145,187],[184,164],[228,138],[264,115]],
     rear:[[199,129],[215,125],[226,141],[214,161],[194,180],[167,201],[145,219],[118,245],[98,268],[79,289],[64,306],[67,321],[73,331],[67,334],[59,330],[52,318],[44,306],[45,290],[67,273],[83,252],[102,229],[126,212],[155,187],[173,160]],
     fdetail:[[[17,232],[39,228],[57,229]],[[13,246],[36,242],[56,243]],[[17,261],[39,257],[56,256]]],rdetail:[[[54,308],[61,318],[65,324]]]},
  4:{front:[[238,72],[269,68],[300,71],[307,85],[302,103],[291,125],[273,145],[252,168],[220,195],[187,219],[152,244],[122,263],[97,278],[82,283],[68,281],[54,275],[43,267],[41,258],[43,250],[47,243],[43,239],[51,232],[62,223],[79,215],[101,209],[124,201],[147,185],[169,162],[190,135],[214,105]],
     rear:[[200,214],[210,220],[200,236],[185,253],[167,274],[154,290],[147,305],[140,320],[133,334],[128,346],[119,349],[111,347],[101,344],[94,338],[88,330],[86,320],[84,311],[89,302],[95,295],[104,291],[112,283],[126,275],[142,266],[161,249],[180,231]],
     fdetail:[[[48,238],[62,231],[79,228]],[[45,251],[62,245],[79,240]],[[51,264],[67,257],[84,249]],[[65,273],[80,263],[94,252]]],rdetail:[[[89,310],[97,319],[103,328]],[[99,332],[110,338],[123,338]]]}
 };
 function skinParts(f,index){
   var measured=comp(f,'skin'),m=separated[index];if(!m||!measured.length)return measured;
   function part(p,detail,hex){return {outline:p.map(function(q){return [q[0]*2,q[1]*2];}),fillHex:hex,handDetail:detail};}
   return [part(m.front,m.fdetail,measured[0].fillHex),part(m.rear,m.rdetail,measured[1]?measured[1].fillHex:measured[0].fillHex)];
 }
 function normalized(c){return c.outline.map(function(p){return [p[0]*.5,p[1]*.5];});}
 function resample(points,n){var a=points.concat([points[0]]),d=[0],out=[],j=1;for(var i=1;i<a.length;i++)d.push(d[i-1]+Math.hypot(a[i][0]-a[i-1][0],a[i][1]-a[i-1][1]));var tot=d[d.length-1];if(tot<.01)return null;for(var k=0;k<n;k++){var s=tot*k/n;while(j<d.length-1&&d[j]<s)j++;out.push(lerp(a[j-1],a[j],(s-d[j-1])/Math.max(.001,d[j]-d[j-1])));}return out;}
 function signedArea(p){var a=0;for(var i=0;i<p.length;i++){var q=p[(i+1)%p.length];a+=p[i][0]*q[1]-q[0]*p[i][1];}return a;}
 function aligned(a,b){if(signedArea(a)*signedArea(b)<0)b=b.slice().reverse();var q=0,best=Infinity;for(var shift=0;shift<b.length;shift++){var sum=0;for(var i=0;i<a.length;i++){var v=b[(i+shift)%b.length];sum+=(a[i][0]-v[0])**2+(a[i][1]-v[1])**2;}if(sum<best){best=sum;q=shift;}}return b.map(function(_,i){return b[(i+q)%b.length];});}
 function morphSkin(a,b,u){
   if(!a&&!b)return null;if(!a||!b)return {pts:normalized(a||b),c:(a||b).fillHex,details:(a||b).handDetail,detailAlpha:1};if(u<.00001)return {pts:normalized(a),c:a.fillHex,details:a.handDetail,detailAlpha:1};if(u>.99999)return {pts:normalized(b),c:b.fillHex,details:b.handDetail,detailAlpha:1};
   var pa=resample(normalized(a),72),pb=resample(normalized(b),72),near=u<.5?a:b;return {pts:pa&&pb?mixPts(pa,aligned(pa,pb),u):normalized(near),c:near.fillHex,details:near.handDetail,detailAlpha:Math.abs(u*2-1)};
 }
 function wall(ctx,f,other,u){
   var base=f.wallHex||'#909099',g=ctx.createLinearGradient(0,0,480,360);g.addColorStop(0,tint(base,'#aaaab1',.25));g.addColorStop(1,tint(base,'#c2c1c8',.12));ctx.fillStyle=g;ctx.fillRect(0,0,480,360);
   var rows=f.mortarRows.map(function(y,i){return mix(y,(other.mortarRows||[])[i]||y,u)*.5;}),r=rng(151);
   // 73.6 px source row height measured horizontally; staggered *visual* seams
   // approximate the source brick texture, not claimed x-anchors.
   var ys=[-7].concat(rows,[367]);for(var j=0;j<ys.length-1;j++){
     var y0=ys[j],y1=ys[j+1],h=y1-y0,off=(j%2)*47;
     for(var x=-96+off;x<480;x+=94){
       var shade=r()-.5;ctx.fillStyle=shade>0?tint(base,'#c6c4c7',shade*.37):tint(base,'#656770',-shade*.35);ctx.fillRect(x+1.3,y0+2,91,h-3);
       ctx.fillStyle='rgba(231,229,226,.23)';ctx.fillRect(x+2,y0+2.2,89,1.3);ctx.fillRect(x+1,y0+3,1.1,h-5);
       ctx.fillStyle='rgba(86,82,91,.35)';ctx.fillRect(x+92.5,y0+2,1.5,h-3);
       for(var k=0;k<29;k++){var xx=x+4+r()*86,yy=y0+4+r()*Math.max(1,h-7);ctx.strokeStyle=r()>.48?'rgba(231,229,230,.22)':'rgba(56,57,64,.18)';ctx.lineWidth=.45+r()*.6;ctx.beginPath();ctx.moveTo(xx,yy);ctx.lineTo(xx+1.5+r()*6,yy+(r()-.5)*1.4);ctx.stroke();}
     }
     if(j>0){ctx.fillStyle='#aaa8ae';ctx.fillRect(0,y0-.65,480,1.35);ctx.fillStyle='rgba(225,223,228,.60)';ctx.fillRect(0,y0+.3,480,.70);ctx.fillStyle='rgba(52,51,60,.42)';ctx.fillRect(0,y0-1,480,.58);}
   }
 }
 function trousers(ctx,p,idx,u){
   var g=ctx.createLinearGradient(130,215,390,351);g.addColorStop(0,'#55515a');g.addColorStop(.37,'#383742');g.addColorStop(.68,'#24232f');g.addColorStop(1,'#181721');fill(ctx,p,g);
   ctx.save();path(ctx,p,true);ctx.clip();
   // Jeans' visible hip pocket and waistband curve, clipped to the actual torso crop.
   var x=mix(190,221,idx/4),y=mix(232,219,idx/4),sx=mix(1,.83,idx/4);
   ctx.save();ctx.translate(x,y);ctx.scale(sx,1);ctx.strokeStyle='rgba(12,11,18,.73)';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(20,-3);ctx.quadraticCurveTo(13,67,88,91);ctx.stroke();ctx.strokeStyle='rgba(124,113,123,.45)';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(22,-4);ctx.quadraticCurveTo(19,65,91,91);ctx.stroke();ctx.fillStyle='#716052';ctx.beginPath();ctx.arc(90,92,2.4,0,6.283);ctx.fill();ctx.restore();
   smoothLine(ctx,[[153,359],[180,297],[209,253],[234,242]],'rgba(117,110,125,.18)',4);smoothLine(ctx,[[233,359],[242,316],[277,280],[316,262]],'rgba(7,7,10,.25)',8);
   ctx.restore();
 }
 function shirt(ctx,p,cuff,fl,idx){
   var g=ctx.createLinearGradient(186,5,445,280);g.addColorStop(0,'#e4e2f5');g.addColorStop(.36,'#d2d0ee');g.addColorStop(.67,'#ccc5df');g.addColorStop(1,'#b0aabf');fill(ctx,p,g);
   ctx.save();path(ctx,p,true);ctx.clip();
   // Broad fold shadows directly follow the reference's shoulder and hip,
   // not uniformly spaced bars that make cloth resemble an abstract graphic.
   var shade=ctx.createLinearGradient(190,55,391,282);shade.addColorStop(0,'rgba(112,105,139,.10)');shade.addColorStop(.55,'rgba(109,96,127,.23)');shade.addColorStop(1,'rgba(75,68,90,.40)');
   var x=fl[0][0],y=fl[0][1],z=fl[2][0],zy=fl[2][1];
   ctx.fillStyle=shade;ctx.beginPath();ctx.moveTo(x-5,y);ctx.bezierCurveTo(x+31,y+75,z-36,zy-57,z,zy);ctx.bezierCurveTo(z+42,zy+24,z+62,zy-53,x+25,y+20);ctx.closePath();ctx.fill();
   smoothLine(ctx,[[x+7,y+4],[fl[1][0]+5,fl[1][1]],[z+4,zy-4]],'rgba(92,85,119,.24)',3.3);
   smoothLine(ctx,[[x-5,y-5],[fl[1][0]-8,fl[1][1]-4],[z-8,zy-1]],'rgba(252,247,255,.21)',3.5);
   var hx=idx<3?370:333,hy=idx<3?208:126;
   ctx.fillStyle='rgba(101,89,122,.22)';ctx.beginPath();ctx.moveTo(hx+38,15);ctx.bezierCurveTo(hx+22,64,hx-9,hy-66,hx-11,hy);ctx.bezierCurveTo(hx+19,hy-30,hx+22,77,hx+53,5);ctx.closePath();ctx.fill();
   smoothLine(ctx,[[hx+24,5],[hx+9,hy*.48],[hx-6,hy]],'rgba(120,109,142,.24)',3);
   smoothLine(ctx,[[p[10][0]+10,p[10][1]-4],[p[9][0],p[9][1]-5],[p[7][0],p[7][1]-7]],'rgba(117,103,135,.31)',4);
   smoothLine(ctx,[[p[10][0]+14,p[10][1]-11],[p[9][0]+12,p[9][1]-12],[p[7][0]+11,p[7][1]-14]],'rgba(255,249,255,.22)',2.4);
   ctx.restore();
 }
 function skin(ctx,s,sweep,foreground){
   if(!s||!s.pts||s.pts.length<3)return;var p=s.pts,xx=p.map(function(v){return v[0];}),yy=p.map(function(v){return v[1];});var minX=Math.min.apply(null,xx),maxX=Math.max.apply(null,xx),minY=Math.min.apply(null,yy),maxY=Math.max.apply(null,yy);
   var g=ctx.createLinearGradient(minX,minY,maxX,maxY);g.addColorStop(0,tint(s.c,'#dfa58a',.45));g.addColorStop(.43,tint(s.c,'#c38a73',.38));g.addColorStop(1,tint(s.c,'#5f3025',.19));fill(ctx,p,g);
   ctx.save();path(ctx,p,true);ctx.clip();if(foreground){
     // Soft directional muscle ridge from sleeve to wrist; hands at the source
     // motion-blur frames remain a single measured contour, never new fingers.
     var light=ctx.createLinearGradient(sweep[0][0],sweep[0][1],sweep[4][0],sweep[4][1]);light.addColorStop(0,'rgba(255,211,172,.24)');light.addColorStop(.56,'rgba(243,180,149,.28)');light.addColorStop(1,'rgba(184,98,89,.13)');smoothLine(ctx,sweep,light,17);
     var low=sweep.map(function(p,i){return [p[0],p[1]+(i<4?13:4)];});smoothLine(ctx,low,'rgba(82,38,34,.22)',10);
     var wrist=sweep[3];smoothLine(ctx,[[wrist[0]-7,wrist[1]-8],[wrist[0],wrist[1]+2],[wrist[0]+6,wrist[1]+10]],'rgba(128,57,51,.18)',2.4);
   }else{smoothLine(ctx,[[maxX-13,minY+20],[(maxX+minX)*.5,(maxY+minY)*.5],[minX+12,maxY-13]],'rgba(249,174,148,.15)',12);}
   // Local creases stay clipped to their own palm. They are minimal visible
   // light/shadow cues rather than guessed finger skeletons in blurred frames.
   if(s.details&&s.detailAlpha>0){ctx.save();ctx.globalAlpha*=s.detailAlpha;s.details.forEach(function(p){smoothLine(ctx,p,'rgba(106,47,47,.31)',1.7);smoothLine(ctx,p.map(function(q){return [q[0],q[1]-1.3];}),'rgba(237,172,150,.20)',.85);});ctx.restore();}
   ctx.restore();
 }
 function cuff(ctx,edge,shirtPts){
   var a=edge[0],b=edge[1],co=ctx.createLinearGradient(a[0],a[1]-9,b[0],b[1]+1);co.addColorStop(0,'#d1cce3');co.addColorStop(1,'#e0dced');
   var p=[ [a[0]-2,a[1]-9],[b[0]+2,b[1]-9],[b[0],b[1]],[a[0],a[1]] ];
   ctx.save();path(ctx,shirtPts,true);ctx.clip();fill(ctx,p,co);smoothLine(ctx,[[a[0],a[1]-2],[(a[0]+b[0])*.5,(a[1]+b[1])*.5-1],[b[0],b[1]-1]],'rgba(132,124,147,.42)',1.1);ctx.restore();
 }
 function sampleGeometry(t){
   if(!Number.isFinite(t)||t<START||t>=END||!frames||frames.length!==5)return null;
   var s=bracket(t),fa=frames[s.a],fb=frames[s.b],ga=garments[s.a],gb=garments[s.b],u=s.u,shirtPts=mixPts(ga.shirt,gb.shirt,u),pantsPts=mixPts(ga.pants,gb.pants,u),edge=mixPts(ga.cuff,gb.cuff,u),fold=mixPts(ga.fold,gb.fold,u),sweep=mixPts(ga.arm,gb.arm,u),aa=skinParts(fa,s.a),bb=skinParts(fb,s.b);
   if(!aa.length||!bb.length)return null;
   var foreground=morphSkin(aa[0],bb[0],u),background=null;
   // Once the source segmentation merges arms, do not invent a separate
   // extra arm. At differing topology choose the measured topology in that half.
   if(aa.length>1&&bb.length>1)background=morphSkin(aa[1],bb[1],u);
   else if(u<.5&&aa.length>1)background=morphSkin(aa[1],null,0);
   else if(u>=.5&&bb.length>1)background=morphSkin(null,bb[1],1);
   if(!foreground)return null;
   return {fa:fa,fb:fb,u:u,idx:mix(s.a,s.b,u),shirtPts:shirtPts,pantsPts:pantsPts,edge:edge,fold:fold,sweep:sweep,foreground:foreground,background:background};
 }
 function draw(ctx,t){
   var frame=sampleGeometry(t);if(!frame)return false;
   ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.translate(160,0);ctx.scale(2,2);ctx.beginPath();ctx.rect(0,0,480,360);ctx.clip();ctx.lineCap='round';ctx.lineJoin='round';
   wall(ctx,frame.fa,frame.fb,frame.u);trousers(ctx,frame.pantsPts,frame.idx,frame.u);skin(ctx,frame.background,frame.sweep,false);shirt(ctx,frame.shirtPts,frame.edge,frame.fold,frame.idx);skin(ctx,frame.foreground,frame.sweep,true);cuff(ctx,frame.edge,frame.shirtPts);ctx.restore();return true;
 }
 var fault=null,lastDraw=null,layer=null,layerCtx=null;
 H.shot84Stage={draw:draw,sampleGeometry:sampleGeometry,status:function(){return {fault:fault,lastDraw:lastDraw,active:!H.shot84StageOff&&!fault};}};
 H.cropCloseup.draw=function(ctx,shot,t){
   if(shot!==84||H.shot84StageOff||fault||!Number.isFinite(t)||t<START||t>=END)return original.apply(this,arguments);
   try{
     // Only commit a complete new foreground/background to the actual renderer.
     // If a candidate operation throws, the untouched legacy route can paint.
     if(!layer){layer=typeof global.OffscreenCanvas==='function'?new global.OffscreenCanvas(1280,720):global.document.createElement('canvas');layer.width=1280;layer.height=720;layerCtx=layer.getContext('2d');if(!layerCtx)throw Error('shot84 canvas unavailable');}
     layerCtx.setTransform(1,0,0,1,0,0);layerCtx.clearRect(0,0,1280,720);
     if(draw(layerCtx,t)){ctx.drawImage(layer,160,0,960,720,160,0,960,720);lastDraw=t;return true;}
   }catch(e){fault=e&&e.message?e.message:String(e);layer=null;layerCtx=null;}
   return original.apply(this,arguments);
 };
})(typeof window!=='undefined'?window:globalThis);
