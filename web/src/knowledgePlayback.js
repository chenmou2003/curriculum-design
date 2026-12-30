// Deterministic clock from monotonic timestamps, no accumulated frame deltas.
// Inject scheduler for testing; only a foreground active card owns a RAF.
export function createKnowledgePlayback(duration,{now,raf,caf,onFrame=()=>{},onState=()=>{},readMediaTime=()=>null}){
  let offset=0,startedAt=0,handle=null,wants=true,active=false,available=true,disposed=false,started=false,scrubbing=false;
  const clamp=t=>Math.max(0,Math.min(duration,Number.isFinite(t)?t:0));
  function position(){if(!started)return offset;const media=readMediaTime();if(Number.isFinite(media)&&media>=0){offset=clamp(media);startedAt=now();return offset;}return clamp(offset+(now()-startedAt)/1000);}
  function snapshot(){const time=position();return {time,duration,status:scrubbing?'scrubbing':time>=duration?'ended':started?'playing':'paused'};}
  function notify(){onState(snapshot());}
  function stop(){if(started){offset=position();started=false;}if(handle!==null){caf(handle);handle=null;}}
  function tick(){handle=null;if(disposed||!started)return;let t=position();onFrame(t);if(t>=duration){offset=duration;started=false;wants=false;notify();return;}notify();handle=raf(tick);}
  function sync(){
    if(disposed)return;
    if(active&&available&&wants&&!scrubbing&&offset<duration){
      if(!started){started=true;startedAt=now();onFrame(offset);handle=raf(tick);}
    }else stop();
    notify();
  }
  function previewSeek(t){
    if(disposed||!scrubbing)return;
    offset=clamp(t);onFrame(offset);notify();
  }
  function endScrub(){
    if(disposed||!scrubbing)return;
    scrubbing=false;if(offset>=duration)wants=false;sync();
  }
  return {
    setActive(v){active=Boolean(v);if(!active&&scrubbing)endScrub();else sync();},
    setAvailable(v){available=Boolean(v);if(!available&&scrubbing)endScrub();else sync();},
    pause(){wants=false;sync();},
    play(){wants=true;if(offset>=duration){offset=0;onFrame(0);}sync();},
    beginScrub(){if(disposed||scrubbing)return;stop();scrubbing=true;notify();},
    previewSeek,
    endScrub,
    seek(t){if(scrubbing){previewSeek(t);return;}const resume=wants;stop();offset=clamp(t);wants=resume&&offset<duration;onFrame(offset);sync();},
    restart(){stop();scrubbing=false;offset=0;wants=true;onFrame(0);sync();},
    snapshot,
    dispose(){stop();disposed=true;active=false;scrubbing=false;}
  };
}
