(function(root){'use strict';const H=root.Heji;if(!H)return;
const START=140.346,END=141.313;
// Eight manually measured real source anchors. Coordinates are full 1280x720,
// source aperture x160..1120. Each actor: head cx,cy,rx,ry; shoulders, elbows,
// wrists L/R; waist, hips, knees, shoes L/R; yaw. Full limbs independent.
const F=[
[140.346,
[538,252,16,22,504,289,570,289,505,328,578,326,530,338,575,332,540,373,527,391,557,391,522,447,560,450,522,502,568,507,0],
[437,282,13,18,423,310,449,309,413,349,454,347,401,377,454,380,434,365,425,387,443,386,419,430,436,437,424,473,434,475,-.18],
[857,278,15,21,837,310,874,314,817,335,868,337,785,346,867,347,851,369,839,391,865,388,832,436,872,435,836,493,882,499,-.95],
[412,1156,365,466,508,502,566,1130,70,268,870,555,824,558,224,696,515,475]],
[140.479,
[523,263,16,22,490,295,560,294,491,339,566,333,520,348,565,339,528,381,514,399,547,400,511,458,550,457,512,513,561,514,-.12],
[421,286,13,18,408,312,434,312,399,350,447,349,382,389,461,387,421,372,410,391,430,390,405,438,416,442,403,479,408,480,-.15],
[835,286,15,21,816,318,855,317,791,343,856,352,738,362,859,364,829,379,811,401,847,400,803,440,846,443,803,493,862,504,-.89],
[397,1140,371,471,507,507,566,1123,73,250,859,551,817,557,272,697,473,478]],
[140.613,
[513,274,15,21,483,304,547,303,484,354,562,344,504,361,557,346,521,391,507,410,546,410,504,461,549,462,505,519,553,521,-.10],
[408,295,13,18,395,321,425,320,382,357,440,356,373,394,451,390,407,382,390,404,411,403,389,454,403,457,394,485,404,486,-.02],
[807,299,15,20,789,328,824,328,772,359,826,354,747,379,823,368,799,389,783,409,809,408,777,449,808,459,775,500,832,492,-.70],
[374,1124,378,477,507,519,563,1110,74,229,853,550,808,557,321,695,477,485]],
[140.746,
[502,285,15,20,473,316,541,315,475,367,551,357,485,374,543,360,513,400,495,415,540,416,498,469,546,472,497,525,548,525,-.19],
[394,307,13,18,380,333,415,331,372,373,428,370,368,403,428,397,395,393,386,411,407,411,380,457,403,460,379,491,412,493,0],
[785,305,15,20,765,333,803,335,745,365,805,369,726,338,790,381,776,396,763,416,790,417,761,457,787,460,768,504,805,500,-.50],
[351,1105,386,487,508,530,564,1098,73,209,847,549,800,554,370,694,479,486]],
[140.879,
[492,296,15,20,466,325,528,325,464,379,547,369,470,380,519,369,505,408,486,425,531,425,485,478,535,478,483,529,541,528,-.38],
[380,315,13,18,365,339,400,339,362,381,408,379,363,414,404,408,381,403,370,418,392,416,364,459,396,461,366,497,408,500,.06],
[760,305,15,20,737,335,788,335,716,350,801,356,700,347,814,374,756,396,745,418,769,420,740,469,768,471,747,505,772,508,-.30],
[330,1082,394,493,509,538,562,1076,74,191,838,550,798,552,419,692,484,489]],
[141.013,
[486,304,14,20,462,333,524,331,450,381,535,372,461,386,510,378,498,416,480,432,516,431,479,481,525,459,473,530,526,499,-.46],
[368,325,12,18,353,349,391,348,349,391,402,388,349,428,395,428,368,408,356,423,379,423,349,474,389,472,350,504,398,503,.08],
[738,312,14,19,710,342,764,341,691,356,785,357,681,373,810,383,735,400,724,421,746,421,724,476,745,476,722,507,745,510,-.18],
[309,1054,401,500,507,543,556,1058,76,173,829,548,793,551,466,689,489,496]],
[141.146,
[478,310,14,20,453,341,518,338,447,389,529,378,453,388,501,383,490,422,470,435,508,435,469,482,516,484,466,532,519,534,-.58],
[360,333,12,17,345,355,387,353,342,395,400,392,340,433,396,431,361,414,348,430,378,429,343,478,379,480,334,512,383,513,.05],
[716,323,14,19,691,352,744,351,684,379,756,382,697,397,772,395,716,405,705,429,727,429,706,478,727,479,700,513,731,514,-.05],
[289,1021,405,506,508,547,552,1041,78,157,820,549,787,553,500,687,498,490]],
[141.279,
[473,310,14,20,449,342,513,341,445,385,521,376,452,378,503,374,483,421,465,431,506,430,456,469,509,483,457,516,510,535,-.58],
[352,333,12,17,337,356,377,356,330,393,397,392,330,433,401,431,353,414,342,430,369,429,339,475,373,476,330,511,370,511,.05],
[700,329,14,19,681,356,723,355,681,383,729,381,706,390,723,395,701,406,690,430,714,430,684,476,720,477,686,513,718,513,0],
[269,992,405,508,508,548,550,1028,78,140,811,549,779,554,525,685,510,491]]
];
// camera anchor: window left/right/sill, stage top rear L/R & front L/R,
// stage right edge, fascia height, left plant x, right chair x & seat,
// table x & top, foreground seat x & y / leg top L/R.
const mix=(a,b,u)=>a+(b-a)*u;
function sample(t){
 let i=0;while(i<F.length-2&&t>F[i+1][0])i++;
 const a=F[i],b=F[i+1],u=Math.max(0,Math.min(1,(t-a[0])/(b[0]-a[0])));
 return {man:a[1].map((v,j)=>mix(v,b[1][j],u)),left:a[2].map((v,j)=>mix(v,b[2][j],u)),right:a[3].map((v,j)=>mix(v,b[3][j],u)),room:a[4].map((v,j)=>mix(v,b[4][j],u))};
}
function poly(c,v,fill,stroke,w=1){c.beginPath();c.moveTo(v[0],v[1]);for(let i=2;i<v.length;i+=2)c.lineTo(v[i],v[i+1]);c.closePath();if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke();}}
function line(c,v,col,w=1){c.beginPath();c.moveTo(v[0],v[1]);for(let i=2;i<v.length;i+=2)c.lineTo(v[i],v[i+1]);c.strokeStyle=col;c.lineCap='round';c.lineJoin='round';c.lineWidth=w;c.stroke();}
function ell(c,x,y,rx,ry,col,rot=0,stroke=null,w=1){c.beginPath();c.ellipse(x,y,Math.max(.2,rx),Math.max(.2,ry),rot,0,Math.PI*2);if(col){c.fillStyle=col;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke();}}
function grad(c,x,y,X,Y,colors){let g=c.createLinearGradient(x,y,X,Y);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;}
function curve(c,points,color,w){c.beginPath();c.moveTo(points[0],points[1]);for(let i=2;i<points.length;i+=4)c.quadraticCurveTo(points[i],points[i+1],points[i+2],points[i+3]);c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.stroke();}
function tube(c,points,widths,color){
 const normals=points.map((p,i)=>{
   let a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],len=Math.max(.1,Math.hypot(dx,dy));
   return [-dy/len,dx/len];
 });
 const a=points.flatMap((p,i)=>[p[0]+normals[i][0]*widths[i]/2,p[1]+normals[i][1]*widths[i]/2]);
 const b=points.map((p,i)=>[p[0]-normals[i][0]*widths[i]/2,p[1]-normals[i][1]*widths[i]/2]).reverse().flat();
 poly(c,a.concat(b),color);for(let i=1;i<points.length-1;i++)ell(c,points[i][0],points[i][1],widths[i]/2,widths[i]/2,color);
}
function panes(c,k){
 const [L,R,S]=k.room,W=R-L,sc=W/744,y=Y=>Y+S-365,X=u=>L+W*u;
 // Warm masonry, broad side piers, and source window aperture clipped to the
 // measured silhouette. No image assets: illuminated panes and tracery vectors.
 c.fillStyle=grad(c,160,0,790,0,['#181316','#493025','#6f4530','#291c19']);c.fillRect(160,3,960,S+100);
 c.fillStyle=grad(c,L-190,0,L,0,['#271b18','#432820','#754735','#32281e']);c.fillRect(L-200,3,200,S+12);
 c.fillStyle=grad(c,R,0,R+130,0,['#3a2a22','#603d2f','#211a17']);c.fillRect(R,3,160,S+100);
 c.save();
 try{
   c.beginPath();c.moveTo(L,S);c.lineTo(L,y(65));c.quadraticCurveTo(L+17*sc,y(-6),L+83*sc,y(-68));c.lineTo(R-90*sc,y(-68));c.quadraticCurveTo(R-18*sc,y(-18),R,y(62));c.lineTo(R,S);c.closePath();c.clip();
   c.fillStyle=grad(c,0,y(0),0,S,['#fffef2','#fdf5dc','#f1d4d6','#d7c1ce','#777e87','#46535b']);c.fillRect(L,y(-70),W,S-y(-70)+4);
   // Distant buildings and horizontal iron bars behind lower glazing. Vary
   // elevations by measured scene family, but all remain visibly behind glass.
   poly(c,[L,y(289),X(.10),y(272),X(.24),y(276),X(.35),y(258),X(.46),y(268),X(.56),y(271),X(.69),y(251),X(.76),y(249),X(.84),y(252),X(.91),y(243),R,y(248),R,S,L,S],'#697178');
   poly(c,[L,y(303),X(.13),y(286),X(.25),y(295),X(.42),y(278),X(.53),y(290),X(.71),y(266),X(.86),y(270),R,y(265),R,S,L,S],'#63717b');
   for(let yy=y(95);yy<S;yy+=Math.max(6,10*sc))line(c,[L,yy,R,yy+2*sc],'#735f6c70',1.05*sc);
   for(let yy=y(263);yy<S;yy+=10.5*sc)line(c,[L,yy,R,yy+2],'#30393fa0',2*sc);
   for(let i=0;i<35;i++)line(c,[X(i/35),y(265),X(i/35),S],'#4c505597',1.05*sc);
   const strong='#54332f',edge='#8c6256',dark='#362627';
   const beam=(x,from,to,w)=>{line(c,[x,from,x,to],strong,w*sc);line(c,[x+w*sc*.25,from,x+w*sc*.25,to],edge,Math.max(.8,w*sc*.13));};
   // left and right square top groups, broad gothic middle sections
   for(const u of [.045,.115,.187,.255,.337,.405,.471,.538,.602,.682,.775,.867,.948]){
     const top=u<.27?y(36):u>.68?y(0):y(101);beam(X(u),top,S,6.5);
   }
   for(const u of [.005,.296,.612,.684,.985])beam(X(u),y(-30),S,18);
   line(c,[X(.01),y(37),X(.282),y(32)],strong,7*sc);
   line(c,[X(.01),y(174),X(.282),y(167)],strong,14*sc);
   line(c,[X(.682),y(150),X(.976),y(143)],strong,15*sc);
   // Gothic cusp and diamond bands: authentic dark, pronounced traceries.
   function archSpan(x0,x1,yy,hh){
     const m=(x0+x1)/2;
     curve(c,[x0,yy+hh,x0+1,yy+hh*.48,m,yy,m+(x1-m)*.9,yy+hh*.45,x1,yy+hh],dark,10*sc);
     curve(c,[x0+2,yy+hh*.85,x0+(m-x0)*.45,yy+hh*.34,m,yy+4,m+(x1-m)*.45,yy+hh*.34,x1-2,yy+hh*.85],edge,2*sc);
   }
   for(let i=0;i<4;i++)archSpan(X(.01+i*.068),X(.01+(i+1)*.068),y(174),45*sc);
   for(let i=0;i<3;i++)archSpan(X(.685+i*.096),X(.685+(i+1)*.096),y(151),56*sc);
   // Lower section of the tall arched top: rhombic cusps with connected nodes.
   const diamond=(cx,cy,rx,ry)=>{
       curve(c,[cx,cy-ry,cx-rx*.22,cy-ry*.48,cx-rx,cy,cx-rx*.2,cy+ry*.52,cx,cy+ry,cx+rx*.19,cy+ry*.52,cx+rx,cy,cx+rx*.2,cy-ry*.47,cx,cy-ry],strong,9*sc);
   };
   for(let i=0;i<6;i++){let cx=X(.025+i*.049);diamond(cx,y(12),20*sc,35*sc);if(i<4)diamond(cx,y(75),20*sc,30*sc);}
   for(let i=0;i<5;i++){let cx=X(.305+i*.071);diamond(cx,y(16),28*sc,39*sc);diamond(cx+19*sc,y(80),28*sc,36*sc);}
   for(let i=0;i<5;i++){let cx=X(.67+i*.071);diamond(cx,y(2),28*sc,32*sc);if(i>2)diamond(cx,y(78),24*sc,33*sc);}
   for(let i=0;i<4;i++)archSpan(X(.305+i*.076),X(.305+(i+1)*.076),y(95),43*sc);
   line(c,[L,S-13,R,S-13],dark,14*sc);line(c,[L,S-24,R,S-24],edge,5*sc);
 }finally{c.restore();}
 // Present the lower pale plaster wall, distinct sill and floor not a pink grid.
 c.fillStyle=grad(c,0,S,0,540,['#8d7e70','#beb4a9','#898175']);c.fillRect(160,S,960,165);
 line(c,[160,S,L,S,R,S,1120,S], '#4a3b32',14);
 line(c,[160,S+2,1120,S+2],'#a28f7d45',3);
 for(let i=0;i<9;i++){const x=165+i*145;line(c,[x,S+11,x+5,S+132],'#92867850',1.1);}
}
function plant(c,x,y,scale,dim=false){
 const ground=y+98*scale;line(c,[x,ground,x+7*scale,y+6*scale,x+5*scale,y-55*scale],dim?'#3c4932':'#51613f',3*scale);
 const leaves=[[-39,-13,-76,-46],[-55,9,-92,-1],[-28,-32,-54,-79],[4,-52,10,-100],[24,-30,60,-58],[38,8,79,-3],[26,30,66,23]];
 leaves.forEach(([a,b,d,e],i)=>{let cx=x+5*scale,cy=y+(i%3)*8*scale;let tx=x+d*scale,ty=y+e*scale;c.beginPath();c.moveTo(cx,cy);c.quadraticCurveTo(x+a*scale,y+(b-21)*scale,tx,ty);c.quadraticCurveTo(x+(a-6)*scale,y+(b+4)*scale,cx,cy);c.fillStyle=grad(c,cx,cy,tx,ty,dim?['#495437','#212d22']:['#72a149','#304c26']);c.fill();line(c,[cx,cy,tx,ty],dim?'#66724a50':'#92b65c70',.9*scale);});
 ell(c,x+2,ground,15*scale,5*scale,'#38271a');poly(c,[x-13*scale,ground-3*scale,x+14*scale,ground-3*scale,x+9*scale,ground+16*scale,x-8*scale,ground+16*scale],dim?'#aa927c':'#574635');
}
function stage(c,k){
 const r=k.room,[L,R,S,rl,rr,fl,fr,right,fascia]=r;
 c.fillStyle=grad(c,160,550,1120,720,['#9e7555','#bb8f68','#5c493d','#b6a894']);c.fillRect(160,540,960,180);
 // Window sunlight lands on floor in warm patches before the stage.
 for(let i=0;i<9;i++){let x=170+i*145;poly(c,[x,577,x+90,577,x-60,720,x-168,720],i%3===0?'#e8be86a0':'#d7a67868');}
 const xF=right,xR=Math.min(1120,right-50),baseL=fl+fascia,baseR=fr+fascia;
 poly(c,[160,fl,xF,fr,xF-3,baseR,160,baseL],grad(c,160,fl,xF,baseR,['#b58d65','#b89a79','#927458','#b79876']));
 for(let i=0;i<35;i++){let x=165+i*(xF-165)/35,fy=mix(fl,fr,(x-160)/(xF-160)),by=fy+fascia;line(c,[x,by-9,x+2,by-2,x+7,by+1],i%4?'#6b4c3b50':'#5a382d9c',i%3?1.7:3);if(i%4===0)line(c,[x,by-21,x+6,fy+15],'#f3d8ad38',1.4);}
 c.save();try{
   poly(c,[160,rl,xR,rr,xF,fr,160,fl],grad(c,160,rl,1120,fr,['#fffae3','#f5e6dd','#fdedef','#fff8ef']));
   c.beginPath();c.moveTo(160,rl);c.lineTo(xR,rr);c.lineTo(xF,fr);c.lineTo(160,fl);c.closePath();c.clip();
   const count=15;
   for(let i=0;i<count;i++){let x=145+i*74,px=x-43+(R-L-720)*.07;const y1=mix(rl,rr,(x-160)/(xR-160)),y2=mix(fl,fr,(px-160)/(xF-160));poly(c,[x,y1-4,x+19,y1-4,px+27,y2+5,px,y2+5],'#a2717394');}
   for(let i=0;i<12;i++){let x=160+i*86;line(c,[x,rl+(rr-rl)*(x-160)/(xR-160),x-26,fl+(fr-fl)*(x-186)/(xF-160)],'#fffbea69',1.3);}
 }finally{c.restore();}
 line(c,[160,fl,xF,fr], '#fff5d7b0',2);
}
function shadow(c,a){
 const ax=a[26],ay=a[27],bx=a[28],by=a[29]; // ankle positions
 poly(c,[ax-6,ay-1,bx+7,by-2,bx-26,by+8,ax-76,ay+12],'#74504d50');
}
function head(c,a,male,longHair){
 let [x,y,rx,ry,yaw]=a;const dir=yaw*rx*.6;
 const skin=grad(c,x-rx,y-4,x+rx,y+ry,['#eab69b','#d49473','#a9654e']),hair=male?grad(c,x-rx,y-ry,x+rx,y+ry*.5,['#5b3425','#483128','#251c1e']):grad(c,x-rx,y-ry,x+rx*1.5,y+ry*2.4,['#f6df9c','#c69e61','#a67a47','#715039']);
 if(!male){
   const long=longHair?ry*3.0:ry*1.48,trail=longHair?Math.max(0,-yaw)*rx*.95:0;
   poly(c,[x-rx*.9,y-ry*.8,x-rx*.7,y-ry*1.05,x+rx*.35,y-ry*1.1,x+rx*.93,y-ry*.65,x+rx*1.1+trail,y+long*.66,x+rx*.6+trail,y+long*.91,x-rx*.45,y+long*.8,x-rx*.98,y+ry*.4],hair);
   for(let i=0;i<5;i++)curve(c,[x+rx*(i*.23-.35),y-ry*.85,x+rx*.75+trail*i/5,y+ry*.6,x+rx*.55+trail,y+long*.76],i%2?'#f2d09460':'#8d67444b',1.1);
 }
 ell(c,x,y,rx,ry,skin,yaw*.08);
 if(male){
   poly(c,[x-rx*.99,y-ry*.18,x-rx*.94,y-ry*.78,x-rx*.44,y-ry*1.11,x+rx*.27,y-ry*1.12,x+rx*.84,y-ry*.85,x+rx*1.04,y-ry*.55,x+rx*.93,y-ry*.05,x+rx*.56,y-ry*.6,x-rx*.58,y-ry*.56],hair);
   curve(c,[x-rx*.75,y-ry*.77,x-rx*.14,y-ry*1.07,x+rx*.7,y-ry*.77],'#b07a4e63',1.7);
 }else{
   poly(c,[x-rx*.99,y+ry*.05,x-rx*.98,y-ry*.63,x-rx*.58,y-ry*1.12,x+rx*.23,y-ry*1.07,x+rx*.92,y-ry*.65,x+rx*.99,y+ry*.38,x+rx*.6,y-ry*.29,x+rx*.15,y-ry*.72,x-rx*.6,y-ry*.46],hair);
 }
 const ey=y-ry*.09;
 if(yaw>-.5)ell(c,x-rx*.37+dir,ey,1.8,1.1,'#4a392e');
 ell(c,x+rx*.36+dir,ey,1.9,1.1,'#49332e');
 line(c,[x+dir,ey+2,x+dir-rx*.14,y+ry*.25,x+dir+rx*.11,y+ry*.29],'#a66b56',1.0);
 ell(c,x+dir,y+ry*.53,rx*(male?.26:.24),male?1.8:1.4,'#8f524a');
 line(c,[x-rx*.27+dir,y+ry*.72,x+rx*.19+dir,y+ry*.75],'#c88a70',1);
}
function actor(c,a,which){
 const male=which===0,right=which===2;
 const [x,y,rx,ry,lx,ly,rrx,rry,lex,ley,rex,rey,lhx,lhy,rhx,rhy,wx,wy,hlx,hly,hrx,hry,klx,kly,krx,kry,alx,aly,arx,ary,yaw]=a;
 const s=ry/22,skin=grad(c,x-rx,y,x+rx,y+ry,['#deb08f','#b97658','#92563d']);
 let pants=male?grad(c,hlx,hly,hrx+7,hry+18,['#f4f1e8','#ddd8c8','#b4a998']):right?grad(c,hlx,hly,hrx,hry+20,['#4d2e2b','#6a4536','#372b28']):grad(c,hlx,hly,hrx,hry+18,['#202020','#333030','#151515']);
 const collar='#f1e5cd',jacket=male?grad(c,lx,ly,rrx,rry+20,['#262628','#19191b','#303237']):'#171719';
 const shoe=male?'#512e24':'#6c2f28';
 // Slightly different width at each joint creates continuous clothed silhouettes
 // (not independently floating limb strokes).
 const leg=(h,k,z,side)=>{
   if(male){tube(c,[h,k,z],[24*s,19*s,13*s],pants);line(c,[h[0]-3*s,h[1]+2,k[0]-3*s,k[1],z[0]-2*s,z[1]-4],'#fffdf17c',1.6*s);}
   else{
     let cut=[mix(k[0],z[0],.61),mix(k[1],z[1],.61)];
     tube(c,[h,k,cut],[17*s,13*s,10*s],pants);
     tube(c,[cut,z],[9*s,6*s],skin);
   }
   const shoeLen=male?12*s:7*s,footY=z[1]+2;
   ell(c,z[0]+(side?2:-3)*s,footY,shoeLen,Math.max(2.5,4*s),shoe,side?.05:-.06);
   if(!male)line(c,[z[0]+4*s,footY-1,z[0]+3*s,footY+6*s],'#6b302a',2*s);
 };
 // Far leg then near leg, hips under top/cropped jacket hems.
 leg([hrx,hry],[krx,kry],[arx,ary],true);leg([hlx,hly],[klx,kly],[alx,aly],false);
 const arm=(sh,el,ha,side)=>{
   if(male){
      const cuff=[mix(el[0],ha[0],.83),mix(el[1],ha[1],.83)];
      tube(c,[sh,el,cuff],[19*s,15*s,11*s],jacket);
      tube(c,[cuff,ha],[9*s,8*s],skin);
      line(c,[cuff[0]-2*s,cuff[1],ha[0]-2*s,ha[1]],'#d8c4ae60',1.1*s);
   }else if(right){
      const cuff=[mix(el[0],ha[0],.34),mix(el[1],ha[1],.34)];
      tube(c,[sh,el,cuff],[13*s,11*s,8*s],jacket);tube(c,[cuff,ha],[8*s,6*s],skin);
   }else tube(c,[sh,el,ha],[11*s,8*s,6*s],skin);
   ell(c,ha[0],ha[1],(male?4.8:3.6)*s,(male?6.1:5.1)*s,skin,Math.atan2(ha[0]-el[0],el[1]-ha[1]));
 };
 // Far arm before torso, near arm after; the right dancer traverses a turn from
 // left profile to mostly frontal, with far upper arm correctly hidden.
 if(right&&yaw<-.45)arm([rrx,rry],[rex,rey],[rhx,rhy],true);
 else arm([lx,ly],[lex,ley],[lhx,lhy],false);
 if(male){
    const mid=(lx+rrx)/2,collarY=(ly+rry)/2;
    poly(c,[lx-5*s,ly,rrx+5*s,rry,wx+23*s,wy,hrx+7*s,hry+12*s,hlx-10*s,hly+13*s,wx-24*s,wy],jacket);
    poly(c,[mid-13*s,collarY-5*s,mid+13*s,collarY-5*s,wx+11*s,wy+26*s,wx-11*s,wy+25*s],'#a39a8a');
    for(let i=0;i<5;i++)line(c,[mid-8*s+i*4*s,collarY+13*s,wx-7*s+i*3.5*s,wy+20*s],i%2?'#eae0c8':'#675f55',1.5*s);
    // jacket open front, two defined lapels and side seams
    poly(c,[lx-5*s,ly,mid-12*s,collarY-6*s,mid-8*s,collarY+16*s,wx-7*s,wy+22*s,hlx-9*s,hly+13*s,lx-7*s,ly+50*s],grad(c,lx,ly,mid,wy,['#28282a','#141519','#21232a']));
    poly(c,[mid+12*s,collarY-6*s,rrx+5*s,rry,rrx+5*s,rry+47*s,hrx+10*s,hry+13*s,wx+10*s,wy+24*s,mid+8*s,collarY+15*s],grad(c,mid,ly,rrx,wy,['#232327','#353337','#1e1e22']));
    line(c,[mid-12*s,collarY-6*s,mid-21*s,collarY+18*s,wx-8*s,wy+7*s],'#4e4d4c',1.2*s);
    line(c,[mid+12*s,collarY-6*s,mid+18*s,collarY+17*s,wx+9*s,wy+8*s],'#45474a',1.3*s);
    ell(c,wx+18*s,wy+7*s,2.2*s,2.1*s,'#9e8f78');
    line(c,[rrx-10*s,rry+16*s,rrx-3*s,rry+15*s],'#ad9a7e45',1.6*s);
 }else{
    // Off-shoulder right top with exposed shoulder line; left tank is sleeveless.
    if(right){
      tube(c,[[lx,ly],[x,(ly+rry)/2-3],[rrx,rry]],[11*s,13*s,11*s],skin);
      poly(c,[lx-3*s,ly+7*s,rrx+3*s,rry+7*s,wx+14*s,wy-2*s,hrx+10*s,hry-1*s,hlx-8*s,hly,wx-14*s,wy],jacket);
    }else{
      poly(c,[lx+3*s,ly,x-8*s,ly-5*s,x+8*s,rry-5*s,rrx-3*s,rry,wx+12*s,wy-2*s,hrx+8*s,hry,hlx-8*s,hly,wx-13*s,wy],jacket);
      ell(c,wx-5*s,wy+3*s,2.8*s,2*s,'#b38c63');
    }
 }
 if(right&&yaw<-.45)arm([lx,ly],[lex,ley],[lhx,lhy],false);else arm([rrx,rry],[rex,rey],[rhx,rhy],true);
 // Actual neck and collar connect head to shoulders, no floating silhouette.
 poly(c,[x-rx*.42,y+ry*.68,x+rx*.43,y+ry*.68,x+rx*.61,(ly+rry)/2+2,x-rx*.58,(ly+rry)/2+2],skin);
 if(male){poly(c,[x-rx*.74,ly-6*s,x-rx*.25,ly+6*s,x+rx*.03,ly+2*s,x+rx*.34,ly+6*s,x+rx*.72,ly-6*s,x+rx*.42,y+ry*.74,x-rx*.41,y+ry*.74],collar);}
 head(c,[x,y,rx,ry,yaw],male,right);
}
function mic(c,m){
 const x=m[0]+2,y=m[1]+m[3]+10,topY=y-6,bottom=Math.max(m[27],m[29])+12,foot=x-3;
 ell(c,foot,bottom,22,3,'#6e514c77');
 line(c,[x,topY,foot,bottom],'#5b5951',4.0);
 line(c,[x-.85,topY,foot-.9,bottom],'#e9d9bf',1.7);
 ell(c,x,topY-2,5,9,'#7b786e',.08);ell(c,x-1,topY-4,2.1,6,'#d4c7b1',.08);
}
function tableChair(c,cx,sy,tx,ty,scale,foreground=false,legL=null,legR=null){
 const rw=scale*(foreground?91:76),rh=scale*16;
 // Table behind chair and its white cloth, reaching beyond source aperture.
 ell(c,tx,ty,rw+13*scale,rh+3*scale,grad(c,tx-rw,ty,tx+rw,ty,['#dfd0cf','#fff7f2','#d5c9c4']));
 poly(c,[tx-rw,ty,tx+rw,ty,tx+rw+19*scale,720,tx-rw-16*scale,720],grad(c,tx-rw,ty,tx+rw+15,720,['#eee7e6','#c5c0c8','#f6eeed','#d2c4c4']));
 for(let i=0;i<10;i++){let xx=tx-rw+i*rw*.22;const w=5*scale;poly(c,[xx,ty+5,xx+w,ty+4,xx+w+8*scale,720,xx-3*scale,720],i%2?'#aca9b52d':'#fef9ef54');}
 const rSeat=scale*(foreground?70:55),seatTop=sy-3*scale;
 // Upside-down dark wood chair: four legs reach independently upward from
 // rounded seat, stretcher rings, and downward-facing curved backrest.
 const topL=legL??sy-130*scale,topR=legR??sy-135*scale;
 const feet=[[cx-rSeat*.96,sy,cx-rSeat*1.16,topL],[cx-rSeat*.40,sy-6*scale,cx-rSeat*.45,topL-3*scale],[cx+rSeat*.39,sy-5*scale,cx+rSeat*.48,topR+2*scale],[cx+rSeat*.89,sy-1,cx+rSeat*1.31,topR]];
 for(let i=0;i<feet.length;i++){const [a,b,x,y]=feet[i];curve(c,[a,b,a+(x-a)*.47,b+(y-b)*.60,x,y], i===1?'#6b3d2e':'#482b24', (i===0||i===3?9:6)*scale);curve(c,[a-2*scale,b,a-1.8*scale+(x-a)*.47,b+(y-b)*.60,x-1.5*scale,y], '#a67755',1.9*scale);ell(c,x,y,3.9*scale,2.5*scale,'#9c7358');}
 ell(c,cx,sy-23*scale,rSeat*.93,10*scale,null,0,'#6d4230',5*scale);
 ell(c,cx,seatTop,rSeat,15*scale,'#34251f',0,'#714937',4*scale);
 ell(c,cx,seatTop-2,rSeat*.89,11*scale,grad(c,cx-rSeat,seatTop,cx+rSeat,seatTop,['#80654f','#b49a82','#7b5744']));
 ell(c,cx,seatTop+10*scale,rSeat,12*scale,null,0,'#422b24',5*scale);
 // Inverted bent backrest descends beside the table. Visible in the actual
 // source especially toward the right chair; near rim clips at bottom.
 let bx=cx+rSeat*.9;
 curve(c,[bx,sy+1,bx-3*scale,sy+76*scale,bx+19*scale,sy+128*scale,bx+39*scale,sy+145*scale,bx+47*scale,sy+124*scale,bx+42*scale,sy+53*scale,bx+12*scale,sy], '#483128',7*scale);
 curve(c,[bx+2*scale,sy+3,bx+1*scale,sy+76*scale,bx+22*scale,sy+128*scale,bx+39*scale,sy+143*scale,bx+44*scale,sy+124*scale,bx+40*scale,sy+54*scale,bx+15*scale,sy], '#b8845b',1.6*scale);
}
function paint(c,t){
 const k=sample(t),r=k.room;
 c.save();try{
   c.setTransform(1,0,0,1,0,0);c.fillStyle='#080809';c.fillRect(0,0,1280,720);
   c.beginPath();c.rect(160,3,960,714);c.clip();
   panes(c,k);
   plant(c,r[9],r[2]-7,1.02,false);plant(c,r[1]+72,r[2]+13,.97,true);
   stage(c,k);
   shadow(c,k.left);shadow(c,k.man);shadow(c,k.right);
   actor(c,k.left,1);actor(c,k.right,2);actor(c,k.man,0);mic(c,k.man);
   const s=(r[1]-r[0])/744;
   tableChair(c,r[10],r[11],r[12],r[13],1.0*s,false);
   tableChair(c,r[14],r[15],r[14],r[15]+19,1.25,true,r[16],r[17]);
 }finally{c.restore();}
}
let layer=null,lc=null,fault=null,lastDraw=null;
function draw(ctx,t){
 if(H.shot95SourceOff||fault||!Number.isFinite(t)||t<START||t>=END)return false;
 try{
   if(!layer){layer=typeof root.OffscreenCanvas==='function'?new root.OffscreenCanvas(1280,720):root.document.createElement('canvas');layer.width=1280;layer.height=720;lc=layer.getContext('2d');if(!lc)throw Error('shot95 layer unavailable');}
   paint(lc,t);
   ctx.save();try{ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.drawImage(layer,0,0,1280,720);}finally{ctx.restore();}
   lastDraw=t;return true;
 }catch(e){fault=String(e?.message||e);layer=null;lc=null;return false;}
}
H.shot95SourceStage={sample,draw,status:()=>({fault,lastDraw,active:!fault&&!H.shot95SourceOff}),start:START,end:END};
})(typeof window!=='undefined'?window:globalThis);
