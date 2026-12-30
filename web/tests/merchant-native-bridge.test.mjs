import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../public/merchant-api.js',import.meta.url),'utf8');
const html=fs.readFileSync(new URL('../public/merchant.html',import.meta.url),'utf8');
const deferred=()=>{let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b});return {promise,resolve,reject}};
function fixture({native=true,token='old-admin'}={}){
  const map=new Map(token?[['heji_admin_token',token],['heji_token','customer-only']]:[['heji_token','customer-only']]);
  const calls=[],timeouts=new Map();let id=0,expired=0;
  const w={localStorage:{getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)},
    setTimeout:(fn,ms)=>{timeouts.set(++id,{fn,ms});return id},clearTimeout:i=>timeouts.delete(i),
    atob,TextDecoder,AbortController,fetch:(...args)=>{const d=deferred();calls.push({args,d});return d.promise}};
  if(native)w.HejiNative={fetch:(...args)=>calls.push({args})};
  vm.runInNewContext(source,{window:w});
  const api=w.HejiMerchant.createMerchantApi(w,{onExpired:()=>expired++});
  const nativeReply=(idx,status,body)=>w.__hejiNativeResolve(calls[idx].args[0],{status,contentType:'application/json',bodyBase64:Buffer.from(JSON.stringify(body)).toString('base64')});
  return {w,map,calls,timeouts,api,nativeReply,expired:()=>expired};
}
test('merchant page uses classic bundled dual-channel script and independent admin token',()=>{
  assert.match(html,/<script src="merchant-api.js"><\/script>/);
  assert.match(html,/const mapi = merchantApi.request/);
  assert.doesNotThrow(()=>new vm.Script(html.match(/<script>\s*\/\* ================= 真实 API 数据层 ================= \*\/([\s\S]*?)<\/script>/)[1]));
});
test('native bridge keeps exact five arguments, path/body, admin token and UTF-8 response',async()=>{
  const f=fixture();const p=f.api.request('save',{name:'草莓'});
  assert.equal(f.calls.length,1);const [id,method,path,data,headers]=f.calls[0].args;
  assert.match(id,/^merchant-/);assert.equal(method,'POST');assert.equal(path,'/api/save');
  assert.deepEqual(JSON.parse(data),{name:'草莓'});assert.deepEqual(JSON.parse(headers),{'Content-Type':'application/json',Authorization:'old-admin'});
  f.nativeReply(0,200,{name:'禾集'});assert.equal((await p).name,'禾集');assert.equal(f.timeouts.size,0);
});
test('web mode preserves same-origin POST with same body, auth and status handling',async()=>{
  const f=fixture({native:false});const p=f.api.request('transition',{id:7,status:'配送中'});
  const [path,options]=f.calls[0].args;assert.equal(path,'/api/transition');assert.equal(options.method,'POST');
  assert.equal(options.headers.Authorization,'old-admin');assert.deepEqual(JSON.parse(options.body),{id:7,status:'配送中'});
  f.calls[0].d.resolve({status:200,ok:true,json:async()=>({ok:true})});assert.equal((await p).ok,true);
});
test('late old 401 and success cannot write new session; current 401 clears only admin once',async()=>{
  const f=fixture();const p=f.api.request('products'), q=f.api.request('all');
  f.map.set('heji_admin_token','new-admin');f.nativeReply(0,401,{error:'old'});f.nativeReply(1,200,[]);
  await assert.rejects(p,/会话已变更/);await assert.rejects(q,/会话已变更/);
  assert.equal(f.map.get('heji_admin_token'),'new-admin');assert.equal(f.expired(),0);
  const a=f.api.request('stats'), b=f.api.request('users');
  f.nativeReply(2,401,{error:'expired'});f.nativeReply(3,401,{error:'expired'});
  await assert.rejects(a,/expired/);await assert.rejects(b,/会话已变更/);
  assert.equal(f.expired(),1);assert.equal(f.map.get('heji_token'),'customer-only');assert.equal(f.map.has('heji_admin_token'),false);
});
test('both transports timeout at 25s; late native callback is ignored and web aborts without retry',async()=>{
  for(const native of [true,false]){
    const f=fixture({native});const p=f.api.request('save',{id:1});
    const timer=[...f.timeouts.values()][0];assert.equal(timer.ms,25000);timer.fn();
    await assert.rejects(p,/提交结果未确认/);
    assert.equal(f.calls.length,1);assert.equal(f.timeouts.size,0);
    if(native)f.nativeReply(0,200,{ok:true});else assert.equal(f.calls[0].args[1].signal.aborted,true);
  }
});
test('single-flight suppresses only same intent, allows independent resource, serializes shared scope and continues after error',async()=>{
  const f=fixture(), events=[], feedback=[];let token='a';
  const actions=f.w.HejiMerchant.createMerchantActions({feedback:msg=>feedback.push(msg),token:()=>token});
  const wait=deferred();
  const first=actions.run('product:1',async()=>{events.push('A');await wait.promise;throw new Error('conflict')},'merchant-state');
  assert.equal(await actions.run('product:1',()=>events.push('duplicate'),'merchant-state'),false);
  const second=actions.run('product:2',()=>{events.push('B')},'merchant-state');
  await actions.run('ship:7',()=>{events.push('other')});
  assert.deepEqual(events,['A','other']);wait.resolve();assert.equal(await first,false);assert.equal(await second,true);
  assert.deepEqual(events,['A','other','B']);assert.ok(feedback.some(x=>x.includes('重复提交')));assert.ok(feedback.includes('conflict'));
  const hold=deferred();const old=actions.run('old',()=>hold.promise,'user:x');
  const queued=actions.run('queued',()=>events.push('stale'),'user:x');token='b';hold.resolve();
  await old;assert.equal(await queued,false);assert.ok(!events.includes('stale'));
});
