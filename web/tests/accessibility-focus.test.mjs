import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createDialogFocusManager} from '../src/dialogFocus.js';
const app=fs.readFileSync(new URL('../src/App.jsx',import.meta.url),'utf8');
const style=fs.readFileSync(new URL('../src/styles.css',import.meta.url),'utf8');
const refStyle=fs.readFileSync(new URL('../src/reference-layout.css',import.meta.url),'utf8');
const videoStyle=fs.readFileSync(new URL('../src/sign-in.css',import.meta.url),'utf8');
function mock(){
  const listeners=new Map();
  const doc={activeElement:null,addEventListener(type,fn,capture){assert.equal(capture,true);if(!listeners.has(type))listeners.set(type,new Set());listeners.get(type).add(fn);},
    removeEventListener(type,fn,capture){assert.equal(capture,true);listeners.get(type)?.delete(fn);},
    fire(type,e){for(const fn of [...(listeners.get(type)||[])])fn(e);},
    listenerCount(type){return listeners.get(type)?.size||0;}};
  const el=(id,parent=null,{tabbable=false,inert=false}={})=>{
    const x={id,parentElement:parent,children:[],inert,isConnected:true,disabled:false,tabbable,
      contains(y){for(let n=y;n;n=n.parentElement)if(n===x)return true;return false;},
      closest(){for(let n=x;n;n=n.parentElement)if(n.inert||n.hidden)return n;return null;},
      getClientRects(){return this.hidden?[]:[{}];},
      querySelectorAll(){let matches=[];for(const c of this.children){if(c.tabbable&&!c.disabled)matches.push(c);matches.push(...c.querySelectorAll());}return matches;},
      focus(){if(!this.isConnected||this.closest())return;doc.activeElement=this;doc.fire('focusin',{target:this});}
    };
    parent?.children.push(x);return x;
  };
  const phone=el('phone'),home=el('home',phone),opener=el('commentOpener',home,{tabbable:true}),background=el('background',home,{tabbable:true}),
    alreadyInert=el('alreadyInert',phone,{inert:true}),toast=el('toast',phone),
    commentMask=el('commentMask',phone),comment=el('comment',commentMask),close=el('commentClose',comment,{tabbable:true}),input=el('commentInput',comment,{tabbable:true}),send=el('commentSend',comment,{tabbable:true}),
    authMask=el('authMask',phone),auth=el('auth',authMask),authClose=el('authClose',auth,{tabbable:true}),authInput=el('authInput',auth,{tabbable:true});
  opener.focus();
  const key=(key='Tab',shiftKey=false)=>{const e={key,shiftKey,prevented:false,stopped:false,preventDefault(){this.prevented=true;},stopPropagation(){this.stopped=true;}};doc.fire('keydown',e);return e;};
  return{doc,phone,home,opener,background,alreadyInert,toast,commentMask,comment,close,input,send,authMask,auth,authClose,authInput,key};
}
test('real comment scope traps forward/back keys and skips disabled controls; preserves old inert and toast',()=>{
  const m=mock(), f=createDialogFocusManager(m.doc);
  f.update({commentRoot:m.comment,commentTrigger:m.opener});
  assert.equal(m.doc.activeElement,m.close);assert.equal(m.home.inert,true);assert.equal(m.toast.inert,false);assert.equal(m.doc.listenerCount('keydown'),1);
  assert.equal(m.key().prevented,true);assert.equal(m.doc.activeElement,m.input);
  m.send.disabled=true;m.key();assert.equal(m.doc.activeElement,m.close);
  m.key('Tab',true);assert.equal(m.doc.activeElement,m.input);
  // Even forced external focus in a browser lacking inert gets brought back.
  m.doc.activeElement=m.background;m.doc.fire('focusin',{target:m.background});
  assert.equal(m.doc.activeElement,m.close);
  assert.equal(m.key('Escape').prevented,false,'global single Escape handler owns closing');
  f.update({});assert.equal(m.doc.activeElement,m.opener);assert.equal(m.home.inert,false);
  assert.equal(m.alreadyInert.inert,true);assert.equal(m.authMask.inert,false);
  assert.equal(m.doc.listenerCount('keydown'),0);assert.equal(m.doc.listenerCount('focusin'),0);
});
test('guest opens login inside comments: only top scope traps; close login restores input then close comment restores opener',()=>{
  const m=mock(), f=createDialogFocusManager(m.doc);
  f.update({commentRoot:m.comment,commentTrigger:m.opener});m.input.focus();
  f.update({commentRoot:m.comment,authRoot:m.auth,commentTrigger:m.opener});
  assert.equal(m.doc.activeElement,m.authClose);assert.equal(m.commentMask.inert,true);assert.equal(m.authMask.inert,false);
  assert.equal(m.doc.listenerCount('keydown'),1);m.key('Tab',true);assert.equal(m.doc.activeElement,m.authInput);
  f.update({commentRoot:m.comment,commentTrigger:m.opener});
  assert.equal(m.doc.activeElement,m.input);assert.equal(m.authMask.inert,true);assert.equal(m.commentMask.inert,false);
  f.update({});assert.equal(m.doc.activeElement,m.opener);assert.equal(m.doc.listenerCount('keydown'),0);
});
test('rapid same-scope updates do not duplicate keys; higher overlay suspends focus isolation and restores on resume',()=>{
  const m=mock(), f=createDialogFocusManager(m.doc);
  f.update({commentRoot:m.comment,commentTrigger:m.opener});f.update({commentRoot:m.comment,commentTrigger:m.opener});
  assert.equal(m.doc.listenerCount('keydown'),1);f.update({commentRoot:m.comment,blocked:true,commentTrigger:m.opener});
  assert.equal(m.home.inert,false);assert.equal(m.doc.listenerCount('keydown'),0);
  m.opener.focus();f.update({commentRoot:m.comment,commentTrigger:m.opener});assert.equal(m.doc.activeElement,m.close);
  const old=m.opener;m.opener.isConnected=false;m.home.hidden=true;
  f.update({});assert.notEqual(m.doc.activeElement,old);assert.equal(m.doc.listenerCount('keydown'),0);
  f.dispose();assert.equal(m.alreadyInert.inert,true);
});
test('actual JSX binds native primary controls to existing actions with accurate pressed/current state and retained styles',()=>{
  assert.match(app,/<nav aria-label="主导航"[^>]+id="tabbar"/);
  assert.match(app,/<button type="button" key=\{n.k\} data-tab=\{n.k\} aria-current=\{tab===n.k\?'page':undefined\}[^\n]+onClick=\{\(\) => goTab\(n.k\)\}/);
  assert.match(app,/<button type="button" className="search" onClick=\{\(\) => openSubView\('search'\)\}/);
  assert.match(app,/<button type="button" key=\{c\} data-cat=\{c\}[^\n]+aria-pressed=\{c === homeCat\} onClick=\{\(\) => changeHomeCat\(c\)\}/);
  assert.match(app,/strip\?\.querySelector\('button.on'\)/);
  assert.match(app,/<button type="button" className="sub-back ui-action" onClick=\{closeSub\} aria-label="返回"/);
  assert.match(app,/<button type="button" className="lr-back ui-action" onClick=\{\(\) => setLiveRoom\(-1\)\}/);
  for(const css of [style,refStyle]){assert.match(css,/\.tabbar button/);assert.match(css,/\.king button/);assert.match(css,/\.cats button/);}
  assert.match(videoStyle,/\.tabbar\.video-nav button\.on/);
  assert.match(style,/\.ui-action\{appearance:none;border:0;background:transparent;/);
});
test('actual modal semantics, one form-submit path, IME guard, live names and toast status bind to App',()=>{
  assert.match(app,/role="dialog" aria-modal="true" aria-labelledby="commentTitle"/);
  assert.match(app,/role="dialog" aria-modal="true" aria-labelledby="authTitle"/);
  assert.match(app,/id="commentTitle"/);assert.match(app,/id="authTitle"/);
  assert.match(app,/commentTrigger.current=e.currentTarget;setCommentFor\(seed\)/);
  assert.match(app,/dialogFocus.current.update\(\{commentRoot:commentDialog.current,authRoot:authDialog.current,commentTrigger:commentTrigger.current,blocked:/);
  assert.match(app,/className="comment-form" onSubmit=\{\(e\)=>\{e.preventDefault\(\);if\(!commentBusy&&!commentComposing.current\)submitComment\(\);\}\}/);
  assert.match(app,/commentInput" aria-label="发表评论"/);assert.match(app,/onCompositionStart=\{\(\)=>\{commentComposing.current=true;/);
  assert.match(app,/lrInput" aria-label="在直播间发言"/);
  assert.match(app,/id="toast" role="status" aria-live="polite" aria-atomic="true"/);
  assert.doesNotMatch(app,/commentInput"[^\n]+nextSibling\?\.click/);
  assert.match(app,/if \(commentFor >= 0\) \{ setCommentFor\(-1\); return true; \}/);
  assert.match(app,/if\(!e.target.closest\('\[data-media-controls\],button'\)\) dblLikeVideo/);
});
