/* S11 V4 independent audit correction: WB V3 gate and existing A5 morph layers unchanged.
   Geometry hand-traced from six user-local source stills in 640x360 screen coordinates.
   The source center circle/watermark intentionally omitted. No audio, texture or frame imagery.
   Screen-light pulse timing preserved: 21.567 /21.950 /22.300. */
(function(global){'use strict';
var CHAMP=[244,217,160],GOLD=[196,154,82],BRONZE=[80,51,30],FLASHES=[21.567,21.95,22.3],FLASH_T0=21.575,FLASH_T1=22.3,TAIL_T0=22.3,SE=22.8667;
// Main cloud-to-ground tree topology. Shared anchor coordinates in each path are intentional.
// Source visible branches are marked start=0(21.950), 2(22.533), 3(22.733).
// w=stroke width in source display pixels, jitter only subpixel-scale between marked anchors.
var BOLTS=[
 [0,1.35,[212,0,218,7,228,12,235,19,245,23,250,34,261,31,270,40,281,40,289,36,297,45,303,60,301,76,308,86,305,97,311,109,313,122,312,136,315,149,314,160,317,174]],
 [0,1.05,[250,34,247,47,237,55,233,63,225,69,222,80,215,89,212,100]],
 [0,.73,[212,0,209,8,214,13,211,20,216,24,213,30,219,35,218,42]],
 [0,.66,[228,12,232,8,237,5,242,9]], 
 [0,.74,[195,0,190,11,187,20,193,32,185,42,184,54,190,58,195,63,202,60]],
 [0,.50,[187,20,179,23,174,15,165,16,166,7,158,2]],
 [0,.59,[154,1,145,6,143,13,137,11,136,3,128,5,122,2]],
 [0,.53,[289,36,299,29,306,34,313,29,321,32]],
 [0,1.05,[311,109,298,114,286,116,276,123,269,124,263,132,254,138,249,146,245,150,238,160,227,164,226,174,223,181,218,190,210,195,208,202,198,206,190,212]],
 [0,.65,[227,164,232,174,229,184,236,189]],
 [0,.60,[210,195,203,192,199,197,191,196,190,204,182,204,177,211]],
 [0,.55,[190,212,196,218,202,215,202,223,207,229,204,238,211,242,216,250]],
 [0,1.12,[317,174,309,179,300,182,292,187,287,195,278,202,270,205,265,214,256,217,251,224,240,229]],
 [0,.84,[317,174,325,179,330,183,339,184,344,191,354,193,362,197,367,194,378,201,387,205,394,212,400,215,407,225,415,232]],
 [0,.58,[330,183,329,176,333,169,333,162]],
 [0,.61,[354,193,366,185,378,185,389,177,400,177,409,171,420,174]],
 [0,.63,[378,201,386,198,398,203,409,202,416,206]],
 [0,.71,[240,229,246,234,247,242,253,247,254,254,259,260,263,271]],
 [0,.61,[240,229,232,230,228,236,220,234,214,240]],
 [0,.56,[247,242,258,239,269,243,274,246]],
 [0,.68,[346,66,350,74,348,82,356,88,352,96,361,104,356,113,364,121,360,128]],
 [0,.87,[360,128,371,124,382,126,393,121,403,120,414,116,422,121]],
 [0,.48,[364,121,359,111,366,104,365,99]],
 [0,.48,[350,74,344,69,349,63,342,59]],
 [0,.47,[96,101,102,95,99,88,109,87,114,82]],
 [0,.38,[79,92,84,93,89,99]],
 [0,.46,[409,8,414,13,420,12,425,19,431,21]],
 [0,.38,[372,56,376,61,383,61,389,69,395,65,400,70,406,69]],
 [2,.91,[422,121,429,124,434,118,439,111]],
 [2,.87,[415,232,420,238,428,239,431,246,440,249]],
 [2,.72,[263,271,269,278,277,285]],
 [2,.53,[420,174,431,177,438,181,446,180,451,186,460,187,465,191]],
 [2,.45,[190,212,184,219,176,215,169,215,165,209,158,211]],
 [3,.90,[360,128,374,124,385,126,397,124,407,119,421,119,433,114,440,108,448,104,453,99,464,96,470,91]],
 [3,1.00,[240,229,249,238,256,244,259,256,267,265,270,275,278,282,281,292,288,302,287,309]],
 [3,1.06,[367,194,372,198,381,201,386,210,395,216,405,217,410,227,419,231,429,238,435,246,442,253,440,264,446,272,444,281,449,289,446,299,452,301]],
 [3,.58,[449,289,455,278,462,280,467,285]],
 [3,.52,[420,189,431,188,443,191,450,186,464,181,474,174,484,174,493,166,503,168,512,166,521,171,527,171]],
 [3,.45,[287,309,281,302,282,294]],
 [3,.39,[94,180,98,186,94,190,101,193,107,188,115,191]],
 [3,.38,[148,239,154,242,162,238]],
 [3,.39,[307,287,314,289,319,294,326,290,332,292]]
];
// Soft cloud silhouettes occupy local regions, not full-frame bars/grid.
// Control points are source-derived broad contours; no false circular watermark.
var CLOUDS=[
 [[8,258,31,244,58,251,90,239],.12],[[19,270,60,264,88,255,127,257],.075],
 [[110,29,132,52,160,67,189,74],.26],[[184,62,209,77,252,70,287,88],.18],
 [[286,105,335,98,380,142,424,131],.11],[[410,126,452,141,484,118,534,121],.085],
 [[474,296,519,310,562,321,633,331],.12]
];
function clamp(x,a,b){return Math.max(a,Math.min(b,x))}
function smoothstep(a,b,x){x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)}
function rgb(v,a){return 'rgba('+v.join(',')+','+a+')'}
function pathStroke(ctx,p,width,col,alpha){if(alpha<=.001)return;ctx.save();ctx.globalAlpha=alpha;ctx.strokeStyle=col;ctx.lineWidth=width*2;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(p[0]*2,p[1]*2);for(var i=2;i<p.length;i+=2)ctx.lineTo(p[i]*2,p[i+1]*2);ctx.stroke();ctx.restore()}
// Keep exact shared-node anchors. Add only fine irregular bends, not invented large branches.
function jagged(p,seed){var out=[p[0],p[1]];for(var i=2;i<p.length;i+=2){var ax=p[i-2],ay=p[i-1],bx=p[i],by=p[i+1],dx=bx-ax,dy=by-ay,len=Math.hypot(dx,dy),n=Math.max(1,Math.ceil(len/4.7));for(var k=1;k<n;k++){var u=k/n,z=Math.sin(seed*17.13+i*8.21+k*37.19)*Math.cos(seed*1.47+k*5.19),a=Math.min(1.00,len*.075)*z;out.push(ax+dx*u-dy/(len||1)*a,ay+dy*u+dx/(len||1)*a)}out.push(bx,by)}return out}
var FINE=BOLTS.map(function(b,i){return[b[0],b[1],jagged(b[2],i+1)]});
function drawClouds(ctx,t,alpha){var gain=clamp(alpha*1.1,.08,.65);for(var i=0;i<CLOUDS.length;i++){var z=CLOUDS[i][0],a=CLOUDS[i][1]*gain,dr=(t-21.5)*(i%2?.65:-.35);ctx.save();ctx.globalAlpha=a;ctx.strokeStyle=rgb(i<4?GOLD:BRONZE,1);ctx.lineWidth=(i<4?.7:.45)*2;ctx.beginPath();ctx.moveTo((z[0]+dr)*2,z[1]*2);ctx.bezierCurveTo((z[2]+dr)*2,z[3]*2,(z[4]+dr)*2,z[5]*2,(z[6]+dr)*2,z[7]*2);ctx.stroke();ctx.restore()}}
function glow(ctx,x,y,rad,a){if(a<.001)return;var g=ctx.createRadialGradient(x*2,y*2,0,x*2,y*2,rad*2);g.addColorStop(0,rgb(CHAMP,a));g.addColorStop(.32,rgb(GOLD,a*.44));g.addColorStop(1,rgb(BRONZE,0));ctx.save();ctx.fillStyle=g;ctx.globalAlpha=1;ctx.fillRect((x-rad)*2,(y-rad)*2,rad*4,rad*4);ctx.restore()}
function burstAt(t){var d=t-21.567;return d<0||d>=.19?0:1-smoothstep(0,.19,d)}
function drawBurst(ctx,a){if(a<.005)return;
 // One diffuse champagne flash concentrated at the source upper-left crop; no parallel rays/lines.
 // Irregular overlapping soft cloud lobes rather than a starburst or full-frame illumination.
 glow(ctx,190,11,111,.42*a);glow(ctx,159,12,67,.48*a);
 glow(ctx,216,8,59,.63*a);glow(ctx,263,12,55,.39*a);
 var edge=[111,0,118,10,129,15,141,20,148,17,155,27,165,32,177,29,187,37,201,31,209,38,223,32,236,27,247,37,260,34,274,27,286,34,295,21,306,17];
 pathStroke(ctx,jagged(edge,88),2.4,rgb(GOLD,.85),a*.17);
 pathStroke(ctx,jagged(edge,88),.80,rgb(CHAMP,.90),a*.63);
 // A short broken cloud lip at the bright edge, not a repeated full-width wave.
 pathStroke(ctx,jagged([126,8,134,14,142,10,149,15,155,13],91),.55,rgb(CHAMP,.82),a*.38);
}
function brightness(t){if(t<21.95)return 0;var b=.45;[21.95,22.3].forEach(function(p){var d=t-p;if(d>=0&&d<.26)b=Math.max(b,.52+.48*(1-smoothstep(0,.26,d)))});if(t>=22.3)b=Math.max(b,.71);return b}
function drawBolts(ctx,t,alpha){var pulse=brightness(t),set=t>=22.733?3:t>=22.533?2:0;if(pulse<=.001||alpha<=.001)return;
 for(var i=0;i<FINE.length;i++){var f=FINE[i];if(f[0]>set)continue;
 // In tail hold, minimize overlapping old long tips when the source visibly advances.
 if(set>=3&&(i===17||i===21||i===28||i===29||i===30||i===31))continue;
 var p=set>=3&&i===13?jagged(BOLTS[13][2].slice(0,16),14):f[2],w=f[1],cx=(p[0]+p[p.length-2])*.5,cy=(p[1]+p[p.length-1])*.5,h=clamp((cx/640+cy/360)*.5,0,1),fade=1-.20*h,gain=alpha*pulse*fade;
 var metal=CHAMP.map(function(x,k){return Math.round(x+(GOLD[k]-x)*h*.37)});
 pathStroke(ctx,p,w*2.6,rgb(GOLD,.82),gain*.22);
 pathStroke(ctx,p,w,rgb(metal,1),gain*.98);
 }
 if(set>=2&&set<3)glow(ctx,438,114,11,.22*alpha);if(set>=3){glow(ctx,288,305,9,.25*alpha);glow(ctx,449,299,8,.22*alpha)}
}
function drawStormV3(ctx,t,alpha,u,flashes){drawClouds(ctx,t,alpha);drawBurst(ctx,burstAt(t)*Math.min(1,alpha*1.35));
 if(t>=21.95){var visibility=t>=22.3?Math.max(alpha*1.7,.90)*(1-smoothstep(22.755,SE,t)):Math.min(1,alpha*1.7);drawBolts(ctx,t,clamp(visibility,0,1))}
}
// Flash-owned montage is still drawn by original M.render ABOVE this small scoped underlay.
// The three actual time peaks remain exact; alpha fades explicitly, no discontinuous cutoff.
function flashThrough(ctx,t){if(t<FLASH_T0||t>=FLASH_T1)return 0;var dt=t-21.95;if(dt<0||dt>=.145)return 0;var a=.96*(1-smoothstep(.026,.145,dt));drawBolts(ctx,t,a);return a}
function stormTailPass(t,flashOwned){return !flashOwned&&t>=TAIL_T0&&t<SE}
function dimAt(t){return (1-.78*smoothstep(21.5,22.5,t))*(1-.70*smoothstep(22.8333,23.1333,t))}
global.HejiA=global.HejiA||{};global.HejiA.S11V3={drawStormV3:drawStormV3,flashThrough:flashThrough,stormTailPass:stormTailPass,dimAt:dimAt,brightness:brightness,burstAt:burstAt,FLASHES:FLASHES,TAIL_T0:TAIL_T0,SE:SE,FLASH_T0:FLASH_T0,FLASH_T1:FLASH_T1,sourceAnchors:BOLTS};
})(typeof window!=='undefined'?window:globalThis);
