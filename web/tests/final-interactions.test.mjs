import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';
import {parse} from '@babel/parser';
const app=fs.readFileSync(new URL('../src/App.jsx',import.meta.url),'utf8'),sub=fs.readFileSync(new URL('../src/SubViews.jsx',import.meta.url),'utf8');
function walk(n,fn){if(!n||typeof n!=='object')return;fn(n);for(const k in n){if(['loc','start','end','extra'].includes(k))continue;const v=n[k];if(Array.isArray(v))v.forEach(x=>walk(x,fn));else if(v&&typeof v==='object')walk(v,fn);}}
test('all direct JSX routes and all 3 dynamic shortcut arrays resolve to actual SubView cases',()=>{
 const routes=new Set(),calls=new Set(),dyn=[];
 for(const file of fs.readdirSync(new URL('../src',import.meta.url)).filter(f=>f.endsWith('.jsx'))){
 const s=fs.readFileSync(new URL('../src/'+file,import.meta.url),'utf8');walk(parse(s,{sourceType:'module',plugins:['jsx']}),n=>{
 if(file==='SubViews.jsx'&&n.type==='SwitchCase'&&n.test?.type==='StringLiteral')routes.add(n.test.value);
 if(n.type==='CallExpression'&&(n.callee.name==='openSubView'||n.callee.property?.name==='openSubView')){const a=n.arguments[0];if(a?.type==='StringLiteral')calls.add(a.value);else if(a)dyn.push(s.slice(a.start,a.end));}
 });}
 assert.deepEqual([...calls].filter(x=>!routes.has(x)),[]);assert.deepEqual(dyn.sort(),['f.v','k.v','t[2]'].sort());
 const dynamic=[...app.matchAll(/\bv: '([^']+)'/g)].map(m=>m[1]);
 const tasks=app.match(/\[\['签到领现金',[\s\S]*?\]\]\.map\(\(t\)/)[0];
 dynamic.push(...[...tasks.matchAll(/\['[^']+', '[^']+', '([^']+)'\]/g)].map(m=>m[1]));
 assert.ok(dynamic.length>=15);assert.deepEqual(dynamic.filter(x=>!routes.has(x)),[]);
});
test('loan audit timer cancels and only replaces its own top entry, never pushes after leaving',()=>{
 const m=app.match(/const replaceSubView=useCallback\((.*?)\,\[\]\);/);assert.ok(m);
 let stack=[{key:11,view:'loan'},{key:12,view:'loanaudit'}];let e={subSeq:{current:12},setSubStack:f=>stack=f(stack)};
 let replace=vm.runInNewContext(m[1],e);
 replace(12,'loansuccess');assert.equal(stack.length,2);assert.equal(stack.at(-1).view,'loansuccess');
 stack=[{key:13,view:'orders'}];replace(12,'loansuccess');assert.equal(stack[0].view,'orders');
 const effect=sub.match(/useEffect\(\(\)=>\{const timer=setTimeout\(\(\)=>replace\(key,'loansuccess'\),1600\);return\(\)=>clearTimeout\(timer\);\},\[key,replace\]\);/);
 assert.ok(effect);let timer,cleared=false;
 vm.runInNewContext(effect[0],{key:12,replace,setTimeout:f=>{timer=f;return 1},clearTimeout:id=>{cleared=id===1;},useEffect:f=>f()()});
 assert.equal(cleared,true);timer();assert.equal(stack[0].view,'orders');
 assert.match(sub,/模拟借款流程完成/);assert.doesNotMatch(sub,/借款成功，已放款/);
});
test('actual review submit guards duplicate and late route/account, no real request',async()=>{
 const source=sub.slice(sub.indexOf('function WriteReview'),sub.indexOf('function SearchView'));
 const m=source.match(/const submit = async \(\) => \{([\s\S]*?)\n  \};/);assert.ok(m);
 let owner='mock',key=1,resolve,calls=[],notes=[],busy=[];
 const e={pending:{current:false},text:'test only',real:true,append:false,stars:5,arg:{oid:'sim',pid:1},token:()=>owner,setBusy:v=>busy.push(v),api:(route,args)=>{calls.push(route);return new Promise(r=>resolve=r);},ctx:{subKey:1,isCurrentSub:k=>k===key,toast:t=>notes.push(t),confetti:()=>notes.push('confetti'),closeSub:()=>notes.push('close'),reloadOrders:async()=>notes.push('reload'),requireLogin:()=>notes.push('login')}};
 const run=vm.runInNewContext('(async()=>{'+m[1]+'})',e);const first=run();await run();assert.equal(calls.length,1);
 key=2;resolve({});await first;assert.deepEqual(notes,['reload']);
 notes.length=0;key=1;const stale=run();owner='new';resolve({});await stale;assert.equal(notes.length,0);
 owner='mock';const live=run();resolve({});await live;assert.ok(notes.includes('close'));
 assert.match(source,/disabled=\{busy\}/);
});
test('review fetch loading/error/empty are distinct and retry is wired',()=>{
 assert.match(sub,/setReviewLoad\('loading'\)/);assert.match(sub,/setReviewLoad\('error'\)/);
 assert.match(sub,/reviewLoad==='error'\?<Empty text="评价加载失败" action="重试" onAction=\{\(\)=>setReviewRetry/);
 assert.match(sub,/\[real\?\.id,reviewRetry\]/);
});
test('actual video comment submit checks login, preserves failed/new draft, ignores stale drawer, deduplicates same retry id',async()=>{
 const m=app.match(/const submitComment=useCallback\(async\(\)=>\{([\s\S]*?)\n  \},\[/);assert.ok(m);
 let owner='',input={value:'comment'},notes=[],requests=[],resolve,count=0;
 const e={document:{getElementById:()=>input},token:()=>owner,stateGenerationRef:{current:1},user:{username:'mock'},commentFor:4,commentPendingRef:{current:null},commentDraftRef:{current:null},setCommentBusy:()=>{},setAuthOpen:()=>notes.push('login'),toast:m=>notes.push(m),newChatId:()=>String(++count),confirmUserState:f=>{requests.push(f);return new Promise(r=>resolve=r);}};
 const send=vm.runInNewContext('(async()=>{'+m[1]+'})',e);
 await send();assert.equal(requests.length,0);assert.ok(notes.includes('login'));assert.equal(input.value,'comment');
 owner='mock';const first=send();await send();assert.equal(requests.length,1);
 const firstPatch=requests[0]({});assert.equal(firstPatch.videoComments[4][0].id,'1');resolve(null);await first;assert.equal(input.value,'comment');
 const retry=send();assert.equal(requests[1]({}).videoComments[4][0].id,'1');
 assert.equal(Object.keys(requests[1](firstPatch)).length,0);input.value='new draft';resolve({});await retry;assert.equal(input.value,'new draft');
 const late=send();input={value:'new drawer'};resolve({});await late;assert.equal(input.value,'new drawer');
});
