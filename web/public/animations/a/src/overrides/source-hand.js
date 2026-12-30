/* S01, manual vector reconstruction of the actual provided silent 1.500s still.
 * Landmarks are in its 960x528 view: broad receiving palm from right, four curled
 * digits at lower left, pinching hand from above and a small seed, NO soil heap.
 * Source still not loaded by this program; all shapes and engraving are paths. */
(function(global){
 'use strict';
 var A=global.HejiA;if(!A||!A.scenes||!A.scenes.hands)return;
 var original=A.scenes.hands;
 function rng(seed){return function(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
 function P(s){return new Path2D(s);}
 function gradient(ctx,x0,y0,x1,y1,cols){var g=ctx.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,cols[0]);g.addColorStop(.45,cols[1]);g.addColorStop(1,cols[2]);return g;}
 function direction(ctx,bright){return gradient(ctx,185,18,910,460,bright?['#fff0c6','#e2b77a','#76502d']:['#b89261','#84603a','#3c2815']);}
 function stroke(ctx,p,col,w,a){ctx.save();ctx.globalAlpha*=a==null?1:a;ctx.strokeStyle=col;ctx.lineWidth=w;ctx.stroke(p);ctx.restore();}
 function filled(ctx,p,g,col,w,a){ctx.fillStyle=g;ctx.fill(p);if(col)stroke(ctx,p,col,w,a);}
 function crease(ctx,d,co,w,a){var p=P(d);stroke(ctx,p,'rgba(5,3,1,.92)',w+1.65,a*.90);stroke(ctx,p,co,w,a);}
 function lines(ctx,arr,co,w,a){arr.forEach(function(d,i){crease(ctx,d,co,w*(i%3===0?1:.83),a*(i%2===0?.98:.74));});}
 var palmPath='M960 97 C923 73 872 76 816 77 C735 80 672 90 611 88 C553 90 513 116 487 143 C474 155 469 177 474 194 C480 211 476 230 474 248 L474 265 C446 274 420 285 400 302 C378 297 359 290 341 291 C326 296 330 315 328 331 C325 347 314 363 309 380 C312 397 333 416 360 433 C381 447 410 457 441 455 C485 454 536 431 589 407 C646 381 708 349 775 318 C846 286 916 253 960 224 Z';
 var palm=P(palmPath);
 // Four distinct, deeply folded digits at the left of the receiving palm;
 // drawn from far to near, not a mirror-symmetric second hand.
 var digits=[
   {shape:'M207 223 C214 216 231 219 245 222 C261 227 275 239 283 255 C292 270 303 276 319 292 L335 302 C324 312 310 314 292 302 C272 290 254 274 236 263 C223 252 208 246 205 233 C203 228 205 225 207 223 Z',light:'M208 225 C225 214 255 228 270 241 C282 254 288 270 304 280',nail:'M208 225 C205 231 209 240 219 244 C226 242 229 235 225 230 C220 228 214 226 208 225 Z',wrinkles:['M228 222 Q242 236 248 245','M242 225 Q255 235 263 249','M266 249 Q270 258 277 265','M277 270 Q289 278 300 281'],x:241,y:250,w:117,h:83,seed:41},
   {shape:'M202 262 C211 252 221 254 236 259 C250 263 271 275 281 287 C292 303 313 310 327 329 C337 341 331 350 319 351 C299 347 284 334 270 321 C250 304 228 292 212 280 C205 274 197 269 202 262 Z',light:'M202 263 C215 250 244 260 266 278 C278 287 285 298 296 306',nail:'M203 262 Q195 267 208 277 Q219 285 226 279 Q231 270 221 266 Q211 261 203 262 Z',wrinkles:['M225 259 Q240 271 246 280','M239 267 Q252 278 257 291','M260 291 Q274 302 279 311','M279 311 Q291 322 299 324'],x:256,y:300,w:130,h:105,seed:59},
   {shape:'M244 287 C253 278 268 280 281 283 C300 287 315 301 319 319 C323 333 320 346 332 360 L353 385 C358 397 351 409 342 410 C323 407 307 393 287 378 C270 365 261 351 249 333 C242 321 236 299 244 287 Z',light:'M244 288 C257 277 279 281 297 294 C311 304 320 314 319 330',nail:'M245 287 C238 296 244 309 251 314 C260 317 265 307 263 297 C257 289 252 285 245 287 Z',wrinkles:['M264 284 Q275 296 280 309','M281 290 Q295 306 297 316','M300 316 C305 329 307 337 309 342','M311 353 Q320 367 330 370','M278 367 Q290 369 299 382'],x:288,y:345,w:125,h:137,seed:63},
   {shape:'M312 371 C324 359 340 354 357 357 C380 363 395 377 408 391 C424 402 439 416 453 429 C460 438 454 447 441 451 C424 455 402 449 382 439 C356 426 337 410 323 394 C315 386 310 379 312 371 Z',light:'M314 371 C334 350 354 351 377 363 C396 374 412 394 429 408',nail:'M316 369 C306 376 314 389 326 396 Q339 400 345 391 Q347 380 338 373 Q325 368 316 369 Z',wrinkles:['M340 357 Q351 367 359 377','M356 360 Q368 375 376 389','M376 373 Q390 390 397 397','M397 397 Q420 407 429 420','M406 426 Q423 435 441 438'],x:376,y:405,w:145,h:102,seed:83}
 ];
 function texture(ctx,shape,x,y,w,h,seed,count,co,scale,angle){
   var r=rng(seed),p=new Path2D();ctx.save();ctx.clip(shape);
   for(var i=0;i<count;i++){
     var xx=x+(r()-.5)*w,yy=y+(r()-.5)*h,len=2+r()*scale,an=angle+(r()-.5)*1.25,dx=Math.cos(an)*len,dy=Math.sin(an)*len;
     p.moveTo(xx,yy);p.quadraticCurveTo(xx+dx*.48+(r()-.5)*1.4,yy+dy*.48,xx+dx,yy+dy);
   }
   stroke(ctx,p,co,.46,.52);ctx.restore();
 }
 function drawPalm(ctx){
   var co=direction(ctx,true);
   var skin=gradient(ctx,448,182,953,366,['#352719','#1b130d','#050302']);
   filled(ctx,palm,skin,co,1.65,.90);ctx.save();ctx.clip(palm);
   // Large anatomical fleshy portions form the volume rather than a flat icon.
   var heel=P('M698 81 C764 81 853 71 918 90 C945 109 950 166 920 201 C883 237 837 261 789 279 C753 287 717 293 685 302 C702 257 715 203 711 155 C710 126 707 105 698 81 Z');
   ctx.fillStyle=gradient(ctx,700,91,923,291,['rgba(82,59,36,.54)','rgba(44,29,17,.38)','rgba(2,1,1,.16)']);ctx.fill(heel);
   var pad=P('M393 305 C433 285 457 272 481 269 C520 278 542 303 575 327 C612 350 644 364 682 366 C622 399 568 430 505 443 C468 447 425 431 403 405 C381 375 372 340 393 305 Z');
   ctx.fillStyle=gradient(ctx,398,296,620,435,['rgba(119,93,52,.47)','rgba(54,36,20,.39)','rgba(7,4,2,.13)']);ctx.fill(pad);
   var center=P('M474 170 C511 126 568 109 626 105 C671 106 695 136 674 187 C640 230 585 264 532 271 L473 264 C480 225 473 197 474 170 Z');
   ctx.fillStyle=gradient(ctx,477,142,676,248,['rgba(110,86,52,.45)','rgba(62,43,23,.36)','rgba(10,6,3,.15)']);ctx.fill(center);
   // Source-measured broad palm creases: first is the life line curling from
   // the upper-right pad down around its base; other lines branch naturally.
   lines(ctx,[
     'M710 94 C715 119 716 145 710 170 C695 204 671 235 641 253 C603 277 564 292 535 312',
     'M476 206 C507 205 546 189 572 165 C603 139 644 124 672 98',
     'M475 269 C516 262 548 253 582 237 C612 222 650 206 682 187 C712 173 737 166 762 163',
     'M403 301 C434 319 461 337 491 357 C528 382 562 399 598 403',
     'M391 317 C421 339 457 363 492 385 C524 409 553 418 583 421',
     'M482 227 C501 228 528 218 548 211 C578 198 605 180 630 162',
     'M517 177 C543 175 556 169 572 153 C590 134 607 111 621 95',
     'M540 270 C553 264 571 262 584 262 C620 259 650 245 670 226',
     'M477 188 C491 187 501 190 513 197',
     'M480 247 C493 246 507 247 522 250',
     'M559 299 C584 320 613 336 638 345 C656 352 674 355 693 355',
     'M616 278 C650 289 680 305 699 320',
     'M678 238 C700 237 722 232 745 220'
   ],co,1.62,.94);
   // Secondary folds at the palm heel and finger root: compressed, curved,
   // asymmetric and connected to the larger skin ridges.
   lines(ctx,[
     'M466 297 Q491 302 519 320 Q536 334 551 341','M449 286 Q477 292 500 304','M447 318 Q467 336 491 342','M430 328 Q450 351 466 357','M424 345 Q443 363 458 368','M421 366 Q436 387 462 400',
     'M479 157 Q495 170 505 179','M484 168 Q506 166 530 159','M495 180 Q509 168 521 153','M528 194 Q543 175 551 165','M534 204 Q554 197 566 187',
     'M486 209 Q486 235 488 251','M496 211 Q495 230 500 245','M512 218 Q510 236 515 253','M528 218 Q527 239 531 249','M541 223 Q538 240 542 251','M553 230 Q567 240 573 253',
     'M572 199 Q582 214 582 229','M590 191 Q604 206 608 214','M607 176 Q616 185 620 200','M626 155 Q641 168 647 183','M648 133 Q660 144 667 159',
     'M665 110 Q679 123 686 142','M687 96 Q692 117 692 136','M698 178 Q721 180 742 172','M681 216 Q717 209 742 198','M630 249 Q650 264 670 270','M613 264 Q636 281 657 290',
     'M490 269 Q514 275 535 286','M485 282 Q506 288 513 300','M504 302 Q531 312 550 331','M524 348 Q544 366 568 372','M548 366 Q574 382 589 380'
   ],co,.88,.76);
   texture(ctx,palm,707,252,520,330,321,1100,co,6.2,-.83);
   texture(ctx,center,563,199,195,175,442,310,co,3.4,1.38);
   texture(ctx,pad,484,363,190,160,711,260,co,4.4,.54);
   ctx.restore();
   // Lit contour is intermittent at the central hand edge, as in the close-up.
   stroke(ctx,P('M960 97 C899 71 802 78 732 82 C657 93 585 88 534 109 C493 125 466 153 474 191 M474 227 L474 265 C452 273 423 286 400 302'),co,2.15,.91);
   stroke(ctx,P('M401 449 C449 466 503 441 559 419 C613 396 656 374 703 349'),co,1.35,.71);
 }
 function drawDigits(ctx){
   var co=direction(ctx,true);
   digits.forEach(function(d,i){
     var p=P(d.shape),g=gradient(ctx,d.x-d.w*.35,d.y-d.h*.58,d.x+d.w*.38,d.y+d.h*.5,['#31251a','#21170f','#050301']);
     filled(ctx,p,g,co,1.22,.83);ctx.save();ctx.clip(p);
     lines(ctx,d.wrinkles,co,.96,.86);
     texture(ctx,p,d.x,d.y,d.w,d.h,d.seed,160,co,5.0,.88);
     // Curved keratin/nail top: small asymmetric darker plate, not circles.
     var n=P(d.nail);filled(ctx,n,'rgba(61,43,23,.52)',co,.85,.62);ctx.restore();
     stroke(ctx,P(d.light),co,1.65,.91);
   });
   // Knuckle web folds at the opening, directly below the palm, attach digits.
   var web=P('M322 292 C342 285 363 294 382 306 C400 320 397 336 383 348 C368 359 352 354 335 337 Z');
   filled(ctx,web,'#171006',co,.95,.63);lines(ctx,['M330 298 Q347 314 343 331','M346 299 Q356 314 357 337','M359 304 Q367 317 373 339','M375 309 Q392 326 381 341'],co,.9,.76);
 }
 // Top hand silhouette: darker broad back hand, two descending pinch fingertips,
 // thumb behind. The source cropped the upper hand at the top of frame.
 function backHand(ctx){
   var co=direction(ctx,false);
   var bg=P('M306 -9 C294 11 274 27 259 42 C238 61 222 83 214 101 C208 114 215 128 228 126 C252 122 279 90 296 75 C317 55 338 29 350 -9 Z');
   filled(ctx,bg,gradient(ctx,219,39,340,83,['#20170e','#110c07','#030201']),co,1.02,.40);
   var bg2=P('M326 77 C299 91 275 104 251 120 C237 132 219 148 223 163 C225 175 238 175 253 169 C283 160 308 144 337 124 C351 112 354 96 342 84 Z');
   filled(ctx,bg2,gradient(ctx,228,122,343,153,['#1b130c','#100a05','#030201']),co,1.0,.39);
   var mass=P('M310 -12 L913 -12 C892 19 880 39 844 58 C812 73 770 76 725 79 C662 80 606 85 559 97 C526 107 490 123 472 141 C462 159 452 162 439 161 C423 156 413 144 408 128 C400 112 397 91 394 74 C388 45 382 14 369 -12 Z');
   filled(ctx,mass,gradient(ctx,322,2,841,107,['#2b2118','#171009','#050302']),co,1.22,.68);ctx.save();ctx.clip(mass);
   lines(ctx,['M420 1 Q427 21 446 29','M440 0 Q451 16 458 35 Q500 27 527 14','M466 43 C490 40 511 29 520 12','M462 69 C474 58 498 53 522 42','M485 89 C507 79 526 72 550 66','M507 100 C532 91 554 81 577 74','M552 27 Q569 52 576 74','M578 19 Q585 43 593 62','M615 31 Q622 55 636 70','M675 8 Q680 40 697 59','M719 5 Q724 34 736 56'],co,1.06,.62);
   texture(ctx,mass,570,55,520,130,113,780,co,4.8,1.1);ctx.restore();
 }
 function pinch(ctx){
   var co=direction(ctx,true);
   var thumb=P('M339 143 C325 152 321 168 316 188 C310 207 316 222 330 232 C341 239 351 236 361 224 C372 208 373 187 366 169 C362 157 350 145 339 143 Z');
   filled(ctx,thumb,gradient(ctx,315,177,366,222,['#3b3023','#21170e','#050301']),co,1.12,.75);lines(ctx,['M323 175 Q329 163 339 158','M323 196 Q328 188 335 185','M350 214 Q362 203 365 190'],co,.87,.50);texture(ctx,thumb,341,192,58,91,872,160,co,4.0,.9);
   // Finger left of the tiny seed: folded joints, fingertip descends to x357.
   var first=P('M314 -10 C309 13 313 38 318 63 C320 91 326 118 337 136 C345 153 354 162 364 157 C378 151 388 135 392 113 C397 91 396 63 396 37 C394 12 386 -10 381 -12 Z');
   filled(ctx,first,gradient(ctx,315,12,391,130,['#594737','#322419','#090502']),co,1.42,.86);ctx.save();ctx.clip(first);
   lines(ctx,['M316 24 Q337 39 363 35','M317 37 Q340 51 363 48','M323 55 Q344 66 373 60','M325 69 Q346 80 374 72','M327 82 Q345 92 371 88','M331 98 Q346 110 367 107','M335 113 Q354 123 368 119','M343 137 Q350 144 362 144','M353 151 Q367 148 373 136','M369 10 Q363 31 369 48','M380 41 Q373 68 381 95'],co,1.04,.85);
   texture(ctx,first,352,72,83,167,331,370,co,4.0,1.47);ctx.restore();stroke(ctx,P('M314 -7 C307 28 317 62 320 82 C324 108 337 142 353 154'),co,1.53,.89);
   // Dark adjacent finger and rightward curved fingertip; no disconnected seed arm.
   var middle=P('M396 -12 C391 12 394 31 399 54 C404 79 410 98 417 116 C427 137 419 148 411 151 C399 153 389 135 384 114 C379 86 382 62 384 32 C385 9 383 -8 382 -12 Z');
   filled(ctx,middle,gradient(ctx,386,6,423,151,['#403123','#271a10','#050301']),co,1.04,.67);lines(ctx,['M392 18 Q407 26 413 21','M391 36 Q410 48 419 41','M395 57 Q411 67 422 63','M401 79 Q415 86 422 86','M406 94 Q416 102 421 104','M409 123 Q412 130 416 136'],co,.87,.71);texture(ctx,middle,405,70,55,156,311,220,co,4.2,1.28);
   var right=P('M435 -11 C433 12 429 31 423 51 C418 72 414 95 419 120 C423 140 429 159 441 168 C453 167 465 156 473 141 C484 124 495 110 515 98 C529 89 540 81 544 65 C543 52 527 43 508 43 C487 43 475 49 462 65 C455 57 455 41 458 29 C462 15 475 2 486 -10 Z');
   filled(ctx,right,gradient(ctx,435,15,505,155,['#49392a','#2c2117','#080502']),co,1.38,.92);ctx.save();ctx.clip(right);
   lines(ctx,['M440 15 Q454 28 474 25','M434 29 Q449 42 461 42','M430 45 Q449 56 461 58','M425 63 Q445 74 458 72','M421 79 Q438 87 451 87','M420 98 Q433 110 448 107','M425 115 Q440 125 453 124','M431 136 Q441 145 453 144','M436 156 Q443 159 453 153','M464 69 Q485 58 503 65','M473 79 Q492 73 514 75','M470 95 Q486 90 499 90','M462 112 Q473 104 478 104'],co,.98,.91);
   texture(ctx,right,472,75,124,188,552,510,co,4.3,1.1);ctx.restore();stroke(ctx,P('M435 -8 C429 33 416 70 419 110 C421 135 430 159 441 167'),co,1.54,.91);
   // The tiniest visible source seed is isolated immediately below the pinch;
   // slightly enhanced edge for legibility, never transformed into a soil pile.
   var seed=P('M395 190 C399 191 401 195 399 199 C397 203 394 205 391 201 C389 198 390 194 395 190 Z');
   var gold=gradient(ctx,390,190,400,203,['#e4c28c','#a67b42','#4d2d12']);filled(ctx,seed,'#211407',gold,1.07,.92);stroke(ctx,P('M394 192 Q397 196 395 201'),gold,.7,.92);
 }
 function draw(ctx,t,alpha,u){
   ctx.save();ctx.globalAlpha*=alpha==null?1:alpha;ctx.lineCap='round';ctx.lineJoin='round';
   // 960x528 is the provided frame, normalized to the application's 1280x720.
   // Keep t=1.500 EXACTLY on these landmarks; only tiny push/parallax elsewhere.
   ctx.scale(1280/960,720/528);
   var k=Number.isFinite(t)?(t-1.5)/1.5:0;k=Math.max(-1,Math.min(1,k));ctx.translate(480,264);ctx.scale(1+k*.018,1+k*.018);ctx.translate(-480,-264);
   backHand(ctx);drawPalm(ctx);drawDigits(ctx);pinch(ctx);ctx.restore();
 }
 A.sourceHandS01={draw:draw,original:original};
 A.scenes.hands=function(ctx,t,alpha,u,flashes){if(A.sourceHandS01Off||A.hifiOff||t<0||t>3.15)return original(ctx,t,alpha,u,flashes);return draw(ctx,t,alpha,u);};
})(typeof window!=='undefined'?window:globalThis);
