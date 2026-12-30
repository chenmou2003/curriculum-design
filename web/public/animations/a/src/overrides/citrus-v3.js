/* S09 citrus: hand-measured semantic vector reconstruction of the local CC0
   citrus_517.jpg reference. Artwork is drawn on demand, no bitmap or audio.
   Reference: upper-left canopy, diagonal branches, right negative space. */
(function(root){
 'use strict';
 var W=1280,H=720,T0=17.833,T1=19.067;
 var clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), mix=(a,b,t)=>a+(b-a)*t;
 var rand=n=>{var x=Math.sin(n*127.1+311.7)*43758.5453123;return x-Math.floor(x)};
 var rad=(x)=>x*Math.PI/180;
 function rgba(r,g,b,a){return 'rgba('+r+','+g+','+b+','+clamp(a,0,1).toFixed(3)+')'}
 function golden(a,lit){return rgba(Math.round(mix(135,246,lit)),Math.round(mix(89,218,lit)),Math.round(mix(47,166,lit)),a)}
 function stroke(ctx,path,style,width){ctx.beginPath();path();ctx.strokeStyle=style;ctx.lineWidth=width;ctx.stroke()}
 // measured fruit centers from the reference's 640×336 panel (y adjusted for caption);
 // [x,y,rx,ry,rotation,light,depth,seed] in full 1280×720 frame.
 var FRUIT_BACK=[
   [14,38,46,48,-.15,.65,.76,21],[232,65,35,39,.16,.65,.62,22],
   [349,132,41,42,.12,.90,.76,23],[296,191,40,46,-.09,.77,.72,24],
   [35,383,40,42,.18,.67,.58,25],[309,348,31,37,.10,.57,.56,26],
   [358,402,31,35,-.12,.65,.71,27],[22,690,33,35,-.12,.56,.58,28],
   [280,680,38,42,.22,.64,.62,29],[496,570,19,24,.11,.48,.35,30]
 ];
 var FRUIT_FRONT=[
   [367,206,45,49,-.08,.99,1,31],[300,235,42,45,.13,.93,.95,32],
   [338,365,38,44,-.14,.87,.86,33],[373,448,44,48,.10,.91,.95,34],
   [188,560,33,37,-.20,.87,.82,35],[238,621,43,46,.06,.91,.96,36],
   [275,687,37,43,-.08,.79,.83,37],[478,691,43,50,-.07,.87,1,38],
   [72,716,43,49,-.10,.82,.91,39]
 ];
 // hand-placed branch geometry: junctions from image; the trailing tips follow canopy edge.
 var BRANCHES=[
   [[-45,710],[15,545],[76,388],[182,206],[312,35],16,.52],
   [[42,531],[128,426],[275,340],[381,254],[445,109],11,.67],
   [[19,288],[146,225],[238,148],[315,91],[359,5],8,.68],
   [[95,624],[246,540],[355,452],[512,351],[623,279],10,.53],
   [[51,695],[207,644],[386,608],[568,577],[711,530],8,.56],
   [[165,356],[257,282],[331,217],[396,172],[502,145],6,.73],
   [[151,207],[216,169],[289,117],[350,58],[425,32],5,.68],
   [[291,549],[400,542],[485,483],[573,445],[667,385],6,.56],
   [[365,644],[475,627],[569,648],[658,657],[765,661],5,.52],
   [[377,399],[440,355],[491,306],[551,254],[601,212],4,.69]
 ];
 // Leaves ]x,y,length,width ratio,angle,light,seed]. Leaf tips establish the
 // real asymmetric canopy skyline; each leaf has independent curved central and lateral veins.
 var LEAF_BACK=[
 [24,94,115,.38,-52,.38,1],[67,139,91,.39,18,.48,2],[26,182,120,.35,-105,.40,3],
 [105,59,100,.44,-25,.53,4],[157,20,92,.40,-65,.54,5],[205,45,104,.35,12,.55,6],
 [230,108,90,.40,-89,.51,7],[146,128,93,.35,48,.43,8],[98,218,119,.34,-39,.47,9],
 [185,220,92,.38,-151,.43,10],[241,174,93,.38,36,.40,11],[321,64,93,.38,-35,.63,12],
 [368,37,86,.40,10,.68,13],[346,95,78,.34,40,.50,14],[407,112,88,.37,-28,.67,15],
 [413,153,85,.37,35,.66,16],[452,173,84,.36,-12,.64,17],[478,189,76,.32,28,.60,18],
 [510,213,82,.33,17,.65,19],[508,271,70,.34,-33,.58,20],[541,275,76,.33,38,.61,21],
 [554,307,82,.36,6,.55,22],[586,333,69,.35,30,.45,23],[584,372,75,.34,-20,.49,24],
 [626,399,68,.31,20,.57,25],[620,452,71,.30,-41,.44,26],[666,478,68,.38,10,.44,27],
 [689,538,60,.31,35,.42,28],[701,580,59,.35,-32,.34,29],[730,637,49,.32,25,.45,30],
 [744,660,61,.32,-50,.50,31],[113,311,102,.32,-63,.44,32],[73,364,102,.38,77,.38,33],
 [142,414,120,.35,-24,.45,34],[208,388,98,.33,52,.46,35],[236,439,100,.37,-79,.43,36],
 [252,476,108,.37,15,.48,37],[133,511,126,.38,-37,.31,38],[72,567,116,.40,45,.34,39],
 [64,631,107,.32,-25,.48,40],[161,620,100,.37,-104,.35,41],[201,691,110,.38,12,.38,42],
 [329,579,93,.35,-45,.49,43],[381,540,100,.36,17,.53,44],[435,517,95,.33,-17,.53,45],
 [464,459,90,.34,64,.54,46],[498,422,89,.37,-23,.53,47],[507,601,92,.37,6,.58,48],
 [553,630,79,.30,35,.52,49],[630,620,86,.31,-21,.53,50],[615,689,87,.39,-8,.44,51],
 [25,442,98,.33,-120,.32,52],[197,289,110,.33,-68,.46,53],[265,280,99,.36,43,.40,54]
 ];
 var LEAF_FRONT=[
 [2,12,124,.34,3,.69,61],[54,34,113,.36,46,.67,62],[98,45,113,.42,-17,.72,63],
 [148,79,111,.39,27,.70,64],[178,24,103,.35,-31,.77,65],[245,40,108,.36,25,.69,66],
 [279,68,100,.34,-15,.80,67],[308,100,105,.37,48,.72,68],[372,75,83,.35,-26,.80,69],
 [339,139,96,.38,-158,.74,70],[380,151,83,.35,32,.78,71],[404,199,113,.38,-25,.70,72],
 [354,267,105,.33,-47,.78,73],[285,178,102,.36,-139,.61,74],[228,202,112,.38,40,.65,75],
 [179,156,124,.37,-25,.69,76],[141,234,111,.39,46,.58,77],[77,238,110,.40,-23,.66,78],
 [29,302,114,.40,16,.54,79],[166,315,119,.38,-17,.66,80],[238,311,107,.33,37,.68,81],
 [289,320,100,.37,-75,.73,82],[382,334,101,.38,27,.67,83],[416,374,83,.31,-23,.68,84],
 [328,398,97,.35,43,.73,85],[282,425,116,.40,-139,.58,86],[395,440,104,.38,29,.67,87],
 [371,487,108,.40,-48,.65,88],[452,486,92,.34,27,.62,89],[501,468,90,.35,-20,.65,90],
 [214,508,130,.38,28,.55,91],[151,546,116,.37,-45,.65,92],[68,552,109,.37,-12,.62,93],
 [102,612,115,.40,22,.61,94],[206,595,109,.39,-67,.63,95],[271,584,120,.34,17,.73,96],
 [310,638,120,.38,-45,.72,97],[370,661,130,.41,-17,.69,98],[403,602,105,.36,45,.67,99],
 [472,624,111,.36,-17,.70,100],[524,660,122,.36,-25,.67,101],[507,563,101,.33,41,.68,102],
 [43,674,101,.38,-32,.54,103],[168,703,111,.36,-7,.59,104],[304,714,109,.34,-23,.53,105]
 ];
 function windEnabled(){var clock=root.HejiA?.userObjectMotionClock;return !Number.isFinite(clock)||(clock>=T0-.15&&clock<=T1+.15); }
 function windField(x,y,t){var u=t-T0,amount=Math.min(1.15,Math.max(0,(x+25)/620));return [amount*(5.5*Math.sin(u*4.8+y*.008)+1.6*Math.sin(u*7.3+x*.009)),amount*(2.1*Math.sin(u*4.8+y*.008+.8))];}
 function branch(ctx,b,t){
   var pts=windEnabled()?b.slice(0,5).map(p=>{var q=windField(p[0],p[1],t);return [p[0]+q[0],p[1]+q[1]];}):b.slice(0,5),width=b[5],light=b[6];
   function path(offset){ctx.moveTo(pts[0][0],pts[0][1]+offset);for(var i=1;i<pts.length-1;i++){var p=pts[i],n=pts[i+1];ctx.quadraticCurveTo(p[0],p[1]+offset,(p[0]+n[0])/2,(p[1]+n[1])/2+offset)}ctx.lineTo(pts[4][0],pts[4][1]+offset)}
   ctx.lineCap='round';stroke(ctx,()=>path(0),'rgba(9,5,3,.97)',width);
   stroke(ctx,()=>path(-width*.26),golden(.48,light),Math.max(.7,width*.13));
   stroke(ctx,()=>path(width*.24),golden(.31,light*.57),Math.max(.55,width*.09));
   stroke(ctx,()=>path(0),golden(.22,light*.62),.7);
 }
 function leaf(ctx,L,t,front){
   var x=L[0],y=L[1],l=L[2],w=l*L[3],angle=L[4],lit=L[5],seed=L[6];
   var bend=(rand(seed+12)-.5)*w*.45,asym=(rand(seed+31)-.5)*w*.26;
   ctx.save();if(windEnabled()){var flow=windField(x,y,t);ctx.translate(x+flow[0],y+flow[1]);ctx.rotate(rad(angle)+(front?.059:.035)*Math.sin((t-T0)*5.7+seed*.37));}else{ctx.translate(x,y);ctx.rotate(rad(angle)+Math.sin(t*1.8+seed)*.012);}
   function shape(){ctx.moveTo(-l*.15,0);ctx.bezierCurveTo(l*.03,-w*.54+asym,l*.42,-w*.56+bend,l*.85,bend*.5);ctx.bezierCurveTo(l*.54,w*.43+bend,l*.13,w*.49+asym,-l*.15,0);ctx.closePath()}
   var fill=ctx.createLinearGradient(-l*.1,-w*.6,l*.82,w*.6);
   fill.addColorStop(0,rgba(25,17,8,front?.98:.85));fill.addColorStop(.48,rgba(10,7,3,front?.97:.81));fill.addColorStop(1,rgba(3,2,1,.97));
   ctx.beginPath();shape();ctx.fillStyle=fill;ctx.fill();
   var line=ctx.createLinearGradient(0,-w*.55,l*.78,w*.5);
   line.addColorStop(0,golden(front?.83:.56,lit));line.addColorStop(.48,golden(front?.51:.34,lit*.86));line.addColorStop(1,golden(.21,lit*.5));
   stroke(ctx,shape,line,front?1.18:.85);
   stroke(ctx,()=>{ctx.moveTo(-l*.27,w*.03);ctx.quadraticCurveTo(l*.33,bend*.25,l*.84,bend*.49)},golden(front?.70:.43,lit),front?1.22:.85);
   for(var i=1;i<=7;i++){
     var u=i/8,px=-l*.12+l*.85*u,rise=Math.sin(Math.PI*u)*w*.42,base=bend*u*.43;
     var a=(front?.49:.28)*(1-u*.41);
     stroke(ctx,()=>{ctx.moveTo(px,base);ctx.quadraticCurveTo(px+l*.085,base-rise*.5,px+l*.15,base-rise*.93)},golden(a,lit),.69);
     stroke(ctx,()=>{ctx.moveTo(px,base);ctx.quadraticCurveTo(px+l*.055,base+rise*.45,px+l*.12,base+rise*.86)},golden(a*.65,lit*.77),.57);
     if(front&&i%2===0){
       stroke(ctx,()=>{ctx.moveTo(px+l*.048,base-rise*.38);ctx.quadraticCurveTo(px+l*.10,base-rise*.60,px+l*.15,base-rise*.62)},golden(a*.39,lit),.45);
       stroke(ctx,()=>{ctx.moveTo(px+l*.042,base+rise*.34);ctx.quadraticCurveTo(px+l*.10,base+rise*.50,px+l*.15,base+rise*.61)},golden(a*.32,lit),.42);
     }
   }
   ctx.restore();
 }
 function fruit(ctx,F,t){
   var x=F[0],y=F[1],rx=F[2],ry=F[3],rot=F[4],lit=F[5],depth=F[6],seed=F[7],n=42;
   ctx.save();if(windEnabled()){var pivotX=(rand(seed+33)-.5)*rx*.21+9,pivotY=-ry*.88-24,fx=x+pivotX*Math.cos(rot)-pivotY*Math.sin(rot),fy=y+pivotX*Math.sin(rot)+pivotY*Math.cos(rot),flow=windField(fx,fy,t),swing=.045*Math.sin((t-T0)*4.8+fy*.008-.66);ctx.translate(x+flow[0],y+flow[1]);ctx.rotate(rot);ctx.translate(pivotX,pivotY);ctx.rotate(swing);ctx.translate(-pivotX,-pivotY);}else{ctx.translate(x,y);ctx.rotate(rot+Math.sin(t*1.5+seed)*.003);}
   function contour(scale){
     for(var i=0;i<=n;i++){var p=i/n*Math.PI*2;var top=Math.exp(-Math.pow((p-4.71)/.19,2))*.095;var wave=1+.017*Math.sin(3*p+seed)+.012*Math.cos(6*p+seed)-top;
       var xx=Math.cos(p)*rx*scale*wave,yy=Math.sin(p)*ry*scale*wave;
       if(i===0)ctx.moveTo(xx,yy);else ctx.lineTo(xx,yy);
     }ctx.closePath();
   }
   var tone=ctx.createRadialGradient(-rx*.37,-ry*.42,1,rx*.14,ry*.14,rx*1.37);
   tone.addColorStop(0,rgba(40,24,9,.99));tone.addColorStop(.40,rgba(22,13,5,.99));tone.addColorStop(.76,rgba(8,4,2,1));tone.addColorStop(1,'#000');
   ctx.beginPath();contour(1);ctx.fillStyle=tone;ctx.fill();
   var edge=ctx.createLinearGradient(-rx,-ry,rx,ry);
   edge.addColorStop(0,golden(.99*depth,lit));edge.addColorStop(.45,golden(.83*depth,lit*.94));edge.addColorStop(.72,golden(.44*depth,lit*.64));edge.addColorStop(1,golden(.31*depth,lit*.52));
   stroke(ctx,()=>contour(1),edge,Math.max(1.25,2.1*depth));
   // tiny irregular secondary silhouette and fruit skin stipple on the sphere
   ctx.save();ctx.beginPath();contour(.955);ctx.clip();
   for(var i=0;i<180;i++){
     var u=rand(seed*1009+i*3),v=rand(seed*937+i*3+1),p=rand(seed*853+i+2)*Math.PI*2;
     var r=Math.sqrt(u)*.93,xx=Math.cos(p)*rx*r,yy=Math.sin(p)*ry*r;
     var surface=Math.sqrt(Math.max(0,1-r*r)),light=clamp(.55*surface-.55*(xx/rx)-.58*(yy/ry)+.15,0,1);
     var a=(.08+.55*light)*depth, rr=.34+v*.53;
     ctx.fillStyle=golden(a,lit*(.55+light*.45));ctx.beginPath();ctx.ellipse(xx,yy,rr,rr*.69,p,0,Math.PI*2);ctx.fill();
     if(i%8===0&&light>.3)stroke(ctx,()=>{ctx.moveTo(xx-.9,yy+.4);ctx.lineTo(xx+.8,yy-.4)},golden(.24*light*depth,lit),.43);
   }
   // grazing light follows fruit curvature; bottom-right is dark and less crisp.
   for(var j=0;j<11;j++){
     var q=j/10,k=.54+q*.39,start=3.34+q*.27,end=4.97-q*.29;
     stroke(ctx,()=>ctx.ellipse(-rx*.015,-ry*.005,rx*k,ry*k,0,start,end),golden((.19+(.1*Math.sin(q*Math.PI)))*depth,lit),.45+q*.1);
   }
   stroke(ctx,()=>ctx.ellipse(-rx*.03,-ry*.01,rx*.95,ry*.95,0,3.5,4.91),golden(.68*depth,lit),1.04);
   stroke(ctx,()=>ctx.ellipse(rx*.01,ry*.03,rx*.89,ry*.89,0,.19,1.10),golden(.22*depth,lit*.7),.64);
   ctx.restore();
   // Real citrus apex: shallow dark depression, lobed calyx, petiole and fork.
   var sx=(rand(seed+33)-.5)*rx*.21,sy=-ry*.88;
   ctx.fillStyle='rgba(8,5,2,.98)';ctx.beginPath();ctx.ellipse(sx,sy,rx*.16,ry*.095,-.1,0,Math.PI*2);ctx.fill();
   stroke(ctx,()=>ctx.ellipse(sx,sy,rx*.16,ry*.095,-.1,Math.PI*.83,Math.PI*1.85),golden(.72*depth,lit),.83);
   for(var i=0;i<5;i++){var p=i/5*Math.PI*2+.23;
     stroke(ctx,()=>{ctx.moveTo(sx,sy);ctx.quadraticCurveTo(sx+Math.cos(p+.26)*rx*.125,sy+Math.sin(p+.26)*ry*.09,sx+Math.cos(p)*rx*.20,sy+Math.sin(p)*ry*.13)},golden(.64*depth,lit*.83),.9);
   }
   stroke(ctx,()=>{ctx.moveTo(sx,sy);ctx.bezierCurveTo(sx-2,sy-8,sx+4,sy-18,sx+9,sy-24)},golden(.89*depth,lit),2.0);
   stroke(ctx,()=>{ctx.moveTo(sx-1,sy-3);ctx.quadraticCurveTo(sx,sy-16,sx+7,sy-24)},golden(.52*depth,lit),.65);
   ctx.restore();
 }
 function draw(ctx,t){
   var u=clamp((t-T0)/(T1-T0),0,1);ctx.save();
   ctx.translate(-4*u,1.5*u);ctx.translate(330,340);ctx.scale(1+.022*u,1+.022*u);ctx.translate(-330,-340);
   ctx.lineCap='round';ctx.lineJoin='round';
   for(var i=0;i<BRANCHES.length;i++)branch(ctx,BRANCHES[i],t);
   LEAF_BACK.forEach(L=>leaf(ctx,L,t,false));
   FRUIT_BACK.forEach(F=>fruit(ctx,F,t));
   // Only a few local leaves are put in front of the first fruit row; they are not
   // randomized, so the oranges remain visible at the measured positions.
   LEAF_FRONT.slice(0,23).forEach(L=>leaf(ctx,L,t,true));
   FRUIT_FRONT.forEach(F=>fruit(ctx,F,t));
   LEAF_FRONT.slice(23).forEach(L=>leaf(ctx,L,t,true));
   // sparse twig tips show near/far profile, without creating sky lines
   ctx.restore();
 }
 root.HejiCitrusLocalWind={point:function(t,kind,index){if(!Number.isFinite(t)||t<T0||t>=T1)return null;if(kind==='leaf'){var L=LEAF_FRONT[index||0],f=windField(L[0],L[1],t),a=rad(L[4])+.059*Math.sin((t-T0)*5.7+L[6]*.37);return {pivot:[L[0]+f[0],L[1]+f[1]],tip:[L[0]+f[0]+.85*L[2]*Math.cos(a),L[1]+f[1]+.85*L[2]*Math.sin(a)],swing:a-rad(L[4])};}var F=FRUIT_FRONT[index||0],x=F[0],y=F[1],rx=F[2],ry=F[3],rot=F[4],seed=F[7],px=(rand(seed+33)-.5)*rx*.21+9,py=-ry*.88-24,fx=x+px*Math.cos(rot)-py*Math.sin(rot),fy=y+px*Math.sin(rot)+py*Math.cos(rot),f=windField(fx,fy,t),a=.045*Math.sin((t-T0)*4.8+fy*.008-.66);return {pivot:[fx+f[0],fy+f[1]],center:[fx+f[0]-px*Math.cos(rot+a)+py*Math.sin(rot+a),fy+f[1]-px*Math.sin(rot+a)-py*Math.cos(rot+a)],swing:a};}};
 root.HejiCitrusS09V3={draw:draw,range:[T0,T1],fruitCount:FRUIT_BACK.length+FRUIT_FRONT.length,leafCount:LEAF_BACK.length+LEAF_FRONT.length};
})(typeof window!=='undefined'?window:globalThis);
