/* Source-informed S01 close macro: seven supplied stills were viewed, no image
 * used at runtime. 640x360 coordinates; only visible folds and fingers.
 * Engraved warm bronze surface, ochre-champagne fine creases, dark hand cavity.
 * No source logo/branding, watermark, circle, footage or audio. */
(function(global){'use strict';
const A=global.HejiA;if(!A?.scenes?.hands)return;const old=A.scenes.hands;
let cache=null,layer=null,g=null,fault=null;const textures=new Map();
const P=d=>new Path2D(d),cl=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
function rng(seed){return()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);}
function grad(c,x0,y0,x1,y1,colors){const q=c.createLinearGradient(x0,y0,x1,y1);for(let i=0;i<colors.length;i++)q.addColorStop(i/(colors.length-1),colors[i]);return q;}
function radial(c,x,y,r,c0,c1){const q=c.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c0);q.addColorStop(1,c1);return q;}
function fill(c,p,col,a=1){c.save();c.globalAlpha*=a*.60;c.fillStyle=col;c.fill(p);c.restore();}
function line(c,p,col,w,a=1){c.save();c.globalAlpha*=a;c.strokeStyle=col;c.lineWidth=w;c.stroke(p);c.restore();}
function ink(c,s,col,w=1,a=1){let p=typeof s==='string'?P(s):s;line(c,p,'#070301',w+1.05,a*.70);c.save();c.translate(-.35,-.42);line(c,p,col,w*1.10,Math.min(1,a*1.25));c.restore();}
function features(c,arr,col,w,a){arr.forEach((s,i)=>ink(c,s,col,w*(.78+.22*(i%3===0)),a*(.75+.25*(i%4===0))));}
function texture(c,shape,x,y,w,h,seed,n,angle,bright,bend=.55){
 let cached=textures.get(seed);if(!cached){const r=rng(seed),fine=new Path2D(),coarse=new Path2D(),dots=new Path2D();
 for(let i=0;i<n;i++){let xx=x+(r()-.5)*w,yy=y+(r()-.5)*h;let nx=(xx-x)/(w*.5),ny=(yy-y)/(h*.5);if(nx*nx+ny*ny>1.55)continue;
 // Irregular clusters, local blank skin pockets and short interleaving lines.
 const patch=.50+.25*Math.sin(nx*7.2+ny*4.1+seed*.017)+.17*Math.sin(ny*12.1-nx*2.4);if(r()>cl(patch,.12,.91))continue;
 let an=angle+bend*nx+.55*ny+.31*Math.sin(nx*9+ny*5)+(r()-.5)*1.46,len=.55+r()*5.5,dx=Math.cos(an)*len,dy=Math.sin(an)*len,p=i%5===0?coarse:fine;
 p.moveTo(xx,yy);p.quadraticCurveTo(xx+dx*.43+(r()-.5)*.7,yy+dy*.47+(r()-.5)*.7,xx+dx,yy+dy);
 if(i%8===0){dots.moveTo(xx+1.2,yy-.8);dots.lineTo(xx+1.45,yy-.65);}
 }
 textures.set(seed,{fine,coarse,dots});cached=textures.get(seed);}
 const {fine,coarse,dots}=cached;c.save();c.clip(shape);line(c,fine,bright,.35,.73);line(c,coarse,bright,.57,.84);line(c,dots,'#f3d3a2',.52,.58);c.restore();
}
function construct(){
 const palm=P('M633 65 C607 54 584 51 558 53 C524 58 493 63 472 61 C444 62 424 51 403 53 C369 54 342 71 324 94 C317 105 314 114 314 128 C316 143 315 171 319 180 C302 181 288 185 274 197 C265 200 249 197 233 194 C216 191 209 195 212 209 C213 227 230 248 252 267 C269 283 293 295 319 295 C351 294 383 285 414 274 C460 259 506 244 553 220 C586 206 611 191 640 175 L640 68 Z');
 const nearPad=P('M267 196 C283 181 303 176 322 181 C353 191 378 211 403 234 C416 248 434 258 450 261 C408 280 362 292 330 292 C305 288 280 269 264 247 C254 230 250 211 267 196 Z');
 const middle=P('M315 128 C328 103 342 84 375 71 C405 61 447 66 470 82 C471 107 453 129 428 151 C400 175 354 190 318 183 Z');
 const heel=P('M475 62 C513 63 536 56 560 54 C592 51 620 60 640 70 L640 178 C611 192 588 211 555 224 C523 237 488 250 447 262 C459 244 474 225 481 194 C493 169 504 143 506 122 C505 98 487 81 475 62 Z');
 const thumb=P('M220 109 C232 99 248 99 260 106 C271 116 276 130 279 146 C294 159 311 163 312 176 C307 190 293 196 274 195 C248 195 222 183 213 169 C208 153 209 138 214 125 C215 117 217 114 220 109 Z');
 const fingers=[
 {p:'M139 150 C149 142 165 145 180 153 C191 160 199 174 205 186 C211 199 222 207 234 217 C223 222 209 217 196 208 C182 199 173 187 163 179 C150 175 141 163 139 150 Z',hi:'M140 151 C151 141 171 148 183 156 C193 164 196 174 205 187',crease:['M169 153 Q177 160 180 169','M183 168 Q190 177 191 183','M197 187 Q205 197 215 199'],x:183,y:183,w:92,h:70,seed:71},
 {p:'M138 173 C148 165 164 169 178 177 C193 187 199 200 207 214 C216 225 232 236 238 247 C231 251 220 249 208 243 C190 232 177 219 166 210 C150 199 139 190 137 179 Z',hi:'M137 176 C149 167 164 170 177 179 C184 183 191 190 196 199',crease:['M153 174 Q166 181 171 188','M170 185 Q182 193 183 202','M190 205 Q199 216 209 219','M199 218 Q208 232 217 234'],x:181,y:211,w:108,h:90,seed:74},
 {p:'M174 194 C185 184 201 184 214 192 C224 200 225 215 224 226 C223 238 228 249 237 257 L249 270 C253 280 246 287 237 282 C222 275 207 263 193 249 C181 235 174 222 172 213 C168 205 169 199 174 194 Z',hi:'M174 194 C187 183 204 188 214 199 C222 207 224 216 223 225',crease:['M185 191 Q196 201 200 209','M205 196 Q215 205 216 217','M211 221 Q216 233 219 240','M227 249 Q232 257 238 260'],x:209,y:240,w:81,h:100,seed:86},
 {p:'M228 249 C240 240 252 238 264 243 C280 250 289 260 299 269 C313 279 323 286 320 294 C315 302 302 302 289 298 C270 292 253 280 240 271 C228 262 225 256 228 249 Z',hi:'M228 249 C241 240 253 239 265 244 C280 250 288 261 297 268',crease:['M245 247 Q254 254 259 260','M261 248 Q270 258 274 266','M278 266 Q289 278 299 282'],x:276,y:276,w:100,h:64,seed:99}
 ];
 const upper=[
 {p:'M201 -8 C184 4 162 19 148 38 C138 52 137 69 144 77 C158 83 176 68 190 54 C207 38 221 20 230 0 Z',hi:'M151 72 C141 61 150 45 162 32 Q179 14 193 8',x:180,y:41,w:93,h:92,seed:300},
 {p:'M249 -9 C228 9 207 31 191 48 C175 62 160 76 150 92 C143 105 148 115 163 109 C181 99 205 79 219 63 C238 45 258 20 271 0 Z',hi:'M150 103 C153 86 174 69 190 57 C207 38 225 19 237 8',x:206,y:53,w:106,h:124,seed:305},
 {p:'M219 -12 C210 1 206 17 211 33 C216 47 219 54 220 67 C221 82 226 96 235 104 C245 111 255 107 261 96 C268 80 266 64 262 51 C258 35 258 17 260 -6 Z',hi:'M222 0 C209 21 219 45 222 63 C223 83 230 99 240 104',x:240,y:52,w:65,h:119,seed:318},
 {p:'M263 -9 C260 14 261 31 267 48 C274 65 276 81 277 94 C279 107 285 111 294 104 C309 90 315 72 323 53 C332 37 349 15 359 -2 Z',hi:'M270 0 Q264 23 272 46 C280 62 281 84 283 96 Q284 106 290 104',x:302,y:45,w:106,h:130,seed:324},
 {p:'M349 -7 C330 6 317 21 307 41 C296 61 292 76 294 87 C295 101 305 108 315 100 C331 88 344 72 356 53 C373 33 405 21 437 15 C470 11 520 13 555 24 L560 -5 Z',hi:'M352 0 C333 11 321 27 311 44 C300 61 295 78 298 91 Q304 101 311 99',x:370,y:42,w:161,h:115,seed:351}
 ];
 return {palm,nearPad,middle,heel,thumb,fingers,upper};
}
// Motion expressed in this receiving palm's 640×360 coordinates, not camera.
function grainShift(j,t){if(j%7!==0)return [0,0];let k=cl((t-.28)/2.35,0,1),ph=j*.71,settle=k*k*(3-2*k);return [Math.sin(t*2.7+ph)*(.60+settle*1.1),settle*(1.6+(j%5)*.40)+Math.sin(t*3.2+ph)*.48];}
function grainProbe(t){const rr=rng(8141),a=[];for(let j=0;j<85;j++){let x=218+rr()*83,y=155+rr()*42;if(y<162+Math.sin(x*.08)*4&&rr()<.65)continue;rr();rr();if(j%7===0){let d=grainShift(j,t);a.push({j,base640:[x,y],point640:[x+d[0],y+d[1]],offset640:d});}}return a;}
function draw(c,t){if(!cache)cache=construct();const m=cache;c.save();c.scale(2,2);c.lineCap='round';c.lineJoin='round';
 // Source-visible dark surrounding arm/cavity, not a new field or false soil heap.
 let dark=P('M0 77 C74 69 112 81 145 112 C172 138 189 157 206 189 C228 230 247 267 267 302 C169 311 102 296 40 265 L0 238 Z');
 fill(c,dark,grad(c,14,77,226,280,['#160e08','#070402','#000000']),.7);texture(c,dark,83,151,160,170,920,450,.8,'#8a6133',.3);
 let cavity=P('M140 104 C178 89 222 85 268 96 C303 104 319 142 318 176 C290 193 268 199 240 193 C207 188 160 167 142 150 C129 139 126 119 140 104 Z');
 fill(c,cavity,grad(c,175,97,308,194,['#160d06','#080402','#010100']),1);texture(c,cavity,225,151,160,93,105,300,.2,'#966332',1.0);
 // Receiving thumb behind the pinching hand and the cavity's front rim.
 fill(c,m.thumb,grad(c,212,106,287,182,['#75502d','#29190d','#050201']),.64);
 fill(c,m.thumb,radial(c,233,124,59,'#a9825078','#0a040000'),.49);texture(c,m.thumb,239,142,69,82,111,430,1.2,'#d9ad75',.48);
 features(c,['M217 135 Q223 121 233 114','M230 166 Q248 176 267 176','M250 121 Q262 131 267 143'], '#d7ac79',.82,.77);
 // Dark rough fragments nest in the contact notch, with no isolated spherical
 // mass or fresh hand anatomy. Small broken edges follow the source dent.
 c.save();c.clip(cavity);var rr=rng(8141),pieces=new Path2D(),fines=new Path2D();
 for(var j=0;j<85;j++){var xx=218+rr()*83,yy=155+rr()*42;if(yy<162+Math.sin(xx*.08)*4&&rr()<.65)continue;var w=.7+rr()*3.1,h=.4+rr()*2.2,shift=grainShift(j,t);xx+=shift[0];yy+=shift[1];pieces.moveTo(xx-w,yy);pieces.lineTo(xx-w*.2,yy-h);pieces.lineTo(xx+w*.65,yy-h*.35);pieces.lineTo(xx+w,yy+h*.4);if(j%3===0){fines.moveTo(xx-w*.6,yy+h);fines.lineTo(xx+w*.6,yy+h*.5);}}
 line(c,pieces,'#ac7f45',.56,.62);line(c,fines,'#d8ae70',.38,.38);c.restore();
 // Main receiving palm. Dense micro engraving is subordinate to 3 large anatomical pads.
 fill(c,m.palm,grad(c,321,64,630,292,['#755231','#4b331d','#171008']),.98);
 c.save();c.clip(m.palm);
 fill(c,m.middle,grad(c,320,92,475,188,['#a47b4b','#6a492a','#321e0e']),.86);
 fill(c,m.heel,grad(c,487,55,624,242,['#8b6036','#4c321b','#140b04']),.84);
 fill(c,m.nearPad,grad(c,277,190,441,278,['#aa7b49','#5d3f23','#140b04']),.86);
 fill(c,m.palm,radial(c,365,151,144,'#a9824a64','#1a0d0100'),.65);
 fill(c,m.palm,radial(c,553,95,105,'#a67d4966','#11080000'),.8);
 fill(c,m.palm,radial(c,337,211,104,'#c09a5c50','#09030100'),.72);
 let creases=[
 'M315 119 C337 117 353 111 374 97 C391 86 404 76 424 65',
 'M317 144 C344 145 366 140 392 126 C423 108 446 94 454 78',
 'M317 178 C352 182 372 175 394 165 C423 151 452 134 479 121',
 'M316 154 C326 155 339 155 354 150 Q375 142 389 134',
 'M473 65 Q475 86 474 104 Q474 116 470 125',
 'M428 69 C420 92 415 112 405 132 Q399 143 389 149',
 'M450 72 C438 94 433 117 427 138 Q425 153 420 165',
 'M313 131 C332 132 343 128 356 122 Q368 118 380 112',
 'M270 198 C301 214 326 231 346 246 C368 261 393 270 413 273',
 'M252 202 C276 220 294 238 321 254 C338 265 356 272 376 278',
 'M262 221 C292 230 314 247 332 262 Q349 275 361 280',
 'M412 178 C441 180 469 172 493 162 C522 151 552 135 577 129',
 'M445 187 Q469 187 492 180 C519 171 550 157 580 144',
 'M492 205 Q523 195 552 183 Q584 170 612 156',
 'M321 185 Q341 186 352 191 Q376 198 400 199',
 'M352 151 Q357 169 356 179','M367 146 Q370 160 372 173','M383 138 Q389 153 390 163',
 'M329 141 Q333 152 333 166','M344 150 Q347 163 344 178','M357 119 Q364 128 366 137',
 'M375 106 Q385 118 387 129','M394 95 Q404 108 404 120','M412 89 Q421 102 423 113',
 'M323 172 Q330 171 334 176','M328 183 Q344 181 357 185','M378 186 Q396 181 411 177',
 'M251 209 Q268 220 277 237','M273 207 Q283 215 292 224','M292 221 Q305 227 315 238','M306 242 Q315 253 325 258','M334 255 Q347 262 351 269',
 'M460 195 Q474 201 486 211','M485 180 Q503 187 510 198','M502 172 Q518 179 530 187'
 ];
 features(c,creases,grad(c,315,64,623,286,['#fff0ce','#d9ad70','#7b512d']),1.12,.98);
 texture(c,m.palm,470,172,330,244,122,2000,-.46,'#dab17d',.65);
 texture(c,m.middle,388,129,160,135,123,1550,1.1,'#f0c992',.78);
 texture(c,m.nearPad,344,234,163,110,125,1350,.48,'#e0bc86',.62);
 texture(c,m.heel,555,137,178,166,129,850,-.50,'#c99863',.44);
 c.restore();
 line(c,P('M315 118 C319 101 337 82 359 68 C386 53 416 48 442 55 M472 61 C504 63 524 56 558 53 C584 51 609 54 633 65'), '#f4d3a0',1.15,.81);
 line(c,P('M317 179 C303 181 286 185 274 197 Q263 202 250 197 M320 294 Q350 296 386 282'), '#d3ab76',1.02,.81);
 // Four source-visible curled lower fingers, each occluded by the one in front.
 m.fingers.forEach((d,i)=>{const p=P(d.p);fill(c,p,grad(c,d.x-d.w*.35,d.y-d.h*.5,d.x+d.w*.3,d.y+d.h*.5,['#8b633e','#3b2919','#080402']),.98);
 fill(c,p,radial(c,d.x-d.w*.19,d.y-d.h*.30,d.w*.46,'#c29a6b99','#06020000'),.84);
 texture(c,p,d.x,d.y,d.w,d.h,d.seed,510,.68,'#d8b687',.75);features(c,d.crease,'#e8bd8a',.78,.90);line(c,P(d.hi),'#ffe0af',1.15,.92);
 });
 // Upper hand: small source-observed camera-relative displacement and individual
 // creases. No extra fingers hidden behind crop boundaries.
 const drift=key(t,[[0,.12],[.4,0],[.8,-14],[1.2,-1],[1.5,0],[1.9,1],[2.4,-1],[2.8,-4],[3,-4]]);
 c.save();c.translate(drift,0);
 m.upper.forEach((d,i)=>{const p=P(d.p);let far=i<2;fill(c,p,grad(c,d.x-d.w*.33,d.y-d.h*.50,d.x+d.w*.36,d.y+d.h*.50,far?['#765333','#362314','#090402']:['#bc965e','#785231','#130b05']),far?.73:.98);
 fill(c,p,radial(c,d.x-d.w*.20,d.y-d.h*.18,d.w*.45,far?'#b68a4b64':'#d5b17aab','#10070000'),.85);
 texture(c,p,d.x,d.y,d.w,d.h,d.seed,far?460:950,1.13,'#ebc58e',.82);
 line(c,P(d.hi),'#ffe5b8',far?.92:1.17,far?.60:.96);
 if(i===2)features(c,['M211 17 Q226 20 250 15','M214 28 Q230 32 256 27','M220 47 Q230 50 257 45','M223 58 Q235 62 262 56','M224 71 Q235 68 260 65','M230 82 Q240 81 262 77','M231 94 Q245 98 255 93','M229 0 Q224 25 229 41','M240 1 Q237 22 241 35'], '#edc38d',.84,.78);
 if(i===3)features(c,['M268 11 Q281 17 309 12','M269 24 Q287 30 312 22','M274 42 Q288 47 308 40','M278 54 Q288 61 307 52','M281 68 Q292 73 302 67','M281 86 Q290 91 296 84','M289 0 Q282 17 284 31','M305 1 Q293 23 295 34'],'#dcb37c',.84,.74);
 if(i===4)features(c,['M337 15 Q350 27 371 29','M323 32 Q342 35 357 44','M312 47 Q333 49 346 60','M303 63 Q321 62 333 75','M298 79 Q309 80 319 88','M355 1 Q347 9 348 17','M370 4 Q359 18 359 25','M383 1 Q381 14 371 22'], '#e5bb82',.9,.73);
 });
 c.restore();
 // Tiny germinating seed at the actual pale curved feature, not a detached icon.
 const tip=key(t,[[0,3],[.4,6],[.8,12],[1.2,21],[1.5,26],[1.9,30],[2.4,37],[2.8,45],[3,47]]);
 if(t>.18){let a=cl((t-.18)/.2,0,1),sp=new Path2D();sp.moveTo(317,121);sp.bezierCurveTo(317+tip*.27,120,317+tip*.67,122+tip*.12,317+tip,121+tip*.41);
 line(c,sp,'#3f2c17',2.6,a);line(c,sp,'#fff0c8',1.68,a);if(t>1.25){let q=new Path2D();q.moveTo(317+tip*.90,121+tip*.36);q.quadraticCurveTo(317+tip*.8,117+tip*.13,317+tip*.67,118+tip*.09);line(c,q,'#d3a869',.76,a*.7);}}
 c.restore();}
