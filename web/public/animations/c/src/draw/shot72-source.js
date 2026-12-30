/* Six source-measured bartender handspring poses, 960x540 incl gutters.
 * Original source approximate PTS, no subtitle/audio/bitmap rendering. */
(function(root){
'use strict';
const H=root.Heji;if(!H)return;
const F=[
{t:102.913,body:[[298,261],[326,215],[372,167],[408,154],[445,164],[464,187],[471,223],[456,252],[439,282],[401,287],[364,276],[335,306]],left:[[320,265],[303,289],[297,326],[302,352],[303,379],[323,384],[336,352],[344,320],[353,283]],right:[[432,266],[458,276],[480,305],[501,332],[511,358],[500,386],[478,385],[473,357],[452,329],[424,306]],lh:[[305,376],[325,376],[321,399],[319,418],[309,424],[298,415],[295,405]],rh:[[478,378],[498,380],[494,411],[507,430],[500,440],[487,433],[470,440],[443,433],[459,416],[475,406]],
legs:[[437,166],[461,168],[480,194],[486,233],[492,273],[481,312],[467,354],[452,349],[451,316],[413,293],[397,270],[431,242]], head:[286,253,93,95,32],
strap:[[409,157],[381,210],[363,230],[381,265]],strap2:[[363,230],[337,246],[331,272]],fan:[159,304,63],urn:[722,168,91,193],counter:[399,406],bar:[232,271],cloth:[[294,408],[278,418],[252,462],[270,465],[269,510],[278,540],[319,540],[324,498],[304,465],[318,438]],face:0},
{t:103.179,body:[[336,293],[350,244],[354,183],[397,179],[445,182],[479,188],[485,228],[468,272],[473,303],[463,325],[421,321],[366,315]],left:[[364,285],[337,309],[337,342],[348,366],[350,389],[366,391],[369,369],[372,341],[383,322]],right:[[461,287],[489,302],[514,318],[533,343],[534,370],[527,385],[511,379],[509,354],[489,342],[461,329]],lh:[[351,382],[368,382],[369,394],[365,406],[355,418],[335,419],[337,408]],rh:[[510,375],[529,376],[523,401],[537,416],[530,425],[514,421],[504,429],[478,420],[488,409],[506,398]],
legs:[[353,184],[350,149],[352,105],[367,71],[384,38],[386,-3],[419,-26],[447,-15],[458,21],[475,65],[474,121],[466,185]],head:[338,305,80,89,-158],
strap:[[402,183],[395,223],[394,252],[394,278]],strap2:[[394,278],[369,291],[360,310]],fan:[213,298,61],urn:[728,181,81,174],counter:[382,397],bar:[225,269],cloth:[[354,393],[342,404],[316,443],[303,482],[285,523],[325,516],[345,488],[344,458],[371,429],[377,407]],face:.18},
{t:103.446,body:[[361,257],[366,205],[365,130],[389,109],[433,107],[473,107],[487,151],[487,194],[497,243],[482,269],[449,277],[390,271]],left:[[382,223],[366,236],[359,269],[359,301],[367,331],[382,341],[400,324],[392,299],[400,275]],right:[[474,226],[493,245],[515,274],[531,303],[540,331],[542,342],[526,347],[514,323],[500,293],[474,270]],lh:[[369,326],[387,326],[394,352],[402,369],[393,382],[380,382],[374,369]],rh:[[522,329],[540,329],[543,353],[555,381],[551,399],[540,390],[528,408],[519,401],[519,378],[527,355]],
legs:[[365,129],[329,97],[302,60],[281,17],[264,-22],[316,-40],[373,-22],[406,-5],[451,-15],[480,10],[482,64],[465,128]],head:[405,242,65,64,158],
strap:[[416,126],[422,155],[424,180],[421,215]],strap2:[[421,215],[405,230],[398,250]],fan:[269,286,54],urn:[730,191,74,154],counter:[363,386],bar:[219,268],cloth:[[384,363],[376,374],[364,411],[380,439],[390,474],[415,468],[424,437],[403,408],[414,389],[407,376]],face:0},
{t:103.713,body:[[341,164],[374,153],[415,151],[441,165],[470,176],[492,188],[500,208],[474,235],[439,245],[408,231],[376,213],[340,205]],left:[[344,168],[323,179],[311,196],[311,219],[324,232],[337,230],[351,222],[363,205],[365,184]],right:[[459,172],[484,178],[510,167],[536,161],[550,165],[561,182],[556,199],[533,207],[499,215],[465,229]],lh:[[320,220],[319,232],[330,242],[341,236],[345,228],[338,221],[329,216]],rh:[[554,165],[566,164],[581,176],[584,187],[581,196],[568,195],[554,193],[547,188],[551,180],[556,171]],
legs:[[344,194],[286,220],[255,270],[210,362],[168,478],[161,536],[235,564],[257,498],[281,413],[303,433],[302,547],[422,563],[434,443],[432,327],[421,244]],head:[418,125,52,50,-83],
strap:[[399,155],[398,173],[414,193],[421,229]],strap2:[[399,155],[382,170],[367,184]],fan:[320,280,48],urn:[730,193,67,135],counter:[355,378],bar:[219,261],cloth:[[421,345],[435,350],[444,353],[452,355],[450,358],[435,359],[427,357],[420,355],[419,350],[419,347]],face:.25},
{t:104.046,body:[[277,394],[302,378],[342,382],[373,404],[403,423],[423,453],[439,493],[445,540],[402,556],[333,553],[270,550],[238,540]],left:[[280,397],[255,411],[238,450],[227,494],[225,540],[264,552],[280,517],[298,476],[300,436]],right:[[374,407],[395,423],[413,452],[430,482],[445,520],[448,549],[426,548],[410,521],[397,486],[368,460]],lh:[[224,532],[264,533],[263,550],[250,563],[230,565],[221,553],[220,544]],rh:[[430,528],[446,529],[452,549],[463,568],[450,573],[440,568],[430,571],[423,569],[421,547],[428,539]],
legs:[[260,530],[310,530],[353,532],[403,530],[438,541],[453,570],[447,602],[420,618],[391,617],[355,598],[322,610],[282,617]],head:[298,277,92,121,-6],
strap:[[366,399],[350,445],[340,493],[343,550]],strap2:[[285,404],[267,442],[260,490]],fan:[333,270,45],urn:[728,194,64,126],counter:[342,367],bar:[218,260],cloth:[[384,337],[397,340],[411,339],[419,342],[418,345],[404,349],[392,347],[386,346],[384,342],[384,339]],face:1},
{t:104.246,body:[[250,201],[279,179],[321,181],[352,211],[387,224],[410,245],[407,298],[392,351],[381,403],[338,418],[244,414],[206,400]],left:[[252,204],[221,215],[185,238],[157,214],[144,181],[124,155],[108,182],[119,236],[143,287],[196,310],[236,271]],right:[[366,224],[399,231],[420,272],[437,314],[465,372],[492,422],[486,451],[465,454],[444,424],[412,375],[389,327]],lh:[[122,166],[141,170],[160,191],[170,212],[167,230],[153,235],[135,224]],rh:[[469,438],[489,441],[491,467],[488,486],[475,490],[466,483],[454,484],[446,478],[450,459],[461,447]],
legs:[[214,401],[276,410],[339,405],[374,402],[385,447],[391,505],[394,549],[324,564],[307,558],[285,539],[259,553],[220,554]],head:[290,86,96,124,5],
strap:[[355,207],[345,255],[325,318],[298,409]],strap2:[[247,225],[231,285],[225,399]],fan:[337,270,44],urn:[728,193,62,119],counter:[332,357],bar:[218,255],cloth:[[128,139],[118,149],[116,170],[128,199],[139,214],[151,203],[151,184],[144,162],[137,146],[132,139]],face:1}
];
const mix=(a,b,u)=>a+(b-a)*u;
function equal(p,n){let q=p.map(v=>v.slice());while(q.length<n){let j=0,m=-1;for(let i=0;i<q.length;i++){let a=q[i],b=q[(i+1)%q.length],d=(a[0]-b[0])**2+(a[1]-b[1])**2;if(d>m){m=d;j=i}}let a=q[j],b=q[(j+1)%q.length];q.splice(j+1,0,[(a[0]+b[0])*.5,(a[1]+b[1])*.5])}return q}
function sample(t){if(!Number.isFinite(t))return null;let i=0;while(i<F.length-2&&t>F[i+1].t)i++;let a=F[i],b=F[i+1],u=Math.max(0,Math.min(1,(t-a.t)/(b.t-a.t)));if(u<=0)return a;if(u>=1)return b;let o={};for(const k in a){let x=a[k],y=b[k];if(Array.isArray(x)&&Array.isArray(x[0])){let n=Math.max(x.length,y.length);x=equal(x,n);y=equal(y,n);o[k]=x.map((p,j)=>p.map((v,l)=>mix(v,y[j][l],u)))}else o[k]=Array.isArray(x)?x.map((v,j)=>mix(v,y[j],u)):mix(x,y,u)}return o}
function path(p,s=.12){let q=new Path2D();q.moveTo(...p[0]);for(let i=0;i<p.length;i++){let a=p[(i-1+p.length)%p.length],b=p[i],c=p[(i+1)%p.length],d=p[(i+2)%p.length];q.bezierCurveTo(b[0]+(c[0]-a[0])*s,b[1]+(c[1]-a[1])*s,c[0]-(d[0]-b[0])*s,c[1]-(d[1]-b[1])*s,c[0],c[1])}q.closePath();return q}
function fill(c,p,col,s=.12){c.fillStyle=col;c.fill(path(p,s))}
function grad(c,x,y,x1,y1,col){let g=c.createLinearGradient(x,y,x1,y1);col.forEach((v,i)=>g.addColorStop(i/(col.length-1),v));return g}
function line(c,p,col,w=1){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(...p[0]);for(let i=1;i<p.length;i++)c.lineTo(...p[i]);c.stroke()}
function ellipse(c,x,y,rx,ry,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill()}
function glass(c,x,y,i){let w=11+(i%3),h=25+i%4*2;let p=path([[x-w/2,y-h],[x+w/2,y-h],[x+w*.45,y-h*.48],[x+2,y-8],[x-2,y-8],[x-w*.4,y-h*.48]],.1);c.fillStyle='rgba(219,210,210,.11)';c.fill(p);c.strokeStyle='rgba(231,221,213,.58)';c.lineWidth=.7;c.stroke(p);line(c,[[x,y-8],[x,y-1]],'rgba(236,221,209,.61)',.85);line(c,[[x-w/2,y-1],[x+w/2,y-1]],'rgba(231,216,208,.7)',.85)}
function background(c,k){
 const y=k.bar[0],b=k.bar[1],cy=k.counter[0],cy2=k.counter[1],p=k.fan[0]-160;
 c.fillStyle=grad(c,120,0,840,300,['#79534c','#6a4840','#9a7775','#8c7374']);c.fillRect(120,0,720,540);
 for(let i=0;i<8;i++){let yy=i*31;line(c,[[120,yy],[840,yy+1]],'rgba(79,50,47,.26)',1.3)}
 for(let i=0;i<5;i++){let x=193+i*112+p*.38;c.fillStyle=grad(c,x-17,0,x+17,0,['#634139','#56352d','#b38a7f','#815d54']);c.fillRect(x-19,0,38,y);line(c,[[x+6,0],[x+32,y]],'rgba(217,188,180,.67)',2.5)}
 c.fillStyle=grad(c,120,y,120,b,['#624235','#2d1d17','#462d22','#291b17']);c.fillRect(120,y-8,720,b-y+13);
 for(let i=0;i<5;i++){c.fillStyle='rgba(187,151,112,.20)';c.fillRect(120,y+i*6,720,2)}
 for(let i=0;i<25;i++)glass(c,487+i*8,b-39,i);
 for(let i=0;i<11;i++)glass(c,492+i*17,b-62,i+2);
 c.fillStyle=grad(c,120,b,840,cy,['#d1c5eb','#e1badd','#e7cbe6','#f0c8dd']);c.fillRect(120,b,720,cy-b+5);
 // Front wooden counter and pale decorative panels.
 fill(c,[[120,cy-4],[840,cy2-4],[840,540],[120,540]],grad(c,120,cy,840,540,['#42201b','#2d1511','#6a291e']),.01);
 fill(c,[[120,cy-10],[840,cy2-10],[840,cy2+18],[120,cy+18]],grad(c,120,cy-10,120,cy+20,['#252122','#443330','#181011']),.035);
 line(c,[[120,cy+15],[840,cy2+15]],'rgba(157,76,44,.64)',3.0);
 for(let i=0;i<3;i++){let x=140+i*285;fill(c,[[x,cy+65],[x+132,cy+71],[x+137,540],[x,540]],grad(c,x,cy+65,x+100,540,['#ab685b','#ca8c77','#b76f5e']),.02)}
}
function props(c,k){
 const [fx,fy,fr]=k.fan,[ux,uy,uw,uh]=k.urn,cy=(k.counter[0]+k.counter[1])/2;
 // Silver stationary fan and transparent rotating blade material.
 ellipse(c,fx,cy-1,fr*.53,6,'#aaa59d');line(c,[[fx,fy+fr*.7],[fx,cy-7]],'#b8b4ae',4.2);
 let ring=grad(c,fx-fr,fy-fr,fx+fr,fy+fr,['#f0e4d7','#b1aeb2','#b9b3ab','#888483']);
 ellipse(c,fx,fy,fr,fr*.87,'rgba(193,190,199,.20)');
 c.strokeStyle=ring;c.lineWidth=2.3;c.beginPath();c.ellipse(fx,fy,fr,fr*.87,0,0,6.283185);c.stroke();
 for(let i=0;i<5;i++){let a=i*6.283185/5+.3;c.save();try{c.translate(fx,fy);c.rotate(a);fill(c,[[0,0],[6,-13],[fr*.77,-13],[fr*.86,4],[fr*.64,17],[12,8]],grad(c,0,0,fr,14,['rgba(193,190,195,.15)','rgba(224,219,224,.52)','rgba(141,140,149,.20)']));}finally{c.restore()}}
 for(let i=0;i<16;i++){let a=i*6.283185/16;line(c,[[fx,fy],[fx+fr*Math.cos(a),fy+fr*.87*Math.sin(a)]],'rgba(221,216,213,.27)',.6)}
 ellipse(c,fx,fy,7,6,'#9d9080');
 // Two burgundy candles and gold holders.
 for(let i=0;i<2;i++){let x=fx+fr+35+i*38,base=cy-7;c.fillStyle='#673226';c.fillRect(x-4,base-68,8,58);ellipse(c,x,base-7,8,4,'#bf8a43');ellipse(c,x,base-2,12,4,'#c29a55')}
 // Glass jars on foreground counter, not merged with actor.
 for(let i=0;i<9;i++){let x=ux-160+i%5*19,y=cy-7-Math.floor(i/5)*7;c.fillStyle='rgba(214,226,215,.17)';c.fillRect(x-8,y-28,16,28);c.strokeStyle='rgba(208,218,208,.63)';c.lineWidth=.8;c.strokeRect(x-8,y-28,16,28);line(c,[[x-8,y-27],[x+8,y-27]],'rgba(231,235,222,.81)',1.4)}
 // Tall chrome urn, front red detail, exact right position, thin stem and tap.
 const xp=ux-uw/2,yp=uy+uh;
 let mg=grad(c,xp,uy,xp+uw,uy,['#dcd4db','#8d8a92','#e8d9e7','#68707a','#b5a3b6','#d1c2d5','#7b7a82']);
 fill(c,[[xp,uy+13],[xp+12,uy+2],[xp+uw-13,uy+2],[xp+uw,uy+12],[xp+uw-1,yp-12],[xp+uw-13,yp],[xp+12,yp],[xp,yp-14]],mg,.05);
 ellipse(c,ux,uy+9,uw*.47,9,mg);ellipse(c,ux,uy-1,7,5,'#b84027');
 c.strokeStyle='rgba(247,227,211,.68)';c.lineWidth=2;c.strokeRect(xp+7,uy+21,uw-14,uh-38);
 for(let k=0;k<3;k++)line(c,[[xp+5,yp-25+k*6],[xp+uw-4,yp-25+k*6]],'rgba(127,99,58,.68)',2);
 ellipse(c,ux+4,uy+uh*.39,6,5,'#aa302b');
 c.fillStyle=mg;c.fillRect(ux-7,yp,14,Math.max(7,cy-yp-4));ellipse(c,ux,cy-3,26,7,mg);
 line(c,[[xp+uw,yp-41],[xp+uw+21,yp-41],[xp+uw+34,yp-48]],'#bca17c',4);
 line(c,[[xp+uw+27,yp-48],[xp+uw+27,yp-61]],'#856c55',2.8);
 line(c,[[xp+uw+18,yp-62],[xp+uw+36,yp-62]],'#7f2d2c',2.4);
}
function head(c,k){
 let [x,y,w,h,r]=k.head;c.save();try{c.translate(x+w/2,y+h/2);c.rotate(r*Math.PI/180);c.scale(w/90,h/115);
 let skin=grad(c,-42,-30,40,50,['#85513f','#ad7559','#9f604d','#6c4135']);
 fill(c,[[-37,-38],[-25,-53],[12,-56],[33,-42],[42,-14],[33,13],[18,43],[0,56],[-23,43],[-36,21],[-43,-9]],skin,.16);
 fill(c,[[-42,-11],[-43,-37],[-28,-54],[0,-60],[30,-52],[40,-34],[32,-16],[19,-30],[-4,-32],[-29,-27]],'#30241f',.13);
 if(k.face>.18){let a=k.face;c.globalAlpha*=a;
 line(c,[[-27,-5],[-17,-9],[-6,-7]],'#55352b',1.8);line(c,[[10,-7],[20,-8],[28,-4]],'#543329',1.6);
 line(c,[[3,-3],[-1,13],[7,16]],'rgba(111,58,45,.80)',1.8);
 line(c,[[-13,30],[0,31],[17,28]],'#6c3b34',2.1);}
 }finally{c.restore()}
}
function draw(c,t){
 if(!Number.isFinite(t)||t<102.813||t>=104.313||H.shot72SourceOff)return false;let k=sample(t);
 c.save();try{c.fillStyle='#000';c.fillRect(0,0,1280,720);c.scale(4/3,4/3);c.beginPath();c.rect(120,0,720,540);c.clip();background(c,k);props(c,k);
 const [x,y,w,h]=k.head,skin=grad(c,x,y,x+w,y+h,['#8b5540','#a66d51','#704335']);
 // Trace the actual whole body through the inversion: pants above head first,
 // then travel through foreground and back to standard upright position.
 fill(c,k.legs,grad(c,260,0,490,540,['#2a292c','#171719','#191a1b','#30312e']),.10);
 const white=grad(c,300,140,500,440,['#f5dbe9','#f2d8e5','#d5bdd7','#fbe8e9','#cbb9cd']);
 fill(c,k.body,white,.12);fill(c,k.left,white,.12);fill(c,k.right,white,.12);
 fill(c,k.lh,skin,.11);fill(c,k.rh,skin,.11);
 line(c,k.strap,'#b61b2d',6.2);line(c,k.strap2,'#c72839',6.1);
 line(c,k.strap,'rgba(246,99,97,.38)',1.25);line(c,k.strap2,'rgba(246,99,97,.40)',1.25);
 head(c,k);
 // Real hanging pink cloth is present only at anchors where visible; tiny near
 // invisible geometry at later anchors rather than inventing cloth in hand.
 fill(c,k.cloth,grad(c,270,338,420,540,['#d59cbc','#ffdbeb','#f2b7d7','#bd7c9f']),.12);
 }finally{c.restore()}return true
}
// Compose the whole source scene separately. Only successful composition
// takes the #72 renderer route; errors preserve original entire scene.
let layer=null,fault=null;
function renderLayer(ctx,t){
 if(H.shot72SourceOff||fault||!Number.isFinite(t)||t<102.813||t>=104.313)return false;
 try{if(!layer){layer=typeof OffscreenCanvas==='function'?new OffscreenCanvas(1280,720):root.document.createElement('canvas');layer.width=1280;layer.height=720;}
 const lc=layer.getContext('2d');if(!lc)throw Error('shot72 layer unavailable');
 lc.setTransform(1,0,0,1,0,0);lc.globalAlpha=1;lc.globalCompositeOperation='source-over';lc.clearRect(0,0,1280,720);
 if(!draw(lc,t))return false;ctx.save();try{ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.drawImage(layer,0,0);}finally{ctx.restore()}
 return true;}catch(e){fault=e&&e.message?e.message:String(e);return false}
}
H.shot72SourceStage={sample,draw:renderLayer,status:()=>({active:!H.shot72SourceOff&&!fault,fault})};
})(typeof window!=='undefined'?window:globalThis);
