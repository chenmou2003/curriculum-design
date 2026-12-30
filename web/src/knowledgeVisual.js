import {frameAt} from './knowledgeCatalog.js';

export const WIDTH=540,HEIGHT=690;
const palettes={
 'dark-math':['#081525','#183650','#9dd8ff','#e9f5ff','#f7c76e'],
 blueprint:['#0c203b','#163d63','#68dbf5','#edf8ff','#f9d47a'],
 neon:['#14102c','#29204d','#78fadd','#f6f0ff','#fb7ee5'],
 blackboard:['#102520','#22423c','#c4f0d4','#effff1','#f7cf83'],
 ink:['#e6e3d3','#d0cbb9','#325244','#18362c','#a45230'],
 botanic:['#112f24','#215542','#8de3a5','#e8f9de','#f6cb83'],
 orbit:['#0c152c','#1a3152','#93a9ff','#eff5ff','#ffc675'],
 'warm-paper':['#f3e9d2','#e4d4b4','#a35837','#382b27','#357d68'],
 gold:['#111512','#2b352b','#d6b878','#faf0c9','#92cbba'],
 pixel:['#182738','#364d56','#9cda6d','#fff5d7','#f2a256'],
 editorial:['#f2e6ce','#dfd4c4','#a64a28','#28251e','#336668'],
 swiss:['#f2f0ea','#dce5e7','#163448','#202720','#da3d2b'],
 magazine:['#f5e5d7','#dfc8c0','#6e3959','#392c31','#437b68'],
};
function choose(style){return palettes[String(style).toLowerCase()]||palettes[style?.includes('paper')?'warm-paper':style?.includes('green')?'botanic':style?.includes('space')?'orbit':style?.includes('ink')?'ink':'gold'];}
const TAU=Math.PI*2,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ease=p=>1-Math.pow(1-clamp(p),3);
function roundRect(ctx,x,y,w,h,r){r=Math.min(r,w/2,h/2);ctx.beginPath();ctx.moveTo(x+r,y);ctx.lineTo(x+w-r,y);ctx.quadraticCurveTo(x+w,y,x+w,y+r);ctx.lineTo(x+w,y+h-r);ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);ctx.lineTo(x+r,y+h);ctx.quadraticCurveTo(x,y+h,x,y+h-r);ctx.lineTo(x,y+r);ctx.quadraticCurveTo(x,y,x+r,y);ctx.closePath();}
function box(ctx,x,y,w,h,color,r=14){ctx.fillStyle=color;roundRect(ctx,x,y,w,h,r);ctx.fill();}
function line(ctx,x1,y1,x2,y2,color,w=2){ctx.strokeStyle=color;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();}
function circle(ctx,x,y,r,color,fill=true,w=2){ctx.beginPath();ctx.arc(x,y,Math.max(.1,r),0,TAU);if(fill){ctx.fillStyle=color;ctx.fill();}else{ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke();}}
function txt(ctx,s,x,y,size,color,{align='center',weight=600,maxWidth}={}){ctx.fillStyle=color;ctx.font=weight+' '+size+'px system-ui, -apple-system, sans-serif';ctx.textAlign=align;ctx.textBaseline='middle';if(maxWidth)ctx.fillText(String(s),x,y,maxWidth);else ctx.fillText(String(s),x,y);}
function wrap(ctx,s,max,size,weight=500){
 ctx.font=weight+' '+size+'px system-ui, -apple-system, sans-serif';let lines=[],current='';
 for(const ch of Array.from(String(s))){if(ch==='\n'){lines.push(current);current='';continue;}if(current&&ctx.measureText(current+ch).width>max){lines.push(current);current='';}current+=ch;}
 if(current)lines.push(current);return lines;
}
const labelsOf=beat=>{
 const value=beat.value;const items=Array.isArray(value)?value:Array.isArray(value?.items)?value.items:Array.isArray(value?.labels)?value.labels:[];
 const given=items.slice(0,6).map(item=>typeof item==='object'&&item?String(item.label??item.name??item.value??''):String(item)).filter(Boolean);
 if(given.length)return given;
 if(value&&typeof value==='object'&&typeof value.label==='string')return [value.label];
 if(typeof value==='string'&&value.length<20)return [value];
 // Exact fragments from the narration, not generated facts or measurements.
 return beat.text.split(/[，。；：！？]/).map(x=>x.trim()).filter(Boolean).slice(0,3).map(x=>Array.from(x).slice(0,12).join(''));

};
function displayValue(beat){
 const v=beat.value;
 if(typeof v==='number'||typeof v==='string')return String(v);
 if(v&&typeof v==='object'&&!Array.isArray(v))return String(v.number??v.label??v.value??'');
 return '';
}
function arrow(ctx,x1,y1,x2,y2,color){line(ctx,x1,y1,x2,y2,color,3);const a=Math.atan2(y2-y1,x2-x1),len=9;line(ctx,x2,y2,x2-len*Math.cos(a-0.52),y2-len*Math.sin(a-0.52),color,3);line(ctx,x2,y2,x2-len*Math.cos(a+0.52),y2-len*Math.sin(a+0.52),color,3);}
function stamp(ctx,label,x,y,width,p){box(ctx,x-width/2,y-22,width,44,p[1],10);txt(ctx,label,x,y,17,p[3],{maxWidth:width-12});}
function pointList(ctx,labels,coords,p,vis){
 for(let i=0;i<coords.length;i++){if(vis<i/(coords.length+1))continue;let [x,y]=coords[i];circle(ctx,x,y,18,p[2],false,3);circle(ctx,x,y,5,p[4]);if(labels[i])stamp(ctx,labels[i],x,y+42,Math.min(132,Math.max(72,labels[i].length*17+20)),p);}
}
function drawDiagram(ctx,beat,p,t,k){const labels=labelsOf(beat);const coords=[[270,228],[130,334],[410,334],[270,428]].slice(0,Math.max(3,Math.min(4,labels.length)));for(let i=1;i<coords.length;i++)line(ctx,coords[0][0],coords[0][1],coords[i][0],coords[i][1],p[2],3);
 for(let i=0;i<coords.length;i++){const[x,y]=coords[i];circle(ctx,x,y,9+3*Math.sin(t*2+i),p[4]);circle(ctx,x,y,27,p[2],false,2);}
 if(labels.length)pointList(ctx,labels,coords,p,k);else txt(ctx,beat.label,270,322,27,p[3],{maxWidth:200});}
