import test from 'node:test';
import assert from 'node:assert/strict';
import {createPersonalQueue,PERSONAL_CANCELLED,cartDeltaSteps} from '../src/personalQueue.js';

const turn=()=>new Promise(setImmediate);
const deferred=()=>{let resolve,reject;const p=new Promise((a,b)=>{resolve=a;reject=b;});return {p,resolve,reject};};

test('shared cart/favorite/read FIFO: later request cannot reach server first, each click committed in order',async()=>{
  let token='A',qty=0,fav=false;const q=createPersonalQueue(()=>token),calls=[],commits=[];
  const first=deferred();
  function op(name,delta,wait){return q.enqueue(async lease=>{
    calls.push(name);if(wait)await wait.p;assert.equal(lease.valid(),true);
    if(name==='fav')fav=!fav;else if(name!=='read')qty=Math.max(0,qty+delta);
    commits.push({qty,fav});return {qty,fav};
  });}
  const a=op('+',1,first),b=op('fav',0),c=op('+',1),d=op('-',-1),e=op('read',0);
  await turn();assert.deepEqual(calls,['+'],'reverse response cannot occur; later RPC not dispatched');
  first.resolve();await Promise.all([a,b,c,d,e]);
  assert.deepEqual(calls,['+','fav','+','-','read']);assert.deepEqual(commits,[{qty:1,fav:false},{qty:1,fav:true},{qty:2,fav:true},{qty:1,fav:true},{qty:1,fav:true}]);
});

test('logging out/switching invalidates in-flight response and queued old intent; new user does not wait for old network',async()=>{
  let token='old';const q=createPersonalQueue(()=>token),first=deferred(),calls=[],commits=[];
  const old=q.enqueue(async lease=>{calls.push('old sent');await first.p;if(lease.valid())commits.push('old response');return 'old';});
  const waiting=q.enqueue(async()=>{calls.push('old waiting');return true;});
  await turn();token='';q.invalidate();assert.equal(await q.enqueue(()=>{calls.push('guest');}),PERSONAL_CANCELLED);
  token='new';const newer=await q.enqueue(async lease=>{calls.push('new');if(lease.valid())commits.push('new');return true;});
  assert.equal(newer,true);first.resolve();assert.equal(await old,PERSONAL_CANCELLED);assert.equal(await waiting,PERSONAL_CANCELLED);
  assert.deepEqual(calls,['old sent','new']);assert.deepEqual(commits,['new']);
});

test('request error does not poison queue; expired 401 lease distinguishable from new session',async()=>{
  let token='A';const q=createPersonalQueue(()=>token),calls=[];
  const bad=q.enqueue(async()=>{calls.push('error');throw Error('stock');});
  const next=q.enqueue(async()=>{calls.push('next');return 7;});
  await assert.rejects(bad,/stock/);assert.equal(await next,7);assert.deepEqual(calls,['error','next']);
  await q.enqueue(async lease=>{token='';assert.equal(lease.expired(),true);assert.equal(lease.valid(),false);});
  token='B';await q.enqueue(async lease=>{assert.equal(lease.valid(),true);});
  assert.deepEqual(cartDeltaSteps(3),[1,1,1]);assert.deepEqual(cartDeltaSteps(-5),[-5]);assert.deepEqual(cartDeltaSteps(0),[0]);assert.throws(()=>cartDeltaSteps(1000),/无效/);
});

test('checkout and order-side cart clearing share the mutation FIFO',async()=>{
  let token='A',server=2,seen=[];const q=createPersonalQueue(()=>token),wait=deferred();
  const plus=q.enqueue(async()=>{await wait.p;server++;seen.push(server);});
  const checkout=q.enqueue(async()=>{seen.push(['checkout',server]);return server;});
  const place=q.enqueue(async()=>{server=0;seen.push(['place-refreshed',server]);});
  const finalPlus=q.enqueue(async()=>{server++;seen.push(server);});
  await turn();assert.deepEqual(seen,[]);wait.resolve();
  await plus;assert.equal(await checkout,3);await Promise.all([place,finalPlus]);
  assert.deepEqual(seen,[3,['checkout',3],['place-refreshed',0],1]);
});