function key(t,keys){for(let i=1;i<keys.length;i++)if(t<=keys[i][0])return lerp(keys[i-1][1],keys[i][1],cl((t-keys[i-1][0])/(keys[i][0]-keys[i-1][0]),0,1));return keys.at(-1)[1];}
function renderer(ctx,t,alpha,u,flashes){if(A.s01V3Off||A.hifiOff||fault||!Number.isFinite(t)||t<0||t>=3||!Number.isFinite(alpha))return old.apply(this,arguments);if(alpha<=.005)return;
 try{const fade=cl((3-t)/.085,0,1);if(fade<1)old(ctx,t,alpha*(1-fade),u,flashes);if(!layer){layer=typeof global.OffscreenCanvas==='function'?new global.OffscreenCanvas(1280,720):global.document.createElement('canvas');layer.width=1280;layer.height=720;g=layer.getContext('2d');if(!g)throw Error('layer missing');}
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,1280,720);g.globalAlpha=1;g.globalCompositeOperation='source-over';draw(g,t);
 let light=key(t,[[0,.08],[.4,.36],[.8,.72],[1.2,.98],[1.5,1],[1.9,1],[2.4,1],[2.8,1],[3,1]]);
 ctx.save();try{ctx.globalCompositeOperation='screen';ctx.globalAlpha*=alpha*fade*light;ctx.drawImage(layer,0,0,1280,720);}finally{ctx.restore();}
 }catch(e){fault=String(e?.message||e);return old.apply(this,arguments);}}
 A.s01V3={motionProbe:t=>({soilOffsets:grainProbe(t),receivingPalmAnchor640:[315,179],pincherX640:key(t,[[0,.12],[.4,0],[.8,-14],[1.2,-1],[1.5,0],[1.9,1],[2.4,-1],[2.8,-4],[3,-4]]),seedTip640:[317+key(t,[[0,3],[.4,6],[.8,12],[1.2,21],[1.5,26],[1.9,30],[2.4,37],[2.8,45],[3,47]]),121+key(t,[[0,3],[.4,6],[.8,12],[1.2,21],[1.5,26],[1.9,30],[2.4,37],[2.8,45],[3,47]])*.41]}),status:()=>({fault,active:!fault&&!A.s01V3Off,window:[0,3]}),restore:()=>{A.scenes.hands=old;layer=g=null;},sourceAnchors:()=>({pts:[.4,.8,1.2,1.5,1.9,2.4,2.8],canvas:[640,360],receivingPalm:[315,54,633,295],thumb:[213,99,312,195],pincher:[210,0,359,111],fourVisibleLowerFingers:true,seedStart:[317,121],sourceIsStillNotRuntimeAsset:true})};A.scenes.hands=renderer;
})(typeof window!=='undefined'?window:globalThis);
