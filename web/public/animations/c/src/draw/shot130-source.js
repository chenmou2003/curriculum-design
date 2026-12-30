/* Original local five-frame close-up measurements, approximate PTS. 960x540
 * source coordinates incl black bars, no audio, no subtitles, no images.
 * Fade sampled on existing image brightness evidence, not accumulating time. */
(function(root){
'use strict';
const H=root.Heji;if(!H)return;
// [x,y,w,h, tiltDeg, eyeOpening, mouthOpening, mouthWidth, mouthY adjustment,
//   left arch boundary, gold to blue, blue to dark] from direct source stills.
// Face coordinate h includes chin; face center/eyeline/nose independently sampled.
const F=[
 {t:203.779,box:[194,129,272,413],eye:[277,354,373,352,.32],nose:[330,407],mouth:[276,443,379,443,486],brow:[273,323,378,322],shirt:[[231,444],[252,510],[272,540],[430,540],[422,490],[414,444]],coat:[[231,448],[198,470],[163,501],[150,540],[597,540],[549,506],[494,482],[435,448]],arch:[572,660,751]},
 {t:205.779,box:[219,48,263,387],eye:[284,257,388,254,.43],nose:[339,305],mouth:[291,331,386,328,387],brow:[283,231,388,227],shirt:[[246,357],[232,426],[260,540],[437,540],[445,442],[427,353]],coat:[[244,357],[201,373],[153,419],[120,450],[654,540],[576,470],[496,405],[426,355]],arch:[590,682,780]},
 {t:207.779,box:[204,28,249,393],eye:[275,220,377,219,.45],nose:[337,266],mouth:[289,299,381,294,350],brow:[274,196,377,194],shirt:[[240,332],[232,415],[255,540],[419,540],[430,427],[409,337]],coat:[[242,331],[193,357],[145,405],[120,435],[644,540],[567,451],[478,394],[410,331]],arch:[533,630,720]},
 {t:209.779,box:[247,3,258,382],eye:[325,194,420,193,.95],nose:[369,248],mouth:[318,279,417,274,332],brow:[322,167,419,167],shirt:[[278,310],[260,397],[291,540],[445,540],[450,418],[448,309]],coat:[[278,311],[230,332],[174,393],[120,430],[697,540],[628,462],[533,393],[448,307]],arch:[552,643,738]},
 // Additional actual 210.313 source still shows a low, eyes-closed head:
 // crown near x195, y162 and chin is cropped near y540. No invented frame.
 {t:210.313,box:[195,160,250,383],eye:[271,349,371,347,.09],nose:[334,398],mouth:[269,432,354,430,476],brow:[275,325,375,322],shirt:[[206,463],[204,515],[214,540],[421,540],[418,512],[403,472]],coat:[[205,460],[182,474],[161,505],[145,540],[450,540],[438,514],[417,484],[403,471]],arch:[575,662,753]},
 {t:211.279,box:[158,143,267,389],eye:[235,335,326,325,.12],nose:[286,392],mouth:[256,428,327,421,466],brow:[235,308,326,303],shirt:[[225,451],[242,495],[255,540],[465,540],[459,489],[429,425]],coat:[[225,450],[189,480],[155,519],[140,540],[693,540],[614,503],[508,466],[429,425]],arch:[665,754,834]}
];
const fades=[[203.446,0],[203.779,0],[205.779,.05],[207.779,.075],[209.779,.21],[210.313,.43],[210.613,.50],[210.913,.64],[211.113,.76],[211.279,.82],[211.313,.84],[211.513,.93],[211.713,.985],[211.913,.985],[212.046,.985],[212.183288,.985]];
const mix=(a,b,u)=>a+(b-a)*u;
function blend(x,y,u){return Array.isArray(x)?x.map((v,i)=>blend(v,y[i],u)):mix(x,y,u)}
function sample(t){if(!Number.isFinite(t))return null;let i=0;while(i<F.length-2&&t>F[i+1].t)i++;let a=F[i],b=F[i+1],u=Math.max(0,Math.min(1,(t-a.t)/(b.t-a.t)));let o={};for(const k in a)o[k]=blend(a[k],b[k],u);return o}
function fade(t){let i=0;while(i<fades.length-2&&t>fades[i+1][0])i++;let a=fades[i],b=fades[i+1],u=Math.max(0,Math.min(1,(t-a[0])/(b[0]-a[0])));return mix(a[1],b[1],u)}
function path(p,s=.12){let q=new Path2D();q.moveTo(p[0][0],p[0][1]);for(let i=0;i<p.length;i++){let a=p[(i-1+p.length)%p.length],b=p[i],c=p[(i+1)%p.length],d=p[(i+2)%p.length];q.bezierCurveTo(b[0]+(c[0]-a[0])*s,b[1]+(c[1]-a[1])*s,c[0]-(d[0]-b[0])*s,c[1]-(d[1]-b[1])*s,c[0],c[1])}q.closePath();return q}
function fill(c,p,col,s=.12){c.fillStyle=col;c.fill(path(p,s))}
function grad(c,x,y,x1,y1,col){let g=c.createLinearGradient(x,y,x1,y1);col.forEach((v,i)=>g.addColorStop(i/(col.length-1),v));return g}
function radial(c,x,y,r,col){let g=c.createRadialGradient(x,y,0,x,y,r);col.forEach((v,i)=>g.addColorStop(i/(col.length-1),v));return g}
function line(c,p,col,w=1){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(...p[0]);for(let i=1;i<p.length;i++)c.lineTo(...p[i]);c.stroke()}
function curve(c,p,col,w=1){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(...p[0]);c.bezierCurveTo(...p[1],...p[2],...p[3]);c.stroke()}
function ellipse(c,x,y,rx,ry,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill()}
function rng(v){let x=Math.sin(v*127.1+53.72)*43758.5453;return x-Math.floor(x)}
function background(c,k){
 const [a,b,d]=k.arch;
 c.fillStyle=grad(c,120,0,840,540,['#303e63','#344b73','#233b6c','#2a3745']);c.fillRect(120,0,720,540);
 // Left blue brick wall, photographed soft broad horizontal courses.
 for(let row=0,y=-12;y<540;row++,y+=20){for(let col=0,x=100-(row%2)*40;x<a+25;col++,x+=79){
 c.fillStyle=rng(row*13+col)>.5?'rgba(116,140,194,.049)':'rgba(7,18,44,.068)';c.fillRect(x,y,78,19);
 line(c,[[x,y],[x+79,y+1]],'rgba(97,127,183,.19)',2.2);
 line(c,[[x,y+2],[x,y+18]],'rgba(39,61,103,.13)',1.6);
 }}
 const recess=[[a+12,-10],[b-20,-10],[b+2,74],[b+4,326],[b-16,344],[b-25,408],[b-20,540],[a+26,540],[a+27,390],[a+4,354],[a-11,324],[a-10,95]];
 fill(c,recess,grad(c,a,0,a+45,540,['#171520','#2d2330','#77532b','#926e39','#745235']),.075);
 const arch=[[b-26,-8],[d-36,-8],[d-1,54],[d+10,140],[d+5,294],[d-1,339],[d-25,352],[d-29,385],[d-29,540],[b-20,540],[b-20,383],[b-4,342],[b+6,315],[b+6,120],[b-5,53]];
 const p=path(arch,.09);c.fillStyle=grad(c,b,0,d,510,['#486c84','#3b729c','#477ba5','#315a83']);c.fill(p);
 c.save();try{c.clip(p);for(let y=-4;y<550;y+=17){line(c,[[b-35,y],[d+15,y+3]],'rgba(32,54,82,.16)',2.3);line(c,[[b-35,y+2],[d+15,y+5]],'rgba(143,183,212,.10)',1.1)}}finally{c.restore()}
 fill(c,[[d-36,-10],[840,-10],[840,540],[d-28,540],[d-25,373],[d,350],[d+10,300],[d+10,80]],grad(c,d,0,840,540,['#10151a','#1b2322','#353a34']),.09);
}
function wardrobe(c,k){
 let s=k.shirt,p=k.coat,b=k.box,xx=b[0],yy=b[1]+b[3]*.77;
 fill(c,p,grad(c,xx-65,yy,p[4][0],540,['#d0c7ba','#b7b1ad','#b6b7bc','#8a92a0']),.12);
 fill(c,s,grad(c,s[0][0],s[0][1],s[4][0],540,['#10191e','#14232c','#08131b']),.15);
 // Vertical light trench coat lapels lay over black high collar.
 fill(c,[[p[0][0],p[0][1]],[p[1][0],p[1][1]],[s[1][0]-15,s[1][1]+22],[s[1][0]+12,s[2][1]-13],[s[2][0]+7,540],[s[2][0]-28,540],[s[1][0]-36,s[1][1]+1]],grad(c,p[1][0],yy,s[2][0],540,['#c5bdb0','#a6a39e','#c9c3be']),.08);
 fill(c,[[p[7][0],p[7][1]],[p[6][0],p[6][1]],[s[4][0]+26,s[4][1]],[s[3][0]+14,540],[s[3][0]-14,540],[s[4][0]-7,s[4][1]-17]],grad(c,p[7][0],yy,p[6][0],540,['#b3afa8','#7e8b9a','#c0b8b2']),.08);
 line(c,[[s[0][0]+12,s[0][1]+13],[s[1][0]+11,s[1][1]],[s[1][0]+25,s[1][1]+30]],'rgba(74,66,59,.31)',3.2);
}
function portrait(c,k){
 const [x,y,w,h]=k.box,skin=grad(c,x,y+h*.31,x+w,y+h*.58,['#9f6754','#c08370','#bd7e70','#a16c68','#7380a1']);
 // Neck: hidden under tall sweater collar in source.
 fill(c,[[x+w*.23,y+h*.71],[x+w*.79,y+h*.72],[x+w*.79,y+h*.92],[x+w*.67,y+h*1.01],[x+w*.43,y+h*1.02],[x+w*.29,y+h*.94]],grad(c,x+w*.2,y+h*.72,x+w*.8,y+h,['#955649','#b47365','#84545a']),.15);
 // Ears, natural shadowed helix.
 fill(c,[[x+w*.10,y+h*.50],[x+w*.025,y+h*.52],[x+w*.015,y+h*.59],[x+w*.05,y+h*.67],[x+w*.12,y+h*.71]],'#b67465');
 fill(c,[[x+w*.92,y+h*.50],[x+w*.995,y+h*.50],[x+w,y+h*.59],[x+w*.96,y+h*.66],[x+w*.88,y+h*.68]],'#a65e63');
 fill(c,[[x+w*.95,y+h*.52],[x+w*.98,y+h*.56],[x+w*.95,y+h*.62],[x+w*.91,y+h*.65]],'#7d444b');
 const face=[[x+w*.10,y+h*.31],[x+w*.24,y+h*.22],[x+w*.51,y+h*.20],[x+w*.77,y+h*.22],[x+w*.91,y+h*.31],[x+w*.92,y+h*.49],[x+w*.90,y+h*.66],[x+w*.82,y+h*.79],[x+w*.69,y+h*.91],[x+w*.53,y+h*.98],[x+w*.38,y+h*.91],[x+w*.23,y+h*.81],[x+w*.14,y+h*.66],[x+w*.10,y+h*.50]];
 let fp=path(face,.16);c.fillStyle=skin;c.fill(fp);
 c.save();try{c.clip(fp);
 // Soft, photographic warm left and cool right shaped light bands; no hard mask seams.
 c.fillStyle=radial(c,x+w*.22,y+h*.51,w*.48,['rgba(88,41,38,.30)','rgba(88,41,38,.13)','rgba(88,41,38,0)']);c.fillRect(x,y,w,h);
 c.fillStyle=radial(c,x+w*.83,y+h*.52,w*.33,['rgba(100,116,161,.35)','rgba(100,116,161,.12)','rgba(100,116,161,0)']);c.fillRect(x,y,w,h);
 c.fillStyle=radial(c,x+w*.50,y+h*.58,w*.40,['rgba(239,166,134,.15)','rgba(233,153,126,.055)','rgba(233,153,126,0)']);c.fillRect(x,y,w,h);
 // cheek crescent and nasolabial shading
 let [nx,ny]=k.nose;curve(c,[[nx-35,ny-9],[nx-54,ny+9],[nx-51,ny+22],[nx-34,ny+34]],'rgba(119,63,54,.23)',3.2);
 curve(c,[[nx+29,ny-6],[nx+49,ny+3],[nx+45,ny+23],[nx+36,ny+29]],'rgba(116,61,56,.22)',2.2);
 let [e1x,e1y,e2x,e2y,eo]=k.eye;
 for(let i=0;i<2;i++){let ex=i?e2x:e1x,ey=i?e2y:e1y,bx=k.brow[i*2],by=k.brow[i*2+1],ew=w*.105,hopen=1.0+eo*5.2;
 curve(c,[[bx-ew,by+2],[bx-ew*.40,by-7],[bx+ew*.40,by-7],[bx+ew,by+1]],'#805342',4.0);
 c.fillStyle=radial(c,ex,ey-4,ew*1.3,['rgba(100,56,48,.25)','rgba(100,56,48,0)']);c.fillRect(ex-ew*1.6,ey-ew,ew*3,ew*2);
 fill(c,[[ex-ew,ey],[ex-ew*.32,ey-hopen],[ex+ew*.35,ey-hopen],[ex+ew,ey],[ex+ew*.45,ey+hopen*.61],[ex-ew*.28,ey+hopen*.68]],eo>.45?'#cab6a8':'#a17d6f');
 if(eo>.35){ellipse(c,ex+2,ey,3.6+eo*1.7,1.3+eo*3,'#57483d');ellipse(c,ex+2,ey,1.8+eo,1+eo*2,'#2c2927')}
 curve(c,[[ex-ew,ey],[ex-ew*.4,ey-hopen],[ex+ew*.4,ey-hopen],[ex+ew,ey]],'rgba(80,44,39,.74)',1.6);
 curve(c,[[ex-ew*.95,ey+3],[ex-ew*.4,ey+8],[ex+ew*.4,ey+8],[ex+ew*.9,ey+3]],'rgba(110,61,54,.23)',1.15);
 }
 // Nose volume relies on small structured shadow/highlight, not a black dot.
 fill(c,[[nx-8,ny-57],[nx-12,ny-26],[nx-25,ny-4],[nx-17,ny+7],[nx+10,ny+9],[nx+22,ny+1],[nx+9,ny-13]],grad(c,nx-20,ny-20,nx+25,ny+6,['rgba(165,104,89,.40)','rgba(222,145,119,.22)','rgba(82,57,70,.32)']),.16);
 curve(c,[[nx-21,ny+4],[nx-14,ny+11],[nx-6,ny+12],[nx+1,ny+8]],'#8a514c',1.5);curve(c,[[nx+4,ny+8],[nx+10,ny+11],[nx+16,ny+8],[nx+21,ny+3]],'#85504d',1.4);
 const [ml,my,mr,mry,mb]=k.mouth,mx=(ml+mr)/2,mm=(my+mry)/2,mw=mr-ml,mh=mb-mm;
 let mouth=[[ml,my],[mx-mw*.20,mm-4],[mx,mm-2],[mx+mw*.23,mm-5],[mr,mry],[mx+mw*.32,mb-mh*.22],[mx,mb],[mx-mw*.31,mb-mh*.16]];
 let mp=path(mouth,.13);c.fillStyle='#542730';c.fill(mp);
 c.save();try{c.clip(mp);fill(c,[[ml+9,my+5],[mx-mw*.20,mm+4],[mx+mw*.24,mm+3],[mr-7,mry+3],[mx+mw*.25,mm+Math.min(mh*.38,13)],[mx-mw*.25,mm+Math.min(mh*.40,14)]],'#e0c9ad',.10);
 fill(c,[[mx-mw*.24,mb-14],[mx,mb-18],[mx+mw*.28,mb-12],[mx+mw*.13,mb],[mx-mw*.19,mb]],'#b16b71',.16);}finally{c.restore()}
 curve(c,[[ml,my],[mx-mw*.18,mm-6],[mx+mw*.15,mm-4],[mr,mry]],'#8c4e50',2.2);
 curve(c,[[ml+4,my+5],[mx-mw*.24,mb+5],[mx+mw*.24,mb+5],[mr-5,mry+5]],'rgba(172,87,83,.58)',2.7);
 }finally{c.restore()}
 // Pompadour: source hair peaks at upper center, tapered left side and right temple.
 const hair=[[x+w*.10,y+h*.57],[x+w*.05,y+h*.45],[x+w*.005,y+h*.33],[x+w*.03,y+h*.16],[x+w*.09,y+h*.095],[x+w*.22,y+h*.035],[x+w*.38,y+h*.005],[x+w*.55,y],[x+w*.72,y+h*.033],[x+w*.86,y+h*.08],[x+w*.95,y+h*.15],[x+w*.995,y+h*.27],[x+w*.93,y+h*.51],[x+w*.87,y+h*.52],[x+w*.86,y+h*.31],[x+w*.76,y+h*.28],[x+w*.63,y+h*.26],[x+w*.50,y+h*.28],[x+w*.29,y+h*.27],[x+w*.15,y+h*.37]];
 let hp=path(hair,.09);c.fillStyle=grad(c,x,y,x+w,y+h*.5,['#251913','#483023','#362317','#54412c','#74705f']);c.fill(hp);
 c.save();try{c.clip(hp);
 for(let i=0;i<40;i++){let q=i/39,v=rng(i+14),p=[[x+w*(.07+.06*q),y+h*(.37-.09*q)],[x+w*(.10+.24*q),y+h*(.01+.05*v)],[x+w*(.53+.14*q),y+h*(.02+.18*q)],[x+w*(.85+.05*q),y+h*(.10+.17*q)]];
 curve(c,p,i%4===0?'rgba(173,135,85,.23)':i%3===0?'rgba(20,12,10,.42)':'rgba(121,85,53,.17)',2.0+v*4);}
 for(let i=0;i<12;i++){let q=i/11;curve(c,[[x+w*(.68+.21*q),y+h*(.09+.12*q)],[x+w*(.83+.09*q),y+h*.18],[x+w*(.91+.04*q),y+h*.29],[x+w*(.87+.08*q),y+h*.50]],i%2?'rgba(175,164,131,.22)':'rgba(46,36,27,.31)',2.2)}
 }finally{c.restore()}
}
function draw(c,t){
 if(!Number.isFinite(t)||t<203.446||t>212.183288||H.shot130SourceOff)return false;
 let k=sample(t);c.save();try{c.fillStyle='#000';c.fillRect(0,0,1280,720);c.scale(4/3,4/3);c.beginPath();c.rect(120,0,720,540);c.clip();background(c,k);wardrobe(c,k);portrait(c,k);c.fillStyle='rgba(0,0,0,'+fade(t)+')';c.fillRect(120,0,720,540);}finally{c.restore()}return true
}
// Replacement is an entire self-contained scene. Use one transient canvas
// rather than covering portions of a legacy scene. Faults route to old.
let layer=null,fault=null;
function renderLayer(ctx,t){
 if(H.shot130SourceOff||fault||!Number.isFinite(t)||t<203.446||t>212.183288)return false;
 try{
   if(!layer){layer=typeof OffscreenCanvas==='function'?new OffscreenCanvas(1280,720):root.document.createElement('canvas');layer.width=1280;layer.height=720;}
   const lc=layer.getContext('2d');if(!lc)throw Error('shot130 layer unavailable');
   lc.setTransform(1,0,0,1,0,0);lc.globalAlpha=1;lc.globalCompositeOperation='source-over';lc.clearRect(0,0,1280,720);
   if(!draw(lc,t))return false;
   ctx.save();try{ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.drawImage(layer,0,0);}finally{ctx.restore();}
   return true;
 }catch(e){fault=e&&e.message?e.message:String(e);return false;}
}
H.shot130SourceStage={sample,fade,draw:renderLayer,status:()=>({active:!H.shot130SourceOff&&!fault,fault})};
})(typeof window!=='undefined'?window:globalThis);
