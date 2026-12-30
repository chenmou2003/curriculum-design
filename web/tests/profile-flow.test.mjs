import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createPersonalQueue,PERSONAL_CANCELLED} from '../src/personalQueue.js';
import {footprintsOf,recordFootprint,clearBrowsingPatch,categoryGoods,validAddress,addressMutation} from '../src/profileFlow.js';
const src=fs.readFileSync(new URL('../src/App.jsx',import.meta.url),'utf8');
const views=fs.readFileSync(new URL('../src/SubViews.jsx',import.meta.url),'utf8');
const delay=()=>{let resolve;const promise=new Promise(r=>resolve=r);return {promise,resolve}};
function callback(name,next,env){
  const a=src.search(new RegExp('  const '+name+'\\s*=\\s*useCallback\\(')),b=src.indexOf('  const '+next,a);
  const text=src.slice(a,b).trim().match(/useCallback\(([\s\S]+),\s*\[[^\]]*\]\);(?:\s*\/\/[^\n]*)*\s*$/)?.[1];
  assert.ok(text,name);return new Function(...Object.keys(env),'return ('+text+')')(...Object.values(env));
}
const fixtureAddr={id:1,recipient:'测试',phone:'13800000000',address:'测试地址',version:1,is_default:1};
function addressFixture({list=[fixtureAddr],response,write,read}={}){
  let state={addresses:list},remote=structuredClone(state),valid=true,calls=[];
  const opts={read:async()=>{calls.push('read');return read?read():structuredClone(remote)},
    write:async(path,data)=>{calls.push([path,data]);if(write)return write(path,data);remote=response||remote;return structuredClone(remote)},
    publish:p=>{state=p},isCurrent:()=>valid};
  return {opts,calls,get state(){return state},invalidate(){valid=false}};
}
test('footprints use account snapshot only, dedupe per ID, clear account or guest scope',()=>{
  const a={footprints:[{id:1,nm:'A'}]},b={footprints:[{id:2,nm:'B'}]};
  assert.deepEqual(footprintsOf(a),[{id:1,nm:'A'}]);assert.deepEqual(footprintsOf(b),[{id:2,nm:'B'}]);
  assert.deepEqual(footprintsOf({}),[]);
  const patch=recordFootprint(a,{id:1,nm:'A新'});assert.deepEqual(patch.footprints,[{id:1,nm:'A新'}]);
  assert.deepEqual(clearBrowsingPatch(true),{footprints:[],searchHistory:[]});
  assert.doesNotMatch(src,/localStorage\.(?:getItem|setItem)\('heji_footprints'/);
  assert.match(src,/footprints:footprintsOf\(userState\)/);
});
test('strict category icons and truthful price/inventory modes use only matching actual fields',()=>{
  const goods=[{id:1,category:'水果',price:500,stock:10},{id:2,category:'水果',price:200,stock:1},{id:3,category:'蔬菜',price:100,stock:99},{id:4,category:'水果',price:100,stock:0}];
  assert.deepEqual(categoryGoods(goods,'水果').map(x=>x.id),[1,2,4]);
  assert.deepEqual(categoryGoods(goods,'水果','price').map(x=>x.id),[4,2,1]);
  assert.deepEqual(categoryGoods(goods,'水果','stock').map(x=>x.id),[1,2]);
  assert.deepEqual(categoryGoods(goods,'其他','price'),[]);
  assert.doesNotMatch(src,/1200 \+ i \* 3700/);
});
test('address create uses returned profile, exact duplicates are noops, existing version mismatch cannot overwrite',async()=>{
  const newAddr={id:2,recipient:'示例',phone:'13900000000',address:'测试二',version:1,is_default:1};
  const f=addressFixture({response:{addresses:[newAddr,{...fixtureAddr,is_default:0}]}});
  const input={id:0,name:newAddr.recipient,phone:newAddr.phone,address:newAddr.address};
  const r=await addressMutation({...f.opts,operation:'save',input});assert.equal(r.kind,'confirmed');
  assert.equal(f.state.addresses[0].id,2);assert.equal(f.calls.filter(Array.isArray).length,1);
  const duplicate=await addressMutation({...f.opts,operation:'save',input});assert.equal(duplicate.kind,'already');assert.equal(f.calls.filter(Array.isArray).length,1);
  const stale=addressFixture();assert.equal((await addressMutation({...stale.opts,operation:'save',input:{id:1,version:0,name:'N',phone:fixtureAddr.phone,address:'X'}})).kind,'invalid');
  assert.equal(stale.calls.filter(Array.isArray).length,0);assert.equal(Boolean(validAddress({recipient:'A',phone:'1',address:'X'})),false);
});
test('network lost after address creation reconciles with read only; no retry or stale publish',async()=>{
  let readCount=0;const next={id:2,recipient:'新',phone:'13900000000',address:'示例',version:1};
  const f=addressFixture({read:async()=>({addresses:readCount++?[fixtureAddr,next]:[fixtureAddr]}),write:async()=>{throw Error('lost')}});
  const r=await addressMutation({...f.opts,operation:'save',input:{id:0,name:next.recipient,phone:next.phone,address:next.address}});
  assert.equal(r.kind,'reconciled');assert.equal(f.calls.filter(Array.isArray).length,1);assert.equal(f.state.addresses.length,2);
  const gate=delay(),old=addressFixture({write:()=>gate.promise});
  const pending=addressMutation({...old.opts,operation:'delete',input:fixtureAddr});await new Promise(setImmediate);
  old.invalidate();gate.resolve({addresses:[]});assert.equal((await pending).kind,'stale');assert.equal(old.state.addresses.length,1);
});
test('default already selected does not write; delete exact account ID and confirmed returned profile',async()=>{
  const f=addressFixture({response:{addresses:[]}});
  assert.equal((await addressMutation({...f.opts,operation:'default',input:fixtureAddr})).kind,'already');assert.equal(f.calls.filter(Array.isArray).length,0);
  assert.equal((await addressMutation({...f.opts,operation:'delete',input:fixtureAddr})).kind,'confirmed');assert.deepEqual(f.state.addresses,[]);
  assert.match(views,/确认删除此收货地址/);assert.match(views,/onClick=\{\(\)=>setConfirmId\(null\)\}>取消/);
});
test('actual address App action locks fast duplicate create, does not close a different page after result',async()=>{
  const gate=delay(),e={owner:'A',token:()=>e.owner,stateGenerationRef:{current:0},currentSubRef:{current:{key:9,view:'addressEdit'}},
    addressBusyRef:{current:new Map()},setAddressBusy:fn=>{e.busy=fn(e.busy)},busy:{},setProfile:p=>{e.profile=p},profile:null,
    toast:msg=>e.notes.push(msg),notes:[],setAuthOpen:()=>{},closeSub:()=>{e.closed++},closed:0,handleExpiredPersonal:()=>{},addressMutation,PERSONAL_CANCELLED,calls:[]};
  e.profileQueueRef={current:createPersonalQueue(e.token)};
  e.api=async(path,d)=>{e.calls.push([path,d]);if(path==='profile')return {addresses:[]};return gate.promise;};
  const go=callback('runAddress','saveAddress',e),input={id:0,name:'测试',phone:'13900000000',address:'测试地址'};
  const first=go('save',input);await new Promise(setImmediate);
  assert.equal(await go('save',input),false);assert.equal(e.calls.filter(x=>x[0]==='address-save').length,1);
  e.currentSubRef.current={key:10,view:'orders'};
  gate.resolve({addresses:[{id:2,recipient:input.name,phone:input.phone,address:input.address,version:1}]});
  assert.equal(await first,true);assert.equal(e.closed,0);assert.equal(e.profile.addresses[0].id,2);
});
test('actual guest settings keep only night preference local, account switches prompt login and clear state',async()=>{
  const e={owner:'',token:()=>e.owner,guestNightRef:{current:false},guestNight:false,notes:[],storage:new Map(),
    setGuestNight:value=>{e.night=value},localStorage:{setItem:(k,v)=>e.storage.set(k,v)},toast:m=>e.notes.push(m),setAuthOpen:v=>{e.auth=v},
    settingsBusyRef:{current:new Map()},setSettingsBusy:()=>{},confirmUserState:async()=>{throw Error('guest must not persist account')}};
  const toggle=callback('toggleSetting','copyText',e);
  await toggle('夜间模式');assert.equal(e.night,true);assert.equal(e.storage.get('heji_guest_night'),'1');
  await toggle('通讯录');assert.equal(e.auth,true);assert.equal(e.storage.size,1);
  const clearEnv={token:()=>'',clearBrowsingPatch,patchUserState:async p=>{clearEnv.patch=p},toast:()=>{},confirmUserState:()=>{throw Error('guest must not call account')}};
  assert.equal(await callback('clearBrowsing','toggleSetting',clearEnv)(true),true);assert.deepEqual(clearEnv.patch,{footprints:[],searchHistory:[]});
});