function drawNumber(ctx,beat,p,t,k){let v=displayValue(beat),labels=labelsOf(beat);if(!v&&labels.length)v=labels[0];if(!v)v=beat.label;
 for(let i=0;i<3;i++)circle(ctx,270,330,84+i*28+Math.sin(t*2+i)*5,p[2],false,1.4);
 txt(ctx,v,270,324,Array.from(v).length>8?40:61,p[4],{weight:800,maxWidth:390});line(ctx,160,394,380,394,p[2],3);circle(ctx,160+220*k,394,6,p[4]);}
function drawCompare(ctx,beat,p,t,k){const labels=labelsOf(beat);let a=labels[0]||'对照 A',b=labels[1]||'对照 B';const shown=labels.length>=2;
 for(let i=0;i<2;i++){const x=i?288:57;box(ctx,x,218,196,215,p[1],18);circle(ctx,x+98,296,48,p[i+2],false,4);circle(ctx,x+98+Math.sin(t*2+i*2)*19,296,8,p[4]);txt(ctx,i?b:a,x+98,389,22,p[3],{maxWidth:174});}
 txt(ctx,'VS',270,324,18,p[4],{weight:900});if(!shown)txt(ctx,'示意',270,452,13,p[2]);}
function drawFlow(ctx,beat,p,t,k){let items=labelsOf(beat);if(items.length<2)items=['起点','变化','结果'];items=items.slice(0,4);let gap=50,top=238;for(let i=0;i<items.length;i++){const y=top+i*gap+((4-items.length)*gap/2);if(i)arrow(ctx,270,y-gap+18,270,y-21,p[2]);box(ctx,129,y-18,282,36,p[1],10);txt(ctx,items[i],270,y,19,i<=k*(items.length-1)?p[4]:p[3],{maxWidth:258});circle(ctx,147,y,4,p[2]);}}
function drawOrbit(ctx,beat,p,t,k){let items=labelsOf(beat);for(let i=0;i<3;i++){const r=49+i*36;circle(ctx,270,330,r,p[2],false,1.5);const a=t*(.54-i*.1)+i*2;circle(ctx,270+r*Math.cos(a),330+r*Math.sin(a),6+i*2,i===0?p[4]:p[2]);}circle(ctx,270,330,28,p[4],false,5);circle(ctx,270,330,13,p[4]);if(items[0])txt(ctx,items[0],270,330,12,p[0],{maxWidth:22});if(items[1])stamp(ctx,items[1],270,461,160,p);}
function drawGrid(ctx,beat,p,t,k){let labels=labelsOf(beat);const cols=5,rows=4,phase=(Math.floor(t*2))%(cols*rows);for(let i=0;i<cols*rows;i++){let x=111+(i%cols)*65,y=232+Math.floor(i/cols)*58;box(ctx,x,y,51,44,i===phase?p[4]:p[1],8);if(labels[i])txt(ctx,labels[i],x+25,y+22,14,p[3],{maxWidth:45});else if(i===phase)circle(ctx,x+25,y+22,7,p[0]);}}
function drawChart(ctx,beat,p,t,k){
 const input=Array.isArray(beat.value)?beat.value:beat.value?.items;
 const parsed=Array.isArray(input)?input.slice(0,5).map((v,i)=>({label:typeof v==='object'?String(v.label??v.name??i+1):String(v),value:Number(typeof v==='object'?v.value??v.number:v)})):[];
 const actual=parsed.length>=2&&parsed.every(v=>Number.isFinite(v.value)&&v.value>=0);const data=actual?parsed:[{label:'示意 A',value:2},{label:'示意 B',value:4},{label:'示意 C',value:3}];
 let max=Math.max(1,...data.map(v=>v.value));line(ctx,88,424,460,424,p[2]);line(ctx,88,424,88,226,p[2]);let gap=360/data.length;for(let i=0;i<data.length;i++){let v=data[i],w=gap*.58,x=96+gap*i+(gap-w)/2,h=168*v.value/max*ease(k);box(ctx,x,424-h,w,Math.max(1,h),i%2?p[2]:p[4],5);txt(ctx,v.label,x+w/2,446,14,p[3],{maxWidth:gap-5});if(actual)txt(ctx,String(v.value),x+w/2,416-h,18,p[3],{maxWidth:w});}if(!actual)txt(ctx,'示意，不代表真实数据',270,207,13,p[2]);}
