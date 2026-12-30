/* B 九格·语义精雕矢量图标（第 8 轮美术：局部坐标 [-50,50]，运行时零位图/外链）
 * 在既有照片雕刻(plantphoto.js)与结构草图(plants.js)的真实形态上，重绘为可读语义细雕：
 * 柑橘(瓣膜/汁胞/油胞/果心) 稻(下垂穗轴/互生小穗/颖壳/芒) 石榴(萼冠/隔膜/籽团)
 * 叶片(锯齿缘/主脉/二级/三级脉) 嫩芽(种皮/子叶/胚轴/根须) 无花果(隐头花序/小花/壁厚)
 * 麦穗(双列小穗/颖壳脊/长芒) 番茄(萼片/果棱/种室) 豆荚(双瓣/缝线/种子/卷须)
 * 层：base=暗铜底影填充 / main=香槟金主轮廓 / mid=金结构 / engrave=密刻线 / hi=精致高光
 */
(function (root) {
  'use strict';
  var PI = Math.PI, TAU = PI * 2;
  function f(v) { return v.toFixed(1); }
  function P(x, y) { return x.toFixed(1) + ' ' + y.toFixed(1); }
  function rng(seed) { var s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  function poly(pts, closed) { var d = 'M' + P(pts[0][0], pts[0][1]); for (var i = 1; i < pts.length; i++) d += 'L' + P(pts[i][0], pts[i][1]); return d + (closed ? 'Z' : ''); }
  function dot(x, y, r) { return 'M' + P(x - r, y) + 'a' + f(r) + ' ' + f(r) + ' 0 1 0 ' + f(2 * r) + ' 0a' + f(r) + ' ' + f(r) + ' 0 1 0 ' + f(-2 * r) + ' 0'; }
  function line(x0, y0, x1, y1) { return 'M' + P(x0, y0) + 'L' + P(x1, y1); }
  function quad(p0, p1, p2) { return 'M' + P(p0[0], p0[1]) + 'Q' + P(p1[0], p1[1]) + ' ' + P(p2[0], p2[1]); }
  function circ(cx, cy, r, n) { n = n || 40; var pts = []; for (var i = 0; i < n; i++) { var a = i / n * TAU; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } return poly(pts, true); }
  function arc(cx, cy, rx, ry, a0, a1, n) { n = n || 18; var pts = []; for (var i = 0; i <= n; i++) { var a = a0 + (a1 - a0) * i / n; pts.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]); } return poly(pts, false); }
  function ellPts(cx, cy, rx, ry, rot, n) { var c = Math.cos(rot || 0), s = Math.sin(rot || 0), pts = []; n = n || 20; for (var i = 0; i < n; i++) { var a = i / n * TAU, x = rx * Math.cos(a), y = ry * Math.sin(a); pts.push([cx + x * c - y * s, cy + x * s + y * c]); } return pts; }
  function smoothPts(pts, closed, seg) {
    seg = seg || 6; var n = pts.length, out = [];
    function cr(p0, p1, p2, p3, t) { var t2 = t * t, t3 = t2 * t; return 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3); }
    var m = closed ? n : n - 1;
    for (var i = 0; i < m; i++) {
      var p0 = pts[closed ? (i - 1 + n) % n : Math.max(0, i - 1)], p1 = pts[i],
          p2 = pts[closed ? (i + 1) % n : Math.min(n - 1, i + 1)], p3 = pts[closed ? (i + 2) % n : Math.min(n - 1, i + 2)];
      for (var j = 0; j < seg; j++) { var t = j / seg; out.push([cr(p0[0], p1[0], p2[0], p3[0], t), cr(p0[1], p1[1], p2[1], p3[1], t)]); }
    }
    if (!closed) out.push(pts[n - 1]);
    return out;
  }
  function smooth(pts, closed, seg) { return poly(smoothPts(pts, closed, seg), closed); }
  // 颖壳/种子：两端收尖的梭形（可带弯曲）
  function hull(x, y, len, w, deg, curve) {
    var r = deg * PI / 180, ux = Math.cos(r), uy = Math.sin(r), px = -uy, py = ux;
    curve = curve || 0;
    function T(u, v) { var c = curve * Math.sin(u / len * PI); return [x + ux * u + px * (v + c), y + uy * u + py * (v + c)]; }
    var a = T(0, 0), b = T(len * 0.42, w), c = T(len, 0), d = T(len * 0.42, -w * 0.86);
    return 'M' + P(a[0], a[1]) + 'Q' + P(b[0], b[1]) + ' ' + P(c[0], c[1]) + 'Q' + P(d[0], d[1]) + ' ' + P(a[0], a[1]) + 'Z';
  }
  function bez2(p0, p1, p2, t) {
    var u = 1 - t;
    return [u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1],
      2 * u * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]), 2 * u * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1])];
  }

  var IC = {};

  // 1 柑橘横切：不规则果皮 + 双圈油胞 + 白瓤环 + 10 瓣双隔膜/汁胞细纹 + 果心
  IC.citrus = (function () {
    var rnd = rng(101), base = [], main = [], mid = [], eng = [], hi = [];
    var out = [];
    for (var i = 0; i <= 72; i++) { var a = i / 72 * TAU; var r = 41 + 1.0 * Math.sin(a * 3 + 0.4) + 0.5 * Math.sin(a * 6 + 1.1); out.push([r * Math.cos(a), r * Math.sin(a)]); }
    var outer = poly(out, true);
    main.push(outer); base.push(outer);
    var pith = [];
    for (var i2 = 0; i2 <= 72; i2++) { var a2 = i2 / 72 * TAU; var r2 = 36.6 + 0.7 * Math.sin(a2 * 3 + 0.4); pith.push([r2 * Math.cos(a2), r2 * Math.sin(a2)]); }
    mid.push(poly(pith, true));
    mid.push(circ(0, 0, 33.0, 72));
    function outerR(a) { return 41 + 1.0 * Math.sin(a * 3 + 0.4) + 0.5 * Math.sin(a * 6 + 1.1); }
    for (var g = 0; g < 48; g++) { var ag = g / 48 * TAU; var rg = outerR(ag) - 2.0; eng.push(dot(rg * Math.cos(ag), rg * Math.sin(ag), 0.5)); }
    for (var g2 = 0; g2 < 40; g2++) { var ag2 = (g2 + 0.5) / 40 * TAU; var rg2 = outerR(ag2) - 0.9; eng.push(dot(rg2 * Math.cos(ag2), rg2 * Math.sin(ag2), 0.38)); }
    var N = 10, sep = TAU / N, off = 0.16;
    for (var k = 0; k < N; k++) {
      var a0 = k * sep + off, a1 = a0 + sep;
      var wl = [], wr = [], cap = [];
      for (var s = 0; s <= 6; s++) {
        var rr = 5.0 + s / 6 * 27.4;
        wl.push([Math.cos(a0 + 0.028) * rr, Math.sin(a0 + 0.028) * rr]);
        wr.push([Math.cos(a1 - 0.028) * rr, Math.sin(a1 - 0.028) * rr]);
      }
      mid.push(poly(wl, false)); eng.push(poly(wr, false));
      for (var q = 0; q <= 6; q++) {
        var at = a0 + 0.055 + (sep - 0.11) * q / 6;
        var rc = 30.8 + 1.0 * Math.sin(q / 6 * PI);
        cap.push([Math.cos(at) * rc, Math.sin(at) * rc]);
      }
      mid.push(poly(cap, false));
      var ac = (a0 + a1) / 2;
      for (var j = -3; j <= 3; j++) {
        var aa = ac + j * sep * 0.105 + (rnd() - 0.5) * 0.012;
        var r0 = 9.4 + Math.abs(j) * 1.4 + rnd() * 1.2, r1 = 28.6 - Math.abs(j) * 1.6 - rnd() * 1.4;
        var bow = (rnd() - 0.5) * 1.6;
        eng.push(quad([Math.cos(aa) * r0, Math.sin(aa) * r0],
          [Math.cos(aa) * (r0 + r1) / 2 - Math.sin(aa) * bow, Math.sin(aa) * (r0 + r1) / 2 + Math.cos(aa) * bow],
          [Math.cos(aa) * r1, Math.sin(aa) * r1]));
        var rm = (r0 + r1) / 2 + 2.0;
        eng.push(line(Math.cos(aa - 0.03) * rm, Math.sin(aa - 0.03) * rm, Math.cos(aa + 0.03) * rm, Math.sin(aa + 0.03) * rm));
      }
    }
    var core = [];
    for (var c = 0; c < 20; c++) { var ac2 = c / 20 * TAU; var rc2 = (c % 2 ? 3.0 : 5.4); core.push([rc2 * Math.cos(ac2), rc2 * Math.sin(ac2)]); }
    mid.push(poly(core, true));
    mid.push(circ(0, 0, 1.4, 10));
    hi.push(arc(0, 0, 41.0, 41.0, -2.86, -2.06, 14));
    hi.push(arc(0, 0, 36.8, 36.8, -2.74, -2.16, 12));
    hi.push(arc(0, 0, 30.4, 30.4, -2.56, -2.34, 6));
    return { base: base, main: main, mid: mid, engrave: eng, hi: hi };
  })();

  // 2 下垂饱满稻穗：粗壮下垂穗轴 + 密集互生小枝 + 每枝 4 粒饱满带芒稻粒
  //    与直立麦穗（7 双列长芒）形态完全不同；基部弯曲长叶带平行脉
  IC.rice = (function () {
const base=[],main=[],mid=[],eng=[],hi=[],PI=Math.PI,meta={primaryBranches:[],grains:[],bladeCount:2};
const f=x=>Number(x.toFixed(2)),P=p=>p.map(f).join(' '),add=(a,b)=>[a[0]+b[0],a[1]+b[1]],mul=(a,n)=>[a[0]*n,a[1]*n],sub=(a,b)=>[a[0]-b[0],a[1]-b[1]];
const cubic=(A,B,C,D,t)=>{let u=1-t;return [u*u*u*A[0]+3*u*u*t*B[0]+3*u*t*t*C[0]+t*t*t*D[0],u*u*u*A[1]+3*u*u*t*B[1]+3*u*t*t*C[1]+t*t*t*D[1]]};
const segments=[[[-26,-28],[-18,-42],[0,-46],[12,-34]],[[12,-34],[25,-23],[30,-2],[26,24]]];
const S=t=>{let k=t<.5?0:1;return cubic(...segments[k],k?t*2-1:t*2)};
const C=(A,B,C,D)=>'M'+P(A)+'C'+P(B)+' '+P(C)+' '+P(D);
main.push(C(...segments[0])+'C'+P(segments[1][1])+' '+P(segments[1][2])+' '+P(segments[1][3]));
main.push('M-38 46 C-34 26 -31 0 -26 -28');
mid.push('M-35.5 46 C-31.5 24 -28.5 0 -24.5 -27');
hi.push('M-26 -28 C-20 -38 -10 -42 0 -40');
function hull(A,L,W,ang,seedId){
 const u=[Math.sin(ang),Math.cos(ang)],v=[u[1],-u[0]],T=(x,y)=>add(A,add(mul(u,x),mul(v,y)));
 const d='M'+P(T(0,0))+'C'+P(T(L*.20,W*.94))+' '+P(T(L*.60,W))+' '+P(T(L,0))+'C'+P(T(L*.60,-W*.83))+' '+P(T(L*.20,-W*.73))+' '+P(T(0,0))+'Z';
 base.push(d);(seedId%5===2?mid:main).push(d);
 eng.push('M'+P(T(L*.16,0))+'Q'+P(T(L*.55,.22*W))+' '+P(T(L*.90,0)));
 hi.push('M'+P(T(L*.23,-W*.62))+'Q'+P(T(L*.51,-W*.74))+' '+P(T(L*.72,-W*.44)));
 // Short rice awn, not the long straight radial wheat awns.
 const awn=1.8+(seedId%3)*.7;eng.push('M'+P(T(L,0))+'Q'+P(T(L+awn*.65,.30))+' '+P(T(L+awn,.60)));
 return {attach:A,tip:T(L,0),length:L,width:W,geometry:d};
}
function branch(id,t,dx,dy,outer=false){
 const A=S(t),D=add(A,[dx,dy]),B=add(A,[dx*.35,dy*.12]),C0=add(A,[dx*.87,dy*.54]),curve=C(A,B,C0,D);mid.push(curve);
 meta.primaryBranches.push({id,root:A,tip:D,curve});
 // three staggered pedicels per branch: branch -> short stalk -> individual hull.
 const fractions=outer?[.48,.87]:[.32,.65,.94];
 for(let j=0;j<fractions.length;j++){let n=meta.primaryBranches.length,u=fractions[j],b=cubic(A,B,C0,D,u),sgn=(n+j)%2?1:-1;
  let target=add(b,[sgn*(j===2?2.2:3.7),1.9+(j%2)*.4]);
  mid.push('M'+P(b)+'Q'+P(add(b,[sgn*1.5,.5]))+' '+P(target));
  let ang=(j===2?sgn*.17:sgn*.34)+Math.sin(n*1.7+j*.6)*.09;
  let L=8.5+(j===2?.4:0)+(Math.sin(n*2.2+j*1.5)+1)*.42,W=2.05+(j%2)*.1;
  let grain=hull(target,L,W,ang,meta.grains.length);meta.grains.push({...grain,branch:id,sourcePoint:b,pedicelEnd:target});}
}
branch('P1',.11,-10,15);branch('P2',.25,-8,17);branch('P3',.39,-7,18);branch('P4',.53,-6,19);branch('P5',.66,-4,19);branch('P6',.79,-4,17);branch('P7',.91,-6,13);
branch('O1',.38,13,9,true);branch('O2',.60,12,7,true);
function blade(d,vein,lines){base.push(d);main.push(d);mid.push(vein);eng.push(...lines);}
blade('M-37 45 C-26 31 -15 16 0 9 C-11 23 -21 37 -37 45 Z','M-37 45 Q-19 26 -2 11',['M-34 42 Q-17 26 -4 13']);
blade('M-38 46 C-18 42 4 37 20 30 C5 42 -15 47 -38 46 Z','M-38 46 Q-5 43 18 31',['M-34 45 Q-10 44 12 35']);
    return {base,main,mid,engrave:eng,hi};
  })();

  // 3 石榴横切：略方外皮 + 5 裂萼冠 + 5 条双隔膜 + 逐室密排籽团(每籽带脐点) + 果皮排线
  IC.pomegranate = (function () {
    var rnd=rng(2718),base=[],main=[],mid=[],eng=[],hi=[],CY=3,R=38.5,CUT0=-.50,CUT1=1.97;
    function outer(a,shift) {var r=R+1.15*Math.cos(a*4+.2)+.48*Math.sin(a*3)-(shift||0);return [r*Math.cos(a)*1.02,CY+r*Math.sin(a)*.96];}
    function points(a,b,n,shift){return Array.from({length:n+1},(_,i)=>outer(a+(b-a)*i/n,shift));}
    var shell=points(0,TAU,88,0);
    main.push(smooth(shell.slice(0,-1),true,2));base.push(main[0]);
    // Broad asymmetrical cutaway with irregular broken pith boundary (never radial wedges).
    var A=outer(CUT0,0),B=outer(CUT1,0),innerA=outer(CUT0,4.8),innerB=outer(CUT1,4.8);
    var lip=[B,[-15,34],[-17,30],[-15,21],[-11,16],[-8,10],[-10,3],[-5,-5],[4,-9],[10,-8],[19,-13],[28,-15],A];
    main.push(smooth(lip,false,4));
    var boundary=[innerB,[-12,29],[-13,25],[-10,17],[-5,11],[-5,4],[-2,-2],[6,-5],[12,-4],[21,-10],[27,-11],innerA];
    var interior=points(CUT0,CUT1,45,4.6).concat(boundary);
    mid.push(smooth(boundary,false,3));mid.push(smooth(points(CUT0,CUT1,45,4.6),false,2));
    eng.push(smooth(points(CUT0,CUT1,40,2.4),false,2));
    // Three nonradial, gently irregular membrane walls, paired edges with finite thickness.
    var walls=[
      [[-8,16],[0,16],[6,13],[13,10],[18,8],[25,9],[33,7]],
      [[7,-5],[8,1],[10,6],[13,10],[14,16],[18,23],[22,29]],
      [[2,15],[3,21],[0,26],[-1,34]]
    ];
    walls.forEach((w,k)=>{mid.push(smooth(w,false,4));var o=w.map((p,i)=>[p[0]+(k===0?.2:1.45),p[1]+(k===0?1.7:.4)]);eng.push(smooth(o,false,3));});
    // Packed arils use seeded jittered hex-offset centers, constrained against
    // actual curved contour and membrane thickness rather than uniform radial rows.
    function inside(p,poly){let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){let a=poly[i],b=poly[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])c=!c;}return c;}
    function dist(p,a,b){let x=b[0]-a[0],y=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*x+(p[1]-a[1])*y)/(x*x+y*y||1)));return Math.hypot(p[0]-a[0]-x*t,p[1]-a[1]-y*t);}
    function near(p,pts,close){let d=Infinity;for(let i=0;i<pts.length-(close?0:1);i++)d=Math.min(d,dist(p,pts[i],pts[(i+1)%pts.length]));return d;}
    var actualBoundary=smoothPts(interior,true,3),wallPts=walls.map(w=>smoothPts(w,false,4)),centers=[];
    function trySeed(x,y,r){let p=[x,y];if(!inside(p,actualBoundary)||near(p,actualBoundary,true)<r+.25||wallPts.some(w=>near(p,w,false)<r+1.25)||centers.some(c=>Math.hypot(c[0]-x,c[1]-y)<(c[2]+r)*.93+.15))return;
      centers.push([x,y,r]);let rot=rnd()*TAU,n=5+Math.floor(rnd()*3),pts=[];
      for(let i=0;i<n;i++){let a=rot+i*TAU/n,m=.83+rnd()*.20;pts.push([x+Math.cos(a)*r*m*1.09,y+Math.sin(a)*r*m*.99]);}
      var d=smooth(pts,true,2);mid.push(d);
      // One short faceted edge and small amber-side interior reflection; not dotted concentric rings.
      eng.push(quad([x+r*.18,y+r*.48],[x+r*.55,y+r*.22],[x+r*.60,y-r*.11]));
      if(x<20&&y<25)hi.push(quad([x-r*.62,y+r*.05],[x-r*.61,y-r*.56],[x-r*.13,y-r*.64]));
    }
    for(let row=0;row<13;row++)for(let col=0;col<13;col++)trySeed(-19+col*5.6+(row%2)*2.8+(rnd()-.5)*1.15,-16+row*5.15+(rnd()-.5)*1.1,2.2+rnd()*.57);
    // Close residual spaces with smaller arils, not oversize pores or repeated radial beads.
    for(let i=0;i<900;i++)trySeed(-16+rnd()*54,-16+rnd()*55,1.65+rnd()*.39);
    // Crown calyx: upturned pointed sepals + recessed tube mouth.
    main.push('M-13 -29 C-15 -33 -15 -37 -16 -41 Q-10 -39 -8 -37 L-6 -46 L0 -39 L6 -46 L9 -37 Q14 -39 16 -41 C15 -36 15 -33 13 -29');
    mid.push('M-13 -29 Q0 -24 13 -29');mid.push('M-9 -32 Q0 -29 9 -32');eng.push('M-11 -37 Q-9 -32 -6 -30 M-5 -41 L-2 -33 M6 -40 L3 -33 M12 -37 Q10 -33 6 -30');
    hi.push('M-14 -39 L-9 -37 M-6 -44 L-1 -39 M-12 -29 Q-5 -27 -1 -28');
    // Rind micro-pores and small soft arcs remain on skin only. The left side
    // preserves open black breathing space rather than an orange-style radial pattern.
    for(let i=0;i<53;i++){let ang=-2.96+rnd()*2.93,rr=20+rnd()*16,x=rr*Math.cos(ang),y=CY+rr*Math.sin(ang)*.96;if(!inside([x,y],actualBoundary)&&near([x,y],actualBoundary,true)>1.3)eng.push(dot(x,y,.34+rnd()*.24));}
    for(let i=0;i<27;i++){let ang=1.87+rnd()*1.20,rr=18+rnd()*17,x=rr*Math.cos(ang),y=CY+rr*Math.sin(ang)*.96;if(!inside([x,y],actualBoundary)&&near([x,y],actualBoundary,true)>1.3)eng.push(dot(x,y,.33+rnd()*.23));}
    hi.push(arc(0,CY,R-1.7,(R-1.7)*.96,-2.85,-2.13,16));
    hi.push(arc(0,CY,R-6.5,(R-6.5)*.96,-2.76,-2.34,10));
    hi.push(quad([-26,-18],[-31,-7],[-30,1]));
    for(let i=0;i<10;i++){let a=-2.87+i*.13;eng.push(smooth(points(a,a+.06,3,3.4+i%3),false,2));}
    return {base:base,main:main,mid:mid,engrave:eng,hi:hi};
  })();

  // 4 叶片：锯齿缘 + 弯曲主脉(双线) + 8 对二级脉 + 三级分叉脉 + 脉腋细点
  IC.leaf = (function () {
const base=[],main=[],mid=[],eng=[],hi=[],PI=Math.PI;
const f=x=>Number(x.toFixed(2)),P=p=>p.map(f).join(' '),add=(a,b)=>[a[0]+b[0],a[1]+b[1]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],mul=(a,n)=>[a[0]*n,a[1]*n],unit=a=>mul(a,1/(Math.hypot(...a)||1));
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
function B(t){t=clamp(t);let u=1-t;return [-10*u*u*u+3*-3*u*u*t+3*11*u*t*t+17*t*t*t,31*u*u*u+3*4*u*u*t+3*-24*u*t*t-46*t*t*t];}
function tangent(t){return unit(sub(B(t+.003),B(t-.003)))}
function W(t,side){let w=Math.sin(PI*t)**.80*(side<0?31.8:27.4);return w*(1+.075*Math.sin(t*6.0+side));}
function E(t,side,r=1){let c=B(t),v=tangent(t),n=[-v[1],v[0]];return add(c,mul(n,side*W(t,side)*r));}
let L=[],R=[];function serr(t,i,side){let w=W(t,side),a=.65+1.05*Math.sin(PI*t),r=1+(i%3===1?1.0:-.40)*a/Math.max(2,w);return E(t,side,r);}
for(let i=0;i<=42;i++){let t=i/42;L.push(serr(t,i,-1));R.push(serr(t,i,1));}
const outline='M'+P(B(0))+L.slice(1).map(q=>'L'+P(q)).join('')+R.slice(1,-1).reverse().map(q=>'L'+P(q)).join('')+'Z';
base.push(outline);main.push(outline);
// Petiole visibly extends from the lamina, so the silhouette no longer resembles a coffee bean.
const stalk='M-20 47 C-20 44 -18 38 -12 32 Q-10 30 -8 31 C-11 36 -15 42 -16 47Z';
base.push(stalk);main.push(stalk);hi.push('M-19 45 Q-15 36 -10 32');
main.push('M'+P(B(0))+'C-3 4 11 -24 17 -46');
mid.push('M-8 30 C-1 5 12 -22 17 -42');
hi.push('M-11 30 C-5 12 0 1 5 -10');
// Arc-like secondary veins. They end at the serrated margin and merge into
// neighboring network cells, rather than generic parallel equal crossbars.
for(let side of [-1,1])for(let j=0;j<7;j++){
 let t=.13+j*.105+(side===1?.022:0),e=clamp(t+.115+.025*Math.sin(j*1.6+side)),A=B(t),D=E(e,side,.96),C1=add(A,mul(sub(D,A),.43)),C2=add(add(A,mul(sub(D,A),.77)),mul(tangent(t),-3.0));
 let sec='M'+P(A)+'C'+P(C1)+' '+P(C2)+' '+P(D);mid.push(sec);
 // Small upper-left segments are the brightest, preserving vein hierarchy.
 if(side<0&&j<4)hi.push('M'+P(A)+'Q'+P(C1)+' '+P(add(A,mul(sub(D,A),.65))));
 let Q1=add(A,mul(sub(D,A),.42)),Q2=add(A,mul(sub(D,A),.73));
 let T1=E(clamp(e+.07),side,.68),T2=E(clamp(e+.09),side,.91),T3=E(clamp(e-.055),side,.77);
 eng.push('M'+P(Q1)+'Q'+P(add(Q1,mul(sub(T1,Q1),.46)))+' '+P(T1));
 eng.push('M'+P(Q2)+'Q'+P(add(Q2,mul(sub(T2,Q2),.48)))+' '+P(T2));
 eng.push('M'+P(Q2)+'Q'+P(add(Q2,mul(sub(T3,Q2),.55)))+' '+P(T3));
 if(j<6){let tN=t+.105,A2=B(tN),D2=E(clamp(e+.105),side,.94),u=add(A2,mul(sub(D2,A2),.55));eng.push('M'+P(T1)+'Q'+P(add(T1,mul(sub(u,T1),.54)))+' '+P(u));}
}
// Fine asymmetric lamina folds + upper-left edge reflection; not a second heavy outline.
hi.push('M'+P(E(.18,-1,.92))+'Q'+P(E(.37,-1,.99))+' '+P(E(.55,-1,.94)));
eng.push('M'+P(E(.16,1,.73))+'Q'+P(E(.38,1,.82))+' '+P(E(.60,1,.75)));
    return {base,main,mid,engrave:eng,hi};
  })();

  // 5 嫩芽：豆粒种皮(脐痕/裂缝) + 弯胚轴双线 + 两片子叶(中脉/三对侧脉) + 顶芽 + 主根/侧根/根毛
  IC.sprout = (function () {
    var rnd = rng(2025), base = [], main = [], mid = [], eng = [], hi = [];

    // 子叶：两瓣肥厚肾形，基部点与胚轴顶端同点 (0,-14)，保证连接
    function cotyledon(side) {
      var pts = [[0, -14], [side * 13, -30], [side * 25, -32], [side * 34, -27],
                 [side * 32, -17], [side * 18, -11], [side * 6, -11], [0, -14]];
      var d = smooth(pts, true, 5);
      main.push(d);
      // 中缝：自基部 (2,-14) 沿子叶长轴向外尖，微弯
      mid.push(quad([side * 2, -14], [side * 17, -23], [side * 31, -25]));
      // Two dominant side veins visibly branch from the primary vein at the original APP scale.
      mid.push(quad([side * 11, -18.5], [side * 12, -24], [side * 17, -29]));
      mid.push(quad([side * 19, -22], [side * 24, -20.5], [side * 29, -16.5]));
      eng.push(quad([side * 3, -11.5], [side * 16, -19.5], [side * 29, -21.5]));
      // 表皮弧纹 2 条 + 气孔点
      eng.push(quad([side * 7, -26], [side * 15, -29.5], [side * 25, -28.5]));
      eng.push(quad([side * 8, -19], [side * 17, -20.5], [side * 27, -19]));
      eng.push(dot(side * 12, -24, 0.5)); eng.push(dot(side * 20, -25.5, 0.45));
      eng.push(dot(side * 16, -17.5, 0.4));
      hi.push(quad([side * 7, -28.5], [side * 17, -31], [side * 28, -28]));
    }
    cotyledon(-1); cotyledon(1);
    // 中央真叶芽：基点同在 (0,-15)
    main.push(hull(0, -15, 12, 2.8, -108, 1.2));
    main.push(hull(0, -15, 12, 2.8, -72, 1.2));
    mid.push(hull(0, -16, 10, 2.2, -90, 0.6));
    hi.push(dot(-3.5, -22, 0.5)); hi.push(dot(3.5, -22, 0.5));

    // 连续中心轴（一条）：子叶基(0,-13) -> 胚轴 -> 种皮(0,24) -> 主根尖(0,50)
    // Critical uninterrupted main stem is an explicit independent cubic path.
    main.push('M0 -14 C-1.1 -8 -1.3 -2 -0.8 4 C0.3 13 0.7 18 0 25 C0.9 32 1.1 39 0.2 44 C-0.1 47 -0.3 49 -0.4 50');
    // 胚轴双壁：上端接子叶基部 (±4,-13)，下端接种皮内侧 (±3.2,25)
    main.push(smooth([[-4, -13], [-5, 0], [-4.2, 13], [-3.2, 25]], false, 6));
    main.push(smooth([[4, -13], [4.8, 0], [4.0, 13], [3.2, 25]], false, 6));
    // 胚轴纵纹 + 左壁高光（细线在 main/mid 层，不进 base）
    eng.push(smooth([[-1.8, -10], [-2.2, 2], [-1.6, 14], [-1.2, 23]], false, 5));
    eng.push(smooth([[1.9, -10], [2.2, 2], [1.7, 14], [1.3, 23]], false, 5));
    hi.push(smooth([[-3.1, -11], [-3.7, 0], [-3.1, 12]], false, 5));
    // 胚轴-种皮交界环（横贯双壁，连接上下）
    mid.push(quad([-3.4, 22.5], [0, 24.6], [3.4, 22.5]));

    // 种皮双瓣：上缘与胚轴下端 (∓3,25) 相接，向外下方翻开；仅内侧线进 base 薄影
    function coat(side) {
      var pts = [[side * 3, 25], [side * 13, 27], [side * 16, 34], [side * 11, 41], [side * 4.5, 37], [side * 3.2, 30]];
      var d = smooth(pts, true, 4);
      main.push(d);
      // 种皮网纹（龟裂短弧）+ 纵裂
      eng.push(quad([side * 5, 28.5], [side * 9, 30.5], [side * 12.5, 29]));
      eng.push(quad([side * 5.5, 33], [side * 9.5, 35], [side * 12, 33.5]));
      eng.push(line(side * 6.5, 26.5, side * 8, 38));
      hi.push(quad([side * 5, 29.5], [side * 10, 31], [side * 13.5, 32]));
    }
    coat(-1); coat(1);
    // 豆脐：中心轴上小椭圆，两侧与种皮内缘相接
    mid.push(poly(ellPts(0, 31, 1.7, 3.4, 0, 10), true));
    eng.push(dot(0, 30, 0.5)); eng.push(dot(0, 32.5, 0.5));

    // 主根分区环（中心轴在 38 与 46 处横贯）+ 侧根自轴发出 + 根毛
    mid.push(quad([-2.4, 38], [0.4, 39.8], [2.6, 38]));
    mid.push(quad([-1.7, 46], [0.1, 47.4], [1.9, 46]));
    var lats = [[-1.2, 33, -14, 37], [1.4, 36, 15, 39], [-1.0, 41, -11, 45], [1.1, 44, 10, 48]];
    lats.forEach(function (a) {
      mid.push(quad([a[0], a[1]], [(a[0] + a[2]) / 2, a[1] + 1.6], [a[2], a[3]]));
      eng.push(quad([a[2], a[3]], [a[2] + (a[2] > 0 ? 2.2 : -2.2), a[3] + 1.3], [a[2] + (a[2] > 0 ? 3.0 : -3.0), a[3] + 2.8]));
    });
    for (var k = 0; k < 12; k++) {
      var ry = 32 + (k % 6) * 2.2, sgn = k % 2 ? 1 : -1;
      eng.push(line(sgn * 1.6, ry, sgn * 4.4, ry - 1.5));
    }
    // base 只放一枚极薄偏移影（子叶+种皮轮廓合并的简化影），不铺满主体
    base.push(smooth([[0, -14], [20, -31], [33, -26], [18, -12], [4, 26], [13, 34], [5, 40], [-6, 36], [-15, 30], [-20, -20]], true, 4));
    return { base: base, main: main, mid: mid, engrave: eng, hi: hi };
  })();

  // 6 草莓：心形偏圆锥自然果身 + 明显 5 裂果蒂/短果柄 + 表面自然分布瘦果籽粒与细纹
  //    （替代过于抽象的梨形无花果剖面；仍是禾集常见特色果实，实时矢量精细）
  IC.strawberry = (function () {
const base=[],main=[],mid=[],eng=[],hi=[],PI=Math.PI;
const F=v=>Number(v.toFixed(2)),xy=(x,y)=>F(x)+' '+F(y),M=(x,y)=>'M'+xy(x,y),Q=(a,b,c,d)=>'Q'+xy(a,b)+' '+xy(c,d);
const out='M-3 -28 C-15 -33 -31 -26 -36 -16 C-44 -4 -36 11 -28 24 C-20 36 -8 43 0 47 C10 43 25 34 32 22 C41 8 44 -7 34 -19 C25 -29 11 -30 -3 -28 Z';
main.push(out);base.push(out);
const layers=[
'M-33 -14 C-38 -5 -33 10 -27 20 C-22 28 -18 35 -11 39',
'M32 -16 C39 -4 34 12 27 23 C19 35 12 40 6 44',
'M-21 -22 C-14 -26 -8 -27 -3 -26 M8 -26 C17 -26 26 -22 30 -16',
'M-30 3 C-24 14 -19 28 -11 36 M29 6 C24 18 20 28 12 36'
];mid.push(...layers.slice(0,2));eng.push(...layers.slice(2));
function seed(x,y,rx,ry,theta){
 const c=Math.cos(theta),s=Math.sin(theta),T=(u,v)=>[x+c*u-s*v,y+s*u+c*v];
 const P=(u,v)=>xy(...T(u,v)),d='M'+P(0,-ry)+' Q'+P(rx*1.4,-ry*.65)+' '+P(rx,0)+' Q'+P(rx*.65,ry*.8)+' '+P(0,ry)+' Q'+P(-rx*.65,ry*.9)+' '+P(-rx,0)+' Q'+P(-rx*1.3,-ry*.62)+' '+P(0,-ry)+'Z';
 mid.push(d);eng.push('M'+P(.07,-ry*.56)+' Q'+P(-rx*.34,0)+' '+P(.04,ry*.60));hi.push('M'+P(-rx*.38,-ry*.65)+' Q'+P(-rx*.71,-ry*.23)+' '+P(-rx*.48,ry*.06));
}
const rows=[[-19,[-24,-12,0,12,23]],[-9,[-30,-19,-7,5,18,29]],[2,[-32,-24,-13,0,13,24,31]],[13,[-28,-19,-7,6,18,27]],[24,[-21,-12,0,11,21]],[34,[-13,-5,6,13]],[41,[-5,4]]];
for(let j=0;j<rows.length;j++){const [y,xs]=rows[j];for(let i=0;i<xs.length;i++){let x=xs[i],edge=Math.abs(x)/38,xx=x+.45*Math.sin(1.9*i+2.1*j),yy=y+.6*Math.sin(3.4*i+1.2*j)-1.2*edge;seed(xx,yy,.84+.19*(1-edge),1.38+.29*Math.sin(j*.5+1),-.31*x/36+.09*Math.sin(i*2));}}
const cal=[
['M0 -27 C-8 -32 -17 -38 -28 -33 Q-22 -30 -26 -27 Q-20 -26 -22 -22 C-14 -22 -6 -24 0 -27Z','M-2 -27 Q-12 -29 -24 -32'],
['M0 -27 C-9 -37 -7 -44 -13 -47 Q-4 -43 -1 -38 Q3 -40 5 -36 Q8 -32 0 -27Z','M0 -28 Q-5 -36 -10 -43'],
['M0 -27 C7 -32 12 -39 21 -42 Q19 -37 23 -34 Q18 -33 20 -29 Q12 -28 0 -27Z','M2 -28 Q10 -33 19 -39'],
['M0 -27 C11 -28 19 -28 31 -22 Q24 -22 24 -18 Q15 -22 0 -27Z','M4 -27 Q17 -24 27 -22'],
['M0 -27 C-10 -25 -15 -20 -21 -15 Q-13 -17 -12 -16 Q-7 -18 0 -27Z','M-2 -26 Q-11 -22 -18 -16']
];
for(let [d,v] of cal){main.push(d);mid.push(v);}
main.push('M-1 -28 C-2 -34 -1 -40 3 -47 Q5 -49 7 -46 C3 -40 3 -33 3 -28');
hi.push('M-31 -16 C-36 -6 -31 4 -27 11','M-20 -24 Q-12 -27 -6 -27','M-1 -34 Q0 -41 3 -46');
    return {base,main,mid,engrave:eng,hi};
  })();

  // 7 麦穗：双线茎 + 穗轴 + 双列互生小穗(颖壳/脊/内稃/长芒) + 顶芒 + 基叶
  IC.wheat = (function () {
    var rnd = rng(509), base = [], main = [], mid = [], eng = [], hi = [];
    main.push(smooth([[1, 47], [-1, 34], [-1, 18], [-1, 4]], false, 6));
    eng.push(smooth([[3.4, 47], [1.4, 34], [1.4, 18], [1.4, 4]], false, 6));
    var spine = [[0, 6], [0, -6], [-0.5, -18], [-1, -30], [-1.5, -40]];
    mid.push(smooth(spine, false, 6));
    var n = 7;
    for (var i = 0; i < n; i++) {
      var fr = i / (n - 1), y = 2 - fr * 40, len = 14.5 - fr * 4.5, w = 3.4 - fr * 0.6;
      for (var s = -1; s <= 1; s += 2) {
        var ang = s > 0 ? -50 - fr * 6 : -130 + fr * 6;
        var bx = s * (i ? 1.8 : 1.0), by = y;
        (i % 2 ? mid : main).push(hull(bx, by, len, w, ang, 1.6));
        var rr = ang * PI / 180, ux = Math.cos(rr), uy = Math.sin(rr), px = -uy, py = ux;
        eng.push(quad([bx + ux * 2.2, by + uy * 2.2], [bx + ux * len * 0.5 + px * w * 0.36, by + uy * len * 0.5 + py * w * 0.36], [bx + ux * (len - 1.2), by + uy * (len - 1.2)]));
        eng.push(quad([bx + ux * 2.4 - px * w * 0.5, by + uy * 2.4 - py * w * 0.5], [bx + ux * len * 0.5 - px * w * 0.56, by + uy * len * 0.5 - py * w * 0.56], [bx + ux * (len - 2.2) - px * w * 0.12, by + uy * (len - 2.2) - py * w * 0.12]));
        var al = 13 - fr * 3.5;
        hi.push(quad([bx + ux * len, by + uy * len], [bx + ux * (len + al * 0.55) - px * 1.0, by + uy * (len + al * 0.55) - py * 1.0], [bx + ux * (len + al) - px * 0.8, by + uy * (len + al) - py * 0.8]));
      }
      // 穗轴节
      if (i < n - 1) eng.push(line(-1.9, y - 2.6, 1.9, y - 2.6));
    }
    hi.push(quad([-1.5, -40], [-2.2, -49], [-3.6, -56]));
    // 基叶
    var lf = [];
    for (var i2 = 0; i2 <= 10; i2++) { var t = i2 / 10; lf.push([2 + 32 * t - 12 * t * t * 0.9, 40 - 8 * t - 22 * t]); }
    var lo = [];
    for (var i3 = 10; i3 >= 0; i3--) { var t2 = i3 / 10; lo.push([2 + 32 * t2 - 12 * t2 * t2 * 0.9 + 2.0 * (1 - t2), 40 - 8 * t2 - 22 * t2 + 6.4 * (1 - t2 * 0.6)]); }
    var bl = lf.concat(lo);
    main.push(poly(bl, true)); base.push(poly(bl, true));
    for (var i4 = 0; i4 < 3; i4++) {
      var pts = [];
      for (var i5 = 0; i5 <= 8; i5++) { var t3 = 0.08 + 0.84 * i5 / 8; pts.push([2 + 32 * t3 - 12 * t3 * t3 * 0.9 + 1.0 + i4 * 1.2, 40 - 8 * t3 - 22 * t3 + 1.4 + i4 * 1.6]); }
      eng.push(poly(pts, false));
    }
    return { base: base, main: main, mid: mid, engrave: eng, hi: hi };
  })();

  // 8 番茄：不规则略扁圆外轮廓 + 明显 5 裂星形果蒂/弯曲果柄 + 表面果棱与光泽排线
  //    （旧版贯穿纵棱+三角切块像南瓜，已去除；种腔另以相邻小图表达，见 scene.js）
  IC.tomato = (function () {
    var rnd = rng(907), base = [], main = [], mid = [], eng = [], hi = [];

    /* ── 果身：真实圆润果形（略扁、果肩凹陷、底部微收）──
     * 基底半径 38.5；浅 5 瓣起伏 0.55（旧版 1.5 → 大幅收浅，绝无纵棱感）；
     * 二次谐波 0.30 给果体自然的非对称感；果肩在蒂坑 ±26° 真实下沉 1.9；
     * 底部 pow 收平 1.5；y×0.92 略扁 + 整体下移 1.0 与旧版重心一致。 */
    function outerR(a) {
      return 38.5 + 0.55 * Math.sin(a * 5 + 0.9) + 0.30 * Math.sin(a * 3 - 0.7);
    }
    function shoulderDip(a) {
      var d = Math.atan2(Math.sin(a + PI / 2), Math.cos(a + PI / 2)); // 与 -90°(顶部) 的角距
      return 1.9 * Math.exp(-Math.pow(d / 0.46, 2));
    }
    var pts = [];
    for (var i = 0; i <= 96; i++) {
      var a = i / 96 * TAU;
      var r = outerR(a) - shoulderDip(a);
      var x = r * Math.cos(a) * 1.03;
      var y = r * Math.sin(a) * 0.92 + 1.0 - 1.5 * Math.pow(Math.max(0, Math.sin(a)), 3);
      pts.push([x, y]);
    }
    var od = poly(pts, true);
    main.push(od);
    base.push(od); // 唯一轮廓影（场景以 0.5 不透明偏移绘制）

    /* ── 轻微凹槽（替代旧版贯穿纵棱）──
     * A) 肩部 5 条短皱：自蒂坑 (0,-25.5) 放射向果肩，长 9–12，末端渐隐（两段弧、外段细）；
     *    两侧两条走 mid（稍亮），中间三条走 engrave；
     * B) 底部 3 条浅弧：自果底两侧向果脐收束，只在下 30% 果面，engrave；
     * C) 蒂坑环：小椭圆刻线。中段果面保持干净。 */
    var pit = [0, -25.5];
    var creases = [
      { deg: 148, L: 11.5, bow: 1.6, layer: 'mid' },
      { deg: 116, L: 10.0, bow: 0.9, layer: 'eng' },
      { deg: 90,  L: 9.0,  bow: 0.0, layer: 'eng' },
      { deg: 64,  L: 10.0, bow: -0.9, layer: 'eng' },
      { deg: 32,  L: 11.5, bow: -1.6, layer: 'mid' }
    ];
    creases.forEach(function (c) {
      var ang = c.deg * PI / 180, ux = Math.cos(ang), uy = Math.sin(ang), px = -uy, py = ux;
      var s0 = [pit[0] + ux * 2.2, pit[1] + uy * 2.2];
      var s1 = [pit[0] + ux * (2.2 + c.L * 0.55) + px * c.bow, pit[1] + uy * (2.2 + c.L * 0.55) + py * c.bow];
      var s2 = [pit[0] + ux * (2.2 + c.L), pit[1] + uy * (2.2 + c.L) + 1.1]; // 末端下垂渐隐
      var d = quad(s0, s1, s2);
      if (c.layer === 'mid') mid.push(d); else eng.push(d);
      // 伴影细线（仅两条较长的侧皱，engrave，错位 1.1）
      if (c.L > 11) eng.push(quad([s0[0] + px * 1.1, s0[1] + py * 1.1],
        [s1[0] + px * 1.1, s1[1] + py * 1.1],
        [s2[0] + px * 0.8, s2[1] + py * 0.8]));
    });
    // 底部浅弧（向果脐收束，下 30% 果面）
    eng.push(quad([-15.5, 25.5], [-9.5, 29.5], [-3.6, 30.6]));
    eng.push(quad([15.5, 25.5], [9.5, 29.5], [3.6, 30.6]));
    eng.push(quad([-2.0, 25.8], [-0.6, 27.8], [0, 29.4]));
    // 蒂坑环
    eng.push(poly(ellPts(0, -25.2, 2.6, 1.5, 0, 14), true));

    /* ── 果肩弧 + 侧向转折线（结构线，mid）── */
    mid.push(quad([-20, -28.5], [0, -23.2], [20, -28.5]));
    mid.push('M-17 -21 C-26 -18 -31 -9 -30 2 C-29 12 -26.5 18.5 -23 22.5');
    mid.push('M-9 -18 C-16.5 -13 -20.5 -4 -18.5 7 C-17.5 13 -14 19.5 -10 23.5');
    eng.push('M20 -17 C27.5 -11.5 31.5 -2 30.5 10 C29.5 16.5 25.5 22.5 21.5 25.5');

    /* ── 金属描线纹理 ──
     * 内缘双线：受光侧（左上）与背光侧（右下）各一段，跟随轮廓 offset 1.7（engrave）；
     * 左上短弧排线 12 条（受光）；右下稀疏点刻 7 点（暗面）。 */
    eng.push(arc(0, 1.0, 35.8, 32.0, -2.95, -0.55, 18));
    eng.push(arc(0, 1.0, 34.9, 31.1, 0.45, 2.25, 12));
    for (var q = 0; q < 12; q++) {
      var a2 = -2.52 + q * 0.115, rr = 26.5 + (q % 3) * 2.1;
      var x0 = Math.cos(a2) * rr, y0 = 1.5 + Math.sin(a2) * rr * 0.88;
      eng.push(quad([x0, y0], [x0 + Math.cos(a2) * 3.0, y0 + Math.sin(a2) * 2.6], [x0 + Math.cos(a2) * 5.2, y0 + Math.sin(a2) * 4.4]));
    }
    for (var q2 = 0; q2 < 7; q2++) eng.push(dot(13 + rnd() * 19, 13 + rnd() * 15, 0.42));

    /* ── 星形果脐（诊断特征，保留）── */
    var ny = 31.5;
    mid.push(circ(0, ny, 2.1, 12));
    eng.push(circ(0, ny, 3.8, 16));
    for (var s2 = 0; s2 < 5; s2++) {
      var sa = s2 * TAU / 5 + 0.4;
      eng.push(line(Math.cos(sa) * 2.3, ny + Math.sin(sa) * 2.0, Math.cos(sa) * 5.8, ny + Math.sin(sa) * 5.0));
    }
    hi.push(dot(-1.1, ny - 1.1, 0.55));

    /* ── 星形萼片（5 裂，反卷带中脉）+ 短梗 ──
     * 基部同汇于蒂坑 (0,-26.2)；萼片长度内长外短 15.5–19，尖端下垂（反卷）；
     * 每片 engrave 中脉弧；中央短梗到 -38（旧版 -44，明确缩短），
     * 双线梗身 + 顶部切口椭圆 + 两道疤环。 */
    var cal = [-160, -124, -88, -52, -20];
    cal.forEach(function (deg, ci) {
      var ang = deg * PI / 180;
      var bx = Math.cos(ang) * 3.0, by = -26.2 + Math.sin(ang) * 1.8;
      var L = 19 - Math.abs(deg + 90) * 0.052; // 内长外短
      var tx = bx + Math.cos(ang) * L, ty = by + Math.sin(ang) * L * 0.58 + 2.8; // 尖端下垂反卷
      var LL = Math.hypot(tx - bx, ty - by), dg = Math.atan2(ty - by, tx - bx) * 180 / PI;
      main.push(hull(bx, by, LL, 3.0, dg, 2.1));
      var rr2 = dg * PI / 180, ux = Math.cos(rr2), uy = Math.sin(rr2);
      eng.push(quad([bx + ux * 2, by + uy * 2], [bx + ux * LL * 0.5 - uy * 1.0, by + uy * LL * 0.5 + ux * 1.0], [bx + ux * (LL - 1.6), by + uy * (LL - 1.6)]));
      if (ci === 0 || ci === 4) hi.push(dot(bx + ux * LL * 0.72, by + uy * LL * 0.72 - 0.6, 0.5));
    });
    // 短梗：双线（左缘/右缘），顶部切口椭圆 + 疤环 ×2
    main.push(smooth([[-1.6, -26.0], [-2.6, -31.5], [-2.7, -36.5]], false, 5));
    main.push(smooth([[1.8, -26.0], [0.8, -31.5], [0.5, -36.5]], false, 5));
    mid.push(poly(ellPts(-1.1, -36.6, 2.3, 1.0, -0.14, 12), true));
    eng.push(quad([-2.3, -30.0], [-1.3, -30.6], [-0.4, -30.1]));
    eng.push(quad([-2.5, -33.2], [-1.4, -33.8], [-0.3, -33.3]));

    /* ── 高光 ──
     * 左上主高光长弧 + 内侧回声短弧 + 两条肩皱伴光 + 蒂坑侧光点。 */
    hi.push(arc(0, 1.5, 34.6, 30.6, -2.88, -2.06, 16));
    hi.push(arc(0, 1.5, 29.6, 26.2, -2.74, -2.18, 12));
    hi.push(quad([-23, -13.5], [-27.5, -5], [-26.5, 4.5]));
    hi.push(quad([-14.5, -20.5], [-17.5, -15], [-18.5, -10]));
    hi.push(dot(-4.5, -27.0, 0.5));

    return { base: base, main: main, mid: mid, engrave: eng, hi: hi };
  })();

  // 8b 番茄切片（相邻小图）：真正番茄横切面——外果皮 + 2 室胎座 + 不规则种子 + 果冻纹
  IC.tomatoSlice = (function () {
    var rnd = rng(941), base = [], main = [], mid = [], eng = [], hi = [];
    var out = [];
    for (var i = 0; i <= 48; i++) { var a = i / 48 * TAU; var r = 34 + 1.0 * Math.sin(a * 3 + 0.7); out.push([r * Math.cos(a), r * Math.sin(a) * 0.92]); }
    var od = poly(out, true); main.push(od); base.push(od);
    mid.push(poly(out.map(function (p) { return [p[0] * 0.86, p[1] * 0.86]; }), true));
    // 中央胎座 + 两室隔膜（非南瓜式贯穿纵棱）
    main.push(quad([0, -29], [3, 0], [0, 29]));
    eng.push(quad([-2, -27], [1, 0], [-2, 27]));
    main.push(poly([[-4, -8], [6, -11], [10, 0], [6, 11], [-4, 8], [-8, 0]], true));
    for (var side = -1; side <= 1; side += 2) {
      for (var row = 0; row < 4; row++) {
        var yy = -20 + row * 13;
        for (var c = 0; c < 2; c++) {
          var xx = side * (12 + c * 9 + rnd() * 2.2);
          eng.push(poly(ellPts(xx, yy + (rnd() - 0.5) * 2, 2.2, 1.5, side * 0.4 + rnd() * 0.5, 8), true));
          if ((row + c) % 2 === 0) hi.push(dot(xx - 0.5, yy - 0.5, 0.36));
        }
      }
    }
    hi.push(arc(0, 0, 34, 31.3, -2.72, -2.06, 12));
    return { base: base, main: main, mid: mid, engrave: eng, hi: hi };
  })();

  // 9 豆荚：斜置剖荚(双瓣/缝线细齿/胎座种子带种脐光泽) + 内壁纵纹 + 果柄萼 + 卷须小卷
  IC.pod = (function () {
    var rnd = rng(1013), base = [], main = [], mid = [], eng = [], hi = [];
    var A = [-33, 35], B = [29, -31];
    var dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy);
    var ux = dx / L, uy = dy / L, px = -uy, py = ux;
    function T(u, v) { return [A[0] + ux * L * u + px * (v - 7 * Math.sin(PI * u)), A[1] + uy * L * u + py * (v - 7 * Math.sin(PI * u))]; }
    function halfW(u) { return 15.6 * Math.pow(Math.sin(PI * Math.min(1, Math.max(0, u))), 0.62); }
    // 下瓣（内面）：沿轴薄透镜
    var low = [], N1 = 26;
    for (var i = 0; i <= N1; i++) { var u = i / N1; low.push(T(u, halfW(u))); }
    for (var i2 = N1; i2 >= 0; i2--) { var u2 = i2 / N1; low.push(T(u2, -halfW(u2))); }
    var ld = poly(low, true);
    main.push(ld); base.push(ld);
    // 上瓣（翻开的外面）：沿 -v 侧外贴
    var up = [];
    for (var i3 = 0; i3 <= 20; i3++) { var u3 = i3 / 20; var w3 = 7.4 * Math.pow(Math.sin(PI * u3), 0.6); up.push(T(u3, -halfW(u3) - w3 * 0.9 - 1.2)); }
    for (var i4 = 20; i4 >= 0; i4--) { var u4 = i4 / 20; up.push(T(u4, -halfW(u4) - 1.2)); }
    var ud = poly(up, true);
    main.push(ud);
    // 缝线：双线 + 细齿
    for (var s = -1; s <= 1; s += 2) {
      var e1 = [], e2 = [];
      for (var i5 = 0; i5 <= 24; i5++) { var u5 = 0.04 + 0.92 * i5 / 24; e1.push(T(u5, s * halfW(u5))); e2.push(T(u5, s * (halfW(u5) - 1.8))); }
      mid.push(poly(e1, false)); eng.push(poly(e2, false));
      for (var t = 0; t < 22; t++) {
        var ut = 0.08 + 0.84 * t / 21, wt = halfW(ut);
        var a1p = T(ut, s * wt), a2p = T(ut, s * (wt - 2.6));
        eng.push(line(a1p[0], a1p[1], a2p[0], a2p[1]));
      }
    }
    // 内壁纵纹
    for (var v = 1; v <= 3; v++) {
      var pts = [];
      for (var i6 = 0; i6 <= 16; i6++) { var u6 = 0.14 + 0.72 * i6 / 16; var w6 = halfW(u6) * 0.62; pts.push(T(u6, (v === 3 ? 0 : v * 3.4) * (v === 3 ? 1 : 1))); }
      if (v < 3) eng.push(poly(pts, false));
    }
    // 种子（5 粒，沿胎座 v≈-1 排布，带种脐弧 + 高光点）
    var seeds = [0.17, 0.335, 0.5, 0.665, 0.83];
    for (var k = 0; k < seeds.length; k++) {
      var us = seeds[k];
      var c = T(us, -0.5), r = 6.3 - Math.abs(us - 0.5) * 2.4;
      var rot = Math.atan2(uy, ux) + PI / 2;
      var spts = ellPts(c[0], c[1], r * 0.84, r, rot, 18);
      mid.push(poly(spts, true));
      eng.push(poly(ellPts(c[0], c[1], r * 0.58, r * 0.72, rot, 14), true));
      // 种脐
      var hx = c[0] + (-px) * r * 0.30, hy = c[1] + (-py) * r * 0.30;
      eng.push(quad([hx - ux * r * 0.28, hy - uy * r * 0.28], [hx - px * 1.1, hy - py * 1.1], [hx + ux * r * 0.28, hy + uy * r * 0.28]));
      hi.push(dot(c[0] - ux * r * 0.28 - px * r * 0.30, c[1] - uy * r * 0.28 - py * r * 0.30, 0.55));
    }
    // 果柄 + 萼
    main.push(line(A[0] - ux * 3, A[1] - uy * 3, A[0] - ux * 11, A[1] - uy * 11));
    mid.push(line(A[0] - ux * 4 - px * 2.6, A[1] - uy * 4 - py * 2.6, A[0] - ux * 10 - px * 4.6, A[1] - uy * 10 - py * 4.6));
    mid.push(line(A[0] - ux * 4 + px * 2.6, A[1] - uy * 4 + py * 2.6, A[0] - ux * 10 + px * 4.6, A[1] - uy * 10 + py * 4.6));
    // 顶端卷须（小卷）
    var sp = [];
    var tipx = B[0] + ux * 4, tipy = B[1] + uy * 4;
    for (var i7 = 0; i7 <= 30; i7++) {
      var tt = i7 / 30, rr7 = 1.2 + 5.0 * (1 - tt), an7 = tt * PI * 3.4;
      sp.push([tipx + ux * (4 + 7 * tt) + (Math.cos(an7) * rr7) * px * -1 + Math.sin(an7) * rr7 * ux * 0.0 + Math.cos(an7) * 0, tipy + uy * (4 + 7 * tt) + Math.cos(an7) * rr7 * 0.0 + Math.sin(an7) * rr7 * 0.0]);
    }
    // 卷须用参数螺旋（在屏幕坐标内围绕顶点）
    var hel = [];
    var bx0 = B[0] + ux * 5 + px * 2, by0 = B[1] + uy * 5 + py * 2;
    for (var i8 = 0; i8 <= 34; i8++) {
      var t8 = i8 / 34, rr8 = 1.0 + 4.6 * t8, an8 = t8 * PI * 4.2;
      hel.push([bx0 + ux * 6 * t8 + Math.cos(an8) * rr8 * 0.9, by0 + uy * 6 * t8 + Math.sin(an8) * rr8 * 0.9]);
    }
    eng.push(poly(hel, false));
    hi.push(quad(T(0.12, halfW(0.12) * 0.4), T(0.32, halfW(0.32) * 0.55), T(0.52, halfW(0.52) * 0.30)));
    return { base: base, main: main, mid: mid, engrave: eng, hi: hi };
  })();

  root.HejiB = root.HejiB || {};
  root.HejiB.iconDetail = IC;
  if (typeof module !== 'undefined' && module.exports) module.exports = IC;
})(typeof globalThis !== 'undefined' ? globalThis : this);
