/* S10 · 紫洋葱切面艺术化金线重绘。参考已授权本地 veggie_292.jpg：
 * 中央两半紫洋葱、后方欧芹和根菜、前方散落胡椒粒及砧板。为易辨认，
 * 增补左侧完整球根和右侧斜向切面。纯 Canvas 矢量，不读取任何照片/音频。 */
(function(global){
  'use strict';
  var A=global.HejiA;if(!A||!A.scenes||!A.scenes.onion)return;
  var original=A.scenes.onion;
  function rnd(seed){return function(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
  function mix(a,b,t){return a+(b-a)*t;}
  function line(ctx,p,col,w){if(!p||p.length<2)return;ctx.beginPath();ctx.moveTo(p[0][0],p[0][1]);for(var i=1;i<p.length;i++)ctx.lineTo(p[i][0],p[i][1]);ctx.strokeStyle=col;ctx.lineWidth=w;ctx.stroke();}
  function bez(ctx,p,col,w){ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.bezierCurveTo(p[2],p[3],p[4],p[5],p[6],p[7]);ctx.strokeStyle=col;ctx.lineWidth=w;ctx.stroke();}
  function g(ctx,x0,y0,x1,y1,colors){var q=ctx.createLinearGradient(x0,y0,x1,y1);q.addColorStop(0,colors[0]);q.addColorStop(.52,colors[1]);q.addColorStop(1,colors[2]);return q;}
  function tone(ctx,x,y,w,h,bright){return g(ctx,x-w*.55,y-h*.58,x+w*.55,y+h*.56,bright?['#fff0c6','#dcb477','#79502d']:['#c7a06a','#875f36','#3e2918']);}
  function shade(ctx,x,y,w,h){return g(ctx,x-w*.52,y-h*.54,x+w*.52,y+h*.5,['#1d140b','#090604','#020100']);}
  function paint(ctx,p,fill,stroke,w){ctx.fillStyle=fill;ctx.fill(p);if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke(p);}}
  function localPath(points,closed){var p=new Path2D();p.moveTo(points[0][0],points[0][1]);for(var i=1;i<points.length;i++)p.lineTo(points[i][0],points[i][1]);if(closed)p.closePath();return p;}
  // Cutting board: broken quiet grain, not a stack of abstract horizontal bars.
  function board(ctx){
    ctx.save();ctx.globalAlpha*=.48;var r=rnd(38),col=g(ctx,90,465,1230,690,['#8e663c','#583c23','#291b12']);
    bez(ctx,[-20,538,220,475,714,448,1290,486],col,1.35);
    bez(ctx,[-20,718,425,636,955,598,1320,663],col,2);
    for(var i=0;i<29;i++){
      var x=-40+r()*1100,y=512+r()*185,len=60+r()*215;
      bez(ctx,[x,y,x+len*.35,y-11-r()*15,x+len*.70,y-7-r()*8,x+len,y-12-r()*12],col,.6+r()*.35);
    }ctx.restore();
  }
  // Serrated parsley/celery leaf, midrib, lobed edges and short lateral veins.
  function parsleyLeaf(ctx,x,y,len,width,ang,seed,alpha){
    var r=rnd(seed),dx=Math.cos(ang),dy=Math.sin(ang),nx=-dy,ny=dx;
    function at(t,v){return [x+dx*len*t+nx*v,y+dy*len*t+ny*v];}
    var pts=[at(0,0)];
    for(var side=1;side>=-1;side-=2){
      for(var j=1;j<=13;j++){var t=side===1?j/13:1-j/13,shape=Math.pow(Math.sin(Math.PI*t),.8)*width;var k=(j%3===1?.53:j%3===2?1.02:.74)*(.88+r()*.25);pts.push(at(t,side*shape*k));}
    }
    var p=localPath(pts,true),col=tone(ctx,x,y,len,len,false);ctx.save();ctx.globalAlpha*=alpha;
    paint(ctx,p,'#070502',col,1.15);line(ctx,[at(0,0),at(.48,0),at(.98,0)],col,1);
    for(var i=1;i<=5;i++){var t=.12+i*.12;[-1,1].forEach(function(s){var p0=at(t,0),p1=at(t+.13,s*width*Math.sin(Math.PI*(t+.13))*.74);bez(ctx,[p0[0],p0[1],mix(p0[0],p1[0],.4),mix(p0[1],p1[1],.4),mix(p0[0],p1[0],.8),mix(p0[1],p1[1],.62),p1[0],p1[1]],col,.66);});}
    ctx.restore();
  }
  var onionProbe=null;function parsleyWind(t,i,j,sign){return .052*Math.sin((t-19.067)*5.2+i*.81+j*.53+sign*.27)+.014*Math.sin((t-19.067)*8.4+i*.39);}
  function greens(ctx,absoluteT){onionProbe=null;
    var branch=[
      [95,402,310,250,600,111,894,56,0], [240,379,338,234,680,92,1028,72,1],
      [428,304,650,263,790,158,1109,37,2], [540,278,790,172,907,99,1205,145,3],
      [1022,278,908,219,680,154,620,50,4], [69,294,216,211,348,171,480,72,5]
    ];
    branch.forEach(function(b,i){
      var r=rnd(871+i*31),col=tone(ctx,640,180,1280,480,false);ctx.save();ctx.globalAlpha*=.66;
      bez(ctx,b.slice(0,8),col,1.8);
      function B(t){var s=1-t;return [s*s*s*b[0]+3*s*s*t*b[2]+3*s*t*t*b[4]+t*t*t*b[6],s*s*s*b[1]+3*s*s*t*b[3]+3*s*t*t*b[5]+t*t*t*b[7]];}
      for(var j=1;j<=5;j++){
        var t=.12+j*.142,p=B(t),next=B(t+.045),angle=Math.atan2(next[1]-p[1],next[0]-p[0]);
        [-1,1].forEach(function(sign){var a=angle+sign*(.54+r()*.65),stem=21+r()*29,ex=p[0]+Math.cos(a)*stem,ey=p[1]+Math.sin(a)*stem;line(ctx,[p,[ex,ey]],col,.9);var ll=49+r()*75,ww=11+r()*24,baseAngle=a+(r()-.5)*.4,theta=baseAngle+parsleyWind(absoluteT,i,j,sign),ss=Math.floor(r()*99999);if(i===0&&j===3&&sign===1)onionProbe={t:absoluteT,pivot:[ex,ey],tip:[ex+Math.cos(theta)*ll,ey+Math.sin(theta)*ll],unmoved:[ex+Math.cos(baseAngle)*ll,ey+Math.sin(baseAngle)*ll],angle:theta-baseAngle};parsleyLeaf(ctx,ex,ey,ll,ww,theta,ss,.88);});
      }
      parsleyLeaf(ctx,b[6],b[7],60+r()*42,17+r()*15,Math.atan2(b[7]-b[5],b[6]-b[4])+r()*.2+parsleyWind(absoluteT,i,6,1),900+i,.9);ctx.restore();
    });
  }
  // Pale tapered parsnip/parsley roots in the rear, laid diagonally on the board.
  function rootVegetable(ctx,ox,oy,tx,ty,width,seed){
    var r=rnd(seed),dx=tx-ox,dy=ty-oy,len=Math.hypot(dx,dy),nx=-dy/len,ny=dx/len;
    function p(t,v){return [ox+dx*t+nx*(v+Math.sin(t*Math.PI)*12),oy+dy*t+ny*(v+Math.sin(t*Math.PI)*12)];}
    var pts=[];
    for(var side=1;side>=-1;side-=2){for(var i=0;i<=14;i++){var t=side===1?i/14:1-i/14,w=width*.5*Math.pow(1-t,.75)*(1+Math.sin(t*8)*.09)*(0.94+r()*.12);pts.push(p(t,side*w));}}
    var sh=localPath(pts,true),co=tone(ctx,ox+dx*.5,oy+dy*.5,len,width*3,false);ctx.save();ctx.globalAlpha*=.73;paint(ctx,sh,'#0b0804',co,1.5);ctx.save();ctx.clip(sh);
    for(var j=0;j<22;j++){var t=.06+j*.041,w=width*.5*Math.pow(1-t,.75),a=p(t,-w*.67),b=p(t+.023,0),c=p(t+.005,w*.57);bez(ctx,[a[0],a[1],mix(a[0],b[0],.6),mix(a[1],b[1],.6),mix(b[0],c[0],.5),mix(b[1],c[1],.5),c[0],c[1]],co,.6);}
    ctx.restore();for(var k=0;k<6;k++){var t=.3+k*.11,sign=k%2?1:-1,q=p(t,sign*width*.42*Math.pow(1-t,.75));bez(ctx,[q[0],q[1],q[0]+nx*sign*12,q[1]+ny*sign*12,q[0]+dx*.10+nx*sign*8,q[1]+dy*.10+ny*sign*8,q[0]+dx*.14,q[1]+dy*.14],co,.72);}
    var end=p(1,0);bez(ctx,[end[0],end[1],end[0]+dx*.06,end[1]+dy*.06,end[0]+dx*.10-10,end[1]+dy*.10+13,end[0]+dx*.13-18,end[1]+dy*.13+20],co,.85);ctx.restore();
  }
  function rootTuft(ctx,x,y,w,seed,bright){
    var r=rnd(seed),co=tone(ctx,x,y,w*1.4,85,bright);ctx.save();ctx.globalAlpha*=.93;
    var plate=new Path2D();plate.ellipse(x,y,w*.32,w*.08,-.04,0,Math.PI*2);paint(ctx,plate,'#080502',co,1.4);
    for(var j=0;j<27;j++){
      var f=(j/26-.5),sx=x+f*w*.55+(r()-.5)*5,sy=y+(r()-.5)*w*.055;
      var ex=sx+f*w*.95+(r()-.5)*28,ey=sy+14+r()*34;
      bez(ctx,[sx,sy,sx+f*13+(r()-.5)*12,sy+14,ex+(r()-.5)*24,ey-9,ex,ey],co,.62+r()*.84);
      if(j%4===0){bez(ctx,[ex-4,ey-12,ex+7,ey-5,ex+12,ey+3,ex+17,ey+5],co,.65);}
    }ctx.restore();
  }
  // Whole onion outer shape. Flattened root, tapered dry neck, broad shoulders.
  function bulbShape(x,y,w,h,lean){
    var p=new Path2D(),top=y-h*.52,bot=y+h*.46,n=x+lean;
    p.moveTo(n-15,top-11);p.bezierCurveTo(n-19,top+27,x-w*.18,y-h*.31,x-w*.34,y-h*.23);
    p.bezierCurveTo(x-w*.51,y-h*.07,x-w*.55,y+h*.10,x-w*.40,y+h*.28);
    p.bezierCurveTo(x-w*.28,y+h*.43,x-w*.13,bot,x,bot);
    p.bezierCurveTo(x+w*.16,bot+1,x+w*.37,y+h*.38,x+w*.47,y+h*.22);
    p.bezierCurveTo(x+w*.55,y+h*.02,x+w*.45,y-h*.19,x+w*.29,y-h*.28);
    p.bezierCurveTo(x+w*.12,y-h*.36,n+20,top+26,n+17,top-10);p.bezierCurveTo(n+8,top-18,n-4,top-18,n-15,top-11);p.closePath();return p;
  }
  function wholeBulb(ctx,x,y,w,h,lean,seed,alpha){
    var r=rnd(seed),p=bulbShape(x,y,w,h,lean),co=tone(ctx,x,y,w,h,true),top=y-h*.52,bot=y+h*.46,n=x+lean;ctx.save();ctx.globalAlpha*=alpha;
    rootTuft(ctx,x,bot+2,w*.40,seed+7,true);
    paint(ctx,p,shade(ctx,x,y,w,h),co,2.0);ctx.save();ctx.clip(p);
    // Longitudinal ridges/skins originate at neck and converge at the basal plate.
    for(var i=0;i<37;i++){
      var f=i/36*2-1,wave=(r()-.5)*.043;
      var sx=n+(f*.028+wave*.18)*w,ex=x+f*w*.16;
      ctx.save();ctx.globalAlpha*=.46+(1-Math.abs(f))*.27;
      bez(ctx,[sx,top+8,x+w*f*.50+wave*w,y-h*.16,x+w*f*.60-wave*w,y+h*.23,ex,bot-4],co,i%6===0?1.85:.72+r()*.66);ctx.restore();
      if(i%3===1){var k=f*.88;ctx.save();ctx.globalAlpha*=.47;bez(ctx,[sx+3,top+23,x+w*k*.50+8,y-h*.13,x+w*k*.62+3,y+h*.16,ex+5,bot-18],co,.6);ctx.restore();}
    }
    // Etched specular grooves curve down the illuminated left shoulder; fine short marks.
    for(var j=0;j<125;j++){
      var px=x-w*.40+r()*w*.65,py=y-h*.24+r()*h*.62,dx=(px-x)*.06,dy=8+r()*27;
      ctx.save();ctx.globalAlpha*=.15+r()*.27;bez(ctx,[px,py,px+dx*.24,py+dy*.3,px+dx*.7,py+dy*.7,px+dx,py+dy],co,.48+r()*.35);ctx.restore();
    }
    // Papery, partially peeling outer layer wraps the side of the onion.
    var peel=new Path2D();peel.moveTo(n+10,top+19);peel.bezierCurveTo(x+w*.43,y-h*.21,x+w*.53,y+h*.13,x+w*.24,y+h*.37);peel.bezierCurveTo(x+w*.1,y+h*.42,x+w*.09,y+h*.34,x+w*.21,y+h*.29);peel.bezierCurveTo(x+w*.46,y+h*.08,x+w*.32,y-h*.19,n+10,top+19);peel.closePath();
    ctx.fillStyle='rgba(58,37,17,.25)';ctx.fill(peel);ctx.strokeStyle=co;ctx.lineWidth=1.2;ctx.stroke(peel);
    bez(ctx,[x-w*.38,y-h*.19,x-w*.56,y+h*.04,x-w*.32,y+h*.36,x-w*.12,bot-4],co,1.6);
    ctx.restore();
    // Dried hollow neck, irregular papery folds and a short stalk, not a bottle rim.
    for(var k=0;k<8;k++){
      var f=(k/7-.5),sx=n+f*28;bez(ctx,[sx,top+15,sx+f*7,top-4,sx+(r()-.5)*13,top-20-r()*15,sx+(r()-.5)*17,top-26-r()*20],co,1+r()*.7);
    }ctx.restore();
  }
  // Organic onion section with heart-shaped shoulder, flattened basal plate,
  // tapered top; nested layers are deforming tissue, not a perfect ring icon.
  function cutContour(cx,cy,w,h,s,seed){
    var r=rnd(seed),p=new Path2D(),ww=w*s,hh=h*s,offset=(1-s)*h*.05;
    var X=cx+(1-s)*w*.016,Y=cy+offset;
    p.moveTo(X-ww*.018,Y-hh*.49);p.bezierCurveTo(X-ww*.15,Y-hh*.48,X-ww*.36,Y-hh*.33,X-ww*.44,Y-hh*.18);
    p.bezierCurveTo(X-ww*.56,Y+hh*.07,X-ww*.42,Y+hh*.31,X-ww*.25,Y+hh*.39);
    p.bezierCurveTo(X-ww*.12,Y+hh*.47,X-ww*.04,Y+hh*.47,X+ww*.02,Y+hh*.455);
    p.bezierCurveTo(X+ww*.20,Y+hh*.43,X+ww*.42,Y+hh*.30,X+ww*.47,Y+hh*.11);
    p.bezierCurveTo(X+ww*.53,Y-hh*.09,X+ww*.42,Y-hh*.30,X+ww*.24,Y-hh*.39);
    p.bezierCurveTo(X+ww*.11,Y-hh*.45,X+ww*.07,Y-hh*.48,X-ww*.018,Y-hh*.49);p.closePath();return p;
  }
  function cutOnion(ctx,x,y,w,h,angle,seed,alpha){
    ctx.save();ctx.globalAlpha*=alpha;ctx.translate(x,y);ctx.rotate(angle);
    var co=tone(ctx,0,0,w,h,true),r=rnd(seed),face=cutContour(0,0,w,h,1,seed);
    // A real half has depth and a skin flank. Its cut face occludes the rear bulb.
    var side=new Path2D();side.moveTo(-w*.017,-h*.49);side.bezierCurveTo(w*.23,-h*.52,w*.52,-h*.35,w*.62,-h*.15);side.bezierCurveTo(w*.71,h*.11,w*.50,h*.36,w*.22,h*.43);side.bezierCurveTo(w*.12,h*.46,w*.05,h*.45,w*.02,h*.455);side.bezierCurveTo(w*.33,h*.27,w*.49,-h*.04,w*.30,-h*.31);side.bezierCurveTo(w*.16,-h*.43,w*.06,-h*.48,-w*.017,-h*.49);side.closePath();
    rootTuft(ctx,w*.075,h*.458,w*.44,seed+13,true);
    paint(ctx,side,g(ctx,-w*.08,-h*.5,w*.63,h*.45,['#2b1a0d','#110804','#050201']),co,1.6);
    ctx.save();ctx.clip(side);for(var k=0;k<13;k++){var u=k/12,px=w*.18+u*w*.35;bez(ctx,[-w*.015,-h*.49,px,-h*.28,px+w*.19,h*.16,w*.045,h*.45],co,.75+u*.28);}ctx.restore();
    paint(ctx,face,g(ctx,-w*.5,-h*.5,w*.5,h*.5,['#24170c','#0e0905','#050301']),co,2.25);
    ctx.save();ctx.clip(face);
    // Successive alternating dense cut-edge pairs reproduce onion lamellae.
    var scales=[.925,.845,.755,.665,.568,.473,.381,.285,.187,.102];
    scales.forEach(function(s,i){
      var layer=cutContour(0,0,w,h,s,seed+i);ctx.strokeStyle=co;ctx.lineWidth=i%3===0?1.65:1.04;ctx.stroke(layer);
      ctx.save();ctx.globalAlpha*=.55;ctx.strokeStyle=g(ctx,-w*.45,-h*.40,w*.44,h*.48,['#e8c58e','#9c723f','#4c2c16']);ctx.lineWidth=.8;ctx.stroke(cutContour(0,0,w,h,Math.max(.025,s-.017),seed+i));ctx.restore();
    });
    // Do not overlay regular geometric spokes: fine cut-grain, sparse near edges.
    for(var j=0;j<82;j++){
      var x0=(r()-.5)*w*.78,y0=(r()-.5)*h*.78,r2=.6+r()*1.5;ctx.save();ctx.globalAlpha*=.19+r()*.18;
      line(ctx,[[x0,y0],[x0+r2*.35,y0+r2*2.3]],co,.52);ctx.restore();
    }
    // Narrow central heart channel and feathering at basal disc only.
    bez(ctx,[-w*.014,-h*.043,-w*.03,h*.08,-w*.014,h*.22,w*.014,h*.355],co,.78);
    ctx.restore();ctx.restore();
  }
  // Thin dark outer peel, detached on the board but distinguishable by vein grain.
  function skinScrap(ctx,x,y,seed){
    var r=rnd(seed),p=new Path2D(),co=tone(ctx,x,y,120,80,false);p.moveTo(x-63,y-4);p.bezierCurveTo(x-24,y-39,x+27,y-26,x+60,y-9);p.bezierCurveTo(x+17,y+11,x-3,y+21,x-46,y+18);p.bezierCurveTo(x-63,y+13,x-75,y+9,x-63,y-4);p.closePath();paint(ctx,p,'#060301',co,1.2);ctx.save();ctx.clip(p);for(var j=0;j<14;j++){var py=y-21+j*3;bez(ctx,[x-65,py,x-7,py-12,x+34,py+6,x+58,py-7],co,.65);}ctx.restore();
  }
  function pepper(ctx){
    var r=rnd(1234);for(var i=0;i<34;i++){
      var x=270+r()*700,y=585+r()*100,rr=4+r()*7,p=new Path2D(),n=8;
      for(var j=0;j<n;j++){var a=j*Math.PI*2/n,k=rr*(.84+r()*.26),xx=x+Math.cos(a)*k,yy=y+Math.sin(a)*k*.80;if(!j)p.moveTo(xx,yy);else p.lineTo(xx,yy);}p.closePath();
      var co=tone(ctx,x,y,rr*2,rr*2,false);paint(ctx,p,'#050302',co,.78+r()*.4);bez(ctx,[x-rr*.50,y-rr*.35,x-rr*.14,y-rr*.62,x+rr*.16,y-rr*.44,x+rr*.46,y-rr*.24],co,.66);
    }
  }
  function draw(ctx,t,alpha,u){
    ctx.save();ctx.globalAlpha*=alpha==null?1:alpha;ctx.lineJoin='round';ctx.lineCap='round';
    // Preserve old camera's 6% forward approach, purely from absolute time.
    var q=Number.isFinite(u)?u:Math.max(0,Math.min(1,(t-19.067)/1.133));ctx.translate(640,360);ctx.scale(1+q*.045,1+q*.045);ctx.translate(-640,-360);
    board(ctx);greens(ctx,t);
    rootVegetable(ctx,879,197,1240,535,70,67);rootVegetable(ctx,953,403,1254,480,57,89);
    // A small complete onion behind the foreground pair, offset for depth.
    wholeBulb(ctx,377,386,224,245,-9,91,.71);
    // Foreground whole red onion, with a root plate unambiguously visible.
    wholeBulb(ctx,496,411,330,347,-14,239,1);
    // Half facing the viewer, non-circular layers and visible right skin thickness.
    cutOnion(ctx,753,415,321,350,-.12,431,1);
    skinScrap(ctx,1006,565,532);pepper(ctx);
    ctx.restore();
  }
  A.onionLocalWind={lastProbe:function(){return onionProbe;},point:function(t,i=0,j=3,sign=1){if(!Number.isFinite(t)||t<19.067||t>=20.2)return null;return {kind:'attached parsley leaf angle; onion contours/cut layers/board unchanged',angle:parsleyWind(t,i,j,sign)};}};
  A.onionS10={draw:draw,original:original};
  A.scenes.onion=function(ctx,t,alpha,u,flashes){if(A.onionS10Off||A.hifiOff||t<18.917||t>20.350)return original(ctx,t,alpha,u,flashes);return draw(ctx,t,alpha,u);};
})(typeof window!=='undefined'?window:globalThis);