function drawTimeline(ctx,beat,p,t,k){let items=labelsOf(beat);if(items.length<2)items=['开始','阶段','结束'];items=items.slice(0,4);line(ctx,90,326,450,326,p[2],3);for(let i=0;i<items.length;i++){let x=90+i*360/(items.length-1);circle(ctx,x,326,i/(items.length-1)<=k?10:7,p[4]);txt(ctx,items[i],x,369+(i%2)*29,17,p[3],{maxWidth:100});}circle(ctx,90+360*k,326,16,p[4],false,2);}
function drawPlant(ctx,beat,p,t,k){let items=labelsOf(beat);line(ctx,270,431,270,225,p[4],6);for(let i=0;i<6;i++){const y=259+i*26,side=i%2?1:-1,len=74+Math.sin(t*1.6+i)*7;ctx.fillStyle=i%2?p[2]:p[4];ctx.beginPath();ctx.moveTo(270,y+12);ctx.quadraticCurveTo(270+side*len,y-52,270+side*len,y-22);ctx.quadraticCurveTo(270+side*len/2,y+18,270,y+12);ctx.fill();}for(let i=-3;i<=3;i++)line(ctx,270,430,270+i*28,462+Math.abs(i)*3,p[2],2);if(items.length)items.slice(0,2).forEach((v,i)=>stamp(ctx,v,i?400:140,440,115,p));}
function drawCycle(ctx,beat,p,t,k){let labels=labelsOf(beat);if(labels.length<2)labels=['阶段一','阶段二','阶段三'];labels=labels.slice(0,5);const rr=106,coords=labels.map((_,i)=>{let a=-Math.PI/2+i*TAU/labels.length;return [270+rr*Math.cos(a),333+rr*Math.sin(a)]});for(let i=0;i<coords.length;i++){let a=coords[i],b=coords[(i+1)%coords.length];let dx=b[0]-a[0],dy=b[1]-a[1],n=Math.hypot(dx,dy);arrow(ctx,a[0]+dx/n*30,a[1]+dy/n*30,b[0]-dx/n*32,b[1]-dy/n*32,p[2]);}coords.forEach(([x,y],i)=>{circle(ctx,x,y,31,p[1]);circle(ctx,x,y,29,i===Math.floor(k*labels.length)%labels.length?p[4]:p[2],false,2);txt(ctx,labels[i],x,y,15,p[3],{maxWidth:58});});}
const variants={diagram:drawDiagram,number:drawNumber,compare:drawCompare,flow:drawFlow,orbit:drawOrbit,grid:drawGrid,chart:drawChart,timeline:drawTimeline,plant:drawPlant,cycle:drawCycle};
export const visualNames=Object.keys(variants);
export function drawKnowledgeFrame(ctx,video,time){
 const f=frameAt(video,time),p=choose(video.style),t=f.time,k=ease(f.progress);
 ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,WIDTH,HEIGHT);
 ctx.fillStyle=p[0];ctx.fillRect(0,0,WIDTH,HEIGHT);
 // Depth layers: quiet moving accent grid at the back, central semantic graphic,
 // current concise subtitle panel. All geometry determined by absolute clock.
 ctx.save();ctx.globalAlpha=.21;for(let i=0;i<12;i++){const x=(i*71+t*5)%WIDTH,y=(i*131+t*3)%HEIGHT;circle(ctx,x,y,24+3*Math.sin(i+t*.7),p[2],false,1);}ctx.restore();
 box(ctx,24,22,492,82,p[1],19);
 txt(ctx,'禾集 · 知识大赏',44,43,18,p[4],{align:'left'});
 txt(ctx,video.category,496,43,15,p[3],{align:'right',maxWidth:156});
 txt(ctx,video.title,44,80,24,p[3],{align:'left',maxWidth:450,weight:800});
 // Stage heading follows each beat rather than showing the conclusion too early.
 txt(ctx,f.beat.label,270,139,34,p[4],{maxWidth:460,weight:800});
 const trackW=470/video.beats.length;
 for(let i=0;i<video.beats.length;i++){let x=35+i*trackW;box(ctx,x,172,trackW-5,5,p[1],2);if(i<f.index)box(ctx,x,172,trackW-5,5,p[2],2);else if(i===f.index&&f.progress>0)box(ctx,x,172,Math.max(1,(trackW-5)*f.progress),5,p[4],2);}
 (variants[f.beat.visual]||drawDiagram)(ctx,f.beat,p,t,k);
 // Subtitles in up to four lines, auto-size to ensure no clipping.
 let size=27,lines=wrap(ctx,f.beat.text,432,size);while(lines.length>4&&size>19){size--;lines=wrap(ctx,f.beat.text,432,size);}
 box(ctx,25,494,490,137,p[1],17);
 let lineH=Math.min(31,99/Math.max(1,lines.length));lines.slice(0,5).forEach((s,i)=>txt(ctx,s,270,562+(i-(Math.min(5,lines.length)-1)/2)*lineH,size,p[3],{weight:500,maxWidth:454}));
 txt(ctx,'第 '+(f.index+1)+' / '+video.beats.length+' 节 · 图示为示意',35,655,13,p[2],{align:'left'});
 txt(ctx,'来源：'+video.source.title,505,655,13,p[3],{align:'right',maxWidth:280});
 return f;
}
