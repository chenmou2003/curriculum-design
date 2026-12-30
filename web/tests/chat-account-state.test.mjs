import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {findExplicitOrder,serviceMessages,messageRole,serviceUnread,markServiceRead,appendServiceMessage,addCouponToState} from '../src/chatState.js';
import {persistUserPatch,VERSION_CONFLICT,STALE_USER_STATE} from '../src/userStateMutation.js';
const buyer={id:'b1',role:'buyer',me:true,t:'用户消息',ts:1};
const merchant={id:'m1',role:'merchant',me:false,t:'商家回复',ts:2};
const legacy={me:true,t:'历史未标来源',ts:3};
const sample={me:false,t:'收到～ 关于「示例」，商家会尽快为您处理，请稍候',ts:4};
test('explicit missing order never falls back to first order',()=>{
  const orders=[{id:22},{id:19}];
  assert.equal(findExplicitOrder(orders,999),null);assert.equal(findExplicitOrder(orders,undefined),null);
  assert.equal(findExplicitOrder(orders,''),null);assert.equal(findExplicitOrder(orders,'19'),orders[1]);
});
test('real merchant replies only count unread, seen IDs cannot mark unseen messages',()=>{
  const state={chats:{service:[buyer,merchant,legacy,sample],'chat:0':[{...merchant,id:'demo'}]}};
  assert.equal(messageRole(legacy),'legacy');assert.equal(messageRole(sample),'demo');
  assert.deepEqual(serviceUnread(state),[merchant]);
  const visible=serviceUnread(state).map(m=>m.id);
  const later={...state,chats:{...state.chats,service:[...serviceMessages(state),{...merchant,id:'m2'}]}};
  const patch=markServiceRead(later,visible);assert.deepEqual(patch,{serviceReadIds:['m1']});
  assert.deepEqual(serviceUnread({...later,...patch}).map(m=>m.id),['m2']);
  assert.equal(markServiceRead({...later,...patch},['m1','nonexistent']),null);
});
test('service only persists actual message; no demo welcome and exact ID retry dedup',()=>{
  const state={chats:{'chat:0':[{me:true,t:'legacy demo'}]}};
  const patch=appendServiceMessage(state,buyer);
  assert.deepEqual(patch.chats.service,[buyer]);assert.deepEqual(patch.chats['chat:0'],state.chats['chat:0']);
  assert.equal(appendServiceMessage({...state,...patch},buyer),null);
  assert.deepEqual(addCouponToState({coupons:[],claimedCoupons:[]},{id:'c1',amount:5}),{coupons:[{id:'c1',amount:5,status:'可用'}],claimedCoupons:['c1']});
  assert.equal(addCouponToState({coupons:[{id:'c1'}]},{id:'c1'}),null);
  assert.equal(addCouponToState({claimedCoupons:['c1']},{id:'c1'}),null);
});
test('version conflict alone retries against fresh state; stale account aborts before write',async()=>{
  let current=true, reads=0,writes=0;
  const first=await persistUserPatch({isCurrent:()=>current,defaults:{},patch:s=>appendServiceMessage(s,buyer),
    read:async()=>({data:{chats:{service:reads++?[merchant]:[]}},version:reads}),
    write:async()=>{if(!writes++)throw Error(VERSION_CONFLICT);return {version:3}}});
  assert.deepEqual(first.data.chats.service,[merchant,buyer]);assert.equal(writes,2);
  const stale=await persistUserPatch({isCurrent:()=>current,defaults:{},patch:()=>({a:1}),
    read:async()=>{current=false;return {data:{},version:1};},write:async()=>{throw Error('must not write')}});
  assert.equal(stale,STALE_USER_STATE);
});
test('merchant actual reply handler explicitly identifies merchant, never sends demo, retains retry ID',async()=>{
  const html=fs.readFileSync(new URL('../public/merchant.html',import.meta.url),'utf8');
  const a=html.indexOf('  async function sendChatReply('),b=html.indexOf('  async function clearUrge(',a);
  let saved={chats:{service:[buyer]}},calls=0,firstId;const notes=[];
  const env={document:{getElementById:()=>({value:'mock reply'})},toast:msg=>notes.push(msg),
    merchantApi:{token:()=> 'mock-admin'},merchantChatDrafts:new Map(),
    runAction:async(key,fn)=>fn(),replyUserState:async(scope,update)=>{
      calls++;const next=update(saved);if(calls===1){firstId=next.chats.service.at(-1).id;throw Error('response lost')}
      saved={...saved,...next};
    },curView:'msg',openSubView:()=>{}};
  const send=new Function(...Object.keys(env),html.slice(a,b)+';return sendChatReply;')(...Object.values(env));
  await send('user:mock','chat:0',0);assert.equal(calls,0);
  await assert.rejects(send('user:mock','service',0),/response lost/);
  await send('user:mock','service',0);const reply=saved.chats.service.at(-1);
  assert.equal(reply.id,firstId);assert.equal(reply.role,'merchant');assert.equal(reply.me,false);
  assert.equal(messageRole(reply),'merchant');assert.equal(serviceUnread(saved).length,1);
  assert.match(html,/merchantMessageRole\(m\)/);
});
