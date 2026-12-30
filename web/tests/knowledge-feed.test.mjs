import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {parse} from '@babel/parser';
import {animations} from '../src/animationCatalog.js';
import {knowledgeVideos,normalizeKnowledge,frameAt,buildRecommendationSeeds,knowledgeForSeed,knowledgeFollowSeeds,knowledgeMeta,KNOWLEDGE_AUTHOR} from '../src/knowledgeCatalog.js';
import {createKnowledgePlayback} from '../src/knowledgePlayback.js';
import {drawKnowledgeFrame,visualNames} from '../src/knowledgeVisual.js';
const fixture={id:'test-001',title:'代码短片测试',category:'测试',style:'blueprint',source:{title:'示例',url:'https://example.org/'},beats:Array.from({length:6},(_,i)=>({label:'标签'+i,text:'这是自动测试示意文本',visual:'diagram',value:['甲','乙','丙']}))};
test('fixture validation, unique stable numeric seeds and exact beat windows',()=>{
 const [v]=normalizeKnowledge([fixture]);assert.equal(v.beats.length,6);assert.ok(v.duration>=35&&v.duration<=55);
 for(let i=0;i<v.beats.length;i++){const b=v.beats[i];assert.equal(frameAt(v,b.start).index,i);assert.equal(frameAt(v,b.end-1e-8).index,i);if(i>0)assert.equal(v.beats[i-1].end,b.start);}
 assert.equal(frameAt(v,v.duration+100).ended,true);assert.equal(frameAt(v,NaN).time,0);assert.equal(frameAt(v,-3).time,0);
 for(const invalid of [[{...fixture,id:'bad id'}],[{...fixture,source:{title:'x',url:'javascript:alert(1)'}}],[fixture,fixture],[{...fixture,beats:[{}]}]])assert.throws(()=>normalizeKnowledge(invalid));
});
test('recommended feed contains every unique real knowledge film and all original 3 brands exactly once',()=>{
 const rows=buildRecommendationSeeds(knowledgeVideos,animations),brands=Object.values(animations).map(v=>v.seed);
 assert.equal(rows.length,knowledgeVideos.length+3);assert.equal(new Set(rows).size,rows.length);
 assert.equal(knowledgeVideos.length,180,'all six reviewed content batches required');
 assert.equal(knowledgeVideos.filter(v=>v.id.startsWith('stem-')).length,40);
 assert.equal(knowledgeVideos.filter(v=>v.id.startsWith('nature-')).length,40);
 assert.equal(knowledgeVideos.filter(v=>v.id.startsWith('world-')).length,20);
 assert.equal(knowledgeVideos.filter(v=>v.id.startsWith('culture-')).length,30);
 assert.equal(knowledgeVideos.filter(v=>v.id.startsWith('stem2-')).length,25);
 assert.equal(knowledgeVideos.filter(v=>v.id.startsWith('nature2-')).length,25);
 assert.equal(knowledgeVideos.filter(v=>v.id.startsWith('stem2-')).every(v=>v.seed>=902300001&&v.seed<=902300025),true);
 assert.equal(knowledgeVideos.filter(v=>v.id.startsWith('nature2-')).every(v=>v.seed>=902400001&&v.seed<=902400025),true);
 for(const v of knowledgeVideos){assert.ok(rows.includes(v.seed));assert.equal(knowledgeForSeed(v.seed),v);assert.equal(knowledgeMeta(v).u,KNOWLEDGE_AUTHOR);}
 for(const id of brands){assert.ok(rows.includes(id));assert.ok(rows.indexOf(id)<10);}
 assert.ok(rows.every(seed=>knowledgeForSeed(seed)||brands.includes(seed)));
 // No generic procedural video seeds are appended to recommended feed.
 assert.deepEqual(buildRecommendationSeeds([],animations).sort(),brands.sort());
});
test('following new knowledge and official creators shows real media; legacy creators remain compatible',()=>{
 let legacy=0;const legacySeeds=(u,n)=>{legacy++;return Array.from({length:n},(_,i)=>10+i)};
 assert.deepEqual(knowledgeFollowSeeds(KNOWLEDGE_AUTHOR,3,animations,legacySeeds),knowledgeVideos.slice(0,3).map(v=>v.seed));
 assert.equal(knowledgeFollowSeeds(KNOWLEDGE_AUTHOR,1e5,animations,legacySeeds).length,knowledgeVideos.length);
 assert.equal(knowledgeFollowSeeds('禾集官方',3,animations,legacySeeds).length,3);
 assert.equal(legacy,0);assert.deepEqual(knowledgeFollowSeeds('普通作者',2,animations,legacySeeds),[10,11]);assert.equal(legacy,1);
});
test('active foreground clock: absolute seek, hide/reveal, pause/resume, natural end, replay and cleanup',()=>{
 let now=1000,id=0,frames=[],states=[],pending=new Map();
 const p=createKnowledgePlayback(35,{now:()=>now,raf:f=>{pending.set(++id,f);return id},caf:i=>pending.delete(i),onFrame:t=>frames.push(t),onState:s=>states.push(s)});
 const advance=(ms)=>{now+=ms;const callbacks=[...pending.values()];pending.clear();for(const fn of callbacks)fn();};
 p.setAvailable(false);p.setActive(true);assert.equal(pending.size,0);
 p.setAvailable(true);assert.equal(pending.size,1);advance(500);assert.equal(p.snapshot().time,.5);
 p.setActive(false);advance(2000);assert.equal(p.snapshot().time,.5);assert.equal(pending.size,0);
 p.setActive(true);advance(250);assert.equal(p.snapshot().time,.75);
 p.pause();p.setActive(false);p.setActive(true);advance(500);assert.equal(p.snapshot().time,.75);assert.equal(pending.size,0);
 p.seek(10.2);assert.equal(p.snapshot().time,10.2);p.play();advance(200);assert.ok(Math.abs(p.snapshot().time-10.4)<1e-9);
 p.setAvailable(false);advance(3000);assert.equal(pending.size,0);p.setAvailable(true);advance(100);assert.ok(Math.abs(p.snapshot().time-10.5)<1e-9);
 p.seek(34.5);advance(3000);assert.equal(p.snapshot().time,35);assert.equal(p.snapshot().status,'ended');assert.equal(pending.size,0);
 p.setActive(false);p.setActive(true);assert.equal(pending.size,0);p.restart();assert.equal(p.snapshot().time,0);assert.equal(pending.size,1);
 p.dispose();assert.equal(pending.size,0);assert.ok(frames.length>5&&states.length>5);
});
function spyContext(){
 let depth=0,calls=0;
 const ctx=new Proxy({},{
   get(target,key){
     if(key==='measureText')return s=>({width:String(s).length*24});
     if(key==='save')return ()=>{depth++;};
     if(key==='restore')return ()=>{depth--;assert.ok(depth>=0);};
     if(key==='stats')return ()=>({depth,calls});
     if(key in target)return target[key];
     return (...args)=>{calls++;for(const a of args)if(typeof a==='number')assert.ok(Number.isFinite(a),'nonfinite '+String(key));};
   },set(target,key,value){target[key]=value;return true}
 });
 return ctx;
}
test('all real knowledge episodes and all visual shapes draw deterministically at beat starts/mids/ends',()=>{
 let count=0,ops=0;const ctx=spyContext();
 const all=[...knowledgeVideos,...visualNames.map((visual,i)=>normalizeKnowledge([{...fixture,id:'fixture-'+i,beats:fixture.beats.map(b=>({...b,visual,value:visual==='chart'?[{label:'A',value:1},{label:'B',value:2}]:['甲','乙','丙']}))}])[0])];
 for(const v of all){
   const times=[0,v.duration,...v.beats.flatMap(b=>[b.start,(b.start+b.end)/2,b.end-0.00001])];
   for(const t of times){let f=drawKnowledgeFrame(ctx,v,t);assert.ok(f.index>=0&&f.index<v.beats.length);assert.equal(ctx.stats().depth,0);count++;}
 }
 ops=ctx.stats().calls;assert.ok(ops>10000);assert.ok(count>=180*18);console.log(`knowledge vector frames ${count}, finite operations ${ops}, visual types ${visualNames.length}`);
});
test('actual app integration parses, active gate controls playback, controls preserve touch, source copied',()=>{
 const app=readFileSync(new URL('../src/App.jsx',import.meta.url),'utf8'),component=readFileSync(new URL('../src/KnowledgeVideo.jsx',import.meta.url),'utf8');
 parse(app,{sourceType:'module',plugins:['jsx']});parse(component,{sourceType:'module',plugins:['jsx']});
 assert.match(app,/buildRecommendationSeeds\(knowledgeVideos,animations\)/);
 assert.match(app,/knowledgeFollowSeeds\(u, 3 \* followPage,animations,userSeeds\)/);
 assert.match(app,/<KnowledgeVideo video=\{knowledge\} active=\{active\}/);
 assert.match(app,/onCopySource=\{url=>copyText\(url,'知识来源链接已复制'\)/);
 assert.match(app,/const active=feedActive&&visibleStart\+offset===currentIndex/);
 assert.match(app,/seedComments=seed=>knowledgeForSeed\(seed\)\?\[\]/);
 assert.match(component,/data-media-controls onTouchStart=\{e=>e.stopPropagation\(\)\}/);
 assert.match(component,/const visible=canPlayMedia\(\)/);assert.match(component,/controller.setAvailable\(visible\)/);
 assert.match(component,/heji:nativepause/);assert.match(component,/visibilitychange/);
 // User-provided soundtrack is a single lazily constructed native Audio, not one media element per card.
 assert.doesNotMatch(component,/fetch\(|<video|<audio|src=\{/);
 assert.equal((component.match(/\bnew Audio\s*\(/g)||[]).length,1);
 assert.match(component,/let sharedMusic=null;/);
 assert.match(component,/sharedMusic\?\?=createKnowledgeMusicPool\(\{makeAudio:\(\)=>new Audio\(\),url:new URL\(KNOWLEDGE_MUSIC_PATH,document.baseURI\).href,/);
 assert.doesNotMatch(component,/new Audio\s*\([^)]/);
});
test('optional Chinese narration cannot choose a remote/default voice, and cancels on suspension or ownership change',async()=>{
 const {chooseLocalChineseVoice,createLocalChineseNarrator}=await import('../src/knowledgeSpeech.js');
 const remote={lang:'zh-CN',localService:false,name:'remote'},local={lang:'zh-Hans',localService:true,name:'local'},en={lang:'en-US',localService:true};
 let voices=[remote,en],calls=[],cancelled=0;
 const synth={getVoices:()=>voices,speak:u=>calls.push(u),cancel:()=>cancelled++};
 const n=createLocalChineseNarrator({synth,makeUtterance:text=>({text})});
 assert.equal(chooseLocalChineseVoice(synth),null);assert.equal(n.enable(),false);assert.equal(n.read(0,'测试',5),false);
 voices=[remote,en,local];assert.equal(chooseLocalChineseVoice(synth),local);assert.equal(n.enable(),true);assert.equal(calls.length,0);
 assert.equal(n.read(0,'第一拍',5),true);assert.equal(calls[0].voice,local);assert.equal(n.read(0,'第一拍',5),false);n.stop();assert.equal(cancelled,1);
 assert.equal(n.read(0,'恢复',5),true);
 const next=createLocalChineseNarrator({synth,makeUtterance:text=>({text})});assert.equal(next.enable(),true);next.read(1,'下一卡',5);assert.equal(cancelled,2);
 n.stop();assert.equal(cancelled,2,'old card cannot cancel next card');
 voices=[remote];assert.equal(next.read(2,'禁止远程',5),false);assert.equal(next.enabled,false);assert.equal(cancelled,3);assert.equal(calls.length,3);
 assert.ok(calls.every(x=>x.voice.localService===true&&/^zh/.test(x.voice.lang)));
 next.dispose();n.dispose();
 const code=readFileSync(new URL('../src/KnowledgeVideo.jsx',import.meta.url),'utf8');
 assert.match(code,/voiceAvailable&&<button/);assert.match(code,/if\(!active\)narrator.current\?\.stop\(\)/);assert.match(code,/if\(!visible\)\{n.stop\(\);scrub.current=false;\}/);
 assert.match(code,/n\.enabled&&controller\?\.snapshot\(\).status==='playing'&&canPlayMedia\(\)/);
});
test('drawing the same absolute time after arbitrary seeks yields the exact same Canvas command sequence',()=>{
 function trace(video,time){
   const output=[];const ctx=new Proxy({},{
     get(obj,key){if(key==='measureText')return s=>({width:String(s).length*24});return (...args)=>output.push([String(key),...args]);},
     set(obj,key,value){output.push([String(key),value]);return true;}
   });
   drawKnowledgeFrame(ctx,video,time);return output;
 }
 for(const v of knowledgeVideos){
   const t=v.duration*.427;
   const first=trace(v,t);trace(v,v.duration*.9);trace(v,0);
   assert.deepEqual(trace(v,t),first,'absolute-time command trace '+v.id);
 }
});
test('deep feed switch invalidates queued events before commit and mounts a new unscrolled container',async()=>{
 const {acceptsFeedScroll,positionFeedInstant,reconcileFeedClamp}=await import('../src/feedLifecycle.js');
 let assigned,scrollBehavior='smooth';
 const old={clientHeight:720,style:{get scrollBehavior(){return scrollBehavior;},set scrollBehavior(v){scrollBehavior=v;}},get scrollTop(){return assigned;},set scrollTop(v){assert.equal(scrollBehavior,'auto','instant placement');assigned=v;}},fresh={clientHeight:720,scrollTop:0};
 assert.equal(acceptsFeedScroll(1,1,old,old),true);
 assert.equal(acceptsFeedScroll(1,2,old,old),false,'ignore old event even before commit');
 assert.equal(acceptsFeedScroll(2,2,old,fresh),false,'old element not owned');
 assert.equal(acceptsFeedScroll(2,2,fresh,fresh),true);assert.equal(fresh.scrollTop,0);
 assert.equal(positionFeedInstant(old,2),true);assert.equal(assigned,1440);assert.equal(scrollBehavior,'smooth');
 assert.equal(positionFeedInstant(null,0),false);
 const app=readFileSync(new URL('../src/App.jsx',import.meta.url),'utf8');
 assert.match(app,/const nextEpoch=\+\+latestFeedEpoch.current/);
 assert.match(app,/id="vfeed" key=\{feedEpoch\} ref=\{feedElement\}/);
 assert.match(app,/acceptsFeedScroll\(feedEpoch,latestFeedEpoch.current,el,feedElement.current\)/);
 assert.match(app,/switchVideoTab\('follow'\)/);assert.match(app,/switchVideoTab\('rec'\)/);
 assert.match(app,/reconcileFeedClamp\(\{pending:feedClampPending.current,epoch:feedEpoch/);
 assert.match(app,/visible:tab==='video'/);
 assert.match(app,/feedClampPending.current=result.pending/);
 const hidden={clientHeight:0,scrollTop:0};
 let pending=reconcileFeedClamp({pending:null,epoch:9,requestedIndex:7,currentIndex:2,visible:false,element:hidden,length:3});
 assert.deepEqual(pending,{pending:{epoch:9,index:2},index:2});
 pending=reconcileFeedClamp({pending:pending.pending,epoch:9,requestedIndex:2,currentIndex:2,visible:true,element:old,length:8});
 assert.deepEqual(pending,{pending:null,index:2});assert.equal(assigned,1440);
 assert.doesNotMatch(app,/el\.scrollTop\s*=\s*0/);
 assert.match(app,/onTouchCancel=\{\(\)=>\{videoSwipeRef.current=null;\}\}/);
 assert.match(app,/t.identifier!==s.identifier/);
});
test('range scrubbing 60 same-beat changes previews silently and resumes once after release, without restarting RAF',async()=>{
 const {createLocalChineseNarrator}=await import('../src/knowledgeSpeech.js');
 let now=0,id=0,pending=new Map(),issued=0,cancelled=0,spoken=0,frames=0;const voice={lang:'zh-CN',localService:true};
 const n=createLocalChineseNarrator({synth:{getVoices:()=>[voice],speak:u=>{assert.equal(u.voice,voice);spoken++},cancel:()=>cancelled++},makeUtterance:text=>({text})});
 assert.equal(n.enable(),true);
 let c;
 c=createKnowledgePlayback(40,{now:()=>now,raf:f=>{issued++;pending.set(++id,f);return id},caf:i=>pending.delete(i),onFrame:t=>{frames++;if(c?.snapshot().status==='playing')n.read(Math.floor(t/10),'固定节拍',7);},onState:s=>{if(s.status!=='playing')n.stop();}});
 c.setActive(true);assert.equal(spoken,1);assert.equal(pending.size,1);assert.equal(issued,1);
 c.beginScrub();assert.equal(pending.size,0);assert.equal(cancelled,1);assert.equal(c.snapshot().status,'scrubbing');
 for(let i=0;i<60;i++){now+=16;c.previewSeek(11+i*.02);assert.equal(pending.size,0);assert.equal(c.snapshot().status,'scrubbing');}
 assert.equal(issued,1);assert.equal(spoken,1);assert.equal(cancelled,1);assert.equal(frames,61);
 c.endScrub();c.endScrub();assert.equal(issued,2);assert.equal(spoken,2);assert.equal(pending.size,1);assert.equal(c.snapshot().status,'playing');assert.ok(Math.abs(c.snapshot().time-12.18)<1e-9);
 // Pointer cancellation via native background or inactive-card transitions.
 c.beginScrub();c.previewSeek(17);c.setAvailable(false);assert.equal(c.snapshot().status,'paused');assert.equal(pending.size,0);
 c.setAvailable(true);assert.equal(c.snapshot().status,'playing');assert.equal(c.snapshot().time,17);assert.equal(pending.size,1);
 c.beginScrub();c.previewSeek(22);c.setActive(false);assert.equal(pending.size,0);assert.equal(c.snapshot().status,'paused');
 c.setActive(true);assert.equal(pending.size,1);assert.equal(c.snapshot().time,22);
 // User-paused drag does not unexpectedly resume; end-point drag does not wrap.
 c.pause();c.beginScrub();c.previewSeek(30);c.endScrub();assert.equal(c.snapshot().status,'paused');assert.equal(pending.size,0);
 c.play();c.beginScrub();c.previewSeek(40);c.endScrub();assert.equal(c.snapshot().status,'ended');assert.equal(pending.size,0);
 c.restart();assert.equal(c.snapshot().time,0);assert.equal(pending.size,1);c.dispose();n.dispose();assert.equal(pending.size,0);
 const jsx=readFileSync(new URL('../src/KnowledgeVideo.jsx',import.meta.url),'utf8');
 assert.match(jsx,/onPointerDown=\{beginSeek\} onPointerUp=\{finishSeek\} onPointerCancel=\{finishSeek\} onLostPointerCapture=\{finishSeek\} onBlur=\{finishSeek\}/);
 assert.match(jsx,/onKeyDown=\{e=>\{if\(rangeKey\(e\)\)beginSeek\(\);\}\}/);
 assert.match(jsx,/if\(scrub.current\)c.previewSeek\(t\)/);
 assert.match(jsx,/if\(!visible\)\{n.stop\(\);scrub.current=false;\}/);
});

test('knowledge soundtrack is precisely one user-provided compact local runtime asset for all 180 clips',async()=>{
 const {KNOWLEDGE_MUSIC_PATH,KNOWLEDGE_MUSIC_DURATION}=await import('../src/knowledgeMusic.js');
 const {runtimeAssetPaths}=await import('../runtimeAssetManifest.js');
 const {createHash}=await import('node:crypto');
 assert.equal(KNOWLEDGE_MUSIC_PATH,'knowledge/audio/shared-original.m4a');
 const paths=runtimeAssetPaths();
 assert.deepEqual(paths.filter(p=>p.startsWith('knowledge/')), [KNOWLEDGE_MUSIC_PATH]);
 const bytes=readFileSync(new URL('../public/'+KNOWLEDGE_MUSIC_PATH,import.meta.url));
 assert.equal(bytes.length,1101882);
 assert.equal(createHash('sha256').update(bytes).digest('hex'),'35358a867f11c0ac68729731e9386ec5cf11c8b1d905863461b89518417e0068');
 assert.equal(knowledgeVideos.length,180);
 assert.ok(knowledgeVideos.every(v=>v.duration<KNOWLEDGE_MUSIC_DURATION),'all clips start original track at zero and end before its duration');
});
test('shared native soundtrack is lazy, single-owner, clock-based, seekable, suspended and safe during stale play promises',async()=>{
 const {createKnowledgeMusicPool,KNOWLEDGE_MUSIC_DURATION:D,KNOWLEDGE_MUSIC_PATH}=await import('../src/knowledgeMusic.js');
 let focus=null,available=true,created=0,audio,plays=[];
 class FakeAudio{
   constructor(){this.currentTime=0;this.duration=D;this.paused=true;this.events=new Map();}
   addEventListener(k,f){this.events.set(k,f)}
   removeEventListener(k){this.events.delete(k)}
   event(k){this.events.get(k)?.()}
   play(){return new Promise((resolve,reject)=>plays.push({resolve,reject,offset:this.currentTime}))}
   pause(){let was=this.paused;this.paused=true;if(!was)this.event('pause');}
   load(){}
   removeAttribute(k){assert.equal(k,'src');this.src='';}
 }
 const claim=(owner,revoke)=>{if(focus?.owner!==owner){let p=focus;focus={owner,revoke};p?.revoke();}};
 const release=owner=>{if(focus?.owner===owner)focus=null;};
 const pool=createKnowledgeMusicPool({makeAudio:()=>{created++;return audio=new FakeAudio()},url:KNOWLEDGE_MUSIC_PATH,claimMedia:claim,releaseMedia:release,ownsMedia:o=>focus?.owner===o,canPlayMedia:()=>available});
 const sessions=knowledgeVideos.map(()=>pool.session()),[A,B]=sessions;
 const frame=(s,t,status='playing',active=true,visible=true)=>s.sync({time:t,status,active,available:visible});
 const complete=async()=>{audio.paused=false;audio.event('playing');plays.at(-1).resolve();await Promise.resolve();};
 for(const s of sessions)frame(s,0,'paused',false);
 assert.equal(created,0,'mounting every card does not create any media');
 frame(A,0);assert.equal(created,1);assert.equal(audio.src,KNOWLEDGE_MUSIC_PATH);assert.equal(plays[0].offset,0);await complete();
 audio.currentTime=2.34;assert.equal(A.readTime(),2.34);
 frame(B,0);assert.equal(plays.at(-1).offset,0);assert.equal(A.status,'preempted');assert.equal(A.readTime(),null);
 const handoff=plays.length;frame(A,2.35);assert.equal(plays.length,handoff,'preempted card must not reclaim audio');await complete();
 audio.currentTime=1.25;assert.equal(B.readTime(),1.25);frame(A,2.35,'paused',false);assert.equal(B.readTime(),1.25);assert.equal(audio.paused,false);
 B.seek(9.5);assert.equal(audio.currentTime,9.5);frame(B,9.5,'paused');assert.equal(audio.paused,true);assert.equal(pool.stats().owned,false);
 frame(B,9.5);const stale=plays.at(-1);assert.equal(stale.offset,9.5);
 available=false;frame(B,9.5,'paused',true,false);assert.equal(audio.paused,true);
 available=true;frame(A,0);stale.resolve();await complete();assert.equal(audio.paused,false);assert.equal(audio.currentTime,0);
 const brand={};claim(brand,()=>{});assert.equal(audio.paused,true);const count=plays.length;frame(A,1);assert.equal(plays.length,count);assert.equal(focus.owner,brand);release(brand);
 A.retry();plays.at(-1).reject(Error('autoplay blocked'));await Promise.resolve();await Promise.resolve();assert.equal(A.status,'blocked');assert.equal(audio.paused,true);
 frame(A,8.8);A.retry();await complete();assert.equal(audio.currentTime,8.8);
 A.duck(true);assert.equal(audio.volume,.20);A.duck(false);assert.equal(audio.volume,.56);
 A.seek(3*D-.05);audio.currentTime=.03;assert.ok(Math.abs(A.readTime()-(3*D+.03))<1e-6,'future tracks longer than source explicitly wrap cycle');
 frame(A,knowledgeVideos[0].duration,'ended');assert.equal(audio.paused,true);assert.equal(pool.stats().owned,false);
 for(const s of sessions)s.dispose();assert.equal(created,1);
 pool.destroy();assert.equal(pool.stats().audioCount,0);assert.equal(audio.events.size,0);assert.equal(audio.src,'');
});
