(function(root){'use strict';const H=root.Heji;if(!H)return;const START=118.946,END=119.946;
// full 1280 source; two persistent leg identities A and B. L/R cuff are actual
// silhouette boundaries shared by pants, sock strip and shoe. shoe points travel
// in clockwise order from cuff-R, via visible outer shoe edge and sole to cuff-L.
// hidden B shoe at 119.213 never drawn (source motion-blurred crossing).
const F=[
{t:118.946,a:{p:[342,-14,558,-8,367,171,559,169,411,313,585,304,462,430,594,409],shoe:[590,443,575,470,534,500,519,538,461,570,354,585,346,570,398,499],visible:1,contact:1},b:{p:[120,-90,245,-90,125,-70,250,-70,127,-45,255,-45,129,-25,256,-25],shoe:[256,-12,253,-2,220,1,185,1,150,1,131,-3,125,-10,128,-18],visible:0,contact:0},front:0,shadow:[570,434,718,438,870,479,1120,481,1120,637,846,611,675,566,532,519]},
{t:119.079,a:{p:[390,-12,613,-8,418,172,595,170,430,321,591,314,463,434,597,414],shoe:[590,443,575,470,534,500,519,538,461,573,351,587,346,569,399,499],visible:1,contact:1},b:{p:[145,-14,312,-10,133,79,350,109,154,171,389,190,198,244,403,235],shoe:[405,258,406,290,389,314,366,331,284,322,230,304,183,281,177,255],visible:1,contact:0},front:1,shadow:[575,443,735,445,882,477,1120,430,1120,646,867,622,663,553,535,521]},
{t:119.213,a:{p:[471,-12,711,-10,456,154,666,178,440,307,641,301,465,439,595,427],shoe:[594,448,576,472,534,500,519,540,459,577,352,590,346,573,397,506],visible:1,contact:1},b:{p:[204,-11,421,-12,226,145,498,139,361,302,628,282,478,445,656,409],shoe:[649,445,640,453,610,469,580,481,546,480,510,465,488,452,478,445],visible:0,contact:0},front:1,shadow:[575,448,725,468,870,493,1120,492,1120,593,860,606,676,581,523,543]},
{t:119.379,a:{p:[518,-10,674,-8,455,148,634,172,382,287,535,324,347,440,474,450],shoe:[476,470,468,503,494,542,555,585,580,621,533,618,439,581,366,528],visible:1,contact:1},b:{p:[605,-10,798,-8,628,147,827,164,670,319,847,324,745,535,862,510],shoe:[862,538,875,579,903,626,953,677,969,715,864,722,786,678,744,576],visible:1,contact:0},front:1,shadow:[474,468,658,455,900,454,1120,453,1120,688,950,677,717,569,474,562]},
{t:119.513,a:{p:[483,-10,706,-8,421,169,626,169,349,327,510,358,322,503,487,515],shoe:[486,528,493,531,549,530,605,538,589,575,530,611,437,599,320,580],visible:1,contact:1},b:{p:[704,-10,943,-8,739,165,964,171,737,345,891,351,760,530,907,505],shoe:[909,524,936,541,925,563,890,578,835,585,772,577,755,559,755,540],visible:1,contact:1},front:0,shadow:[477,520,668,512,865,455,1120,422,1120,622,910,607,676,642,393,649]},
{t:119.613,a:{p:[324,-10,554,-8,333,166,513,172,355,350,515,350,394,548,522,527],shoe:[524,543,554,546,580,558,586,589,565,614,514,636,423,635,409,605],visible:1,contact:1},b:{p:[699,-10,888,-8,725,156,916,161,734,319,873,328,761,514,856,491],shoe:[859,510,885,517,880,533,851,550,811,563,774,556,760,538,760,523],visible:1,contact:0},front:0,shadow:[507,560,700,500,877,448,1120,448,1120,582,912,593,710,659,481,706]},
{t:119.779,a:{p:[273,-10,537,-8,309,157,521,177,398,354,609,359,524,547,666,535],shoe:[676,555,684,579,680,600,649,622,555,635,490,625,438,589,435,526],visible:1,contact:1},b:{p:[578,-10,790,-8,627,146,786,153,670,317,819,322,723,486,835,483],shoe:[836,503,832,532,813,555,779,557,742,539,706,502,677,474,698,461],visible:1,contact:0},front:0,shadow:[676,554,831,489,966,448,1120,431,1120,668,1007,653,849,679,673,657]},
{t:119.913,a:{p:[363,-8,647,-8,368,155,627,170,454,353,680,366,565,564,723,543],shoe:[724,574,723,596,710,621,661,632,539,637,471,619,422,588,399,548],visible:1,contact:1},b:{p:[536,-10,685,-8,579,130,720,155,659,314,785,331,710,490,831,482],shoe:[833,500,828,529,811,555,785,556,750,545,719,525,707,505,709,494],visible:1,contact:0},front:0,shadow:[709,563,845,493,971,446,1120,439,1120,550,942,563,823,598,664,650]}
];
function blend(a,b,u){return Array.isArray(a)?a.map((v,i)=>v+(b[i]-v)*u):a+(b-a)*u;}
function sample(t){let i=0;while(i<F.length-2&&t>F[i+1].t)i++;let a=F[i],b=F[i+1],u=Math.max(0,Math.min(1,(t-a.t)/(b.t-a.t))),o={a:{},b:{},shadow:blend(a.shadow,b.shadow,u),front:u<.5?a.front:b.front};
for(let id of ['a','b']){for(let k of ['p','shoe'])o[id][k]=blend(a[id][k],b[id][k],u);o[id].visible=(u<.5?a[id]:b[id]).visible;o[id].contact=(u<.5?a[id]:b[id]).contact;}
return o;}
function grad(c,x,y,X,Y,cols){let g=c.createLinearGradient(x,y,X,Y);cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g;}
function path(c,items,fill,stroke,w=1){let p=new Path2D();for(let a of items){if(a[0]==='M')p.moveTo(...a.slice(1));else if(a[0]==='L')p.lineTo(...a.slice(1));else if(a[0]==='C')p.bezierCurveTo(...a.slice(1));else p.closePath();}if(fill){c.fillStyle=fill;c.fill(p);}if(stroke){c.strokeStyle=stroke;c.lineJoin='round';c.lineCap='round';c.lineWidth=w;c.stroke(p);}}
function poly(c,v,col){path(c,[['M',v[0],v[1]],...Array.from({length:v.length/2-1},(_,i)=>['L',v[i*2+2],v[i*2+3]]),['Z']],col);}
function line(c,v,col,w=1){path(c,[['M',v[0],v[1]],...Array.from({length:v.length/2-1},(_,i)=>['L',v[i*2+2],v[i*2+3]])],null,col,w);}
function rand(i){let n=Math.sin(i*47.131+21.813)*43758.5453;return n-Math.floor(n);}
function ground(c){c.fillStyle=grad(c,160,0,1120,720,['#a19b86','#b6ac95','#aaa58f','#a5a38e']);c.fillRect(160,0,960,720);
poly(c,[160,0,1120,0,1120,82,800,59,480,25,160,10],'#817c6e');line(c,[160,6,475,24,800,55,1120,76],'#3e392f',5);
for(let i=0;i<16;i++){let x=500+i*40;line(c,[x,2,x+10,47+(x-480)*.066],'#b4ad98',2);line(c,[x+12,14,x+37,15],'#6f6a5e',1.5);}
line(c,[493,26,661,44,831,60,957,67,1120,83],'#bdb3a0',3);line(c,[494,55,732,68,972,82,1120,96],'#5f594a88',2);
for(let i=0;i<780;i++){let x=160+rand(i+1)*960,y=81+rand(i+901)*637;let w=.4+rand(i+1900)*3;line(c,[x,y,x+w,y+(rand(i+2100)-.5)*2],i%3===0?'#514e4355':i%3===1?'#e9e2cc88':'#847c6f66',.6+rand(i+4500));}
for(let i=0;i<30;i++){let x=180+rand(i+7000)*910,y=97+rand(i+8000)*600;line(c,[x,y,x+5+rand(i+9000)*12,y+1],'#eee5d137',1.4);}
line(c,[994,116,1050,146],'#d4cdb9',2);
}
function shoePath(p,s){return [['M',p[12],p[13]],['C',p[12]+(p[14]-p[12])*.3,p[13]+14,p[14]-15,p[15]+13,p[14],p[15]],['C',s[0],s[1],s[2],s[3],s[4],s[5]],['C',s[6],s[7],s[8],s[9],s[10],s[11]],['C',s[12],s[13],s[14],s[15],p[12],p[13]],['Z']];}
// Shoe and cuff share positions; shoe is behind an opaque 16px cuff band. No
// independent unanchored ankle geometry. Actual upper / sole are closed and not
// brightness masks; highlights are clipped to that same path.
function drawShoe(c,k){let p=k.p,s=k.shoe,shape=shoePath(p,s),x=p[12],y=p[13],X=p[14],Y=p[15];if(!k.visible)return;
path(c,shape,grad(c,Math.min(x,s[12]),Math.min(y,Y)-4,Math.max(X,s[4]),Math.max(s[7],s[9],s[11]),['#35343d','#22232b','#101319','#171716']));
c.save();try{
let clip=new Path2D();for(let a of shape){if(a[0]==='M')clip.moveTo(...a.slice(1));else if(a[0]==='C')clip.bezierCurveTo(...a.slice(1));else clip.closePath();}c.clip(clip);
path(c,[['M',s[10],s[11]-7],['C',s[8],s[9]-7,s[6],s[7]-7,s[4],s[5]-4]],null,'#191713',10);
path(c,[['M',x+4,y+7],['C',x+(X-x)*.4,y+37,X-4,Y+39,X,Y+16]],null,'#716d73',2.4);
path(c,[['M',x+(X-x)*.14,y+32],['C',x+(X-x)*.2,y+51,x+(X-x)*.32,y+55,x+(X-x)*.46,y+52]],null,'#c7bfc267',7);
path(c,[['M',s[12],s[13]-6],['C',s[12]+15,s[13]-8,s[14]+12,s[15]-15,s[14],s[15]-4]],null,'#b6b7bf55',4.5);
}finally{c.restore();}
}
function drawLeg(c,k){let p=k.p;
if(!k.visible&&p[13]<0)return;
drawShoe(c,k);
let [tlx,tly,trx,tryy,ml,my,mr,mry,dl,dy,dr,dry,cl,cy,cr,cry]=p,clothes=grad(c,tlx,20,trx,cy,['#41414b','#252630','#15151f','#23222b','#16171e']);
path(c,[['M',tlx,tly],['L',trx,tryy],['C',trx+10,70,mr+10,mry-35,mr,mry],['C',mr-6,mry+45,dr+20,dry-30,dr,dry],['C',dr+15,dry+32,cr+3,cry-12,cr,cry],['C',cr-(cr-cl)*.12,cry+16,cl+(cr-cl)*.12,cy+14,cl,cy],['C',cl-28,cy-42,dl+4,dy+34,dl,dy],['C',dl-11,dy-65,ml+4,my+38,ml,my],['C',ml-15,my-58,tlx-5,30,tlx,tly],['Z']],clothes);
if(k.visible){
 // Actual pale cuff/short sock rim follows SAME two ankle coordinates; no gap.
 path(c,[['M',cl,cy-3],['C',cl+(cr-cl)*.29,cy+15,cr-(cr-cl)*.22,cry+20,cr,cry-3],['L',cr-1,cry+13],['C',cr-(cr-cl)*.22,cry+32,cl+(cr-cl)*.23,cy+24,cl-1,cy+10],['Z']],grad(c,cl,cy,cr,cry+16,['#9b999b','#c3bfc3','#77777b']));
}
for(let j=0;j<3;j++){let u=(j+1)/4,l=ml+(dl-ml)*u,r=mr+(dr-mr)*u,y=my+(dy-my)*u;
path(c,[['M',l+5,y],['C',l+(r-l)*.30,y+12,l+(r-l)*.55,y+17,r-11,y-5]],null,j%2?'#080b1675':'#5d5c6b55',7-j);}
path(c,[['M',dl+5,dy+3],['C',dl-6,dy+39,cl+11,cy-28,cl+23,cy-11]],null,'#7b788452',4);
}
function paint(c,t){let k=sample(t);c.save();try{c.setTransform(1,0,0,1,0,0);c.fillStyle='#000';c.fillRect(0,0,1280,720);c.beginPath();c.rect(160,3,960,714);c.clip();ground(c);
poly(c,k.shadow,'#332f2bcf');for(let id of ['a','b']){let f=k[id];if(f.visible&&f.contact){let p=f.shoe;path(c,[['M',p[10],p[11]],['C',p[8],p[9]+7,p[6],p[7]+4,p[4],p[5]]],null,'#1b1a19a0',5);}}
if(k.front===0){drawLeg(c,k.b);drawLeg(c,k.a);}else{drawLeg(c,k.a);drawLeg(c,k.b);}
}finally{c.restore();}}
let layer=null,lc=null,fault=null,lastDraw=null;function draw(ctx,t){if(H.shot83FullOff||fault||!Number.isFinite(t)||t<START||t>=END)return false;try{if(!layer){layer=typeof root.OffscreenCanvas==='function'?new root.OffscreenCanvas(1280,720):root.document.createElement('canvas');layer.width=1280;layer.height=720;lc=layer.getContext('2d');if(!lc)throw Error('shot83 layer unavailable');}paint(lc,t);ctx.save();try{ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.drawImage(layer,0,0,1280,720);}finally{ctx.restore();}lastDraw=t;return true;}catch(e){fault=String(e?.message||e);layer=null;lc=null;return false;}}
H.shot83FullStage={sample,draw,geometry(k){return {cuff:[k.p.slice(12,14),k.p.slice(14,16)],shoe:shoePath(k.p,k.shoe),visible:k.visible,contact:k.contact};},status:()=>({fault,lastDraw,active:!fault&&!H.shot83FullOff}),start:START,end:END};
})(typeof window!=='undefined'?window:globalThis);
