/* #67 seven true source anchors of two visible dancers plus third partially occluded behind male. */
(function(root){'use strict';const H=root.Heji;if(!H)return;const F=[{"t":95.879,"rick":[565,155,24,35,546,188,587,184,552,266,592,269,552,307,587,307,549,346,586,345,545,230,593,214,574,222,598,208],"woman":[368,159,26,38,362,195,389,195,368,251,399,253,355,291,401,294,353,336,404,337,350,229,405,226,348,255,408,239],"third":[591,183,607,224,597,288,601,329,0.21],"mic":[597,175,350],"window":590,"stage":[356,333],"chairs":[436,599,817],"fan":0,"glassShift":0,"plant":727,"shadow":230},{"t":95.979,"rick":[563,156,27,36,542,188,588,187,548,268,594,272,552,310,591,310,550,350,595,349,545,233,595,224,575,227,608,228],"woman":[370,163,29,35,361,196,394,196,371,255,401,255,354,295,403,296,353,341,405,341,352,232,399,227,355,257,409,248],"third":[591,183,609,224,599,290,603,333,0.27],"mic":[598,177,351],"window":592,"stage":[359,336],"chairs":[440,605,818],"fan":0,"glassShift":12,"plant":728,"shadow":234},{"t":96.079,"rick":[570,159,25,34,543,189,592,190,550,270,599,274,554,314,595,315,553,352,603,352,545,237,600,232,577,229,614,239],"woman":[372,167,28,33,363,200,396,199,373,259,403,256,357,299,407,300,355,345,409,342,360,242,404,236,357,268,415,259],"third":[593,186,613,226,600,293,605,335,0.31],"mic":[600,178,354],"window":594,"stage":[362,338],"chairs":[444,610,824],"fan":0,"glassShift":26,"plant":729,"shadow":240},{"t":96.179,"rick":[576,158,25,35,550,189,600,187,557,268,603,273,561,314,603,315,559,353,613,354,552,236,604,229,587,227,616,236],"woman":[380,170,30,33,373,203,407,202,381,264,413,264,367,304,418,296,364,349,420,347,373,241,416,246,380,263,426,270],"third":[599,185,616,229,609,294,617,336,0.39],"mic":[609,179,354],"window":596,"stage":[369,339],"chairs":[456,625,834],"fan":0,"glassShift":46,"plant":735,"shadow":247},{"t":96.313,"rick":[584,155,26,36,559,187,609,186,561,270,613,272,569,314,610,304,568,355,626,353,561,239,609,223,601,240,616,217],"woman":[398,169,28,34,387,202,417,201,391,265,423,264,381,310,425,308,373,350,425,349,397,244,424,246,419,269,429,278],"third":[599,173,616,222,593,313,605,337,0.64],"mic":[618,178,355],"window":601,"stage":[373,340],"chairs":[463,637,839],"fan":0.1,"glassShift":66,"plant":745,"shadow":257},{"t":96.446,"rick":[590,150,27,38,565,180,611,180,568,267,615,270,580,312,626,315,580,353,639,352,566,232,620,224,617,232,625,216],"woman":[418,165,27,34,410,198,439,197,415,259,439,257,401,298,441,298,379,316,427,345,409,242,442,236,417,269,439,252],"third":[580,168,606,218,596,303,599,339,0.9],"mic":[629,178,354],"window":606,"stage":[378,342],"chairs":[473,666,857],"fan":0.6,"glassShift":96,"plant":755,"shadow":272},{"t":96.579,"rick":[593,148,29,38,572,177,615,179,575,267,621,270,585,311,629,308,584,355,650,350,566,240,623,225,613,218,649,238],"woman":[421,165,27,35,413,198,440,198,416,257,440,259,434,287,428,314,389,281,429,345,407,239,443,236,415,270,441,252],"third":[574,164,602,214,573,299,559,336,1],"mic":[632,174,356],"window":610,"stage":[377,341],"chairs":[485,682,858],"fan":1,"glassShift":118,"plant":769,"shadow":280}];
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
function background(c,k){let end=k.window,[bl,br]=k.stage;
 c.fillStyle=grad(c,120,0,840,340,['#653a2e','#42221e','#2b1d1a','#912f27','#3e2a24']);c.fillRect(120,0,720,540);
 c.fillStyle=grad(c,120,0,end,245,['#ffffe9','#faf9df','#a0a1a5','#6c7e8e']);c.fillRect(120,0,end-120,242);
 for(let x=125;x<end;x+=17)line(c,[[x,88],[x,234]],'rgba(41,46,55,.58)',1.2);
 for(let y=95;y<235;y+=13)line(c,[[120,y],[end,y+7]],'rgba(45,48,62,.61)',1.3);
 for(let x=151;x<end;x+=57){c.fillStyle=grad(c,x-4,0,x+8,242,['#83443b','#552a29','#713730']);c.fillRect(x-5,0,13,240);line(c,[[x+7,0],[x+7,239]],'#a36e61',2)}
 for(let x=end-175;x<end;x+=26){fill(c,[[x,59],[x+13,76],[x+25,58],[x+25,82],[x+13,105],[x,81]],'#633126',.06)}
 c.fillStyle='#5f4135';c.fillRect(120,228,end-120,14);line(c,[[120,239],[end,242]],'#3e2420',5);
 // Pale stage wall against rich wood and window. Backlit long performer shadows.
 fill(c,[[120,240],[840,247],[840,br],[120,bl]],grad(c,120,240,840,350,['#e8e6d3','#bdb8a7','#cebcac','#d9c9b2']),.015);
 c.fillStyle='rgba(140,76,69,.28)';let sh=k.shadow;fill(c,[[sh,248],[sh+19,248],[sh+27,275],[sh+19,292],[sh+40,339],[sh+25,344],[sh+10,310],[sh-8,341],[sh-19,342],[sh-5,289],[sh-10,275]],'rgba(155,81,71,.42)',.08);
 fill(c,[[sh+93,247],[sh+110,245],[sh+129,274],[sh+115,304],[sh+110,340],[sh+93,339],[sh+91,303],[sh+84,276]],'rgba(157,91,75,.22)',.08);
 fill(c,[[120,bl],[840,br],[840,br+23],[120,bl+21]],'#f0e1c9',.015);
 fill(c,[[120,bl+21],[840,br+23],[840,br+90],[120,bl+94]],grad(c,120,bl,840,br+94,['#cf9b70','#d4ab7e','#d8ab83','#aa794f']),.02);
 c.fillStyle=grad(c,120,bl+88,840,540,['#d5b796','#ab8663','#d0b18c']);c.fillRect(120,bl+94,720,540-(bl+94));
 const x=k.plant;line(c,[[x,324],[x-4,164]],'#746647',3);
 for(let i=0;i<6;i++){let yy=150+i*22,dir=i%2?1:-1;fill(c,[[x,yy+12],[x+dir*14,yy-7],[x+dir*42,yy-9],[x+dir*57,yy-2],[x+dir*33,yy+8]],i%2?'#547344':'#49623b',.14)}ellipse(c,x,321,12,5,'#554a33');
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
function third(c,k){let [hx,hy,wx,wy,fx,fy,ex,ey,v]=k.third;
 // Third dancer overlaps the singer and is mostly occluded. Draw the measured visible hair and lower legs, not an invented full additional body.
 if(v<.05)return;c.save();try{c.globalAlpha*=Math.min(1,v*1.8);
 fill(c,[[hx+4,hy+2],[hx+14,hy-2],[hx+23,hy+3],[hx+25,hy+15],[hx+20,hy+30],[hx+12,hy+41],[hx-1,hy+39],[hx-9,hy+35],[hx-3,hy+16]],grad(c,hx,hy,hx+22,hy+37,['#d9b77a','#9f8150','#c4a46e']),.13);
 fill(c,[[hx+7,hy+28],[wx,wy],[wx-3,wy+38],[wx-13,wy+38],[hx-12,hy+39]],'#1c2021',.1);
 joint(c,[wx-10,wy+27],[fx,fy],7,5,'#332a27');joint(c,[fx,fy],[ex,ey],5,3,'#795748');ellipse(c,ex,ey,6,2.6,'#3d2927');
 }finally{c.restore()}
}
function props(c,k){let [x,y,b]=k.mic;line(c,[[x,y+15],[x,b]],'#8d8175',2);c.fillStyle='#b3a99a';c.fillRect(x-3,y,6,16);c.strokeStyle='#655d57';c.strokeRect(x-3,y,6,16);
 let [a,bb,cc]=k.chairs;
 for(let [x,y,w] of [[a,362,132],[bb,402,164],[cc,338,112]]){
 ellipse(c,x,y,w/2,8,'#f4ecdd');fill(c,[[x-w/2,y],[x+w/2,y],[x+w*.47,540],[x-w*.48,540]],grad(c,x-w/2,y,x+w/2,540,['#e5d0bc','#f5e7d8','#d5b7a6','#ead8cf']),.04);
 for(let i=0;i<5;i++)curve(c,[[x-w*.4+i*w*.18,y],[x-w*.43+i*w*.18,y+40],[x-w*.40+i*w*.18,y+70],[x-w*.45+i*w*.2,540]],'rgba(143,117,101,.23)',2);
 // upside down wood chairs on the tabletops, measured foreground obstruction.
 for(let o of [-w*.23,-w*.07,w*.18,w*.34])line(c,[[x+o,y+5],[x+o+6,y-78]],'#57281f',5);
 line(c,[[x-w*.24,y-14],[x+w*.33,y-14]],'#6d3828',5);line(c,[[x-w*.24,y-3],[x+w*.33,y-3]],'#592b21',6);
 }
 // Foreground glass table occludes lower scene, shifted by the camera.
 fill(c,[[120,402],[340+k.glassShift,444],[652+k.glassShift,540],[120,540]],grad(c,120,402,740,540,['#d7e5df','#c1d9d5','#edf5ee','#a5c8bf']),.05);
 for(let i=0;i<17;i++){let x=125+(i%7)*57+k.glassShift*(i%3)*.35,y=397+Math.floor(i/7)*45+(i%3)*8;glass(c,x,y+65,34+i%3*14,55+i%4*12,.84)}
 if(k.fan>.02){c.save();try{c.globalAlpha*=k.fan;ellipse(c,105,288,100,107,'rgba(215,205,181,.25)');c.strokeStyle='rgba(222,214,189,.64)';c.lineWidth=3;c.beginPath();c.ellipse(105,288,100,107,0,0,Math.PI*2);c.stroke();for(let i=0;i<5;i++){let a=i*Math.PI*2/5;line(c,[[105,288],[105+Math.cos(a)*100,288+Math.sin(a)*107]],'#b8a98b',2.3)}}finally{c.restore()}}
}
function draw(c,t){if(!Number.isFinite(t)||t<95.813||t>=96.646||H.shot67SourceOff)return false;let k=sample(t);c.save();try{c.fillStyle='#000';c.fillRect(0,0,1280,720);c.scale(4/3,4/3);c.beginPath();c.rect(120,0,720,540);c.clip();background(c,k);actor(c,k.woman,false);third(c,k);actor(c,k.rick,true);props(c,k)}finally{c.restore()}return true}
let layer=null,fault=null;
function renderLayer(ctx,t){
 if(H.shot67SourceOff||fault||!Number.isFinite(t)||t<95.813||t>=96.646)return false;
 try{if(!layer){layer=typeof OffscreenCanvas==='function'?new OffscreenCanvas(1280,720):root.document.createElement('canvas');layer.width=1280;layer.height=720;}
 const lc=layer.getContext('2d');if(!lc)throw Error('shot67 layer unavailable');
 lc.setTransform(1,0,0,1,0,0);lc.globalAlpha=1;lc.globalCompositeOperation='source-over';lc.clearRect(0,0,1280,720);
 if(!draw(lc,t))return false;
 ctx.save();try{ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.drawImage(layer,0,0);}finally{ctx.restore()}
 return true;}catch(e){fault=e&&e.message?e.message:String(e);layer=null;return false}
}
H.shot67SourceStage={sample,draw:renderLayer,status:()=>({active:!H.shot67SourceOff&&!fault,fault})};

})(typeof window!=='undefined'?window:globalThis);
