import { knowledgeData } from './knowledgeData.js';

export const KNOWLEDGE_AUTHOR='禾集知识大赏';
const VISUALS=new Set(['diagram','number','compare','flow','orbit','grid','chart','timeline','plant','cycle']);
const str=(v,max=180)=>typeof v==='string'?v.trim().slice(0,max):'';

export function normalizeKnowledge(data) {
  if(!Array.isArray(data)) throw new Error('知识目录必须为数组');
  const ids=new Set(), seeds=new Set(), titles=new Set();
  return data.map((v,i)=>{
    const id=str(v?.id,64),title=str(v?.title,80),category=str(v?.category,40);
    const source={title:str(v?.source?.title,180),url:str(v?.source?.url,2048)};
    let parsed;try{parsed=new URL(source.url);}catch{}
    if(!/^[a-z][\w-]{1,63}$/.test(id)||!title||!category||!source.title||!parsed||parsed.protocol!=='https:'||parsed.username||parsed.password||!Array.isArray(v.beats)||v.beats.length<4||v.beats.length>10)
      throw new Error('无效知识短片 '+(id||i));
    const seed=knowledgeSeed(id);
    if(ids.has(id)||seeds.has(seed)||titles.has(title))throw new Error('重复知识短片 '+id);
    ids.add(id);seeds.add(seed);titles.add(title);
    let beats=v.beats.map((b,index)=>{
      let label=str(b?.label,80);const text=str(b?.text,180),visual=VISUALS.has(b?.visual)?b.visual:'diagram';
      // Extra batches may have generic scene-role headings (hook/explanation).
      // Replace only those with original semantic words from the same beat.
      if(/^(钩子|案例|拆解|原理|事例|机制|背景|数字|结论|示例|边界|回顾|问题|反转|提示|核心)$/.test(label)){
        const term=Array.from(text.split(/[，。；：、！？]/)[0]||text).slice(0,15).join('');
        if(term)label=term;
      }
      if(!label||!text)throw new Error('空节拍 '+id+'/'+index);
      const value=b.value;
      return {label,text,visual,value:typeof value==='string'||Number.isFinite(value)||Array.isArray(value)||(value&&typeof value==='object')?value:null};
    });
    // Readable, weighted absolute beat schedule; each episode lasts 35–55 seconds.
    const weights=beats.map((b,index)=>Math.min(7.6,Math.max(index===0?4.5:5.5,5.5+(Array.from(b.text).length/22))));
    const sum=weights.reduce((a,b)=>a+b,0),duration=Math.max(35,Math.min(55,sum));
    let now=0;
    beats=beats.map((b,index)=>{const start=now;now=index===beats.length-1?duration:now+duration*weights[index]/sum;return {...b,start,end:now}});
    return {id,seed,title,category,style:str(v.style,60)||'dark-math',source,beats,duration,author:KNOWLEDGE_AUTHOR};
  });
}
export function knowledgeSeed(id){
  const m=/^(stem|nature|stem2|nature2)-(\d{1,5})$/.exec(id);
  if(m){const offsets={stem:100000,nature:200000,stem2:300000,nature2:400000};return 902000000+offsets[m[1]]+Number(m[2]);}
  let h=2166136261;for(const char of id){h=Math.imul(h^char.codePointAt(0),16777619);}
  return 903000000+(h>>>0)%100000000;
}
export const knowledgeVideos=normalizeKnowledge(knowledgeData);
const bySeed=new Map(knowledgeVideos.map(v=>[v.seed,v]));
export const knowledgeForSeed=seed=>bySeed.get(seed);
export const knowledgeMeta=v=>({u:v.author,d:v.title,topic:'#'+v.category+' · 知识短片',likes:'0'});

// Mix the two independent batches, then put the three brand productions near the
// beginning rather than burying them in 80 new videos. Each seed occurs once.
export function buildRecommendationSeeds(records,brands){
  let queues=new Map();
  for(const v of records){let k=v.id.split('-')[0];if(!queues.has(k))queues.set(k,[]);queues.get(k).push(v.seed);}
  const mixed=[];let pending=1;while(pending){pending=0;for(const q of queues.values()){if(q.length)mixed.push(q.shift());pending+=q.length;}}
  const unique=[...new Set(mixed)],brandSeeds=[brands?.cadillac?.seed,brands?.mercedes?.seed,brands?.mv?.seed].filter(Number.isSafeInteger);
  [1,5,9].forEach((pos,i)=>{if(Number.isSafeInteger(brandSeeds[i])&&!unique.includes(brandSeeds[i]))unique.splice(Math.min(pos,unique.length),0,brandSeeds[i]);});
  return unique;
}
export function knowledgeFollowSeeds(author,limit,brands,legacySeeds){
  if(author===KNOWLEDGE_AUTHOR)return knowledgeVideos.slice(0,limit).map(v=>v.seed);
  if(author==='禾集官方')return [brands?.cadillac?.seed,brands?.mercedes?.seed,brands?.mv?.seed].filter(Number.isSafeInteger).slice(0,limit);
  return legacySeeds(author,limit);
}
export function frameAt(video,time){
  const safe=Number.isFinite(time)?Math.max(0,Math.min(video.duration,time)):0;
  const index=video.beats.findIndex(b=>safe<b.end);
  const i=index<0?video.beats.length-1:index,b=video.beats[i];
  return {time:safe,index:i,beat:b,progress:Math.min(1,Math.max(0,(safe-b.start)/(b.end-b.start))),ended:safe===video.duration};
}
