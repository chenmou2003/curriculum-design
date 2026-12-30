/* #118 full-scene source candidate; ten real source anchors incl complete foreground wipe. Keeps prior module untouched. */
(function(root){'use strict';const H=root.Heji;if(!H)return;const F=[{"t":180.879,"r":[599,148,37,51,581,198,635,197,561,306,629,319,574,374,613,371,574,432,641,434,551,275,631,263,561,314,625,292],"w":[270,149,36,50,251,195,300,191,260,282,304,288,281,352,288,354,282,435,296,437,242,255,322,264,248,296,347,286],"w2":[647,181,27,45,635,220,673,226,637,306,677,313,642,359,678,353,641,403,678,400,637,267,678,260,635,294,679,282],"mic":[650,185,437],"window":504,"wall":284,"stage":[444,393],"poles":[195,-70,1,0],"urn":[-150,50,210,410,0],"chair":658,"fg":[-200,50,1,1,0],"arm":[-200,420,1,0]},{"t":181.146,"r":[605,147,38,51,581,202,639,199,575,315,650,321,609,353,639,369,607,429,649,433,560,270,638,256,558,295,644,275],"w":[273,137,39,55,253,184,306,187,256,276,305,281,252,354,294,357,240,432,300,432,245,220,344,228,240,217,380,221],"w2":[641,164,32,47,631,207,674,211,635,295,677,301,643,348,668,349,641,397,673,402,634,250,689,248,636,274,708,246],"mic":[663,179,434],"window":497,"wall":280,"stage":[450,392],"poles":[211,337,1,1],"urn":[-140,50,220,420,0],"chair":694,"fg":[-200,50,1,1,0],"arm":[-200,420,1,0]},{"t":181.413,"r":[606,147,39,51,582,201,642,199,589,321,664,325,607,376,646,383,607,439,647,438,584,265,660,247,579,296,682,266],"w":[264,142,36,52,245,187,298,188,246,282,299,287,249,359,286,358,229,450,295,448,217,221,330,234,205,206,371,229],"w2":[637,170,30,44,624,209,670,218,633,296,670,307,644,356,668,361,642,410,668,414,620,272,676,264,613,297,682,264],"mic":[667,183,442],"window":477,"wall":284,"stage":[454,401],"poles":[345,499,1,1],"urn":[-120,50,230,430,0],"chair":738,"fg":[-200,50,1,1,0],"arm":[115,344,36,0.7]},{"t":181.679,"r":[608,140,39,56,582,197,648,194,593,309,659,317,602,372,648,369,604,437,647,442,616,240,708,225,650,208,726,210],"w":[243,146,38,52,222,193,278,193,225,280,281,288,225,356,289,358,224,463,295,457,210,235,327,231,187,202,366,213],"w2":[639,178,26,42,625,214,668,214,628,297,665,308,647,358,658,363,650,402,671,408,593,251,668,263,575,301,666,279],"mic":[665,184,443],"window":459,"wall":286,"stage":[469,401],"poles":[507,687,1,1],"urn":[-110,52,241,432,0],"chair":780,"fg":[-150,50,1,1,0],"arm":[135,386,72,1]},{"t":181.946,"r":[615,153,40,53,587,206,656,202,590,324,665,332,609,383,648,386,614,452,651,451,628,251,678,220,647,225,687,192],"w":[239,153,44,53,223,206,281,205,231,299,293,302,244,370,285,379,240,457,296,453,217,255,328,233,208,246,365,222],"w2":[643,188,27,37,633,225,676,224,632,308,677,311,648,366,666,367,651,409,676,411,593,268,680,267,576,312,695,276],"mic":[674,188,456],"window":446,"wall":303,"stage":[477,409],"poles":[730,910,1,0],"urn":[88,100,120,371,0.45],"chair":812,"fg":[-200,50,1,1,0],"arm":[265,413,175,1]},{"t":182.213,"r":[608,153,42,53,584,208,651,202,586,324,662,332,608,381,646,386,605,446,648,447,626,262,689,282,658,251,696,296],"w":[248,146,36,50,229,199,280,196,237,296,293,299,244,358,283,369,225,472,298,469,232,255,326,235,222,252,370,218],"w2":[639,183,28,41,624,226,672,227,633,309,674,315,644,367,674,371,653,412,677,411,618,271,683,268,607,304,694,276],"mic":[675,180,453],"window":431,"wall":293,"stage":[486,410],"poles":[840,1000,0,0],"urn":[163,62,159,419,1],"chair":820,"fg":[60,130,265,315,0.8],"arm":[224,495,70,0.5]},{"t":182.379,"r":[607,149,41,54,582,203,648,201,584,318,657,330,608,376,646,380,605,443,646,439,621,273,671,252,661,291,676,276],"w":[242,140,35,51,223,195,278,192,230,293,290,296,236,358,280,370,230,466,294,462,218,249,328,223,206,245,366,222],"w2":[639,176,30,41,624,218,669,218,631,304,671,303,644,362,671,369,651,405,673,407,616,266,681,266,608,303,686,276],"mic":[675,176,451],"window":422,"wall":278,"stage":[494,408],"poles":[860,1000,0,0],"urn":[192,42,173,427,1],"chair":820,"fg":[237,38,390,415,1],"arm":[639,387,65,0.45]},{"t":182.446,"r":[608,147,41,54,583,203,648,202,586,317,653,329,607,376,643,382,604,442,644,438,618,273,668,252,655,290,675,268],"w":[242,138,37,52,223,192,279,192,232,294,291,297,238,356,282,368,231,466,294,462,216,248,327,225,205,245,365,222],"w2":[638,175,31,42,622,219,670,218,630,303,672,304,643,362,672,369,650,408,673,409,616,266,680,266,606,303,687,276],"mic":[674,175,451],"window":416,"wall":278,"stage":[496,407],"poles":[860,1000,0,0],"urn":[227,31,195,437,1],"chair":820,"fg":[370,0,438,465,1],"arm":[213,390,62,0.5]},{"t":182.613,"r":[608,133,44,53,581,188,650,185,560,295,638,314,596,366,636,361,601,432,646,437,560,261,648,245,564,307,654,269],"w":[235,133,39,54,222,192,278,188,230,289,290,294,238,355,281,364,231,456,295,455,215,238,326,225,206,239,365,212],"w2":[637,175,30,41,621,212,669,214,632,299,670,302,644,357,667,362,653,400,673,404,614,262,676,257,604,301,687,268],"mic":[676,167,449],"window":408,"wall":289,"stage":[489,401],"poles":[860,1000,0,0],"urn":[284,17,192,435,1],"chair":845,"fg":[612,332,370,208,0.97],"arm":[238,378,75,1]},{"t":182.813,"r":[610,121,39,55,583,178,651,174,552,282,639,302,587,351,618,360,595,439,640,430,557,245,647,225,553,282,660,237],"w":[242,129,37,54,222,185,278,177,231,288,288,292,235,350,281,362,223,449,294,445,201,228,327,216,176,208,364,204],"w2":[636,159,29,43,622,204,668,203,635,289,668,295,645,346,666,352,652,399,670,399,617,257,672,248,607,294,681,263],"mic":[677,162,443],"window":400,"wall":284,"stage":[482,394],"poles":[860,1000,0,0],"urn":[374,0,213,475,1],"chair":900,"fg":[930,460,270,80,0],"arm":[-190,470,1,0]}];
const mix=(a,b,u)=>a+(b-a)*u;function blend(x,y,u){return Array.isArray(x)?x.map((v,i)=>blend(v,y[i],u)):mix(x,y,u)}
function sample(t){if(!Number.isFinite(t))return null;let i=0;while(i<F.length-2&&t>F[i+1].t)i++;let a=F[i],b=F[i+1],u=Math.max(0,Math.min(1,(t-a.t)/(b.t-a.t)));let o={};for(const k in a)o[k]=blend(a[k],b[k],u);return o}
function path(p,s=.12){let q=new Path2D();q.moveTo(...p[0]);for(let i=0;i<p.length;i++){let a=p[(i+p.length-1)%p.length],b=p[i],c=p[(i+1)%p.length],d=p[(i+2)%p.length];q.bezierCurveTo(b[0]+(c[0]-a[0])*s,b[1]+(c[1]-a[1])*s,c[0]-(d[0]-b[0])*s,c[1]-(d[1]-b[1])*s,c[0],c[1])}q.closePath();return q}
function fill(c,p,col,s=.12){c.fillStyle=col;c.fill(path(p,s))}
function grad(c,x,y,x1,y1,col){let g=c.createLinearGradient(x,y,x1,y1);col.forEach((v,i)=>g.addColorStop(i/(col.length-1),v));return g}
function line(c,p,col,w=1){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(...p[0]);for(let i=1;i<p.length;i++)c.lineTo(...p[i]);c.stroke()}
function curve(c,p,col,w=1){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(...p[0]);c.bezierCurveTo(...p[1],...p[2],...p[3]);c.stroke()}
function ellipse(c,x,y,rx,ry,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill()}
function glass(c,x,y,w,h,alpha=1){
 c.save();try{c.globalAlpha*=alpha;let p=path([[x-w/2,y-h],[x+w/2,y-h],[x+w*.38,y],[x-w*.38,y]],.12);
 c.fillStyle=grad(c,x-w/2,y-h,x+w/2,y,['rgba(218,229,220,.20)','rgba(180,196,191,.09)','rgba(225,237,226,.26)']);c.fill(p);c.strokeStyle='rgba(204,221,212,.55)';c.lineWidth=1.2;c.stroke(p);ellipse(c,x,y-h,w/2,2.3,'rgba(229,234,220,.51)');line(c,[[x-w*.29,y-h+4],[x-w*.20,y-5]],'rgba(238,235,223,.37)',1.5)
 }finally{c.restore()}
}



function joint(c,a,b,w0,w1,col){let dx=b[0]-a[0],dy=b[1]-a[1],len=Math.max(.1,Math.hypot(dx,dy)),nx=-dy/len,ny=dx/len;
 fill(c,[[a[0]+nx*w0,a[1]+ny*w0],[b[0]+nx*w1,b[1]+ny*w1],[b[0]-nx*w1,b[1]-ny*w1],[a[0]-nx*w0,a[1]-ny*w0]],col,.14)
}

function actor(c,k,male){let [hx,hy,hw,hh,lx,ly,rx,ry,wl,wy,wr,wry,k1x,k1y,k2x,k2y,f1x,f1y,f2x,f2y,e1x,e1y,e2x,e2y,a1x,a1y,a2x,a2y]=k,p1=[k1x,k1y],p2=[k2x,k2y],f1=[f1x,f1y],f2=[f2x,f2y],h1=[wl+6,wy-3],h2=[wr-7,wry-3];
 let skin=grad(c,hx,hy,hx+hw,hy+hh,['#c79b78','#ba7961','#915b4c']),dark=grad(c,lx,ly,rx,wry,['#262624','#13201d','#202421','#101915']),pants=male?grad(c,wl,wy,wr,wry+90,['#e7d8c9','#b9aaa1','#f6e5cd','#d7cec0']):dark;
 joint(c,h1,p1,male?11:8,male?9:5.5,pants);joint(c,p1,f1,male?9:5.5,male?7:4,pants);joint(c,h2,p2,male?11:8,male?10:5.5,pants);joint(c,p2,f2,male?10:5.5,male?7:4,pants);
 fill(c,[[f1x-5,f1y-7],[f1x+6,f1y-5],[f1x+10,f1y+1],[f1x-8,f1y+3],[f1x-11,f1y+1]],'#2e2221',.07);
 fill(c,[[f2x-5,f2y-7],[f2x+5,f2y-6],[f2x+11,f2y+2],[f2x-6,f2y+3],[f2x-9,f2y]],'#2c2020',.07);
 fill(c,[[lx,ly],[lx+6,ly-3],[hx+3,hy+hh-6],[hx+hw-2,hy+hh-6],[rx,ry],[rx+5,ry+15],[wr+3,wry-15],[wr,wry],[wl,wy],[wl-4,wy-13],[lx-4,ly+17]],dark,.12);
 fill(c,[[hx+4,hy+hh-7],[hx+hw-4,hy+hh-4],[hx+hw+2,hy+hh+10],[hx+hw*.5,hy+hh+20],[hx-1,hy+hh+6]],skin,.11);
 if(male){fill(c,[[hx-3,hy+hh-2],[hx+hw*.5,hy+hh+15],[hx+hw+3,hy+hh-3],[hx+hw*.55,wry-8],[hx+3,wry-10]],'#e3d8c1',.05);
 let px=hx+hw*.35;for(let j=0;j<8;j++)line(c,[[px-1,hy+hh+19+j*5],[px+9,hy+hh+19+j*5]],'#32302b',2);
 fill(c,[[lx+7,ly],[hx-1,hy+hh-5],[hx+9,hy+hh+10],[hx+5,wy],[wl+1,wy]],'#222523',.05);fill(c,[[rx-4,ry],[hx+hw+2,hy+hh-8],[hx+hw-7,hy+hh+13],[wr-3,wry],[hx+10,wry]],'#222220',.05);}
 let ep1=[e1x,e1y],ep2=[e2x,e2y],a1=[a1x,a1y],a2=[a2x,a2y];
 joint(c,[lx+1,ly+6],ep1,male?7:4,male?6:3.2,male?dark:skin);joint(c,ep1,a1,male?6:3.2,male?4:2.4,male?dark:skin);joint(c,[rx-1,ry+6],ep2,male?7:4,male?6:3.3,male?dark:skin);joint(c,ep2,a2,male?5.5:3.4,male?4:2.3,male?dark:skin);
 ellipse(c,a1x,a1y,4,5,skin);ellipse(c,a2x,a2y,4.5,5.1,skin);
 let face=[[hx+hw*.12,hy+hh*.22],[hx+hw*.4,hy+hh*.12],[hx+hw*.76,hy+hh*.15],[hx+hw*.9,hy+hh*.39],[hx+hw*.82,hy+hh*.70],[hx+hw*.65,hy+hh*.92],[hx+hw*.45,hy+hh],[hx+hw*.2,hy+hh*.82],[hx+hw*.06,hy+hh*.52]];
 fill(c,face,skin,.13);
 if(male){fill(c,[[hx,hy+hh*.4],[hx+hw*.04,hy+hh*.15],[hx+hw*.22,hy],[hx+hw*.68,hy],[hx+hw*.9,hy+hh*.17],[hx+hw,hy+hh*.32],[hx+hw*.83,hy+hh*.43],[hx+hw*.79,hy+hh*.22],[hx+hw*.34,hy+hh*.23],[hx+hw*.19,hy+hh*.45]],grad(c,hx,hy,hx+hw,hy+hh*.5,['#7b4a2c','#573124','#a06d3e']),.13);line(c,[[hx+hw*.44,hy+hh*.48],[hx+hw*.63,hy+hh*.48]],'#69473b',1.0);line(c,[[hx+hw*.52,hy+hh*.7],[hx+hw*.74,hy+hh*.72]],'#985549',1.2)}
 else {let x=hx-8,y=hy;fill(c,[[x+3,y+8],[x+10,y],[x+20,y-3],[x+33,y+1],[x+38,y+13],[x+38,y+25],[x+31,y+33],[x+22,y+38],[x+8,y+36],[x-3,y+27],[x-7,y+19],[x+2,y+13]],grad(c,x,y,x+38,y+38,['#d6b87e','#a48b53','#e0c791','#9b8254']),.13);for(let i=0;i<6;i++)curve(c,[[x+10+i*3,y+3],[x+5+i*4,y+12],[x+6+i*4,y+25],[x+i*5,y+35]],'rgba(250,218,151,.31)',.9);}
}

function backdrop(c,k){let end=k.window,wall=k.wall,[bl,br]=k.stage;
 c.fillStyle=grad(c,120,0,840,340,['#71645f','#634c42','#3c312c','#54443f','#382f2a']);c.fillRect(120,0,720,540);
 c.fillStyle=grad(c,120,0,end,wall,['#fefde9','#f0eff0','#a1a0ad','#7a8794','#5f6465']);c.fillRect(120,0,end-120,wall);
 for(let x=127;x<end;x+=18)line(c,[[x,92],[x,wall-29]],'rgba(53,53,68,.45)',1.2);
 for(let y=9;y<wall-26;y+=14)line(c,[[120,y],[end,y+7]],'rgba(49,52,61,.47)',1.2);
 for(let x=end-331;x<end;x+=81){c.fillStyle=grad(c,x-6,0,x+10,wall,['#836b62','#594b46','#6c4f48']);c.fillRect(x-7,0,19,wall-20);line(c,[[x+10,0],[x+10,wall-20]],'#a1887d',2.1)}
 for(let x=end-205;x<end-14;x+=36){fill(c,[[x,29],[x+17,50],[x+32,31],[x+32,58],[x+17,91],[x,59]],'#63524b',.06)}
 c.fillStyle='rgba(53,43,37,.58)';c.fillRect(120,wall-35,end-120,35);
 fill(c,[[120,wall],[840,wall-5],[840,br],[120,bl]],grad(c,120,wall,840,br,['#c3b7a8','#a89b8f','#bcb7ad','#cfbca6']),.015);
 fill(c,[[120,bl],[840,br],[840,br+36],[120,bl+33]],grad(c,120,bl,840,br,['#fbf0dd','#ddd2c3','#eccead','#d9d0bc']),.015);
 fill(c,[[120,bl+33],[840,br+36],[840,540],[120,540]],grad(c,120,bl,840,540,['#cfae90','#bd926c','#d4ad88','#b89069']),.015);
 for(let i=0;i<10;i++){let x=130+i*75;fill(c,[[x,bl+27-(i*5)],[x+28,bl+27-i*5],[x+85,bl-i*5],[x+60,bl-i*5]],'rgba(255,230,247,.58)',.02)}
 let g=c.createRadialGradient(430,186,10,430,186,360);g.addColorStop(0,'rgba(231,203,168,.20)');g.addColorStop(1,'rgba(231,203,168,0)');c.fillStyle=g;c.fillRect(120,0,720,480);
 let x=690;line(c,[[x,410],[x-4,172]],'rgba(94,95,58,.54)',3);for(let i=0;i<5;i++){let yy=172+i*23,dir=i%2?1:-1;fill(c,[[x,yy+10],[x+dir*18,yy-5],[x+dir*47,yy-10],[x+dir*60,yy],[x+dir*33,yy+8]],'rgba(68,96,53,.48)',.15);}
}
function stage(c,k){
 // Two women and male behind large moving foreground, complete silhouettes; later foreground occlusion determined by separate top-layer.
 actor(c,k.w,false);actor(c,k.w2,false);actor(c,k.r,true);
 const [x,y,b]=k.mic;line(c,[[x,y+9],[x,b]],'#8e8275',2);c.fillStyle='#a79f8f';c.fillRect(x-3,y,6,17);ellipse(c,x,b,19,3,'#4c4034');
}
function furniture(c,k){let cx=k.chair;
 if(cx<850){ellipse(c,cx,494,90,8,'#e8d5c3');fill(c,[[cx-90,495],[cx+90,495],[cx+102,540],[cx-90,540]],grad(c,cx-90,495,cx+90,540,['#e2ceba','#f3e6d7','#cab19e']),.04);
 for(let x of [cx-61,cx-30,cx+36,cx+72])line(c,[[x,507],[x-2,353]],'#542d25',8);line(c,[[cx-59,448],[cx+73,448]],'#50271f',7);line(c,[[cx-60,475],[cx+72,475]],'#633c2c',7);}
 let [x1,x2,v1,v2]=k.poles;for(let [x,v] of [[x1,v1],[x2,v2]]){if(v<.01)continue;c.save();try{c.globalAlpha*=v;let g=grad(c,x-18,0,x+18,0,['#46211b','#743b2c','#311712']);c.fillStyle=g;c.fillRect(x-18,286,x===x1?37:38,254);ellipse(c,x,286,18,4,'#a46d52');line(c,[[x-14,322],[x+13,322]],'#b8805b',2)}finally{c.restore()}}
}
function urn(c,k){let [x,y,w,h,v]=k.urn;if(v<.01)return;c.save();try{c.globalAlpha*=v;
 let g=grad(c,x-w/2,y,x+w/2,y,['#302926','#b3aaa1','#433d3c','#9c8c84','#d3bac0','#8c7b80','#392f32','#a2a09e']);
 c.fillStyle=g;c.fillRect(x-w/2,y+32,w,h*.79);ellipse(c,x,y+33,w/2,22,g);ellipse(c,x,y+33+h*.79,w/2,24,g);c.fillRect(x-w*.1,y+33+h*.79,w*.2,h*.19);
 ellipse(c,x,y+32,w*.44,14,'#41312a');ellipse(c,x,y+10,w*.09,12,'#d83a24');
 for(let z=0;z<4;z++){line(c,[[x-w*.49,y+37+z*6],[x+w*.49,y+37+z*6]],z%2?'rgba(242,221,214,.42)':'rgba(40,33,32,.65)',4);line(c,[[x-w*.46,y+36+h*.77-z*6],[x+w*.46,y+36+h*.77-z*6]],z%2?'#aa8e72':'#443832',4);}
 fill(c,[[x-w*.46,y+h*.26],[x-w*.15,y+h*.23],[x-w*.06,y+h*.41],[x-w*.18,y+h*.53],[x-w*.38,y+h*.46]],'rgba(37,31,28,.53)',.06);
 for(let u of [-.28,.17,.35])line(c,[[x+w*u,y+52],[x+w*u,y+h*.79]],u>.1?'rgba(241,206,214,.38)':'rgba(64,48,42,.57)',w*.07);
 ellipse(c,x-w*.56,y+h*.37,w*.10,15,'#8b281c');ellipse(c,x+w*.57,y+h*.35,w*.085,14,'#b02d1c');
 }finally{c.restore()}}
function foreground(c,k){let [x,y,w,h,v]=k.fg,[ax,ay,aw,av]=k.arm;
 if(av>.015){c.save();try{c.globalAlpha*=av;let skin=grad(c,ax-aw,ay-aw,ax+aw,ay+aw,['#624032','#955d46','#764336']);fill(c,[[ax-aw*.7,ay+aw*.4],[ax-aw*.95,ay-aw*.02],[ax-aw*.35,ay-aw*.54],[ax+aw*.27,ay-aw*.36],[ax+aw*.88,ay-aw*.18],[ax+aw,ay+aw*.09],[ax+aw*.58,ay+aw*.39],[ax-aw*.23,ay+aw*.2]],skin,.17);
 fill(c,[[ax-aw,ay+aw*.25],[ax-aw*.74,ay-aw*.03],[ax-aw*.39,ay+aw*.26],[ax-aw*.43,540],[ax-aw*1.4,540]],grad(c,ax-aw,ay,ax,540,['#f1d9d5','#d6beba','#f3e0d9']),.13);
 }finally{c.restore()}}
 if(v<.025)return;
 c.save();try{c.globalAlpha*=v;const skin=grad(c,x,y,x+w,y+h,['#51362d','#764732','#784733','#39241f']),white=grad(c,x,y+h*.65,x+w,540,['#e5c9c0','#f8e0e4','#bda5a0','#f3dbd7']);
 // foreground waiter head spans x+y measured by source frames; at .446 it physically occludes the entire stage artist.
 let hp=[[x+w*.04,y+h*.16],[x+w*.15,y+h*.06],[x+w*.39,y],[x+w*.65,y+h*.08],[x+w*.79,y+h*.18],[x+w*.82,y+h*.29],[x+w*.94,y+h*.37],[x+w,y+h*.47],[x+w*.88,y+h*.51],[x+w*.94,y+h*.59],[x+w*.86,y+h*.73],[x+w*.61,y+h*.83],[x+w*.37,y+h*.77],[x+w*.19,y+h*.64],[x+w*.08,y+h*.45]];
 fill(c,hp,skin,.19);
 fill(c,[[x+w*.03,y+h*.42],[x+w*.04,y+h*.17],[x+w*.18,y+h*.06],[x+w*.41,y],[x+w*.61,y+h*.07],[x+w*.70,y+h*.15],[x+w*.65,y+h*.29],[x+w*.50,y+h*.32],[x+w*.38,y+h*.30],[x+w*.26,y+h*.40],[x+w*.22,y+h*.52],[x+w*.13,y+h*.54]],grad(c,x,y,x+w*.7,y+h*.5,['#231e1a','#33251c','#4b2e22','#31231f']),.18);
 fill(c,[[x+w*.53,y+h*.31],[x+w*.67,y+h*.29],[x+w*.71,y+h*.38],[x+w*.61,y+h*.39]],'rgba(40,27,24,.30)',.18);
 ellipse(c,x+w*.50,y+h*.46,w*.06,h*.12,'rgba(114,68,47,.60)');
 fill(c,[[x+w*.27,y+h*.73],[x+w*.58,y+h*.74],[x+w*.79,y+h*.89],[x+w*.95,y+h*.98],[x+w*1.10,540],[x-w*.34,540],[x-w*.16,y+h*.91]],white,.16);
 line(c,[[x-w*.11,y+h*.90],[x+w*.01,540]],'rgba(174,35,39,.66)',18);
 if(k.t>182.33&&k.t<182.51){fill(c,[[x+w*.83,y+h*.64],[x+w*1.10,y+h*.65],[x+w*1.27,y+h*.72],[x+w*1.11,y+h*.75],[x+w*.91,y+h*.70]],'rgba(239,206,197,.71)',.13)}
 }finally{c.restore()}}
function draw(c,t){if(!Number.isFinite(t)||t<180.813||t>=182.879||H.shot118FullSourceOff)return false;let k=sample(t);c.save();try{c.fillStyle='#000';c.fillRect(0,0,1280,720);c.scale(4/3,4/3);c.beginPath();c.rect(120,0,720,540);c.clip();backdrop(c,k);stage(c,k);furniture(c,k);urn(c,k);foreground(c,k)}finally{c.restore()}return true}
let layer=null,fault=null;
function renderLayer(ctx,t){
 if(H.shot118FullSourceOff||fault||!Number.isFinite(t)||t<180.813||t>=182.879)return false;
 try{if(!layer){layer=typeof OffscreenCanvas==='function'?new OffscreenCanvas(1280,720):root.document.createElement('canvas');layer.width=1280;layer.height=720;}
 const lc=layer.getContext('2d');if(!lc)throw Error('shot118 full layer unavailable');
 lc.setTransform(1,0,0,1,0,0);lc.globalAlpha=1;lc.globalCompositeOperation='source-over';lc.clearRect(0,0,1280,720);
 if(!draw(lc,t))return false;
 ctx.save();try{ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.drawImage(layer,0,0);}finally{ctx.restore()}
 return true;}catch(e){fault=e&&e.message?e.message:String(e);layer=null;return false}
}
H.shot118FullSourceStage={sample,draw:renderLayer,status:()=>({active:!H.shot118FullSourceOff&&!fault,fault})};

})(typeof window!=='undefined'?window:globalThis);
