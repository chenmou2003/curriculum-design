import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {applyUserPatch,persistUserPatch,STALE_USER_STATE} from '../src/userStateMutation.js';

// 直接测试App中的真实回调；无需DOM、CSS加载器或额外测试依赖。
const source = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');
function callback(name, nextName, env) {
  const start = source.search(new RegExp(`  const ${name}\\s*=\\s*useCallback\\(`));
  const end = source.indexOf(`  const ${nextName}`, start);
  const expression = source.slice(start, end).trim().match(/useCallback\(([\s\S]+),\s*\[[^\]]*\]\);(?:\s*\/\/[^\n]*)*\s*$/)?.[1];
  assert.ok(expression, `找不到${name}回调`);
  return new Function(...Object.keys(env), `return (${expression});`)(...Object.values(env));
}
const deferred = () => {
  let resolve, reject;
  const promise = new Promise((yes, no) => { resolve = yes; reject = no; });
  return { promise, resolve, reject };
};
function fixture() {
  const env = {
    DEFAULT_USER_STATE: { wallet: 0, chats: {}, signCash: 0 },
    userStateRef: { current: { wallet: 4321, chats: { service: ['A_PRIVATE'] } } },
    stateVerRef: { current: { own: 1 } },
    stateQueueRef: { current: Promise.resolve() },stateGenerationRef:{current:0},pendingStateRef:{current:[]},
    committedStateRef:{current:{wallet:4321,chats:{service:['A_PRIVATE']}}},
    applyUserPatch,persistUserPatch,STALE_USER_STATE,resetCustomerData:()=>{},
    userLoadSeq: { current: 1 },
    signBusyRef: { current: false },
    resumeSignRef: { current: false },
    token: () => env.currentToken,
    setUserState: value => { env.rendered = value; },
    setSignBusy: value => { env.busy = value; },
    setSignOpen: value => { env.open = value; },
    setAuthOpen: value => { env.auth = value; },
    setSignDate: () => {},
    localDate: () => '2026-12-23',
    cash: value => (value / 100).toFixed(2),
    toast: () => {}, coins: () => {},
    currentToken: 'A',
  };
  env.publishUserSnapshot=callback('publishUserSnapshot','loadUserData',env);
  return env;
}
function patch(e,change){return callback('mutateUserState','patchUserState',e)(change,{optimistic:true});}

test('同账号数据刷新不丢弃合法待写状态', async () => {
  const e = fixture(), gate = deferred(), writes = [];
  e.stateQueueRef.current = gate.promise;
  e.api = async (path, data) => { writes.push({ path, data, token: e.token() }); return path==='state-get'?{data:e.committedStateRef.current,version:1}:{version:2}; };
  patch(e,{ settings: { 通知消息: false } });
  e.userLoadSeq.current += 1;
  gate.resolve(); await e.stateQueueRef.current;
  assert.equal(writes.length,2);
  assert.deepEqual(writes.map(x=>[x.path,x.token]),[['state-get','A'],['state-set','A']]);
  assert.equal(writes[1].data.data.settings.通知消息, false);
  assert.equal(e.stateVerRef.current.own, 2);
});
test('换号后待执行的A状态不得以B身份发出', async () => {
  const e = fixture(), gate = deferred(), writes = [];
  e.stateQueueRef.current = gate.promise;
  e.api = async (path, data) => { writes.push({ path, data, token: e.token() }); return { version: 2 }; };
  patch(e,{ settings: { 通知消息: false } });
  e.currentToken = 'B'; e.stateVerRef.current.own = 7;
  gate.resolve(); await e.stateQueueRef.current;
  assert.deepEqual(writes, []);
  assert.equal(e.stateVerRef.current.own, 7);
});
test('A在途状态写入失败后不得以B身份重试或回写版本', async () => {
  const e = fixture(), gate = deferred(), calls = [];
  e.api = async path => { calls.push({ path, token: e.token() }); return path==='state-get'?{data:e.committedStateRef.current,version:1}:gate.promise; };
  patch(e,{ settings: { 通知消息: false } });
  await new Promise(setImmediate);
  e.currentToken = 'B'; e.stateVerRef.current.own = 7;
  gate.reject(new Error('版本冲突')); await e.stateQueueRef.current;
  assert.deepEqual(calls, [{path:'state-get',token:'A'},{ path: 'state-set', token: 'A' }]);
  assert.equal(e.stateVerRef.current.own, 7);
});
test('同账号刷新期间签到仍可完成并释放忙态', async () => {
  const e = fixture(), gate = deferred();
  e.api = async () => gate.promise;
  callback('claimSign', 'follows', e)(); await Promise.resolve();
  e.userLoadSeq.current += 1;
  gate.resolve({ data: { signCash: 18, signDays: 1, signedDate: '2026-12-23' }, version: 2, credited: true, reward: 18 });
  await e.stateQueueRef.current;
  assert.equal(e.userStateRef.current.signCash, 18);
  assert.equal(e.busy, false);
  assert.equal(e.signBusyRef.current, false);
});
test('签到401清理令牌后仍释放忙态并恢复登录入口', async () => {
  const e = fixture();
  e.api = async () => { e.currentToken = ''; throw new Error('请先登录或重新登录'); };
  callback('claimSign', 'follows', e)(); await e.stateQueueRef.current;
  assert.equal(e.busy, false);
  assert.equal(e.signBusyRef.current, false);
  assert.equal(e.auth, true);
  assert.equal(e.open, false);
  assert.equal(e.resumeSignRef.current, true);
});
test('旧签到结束不能清除B的新签到忙态或覆盖B数据', async () => {
  const e = fixture(), oldGate = deferred(), newGate = deferred();
  e.api = async () => e.token() === 'A' ? oldGate.promise : newGate.promise;
  const claim = callback('claimSign', 'follows', e);
  claim(); await Promise.resolve(); const oldTask = e.stateQueueRef.current;
  e.currentToken = 'B'; e.signBusyRef.current = false; e.stateQueueRef.current = Promise.resolve();
  claim(); await Promise.resolve(); const newTask = e.stateQueueRef.current, newMarker = e.signBusyRef.current;
  oldGate.resolve({ data: { signCash: 999 }, version: 99 }); await oldTask;
  assert.equal(e.signBusyRef.current, newMarker);
  assert.equal(e.busy, true);
  newGate.resolve({ data: { signCash: 18, signDays: 1 }, version: 1, credited: true, reward: 18 }); await newTask;
  assert.equal(e.userStateRef.current.signCash, 18);
  assert.equal(e.stateVerRef.current.own, 1);
  assert.equal(e.busy, false);
});

