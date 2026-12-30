import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {transitionOrderSafely,aftersaleLineAmount,addAftersale,orderStatusTrack,newOrderRequestId} from '../src/orderFlow.js';
import {createPersonalQueue} from '../src/personalQueue.js';
const source=fs.readFileSync(new URL('../src/App.jsx',import.meta.url),'utf8');
function callback(name,next,env){
  const a=source.search(new RegExp('  const '+name+'\\s*=\\s*useCallback\\(')),b=source.indexOf('  const '+next,a);
  const text=source.slice(a,b).trim().match(/useCallback\(([\s\S]+),\s*\[[^\]]*\]\);(?:\s*\/\/[^\n]*)*\s*$/)?.[1];
  assert.ok(text,'actual App callback '+name);
  return new Function(...Object.keys(env),'return ('+text+')')(...Object.values(env));
}
const delay=()=>{let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b});return {promise,resolve,reject}};
const tick=()=>new Promise(setImmediate);
function orderFixture({status='待发货',write=async()=>{},read}={}){
  let orders=[{id:5,status},{id:6,status:'配送中'}],current=true,confirmed=0;
  const options={id:5,target:'已取消',getOrders:()=>orders,isCurrent:()=>current,
    write:async d=>{confirmed++;return write(d);},read:read||(async()=>[{id:5,status:'已取消'},{id:6,status:'配送中'}]),publish:o=>{orders=o;}};
  return {options,get orders(){return orders},get requests(){return confirmed},invalidate:()=>{current=false;}};
}
test('order transition only permits explicit legal order and preserves confirmed state on refresh failure',async()=>{
  const f=orderFixture({read:async()=>{throw Error('refresh failed')}});
  let r=await transitionOrderSafely({...f.options,id:99});assert.equal(r.kind,'invalid');assert.equal(f.requests,0);
  r=await transitionOrderSafely(f.options);assert.deepEqual(r,{kind:'confirmed',refreshed:false});
  assert.equal(f.orders[0].status,'已取消');assert.equal(f.orders[1].status,'配送中');
  r=await transitionOrderSafely(f.options);assert.equal(r.kind,'already');assert.equal(f.requests,1);
  const wrong=orderFixture({status:'配送中'});assert.equal((await transitionOrderSafely(wrong.options)).kind,'invalid');assert.equal(wrong.requests,0);
});
test('ambiguous transition reconciles actual state without repeating writes, and stale account cannot publish',async()=>{
  const f=orderFixture({write:async()=>{throw Error('lost reply')}});
  assert.equal((await transitionOrderSafely(f.options)).kind,'reconciled');assert.equal(f.requests,1);
  const u=orderFixture({write:async()=>{throw Error('network')},read:async()=>[{id:5,status:'待发货'}]});
  assert.equal((await transitionOrderSafely(u.options)).kind,'uncertain');assert.equal(u.orders[0].status,'待发货');assert.equal(u.requests,1);
  const gate=delay(),old=orderFixture({write:()=>gate.promise});const result=transitionOrderSafely(old.options);
  old.invalidate();gate.resolve({});assert.equal((await result).kind,'stale');assert.equal(old.orders[0].status,'待发货');
});
test('actual order slot prevents duplicate same order and queues independent orders',async()=>{
  const e={token:()=>e.owner,owner:'A',stateGenerationRef:{current:0},orderBusyRef:{current:new Map()},setOrderBusy:fn=>{e.busy=fn(e.busy)},busy:{},
    toast:msg=>e.notes.push(msg),notes:[],setAuthOpen:()=>{},handleExpiredPersonal:()=>{},resetCustomerData:()=>{}};
  e.ordersQueueRef={current:createPersonalQueue(e.token)};
  const go=callback('runOrderSlot','transitionOrder',e),g=delay(),seen=[];
  const first=go(1,async()=>{seen.push(1);await g.promise});await tick();
  const duplicate=go(1,()=>seen.push('duplicate')),other=go(2,()=>seen.push(2));await duplicate;
  assert.deepEqual(seen,[1]);assert.deepEqual(e.busy,{'1':true,'2':true});
  g.resolve();await first;await other;assert.deepEqual(seen,[1,2]);assert.deepEqual(e.busy,{});
});
function paymentFixture({from='direct',request='mock-request',write,read}={}){
  const e={owner:'A',token:()=>e.owner,paymentBusy:{current:null},currentPayment:{current:19},subSeq:{current:20},
    subState:{payFrom:from,payAmt:'9.50',payMethod:'微信支付',payTitle:'演示',pendingOrder:from==='recharge'?null:{request}},
    stack:[{view:'checkout',key:18},{view:'paypwd',key:19}],
    setSubState:fn=>{e.subState=fn(e.subState)},setSubStack:fn=>{e.stack=fn(e.stack)},setAuthOpen:()=>{},
    loadUserData:()=>{e.refreshes++},refreshes:0,toast:msg=>e.notes.push(msg),notes:[],commitPersonal:s=>{e.personal=s;},
    handleExpiredPersonal:()=>false,calls:[]};
  e.personalQueueRef={current:createPersonalQueue(e.token)};
  e.api=async(path,d)=>{e.calls.push({path,d});if(path==='place')return write?write(d):{id:42};return read?read():{cart:{}};};
  return e;
}
test('payment actual callback carries the real returned order ID, preserves request, blocks duplicate clicks',async()=>{
  const gate=delay(),e=paymentFixture({write:()=>gate.promise});
  const pay=callback('confirmPayment','buyNow',e),first=pay();
  await tick();assert.equal(await pay(),false);assert.equal(e.calls.filter(x=>x.path==='place').length,1);
  gate.resolve({id:42});assert.equal(await first,true);
  assert.equal(e.subState.payResult.orderId,42);assert.equal(e.subState.payResult.amount,'9.50');
  assert.equal(e.calls[0].d.request,'mock-request');assert.equal(e.refreshes,1);
  assert.equal(e.stack.at(-1).view,'paysuccess');
});
test('lost payment response retains stable same-request retry, pure recharge makes no order request',async()=>{
  let count=0;const e=paymentFixture({write:async()=>{if(!count++)throw Error('lost reply');return{id:7};}});
  const pay=callback('confirmPayment','buyNow',e);
  assert.equal(await pay(),false);assert.equal(e.subState.pendingOrder.request,'mock-request');assert.equal(e.subState.payResult,undefined);
  assert.equal(await pay(),true);assert.deepEqual(e.calls.filter(x=>x.path==='place').map(x=>x.d.request),['mock-request','mock-request']);
  const demo=paymentFixture({from:'recharge'});assert.equal(await callback('confirmPayment','buyNow',demo)(),true);
  assert.equal(demo.calls.length,0);assert.equal(demo.subState.payResult.orderId,null);
});
test('checkout opening guard creates one route, no fabricated transaction ID',()=>{
  const e={payOpeningRef:{current:false},paymentBusy:{current:null},currentSubRef:{current:{view:'productdetail'}},subState:{},opened:[],toast:()=>{},
    setSubState:fn=>{e.subState=fn(e.subState);},openSubView:v=>e.opened.push(v)};
  const start=callback('startPay','changeCart',e);
  assert.equal(start('9.5','商品','direct'),true);assert.equal(start('9.5','商品','direct'),false);
  assert.deepEqual(e.opened,['checkout']);assert.equal(e.subState.payOrder,'');assert.equal(e.subState.payResult,null);
  assert.notEqual(newOrderRequestId(),newOrderRequestId());
});
test('aftersale uses order line quantity, deduplicates active application by item, never creates fake refund or logistics',()=>{
  assert.equal(aftersaleLineAmount({price:320,qty:3}),960);assert.equal(aftersaleLineAmount({price:320,qty:0}),null);
  const app={id:'AS-1',oid:1,pid:4,status:'处理中',amount:960};
  const state=addAftersale({},app);assert.deepEqual(state.aftersales,[app]);
  assert.equal(addAftersale(state,{...app,id:'AS-2'}),null);
  assert.equal(addAftersale(state,app),null);
  assert.equal(addAftersale(state,{...app,id:'AS-3',pid:5}).aftersales.length,2);
  const track=orderStatusTrack({id:1,status:'已完成',created:'start',shipped_at:'dispatch'});
  assert.deepEqual(track.steps.map(x=>x.at),['start','dispatch',null]);
  assert.ok(!JSON.stringify(track).includes('中通'));assert.ok(JSON.stringify(track).includes('未接入'));
});
test('actual merchant handler selects exactly one application, rejects duplicate legacy timestamps',async()=>{
  const html=fs.readFileSync(new URL('../public/merchant.html',import.meta.url),'utf8');
  const a=html.indexOf('  async function handleAftersale('),b=html.indexOf('  async function saveShop(',a);
  let state={aftersales:[{id:'one',created:'same',status:'处理中'},{id:'two',created:'same',status:'处理中'},{created:'old',status:'处理中'},{created:'old',status:'处理中'}]};
  let saves=0,notes=[];
  const env={runAction:async(k,fn)=>fn(),replyUserState:async(scope,fn)=>{const patch=fn(state);state={...state,...patch};saves++;},toast:m=>notes.push(m),curView:'notice',openSubView:()=>{}};
  const handle=new Function(...Object.keys(env),html.slice(a,b)+';return handleAftersale;')(...Object.values(env));
  await handle('user:test','id','one');assert.equal(state.aftersales[0].status,'已完成');assert.equal(state.aftersales[1].status,'处理中');
  await assert.rejects(handle('user:test','legacy','old'),/重复/);assert.equal(saves,1);assert.equal(state.aftersales[2].status,'处理中');
  await assert.rejects(handle('user:test','id','one'),/已处理/);assert.ok(notes[0].includes('未发生真实退款'));
});
