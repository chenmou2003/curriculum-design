import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {validateAuth,validatePasswordChange,exactProduct} from '../src/authFlow.js';
const app=fs.readFileSync(new URL('../src/App.jsx',import.meta.url),'utf8');
const sub=fs.readFileSync(new URL('../src/SubViews.jsx',import.meta.url),'utf8');
function callback(name,e){
  const m=app.match(new RegExp('const '+name+'\\s*=\\s*useCallback\\(([\\s\\S]*?)\\n  \\},\\s*\\['));
  assert.ok(m,name);return vm.runInNewContext('('+m[1]+'\n})',e);
}
function deferred(){let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b});return{promise,resolve,reject};}
function env(){
  const e={authMode:'login',authSeq:{current:0},authPendingRef:{current:null},passwordPendingRef:{current:null},resumeSignRef:{current:false},currentSubRef:{current:{key:1}},owner:'',notes:[],requests:[],error:'',busy:false,
    validateAuth,validatePasswordChange,exactProduct,setAuthOpen:v=>e.open=v,setAuthBusy:v=>e.busy=v,setAuthError:v=>e.error=v,setAuthMode:f=>e.authMode=typeof f==='function'?f(e.authMode):f,setPasswordBusy:v=>e.passwordBusy=v,
    api:(path,data)=>{const d=deferred();e.requests.push({path,d});return d.promise;},token:()=>e.owner,setToken:v=>e.owner=v,
    resetCustomerData:()=>{e.reset=(e.reset||0)+1;e.passwordPendingRef.current=null;e.passwordBusy=false;},toast:m=>e.notes.push(m),loadUserData:async()=>{e.loaded=true},setSignOpen:v=>e.sign=v,closeSub:()=>e.closed=(e.closed||0)+1};
  e.cancelAuthAttempt=callback('cancelAuthAttempt',e); e.closeAuth=callback('closeAuth',e); e.switchAuth=callback('switchAuth',e);return e;
}
test('public Rust Unicode input contract frontend validation; no password trimming or server policy change',()=>{
  assert.equal(validateAuth('register',' 汉_A ','😀'.repeat(8)),'');
  assert.notEqual(validateAuth('register','AA','😀'.repeat(4)),'');
  assert.notEqual(validateAuth('login','a','abc'),'');
  assert.notEqual(validateAuth('login','A😀','abc'),'');
  assert.notEqual(validateAuth('register','AA',' '.repeat(8)),'');
  assert.notEqual(validateAuth('login','AA','x'.repeat(129)),'');
  assert.equal(validateAuth('login','AA','x'),'');
  assert.notEqual(validatePasswordChange('old','😀'.repeat(4)),'');
  assert.equal(validatePasswordChange('old','😀'.repeat(8)),'');
  assert.notEqual(validatePasswordChange('abcdefgh','abcdefgh'),'');
});
test('actual doAuth invalid input/no RPC, singleflight, and closed dialog cannot log in later',async()=>{
  const e=env(), run=callback('doAuth',e);
  await run('a','x');assert.ok(e.error);assert.equal(e.requests.length,0);
  const old=run('AA','password');assert.equal(e.busy,true);await run('AA','password');assert.equal(e.requests.length,1);
  e.closeAuth();assert.equal(e.open,false);assert.equal(e.busy,false);
  e.requests[0].d.resolve({token:'old-mock'});await old;
  assert.equal(e.owner,'');assert.equal(e.reset,undefined);
});
test('mode switch invalidates registration reply and preserves the newer login',async()=>{
  const e=env(); e.authMode='register';
  const old=callback('doAuth',e)('AA','password');e.switchAuth();assert.equal(e.authMode,'login');assert.ok(e.notes[0].includes('可能'));
  const fresh=callback('doAuth',e)('BB','password');
  e.requests[0].d.resolve({token:'old-mock'});await old;assert.equal(e.busy,true);assert.equal(e.owner,'');
  e.requests[1].d.resolve({token:'new-mock'});await fresh;assert.equal(e.owner,'new-mock');assert.equal(e.busy,false);assert.equal(e.reset,1);
});
test('current authentication failure is visible and later attempt remains allowed; old account cannot replace new',async()=>{
  const e=env(),run=callback('doAuth',e);const first=run('AA','password');
  e.requests[0].d.reject(Error('mock error'));await first;assert.equal(e.error,'mock error');assert.equal(e.busy,false);
  const later=run('AA','password');e.owner='new-owner';e.requests[1].d.resolve({token:'old-mock'});await later;
  assert.equal(e.owner,'new-owner');assert.equal(e.reset,undefined);
  assert.match(app,/if \(authOpen\) \{ closeAuth\(\); return true; \}/);
  assert.match(app,/onClick=\{closeAuth\} aria-label="关闭"/);
  assert.match(app,/role="alert"\>\{authError\}/);
});
test('actual password change singleflight, no pop unrelated page and stale session never cleared',async()=>{
  const e=env();e.owner='owner'; const change=callback('changePassword',e);
  const first=change('old','new-pass');assert.equal(e.passwordBusy,true);assert.equal(await change('old','new-pass'),false);
  assert.equal(e.requests.length,1);e.currentSubRef.current={key:2};e.requests[0].d.resolve({});
  assert.equal(await first,true);assert.equal(e.owner,'');assert.equal(e.closed,undefined);
  e.owner='old-owner';const late=change('old','new-pass');e.owner='new-owner';e.authSeq.current++;
  e.requests[1].d.resolve({});assert.equal(await late,false);assert.equal(e.owner,'new-owner');
});
test('actual ad close/landing preserve entry snapshot across A/shop/B/back, no same-name fallback',()=>{
  const catalog=[{id:1,name:'同名'},{id:2,name:'同名'}];
  assert.equal(exactProduct(catalog,3),null);assert.equal(exactProduct(catalog,1).id,1);
  const entries=[],e={ad:{from:'home',good:{id:1,nm:'同名'}},setAd:f=>e.ad=f(e.ad),openSubView:(view,arg)=>entries.push({view,arg})};
  callback('closeAd',e)();
  e.ad={from:'home',good:{id:2,nm:'同名'}};callback('closeAdLanding',e)();
  assert.deepEqual(entries.map(x=>x.arg.id),[1,2]);
  entries.pop();assert.equal(exactProduct(catalog,entries[0].arg.id).id,1);
  assert.match(sub,/case 'productdetail': return <ProductDetail ctx=\{ctx\} product=\{arg\}\/>/);
  assert.match(sub,/const real=exactProduct\(ctx.catalogGoods,ad.id\)/);
  assert.match(app,/const found=exactProduct\(catalog.goods,g\?\.id\);\s*if\(!found\).*?return;/);
  e.ad={from:'live',good:{id:2}};callback('closeAd',e)();assert.equal(entries.length,1);
});
