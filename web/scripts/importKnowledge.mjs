import fs from 'node:fs';
import path from 'node:path';
import {normalizeKnowledge} from '../src/knowledgeCatalog.js';
const files=process.argv.slice(2);
if(!files.length)throw Error('Provide reviewed data files as paths');
const all=files.flatMap(file=>{let rows=JSON.parse(fs.readFileSync(file,'utf8'));if(!Array.isArray(rows))throw Error(file+' not array');return rows;});
// Preserve mathematical meaning and the existing App's text-sign policy. URLs
// are never rewritten; only user-visible text/object labels are normalized.
const plain=s=>s.replaceAll('→',' 到 ').replaceAll('←',' 来自 ').replaceAll('×',' 乘 ').replaceAll('↑','上升').replaceAll('↓','下降').replace(/[★☆❤♥✓✔✗✘‹›●▲▼◀▶♦♣♠♪♫\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu,'');
const textValue=v=>typeof v==='string'?plain(v):Array.isArray(v)?v.map(textValue):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).map(([k,x])=>[k,textValue(x)])):v;
const clean=all.map(v=>({...textValue(v),source:{...v.source,title:plain(v.source.title)}}));
const normalized=normalizeKnowledge(clean);
const src=path.resolve(import.meta.dirname,'../src/knowledgeData.js');
const output='// Generated original text + vector directives. No MP4, audio, bitmap or external runtime asset.\nexport const knowledgeData = '+JSON.stringify(clean,null,1)+';\n';
const tmp=src+'.tmp';fs.writeFileSync(tmp,output);fs.renameSync(tmp,src);
console.log(JSON.stringify({videos:normalized.length,beats:normalized.reduce((s,v)=>s+v.beats.length,0),sizeBytes:Buffer.byteLength(output),durations:[Math.min(...normalized.map(x=>x.duration)),Math.max(...normalized.map(x=>x.duration))]}));
