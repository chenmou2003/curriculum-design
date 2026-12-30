import {createAnimation} from './animationPlayer.js';
// A single-exit, generation-scoped gate: natural ad and actual app readiness
// remain independent. The overlay also requires a mounted React root.
export function createStartupGate(onExit,{canExit=()=>true,onChange=()=>{}}={}){
  let active=true,ready=false,ended=false,generation=0;
  const exit=()=>{if(!active||!canExit())return false;active=false;++generation;onExit();return true;};
  const finish=()=>{if(active&&ready&&ended)exit();};
  const refresh=()=>{if(!active)return;finish();if(active)onChange();};
  return {
    get active(){return active;},get isReady(){return ready;},get isEnded(){return ended;},
    ready(){if(!active)return;ready=true;refresh();},
    begin(){if(!active)return 0;ended=false;return ++generation;},
    current(id){return active&&id===generation;},
    completed(id,natural){if(!active||id!==generation||natural!==true)return;ended=true;finish();},refresh,exit
  };
}
const overlay=typeof document!=='undefined'?document.getElementById('heji-startup'):null;
if (overlay) {
  const stage=overlay.querySelector('.boot-stage'), controls=overlay.querySelector('.boot-controls');
  let session,timeout,stuckTimer=null,stallEpoch=0,controlEpoch=0,generation=0,escapeAvailable=false,stuckAvailable=false,status='loading',rootObserver=null;
  const rootMounted=()=>Boolean(document.getElementById('root')?.childElementCount);
  const stuckStatus=()=>status==='loading'||status==='buffering';
  function clearStuckTimer(){stallEpoch++;if(stuckTimer!==null){clearTimeout(stuckTimer);stuckTimer=null;}}
  function armStuckTimer(id){
    if(stuckTimer!==null||!stuckStatus()||stuckAvailable||!api.current(id))return;
    const epoch=++stallEpoch;
    stuckTimer=setTimeout(()=>{
      if(epoch!==stallEpoch||!api.current(id))return;
      stuckTimer=null;
      if(stuckStatus()){stuckAvailable=true;showControls();}
    },8000);
  }
  const api=createStartupGate(()=>{
    controlEpoch++;
    clearTimeout(timeout);clearStuckTimer();rootObserver?.disconnect();rootObserver=null;
    try{session?.destroy();}catch{}finally{session=null;overlay.remove();window.dispatchEvent(new Event('heji:bootdone'));}
  },{canExit:rootMounted,onChange:showControls});
  window.__hejiStartup=api;
  const rootEl=document.getElementById('root');
  if(rootEl&&typeof MutationObserver!=='undefined'){
    rootObserver=new MutationObserver(()=>{if(api.active)api.refresh();});
    rootObserver.observe(rootEl,{childList:true});
  }
  function button(label,fn){
    const b=document.createElement('button'),epoch=controlEpoch,id=generation;
    b.type='button';b.textContent=label;
    b.onclick=()=>{if(api.current(id)&&epoch===controlEpoch)fn();};
    controls.append(b);
  }
  function enter(){
    // Recheck at invocation, not just when rendering the button.
    if(rootMounted())api.exit();else showControls();
  }
  function reload(){if(!rootMounted())window.location.reload();else showControls();}
  function showControls(){
    if(!api.active)return;
    controlEpoch++;controls.replaceChildren();
    const interrupted=['blocked','error','paused'].includes(status);
    const stuck=stuckAvailable&&stuckStatus();
    const endedWaiting=api.isEnded; // if ready and mounted, gate auto exits.
    if(endedWaiting){
      if(rootMounted())button(api.isReady?'进入禾集':'进入禾集（数据尚在加载）',enter);
      else button('重新加载',reload);
      return;
    }
    if(interrupted)button(status==='error'?'重新播放':'点击播放',()=>status==='error'?start():session?.play());
    else if(stuck||status==='ended'||(escapeAvailable&&status!=='playing'))button('重新播放',start);
    // Only a real interruption or 8s continuous stalled load offers early exit.
    // A delayed 25s failure escape remains sticky, even if playback later resumes.
    if(interrupted||stuck||escapeAvailable){
      if(rootMounted())button(api.isReady?'直接进入':'进入禾集（载入可能尚未完成）',enter);
      else if(stuck||escapeAvailable)button('重新加载',reload);
    }
  }
  function start(){
    const id=api.begin();if(!id)return;generation=id;
    try{session?.destroy();}catch{}session=null;status='loading';stuckAvailable=false;clearStuckTimer();showControls();armStuckTimer(id);
    try{
      const created=createAnimation('cadillac',stage,{onComplete:({natural})=>{
        if(!api.current(id))return;status='ended';clearStuckTimer();stuckAvailable=false;api.completed(id,natural);showControls();
      },onState:s=>{
        if(!api.current(id))return;
        if(status!==s.status){status=s.status;if(!stuckStatus()){clearStuckTimer();stuckAvailable=false;}showControls();armStuckTimer(id);}
      }});
      if(api.current(id))session=created;else created?.destroy();
    }catch{if(!api.current(id))return;status='error';clearStuckTimer();stuckAvailable=false;showControls();}
  }
  timeout=setTimeout(()=>{if(api.active&&(!api.isReady||!api.isEnded||!rootMounted())){escapeAvailable=true;showControls();}},25000);
  start();
}