test('guest confirmed claim/send never mutates local state or issues requests',async()=>{
  const e=fixture(); e.currentToken='';const before=e.userStateRef.current;let requests=0;
  e.api=async()=>{requests++;throw Error('must not be called');};
  const confirm=callback('mutateUserState','patchUserState',e);
  assert.equal(await confirm(()=>({coupons:[{id:'test'}]})),null);
  assert.equal(e.userStateRef.current,before);assert.equal(requests,0);assert.equal(e.auth,true);
});
test('confirmed state and later optimistic write use shared fresh snapshots without loss',async()=>{
  const e=fixture(),gate=deferred(),writes=[];
  let remote={data:{...e.committedStateRef.current,coupons:[]},version:1};
  e.api=async(path,body)=>{
    if(path==='state-get')return structuredClone(remote);
    writes.push(body);if(writes.length===1)await gate.promise;
    remote={data:structuredClone(body.data),version:remote.version+1};return {version:remote.version};
  };
  const mutate=callback('mutateUserState','patchUserState',e);
  const first=mutate(u=>({coupons:[...(u.coupons||[]),{id:'one'}]}));
  assert.equal(e.userStateRef.current.coupons,undefined,'confirmed claim cannot appear before server ack');
  await new Promise(setImmediate);
  const next=mutate(u=>({settings:{...(u.settings||{}),notify:true}}),{optimistic:true});
  assert.equal(e.userStateRef.current.settings.notify,true);
  assert.equal(writes.length,1);gate.resolve();
  const confirmed=await first;assert.equal(confirmed.changed,true);await next;
  assert.equal(writes.length,2);assert.deepEqual(remote.data.coupons,[{id:'one'}]);
  assert.equal(remote.data.settings.notify,true);
  assert.deepEqual(e.userStateRef.current.coupons,[{id:'one'}]);
});
test('confirmed write transport ambiguity gives no success or automatic retry',async()=>{
  const e=fixture();const calls=[];const notes=[];
  e.toast=text=>notes.push(text);e.api=async(path)=>{
    calls.push(path);if(path==='state-get')return {data:e.committedStateRef.current,version:1};
    throw Error('网络异常');
  };
  const mutate=callback('mutateUserState','patchUserState',e);
  const r=await mutate(u=>({coupons:[{id:'one'}]}));
  assert.equal(r,null);assert.deepEqual(calls,['state-get','state-set']);
  assert.equal(e.userStateRef.current.coupons,undefined);
  assert.ok(notes.some(m=>m.includes('核对')));
});
