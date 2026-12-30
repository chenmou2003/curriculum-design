/* 禾集 A S08 茶园：参考现有 CC0 照片的地貌/前后景关系，手工定位茶垄，纯矢量。
 * 不取色像素、不使用位图；确定性 Path2D 矢量，遮挡由黑色植被剪影实现。
 * 可独立撤回；仅替换原 scenes.tearows 视频场景，结尾路径和节拍不受影响。 */
(function(global){
  'use strict';
  var A=global.HejiA, W=1280,H=720, model=null,builder=null;
  if(!A||!A.scenes||!A.scenes.tearows)return;
  var original=A.scenes.tearows;
  function rng(seed){return function(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
  function mix(a,b,t){return a+(b-a)*t;}
  function point(x,y){return [x,y];}
  function spline(p,pts,closed){
    var n=pts.length;if(!n)return;
    p.moveTo(pts[0][0],pts[0][1]);
    for(var i=0;i<(closed?n:n-1);i++){
      var a=pts[closed?(i+n-1)%n:Math.max(0,i-1)],b=pts[i],c=pts[(i+1)%n],d=pts[closed?(i+2)%n:Math.min(n-1,i+2)];
      p.bezierCurveTo(b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6,c[0]-(d[0]-b[0])/6,c[1]-(d[1]-b[1])/6,c[0],c[1]);
    }
    if(closed)p.closePath();
  }
  function rowY(pts,x){
    for(var i=1;i<pts.length;i++)if(x<=pts[i][0]){
      var a=pts[i-1],b=pts[i],u=Math.max(0,Math.min(1,(x-a[0])/(b[0]-a[0])));
      var sm=u*u*(3-2*u);return mix(a[1],b[1],sm);
    }return pts[pts.length-1][1];
  }
  // Tea leaves: asymmetric lancet, slightly serrated margins and connected midrib.
  function leaf(outer,veins,x,y,len,w,ang,bend,detail){
    var dx=Math.cos(ang),dy=Math.sin(ang),nx=-dy,ny=dx;
    function at(t,v){return [x+dx*len*t+nx*(Math.sin(Math.PI*t)*bend+v),y+dy*len*t+ny*(Math.sin(Math.PI*t)*bend+v)];}
    var sides=Math.max(6,detail?12:7),p0=at(0,0);outer.moveTo(p0[0],p0[1]);
    for(var side=1;side>=-1;side-=2){
      for(var j=1;j<=sides;j++){
        var k=side===1?j/sides:1-j/sides;
        var width=Math.pow(Math.sin(Math.PI*k),0.86)*w*(side===1?1:0.84);
        if(j%2===1)width*=detail?0.88:0.95;
        var q=at(k,side*width);outer.lineTo(q[0],q[1]);
      }
    }outer.closePath();
    var m=at(.51,0),end=at(.98,0);veins.moveTo(x,y);veins.quadraticCurveTo(m[0],m[1],end[0],end[1]);
    var count=detail?5:2;
    for(var i=1;i<=count;i++){
      var t=.12+i*.68/(count+1),src=at(t,0);
      [-1,1].forEach(function(sign){var tip=at(Math.min(.94,t+.17),sign*w*Math.sin(Math.PI*(t+.17))*.83),mid=at(t+.09,sign*w*.32);veins.moveTo(src[0],src[1]);veins.quadraticCurveTo(mid[0],mid[1],tip[0],tip[1]);});
    }
  }
  function bush(x,y,w,h,seed,detail){
    var r=rng(seed),poly=[],n=16,phase=r()*6.28;
    for(var i=0;i<n;i++){
      var a=i*Math.PI*2/n,noise=.86+r()*.28+Math.sin(a*5+phase)*.055;
      poly.push([x+Math.cos(a)*w*.55*noise,y+Math.sin(a)*h*.56*noise]);
    }
    var shape=new Path2D(),rim=new Path2D(),texture=new Path2D(),v=new Path2D();
    spline(shape,poly,true);
    // Upper foliage ridge, not a second parallel line along the complete tea row.
    spline(rim,poly.slice(8,16).concat([poly[0]]),false);
    var count=detail?14:Math.max(4,Math.floor(w/7));
    for(var j=0;j<count;j++){
      var px=x+(r()-.5)*w*.78,py=y+(r()-.5)*h*.57;
      var l=Math.max(3.5,Math.min(w*.30,5+w*.08+r()*w*.16));
      leaf(texture,v,px,py,l,l*(.18+r()*.09),-2.9+r()*3.9,(r()-.5)*l*.18,detail&&j%3===0);
    }
    return {shape:shape,rim:rim,texture:texture,veins:v,windX:x,windY:y+h*.52,windH:h,windSeed:seed};
  }
  // Perspective rows: y sampled from manually placed contours on the photographed hillsides.
  // Each entry is [width, canopy height, x/y landmarks, random seed]. Individual crowns overlap.
  var FAR=[
    [23,11,[[365,134],[570,122],[810,127],[1015,119],[1280,137]],13],
    [24,12,[[365,146],[560,140],[785,144],[1030,136],[1300,151]],23],
    [25,13,[[385,160],[570,160],[790,158],[1020,153],[1290,169]],37],
    [28,15,[[420,175],[600,182],[800,177],[1030,170],[1300,190]],42],
    [30,17,[[450,191],[650,207],[810,202],[1035,191],[1300,216]],51],
    [33,19,[[515,214],[700,234],[850,227],[1040,217],[1300,244]],59],
    [37,22,[[565,240],[735,263],[880,255],[1070,247],[1300,273]],67],
    [38,24,[[610,260],[780,289],[930,286],[1080,276],[1300,303]],77],
    [40,26,[[670,284],[830,316],[990,309],[1130,298],[1300,326]],80],
    [43,29,[[730,310],[900,348],[1040,341],[1160,332],[1300,354]],92]
  ];
  var MID=[
    [35,19,[[-60,155],[125,175],[265,190],[415,224],[600,272],[790,303]],172],
    [39,23,[[-70,178],[130,205],[290,218],[450,259],[630,304],[820,337]],195],
    [45,26,[[-60,210],[140,234],[310,252],[480,286],[655,336],[900,366]],203],
    [51,29,[[-55,249],[145,268],[325,290],[520,322],[740,369],[1010,398]],217],
    [57,34,[[-60,293],[180,310],[355,330],[565,357],[780,399],[1110,436],[1330,422]],239],
    [63,38,[[-65,338],[185,350],[375,373],[600,397],[820,439],[1060,463],[1320,447]],263],
    [70,44,[[-65,389],[190,396],[400,416],[640,443],[865,474],[1070,502],[1340,480]],279],
    [79,49,[[-70,447],[205,459],[420,467],[670,496],[920,520],[1110,537],[1360,525]],293],
    [88,58,[[-70,507],[225,522],[455,531],[700,549],[930,580],[1160,583],[1360,574]],307]
  ];
  var FRONT=[
    [95,71,[[-100,572],[220,593],[470,592],[735,618],[980,630],[1350,643]],323],
    [116,87,[[-100,658],[185,651],[480,680],[750,686],[1050,695],[1350,711]],347]
  ];
  function* buildRows(spec,detail){
    var rows=[];
    for(var ri=0;ri<spec.length;ri++){
      var s=spec[ri],list=[],r=rng(s[3]),start=s[2][0][0],end=s[2][s[2].length-1][0],x=start;
      for(var i=0;x<end&&i<110;i++){
        var w=s[0]*(.77+r()*.45),h=s[1]*(.76+r()*.46),y=rowY(s[2],x)+(r()-.5)*s[1]*.38;
        list.push(bush(x,y,w,h,s[3]*2203+i*191,detail));x+=w*(.65+r()*.22);
        yield;
      }
      rows.push(list);
    }
    return rows;
  }
  function tree(x,y,w,h,seed,hero){
    var r=rng(seed),p=new Path2D(),twigs=new Path2D(),texture=new Path2D();
    var n=20,poly=[];
    for(var i=0;i<n;i++){
      var t=i*2*Math.PI/n,scale=.81+r()*.28;
      poly.push([x+Math.cos(t)*w*.52*scale,y-h*.48+Math.sin(t)*h*.47*scale]);
    }
    spline(p,poly,true);
    twigs.moveTo(x+w*.04,y+h*.23);twigs.quadraticCurveTo(x-w*.05,y-h*.1,x,y-h*.56);
    for(var j=0;j<(hero?16:6);j++){
      var a=r(),px=x+(r()-.5)*w*.78,py=y-h*(.32+r()*.53);
      twigs.moveTo(x-w*.02,y-h*(.1+a*.42));twigs.quadraticCurveTo(mix(x,px,.45),py+h*.1,px,py);
      var sz=w*(.08+r()*.1),q=[];
      for(var z=0;z<7;z++){var th=z*6.283/7;q.push([px+Math.cos(th)*sz*(.65+r()*.4),py+Math.sin(th)*sz*.8*(.6+r()*.4)]);}spline(texture,q,true);
    }
    return {shape:p,twigs:twigs,texture:texture};
  }
  function* buildTrees(){
    var r=rng(839),list=[];
    for(var x=-25;x<1320;){var w=30+r()*54,h=49+r()*83;list.push(tree(x,124+r()*21,w,h,917+Math.floor(x+25),false));x+=w*.61;yield;}
    for(var i=0;i<10;i++){var px=12+i*133+r()*38;list.push(tree(px,124+r()*17,30+r()*55,67+r()*48,555+i*93,false));yield;}
    return list;
  }
  // Explicit shoot anchors in the near plane; shape and veins connect to stems, no floating glyphs.
  var SHOOTS=[[-18,735,93,-.15],[60,735,118,.11],[153,742,94,-.38],[228,738,128,.15],[324,744,106,-.13],[410,744,84,.34],[480,747,125,-.22],[560,746,100,.27],[648,744,81,-.31],[735,748,117,.13],[837,742,89,-.18],[918,746,102,.22],[1025,741,92,-.25],[1124,744,126,.17],[1212,744,89,-.18],[1290,739,105,.16]];
  function shoot(s,n){
    var r=rng(683+n*113),x=s[0],y=s[1],h=s[2],sl=s[3],stem=new Path2D(),blades=[];
    var top=[x+h*sl,y-h];stem.moveTo(x,y);stem.quadraticCurveTo(x+h*sl*.25,y-h*.48,top[0],top[1]);
    for(var k=0;k<4;k++){
      var f=.24+k*.18,px=x+h*sl*f*f,py=y-h*f;
      [-1,1].forEach(function(sign){var p=new Path2D(),v=new Path2D(),l=h*(.37+r()*.25)*(1-k*.075),lwidth=l*(.21+r()*.06);leaf(p,v,px,py,l,lwidth,-Math.PI/2+sign*(.50+r()*.75),(r()-.5)*l*.23,true);blades.push({shape:p,veins:v});});
    }
    var bud=new Path2D(),vein=new Path2D();leaf(bud,vein,top[0],top[1]+4,h*.24,h*.045,-1.45+sl,0,true);blades.push({shape:bud,veins:vein});
    return {stem:stem,blades:blades,windX:x,windY:y,windH:h,windSeed:n*113+683};
  }
  function* build(){
    var trees=yield* buildTrees(),far=yield* buildRows(FAR,false),middle=yield* buildRows(MID,true),near=yield* buildRows(FRONT,true);
    var hero=tree(285,191,100,148,912,true);yield;
    var shoots=[];for(var i=0;i<SHOOTS.length;i++){shoots.push(shoot(SHOOTS[i],i));yield;}
    return {trees:trees,far:far,middle:middle,near:near,hero:hero,shoots:shoots};
  }
  // One unit is one tree/crown/shoot. Exactly the original RNG order and paths.
  function warmStep(units){
    if(model)return true;
    if(!builder)builder=build();
    for(var i=0;i<units;i++){
      var step=builder.next();
      if(step.done){model=step.value;builder=null;return true;}
    }
    return false;
  }
  function warmReady(){return !!model;}
  // Idle failure must not poison normal rendering; retry original synchronous route.
  function resetPartial(){if(!model)builder=null;}
  function gradient(ctx,colors){var g=ctx.createLinearGradient(0,0,1280,715);g.addColorStop(0,colors[0]);g.addColorStop(.5,colors[1]);g.addColorStop(1,colors[2]);return g;}
  function localWind(t,seed,amp){var u=t-16.8,p=(seed%937)*.013;return amp*(.77*Math.sin(u*5.1+p)+.23*Math.sin(u*8.6+p*.4));}
  function sway(ctx,c,t,amp){var f=localWind(t,c.windSeed,amp);ctx.transform(1,0,f,1,-f*c.windY,0);}
  function layer(ctx,rows,colors,opacity,width,t,wind){
    var g=gradient(ctx,colors);ctx.save();ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';
    var base=ctx.globalAlpha;
    rows.forEach(function(row){row.forEach(function(c){
      ctx.save();sway(ctx,c,t,wind);ctx.globalAlpha=base*.92;ctx.fillStyle='#020100';ctx.fill(c.shape);
      ctx.strokeStyle=g;ctx.globalAlpha=base*opacity*.55;ctx.stroke(c.shape);
      ctx.lineWidth=width*.78;ctx.globalAlpha=base*opacity*.9;ctx.stroke(c.rim);
      ctx.lineWidth=width*.55;ctx.globalAlpha=base*opacity*.68;ctx.stroke(c.texture);
      ctx.lineWidth=width*.41;ctx.globalAlpha=base*opacity*.75;ctx.stroke(c.veins);
      ctx.lineWidth=width;ctx.restore();
    });});ctx.restore();
  }
  function trees(ctx,list,colors,a){var g=gradient(ctx,colors),base=ctx.globalAlpha;ctx.save();ctx.lineJoin='round';ctx.strokeStyle=g;
    list.forEach(function(v){ctx.globalAlpha=base*.88;ctx.fillStyle='#000';ctx.fill(v.shape);ctx.globalAlpha=base*a*.76;ctx.lineWidth=1;ctx.stroke(v.shape);ctx.globalAlpha=base*a*.68;ctx.lineWidth=.67;ctx.stroke(v.texture);ctx.lineWidth=1.08;ctx.globalAlpha=base*a*.5;ctx.stroke(v.twigs);});ctx.restore();}
  function draw(ctx,t,alpha,u,boost){
    if(!model)while(!warmStep(64)){}
    ctx.save();ctx.globalAlpha=(alpha==null?1:alpha);ctx.lineCap='round';ctx.lineJoin='round';
    // Small deterministic camera approach: same pose at the same absolute PTS.
    var q=Number.isFinite(u)?u:Math.max(0,Math.min(1,(t-16.8)/1.033));
    ctx.translate(640,360);ctx.scale(1+q*.013,1+q*.013);ctx.translate(-640,-360);
    trees(ctx,model.trees,['#b18451','#6d4d2f','#3e2a16'],.53);
    layer(ctx,model.far,['#c5a172','#9b7646','#604021'],.91,.96,t,.033);
    // Left tree casts a quiet dark silhouette over the hillside and interrupts the hedges.
    trees(ctx,[model.hero],['#d2ad7b','#a07846','#6a4627'],.90);
    layer(ctx,model.middle,['#ffe0a6','#bd9358','#77502b'],.94,1.30,t,.076);
    layer(ctx,model.near,['#ffda9e','#d5a66a','#82562d'],.98,1.57,t,.115);
    // Real tea shoots sit IN the foreground, their overlapping dark leaf silhouettes creating depth.
    var grad=gradient(ctx,['#ffe9bd','#d6aa70','#8a6035']),base=ctx.globalAlpha;
    model.shoots.forEach(function(s){
      ctx.save();sway(ctx,s,t,.132);ctx.strokeStyle=grad;ctx.globalAlpha=base*.8;ctx.lineWidth=1.55;ctx.stroke(s.stem);
      s.blades.forEach(function(b){ctx.globalAlpha=base*.93;ctx.fillStyle='#020100';ctx.fill(b.shape);ctx.globalAlpha=base*.95;ctx.lineWidth=1.5;ctx.stroke(b.shape);ctx.globalAlpha=base*.72;ctx.lineWidth=.85;ctx.stroke(b.veins);});ctx.restore();
    });
    ctx.restore();
  }
  A.teaLocalWind={point:function(t,layer,index){if(!Number.isFinite(t)||t<16.8||t>=17.833)return null;if(!model)while(!warmStep(64)){};var c,amp;if(layer==='shoot'){c=model.shoots[index||0];amp=.132;}else{c=model[layer][0][index||0];amp=layer==='far'?.033:layer==='middle'?.076:.115;}var f=localWind(t,c.windSeed,amp),h=c.windH;return {pivot:[c.windX,c.windY],unmoved:[c.windX,c.windY-h],tip:[c.windX-f*h,c.windY-h],shear:f};}};
  A.teaSemantic={draw:draw,original:original,warmStep:warmStep,warmReady:warmReady,resetPartial:resetPartial};
  A.scenes.tearows=function(ctx,t,alpha,u,flashes){
    if(A.teaSemanticOff||A.hifiOff||t<16.65||t>17.983)return original(ctx,t,alpha,u,flashes);
    return draw(ctx,t,alpha,u,A.scene?A.scene.beatPulse(t):0);
  };
})(typeof window!=='undefined'?window:globalThis);
