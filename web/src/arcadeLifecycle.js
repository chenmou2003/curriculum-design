export function canArcadeInput(engine,paused,revive,foreground=true){
  return Boolean(engine&&!engine.dead&&!engine.won&&!paused&&!revive&&foreground);
}
/** Per-round and per-open reward authority; old callbacks cannot complete new ads. */
export function createReviveGate(){
  let sequence=0,session=null,used=false;
  return {
    get active(){return session?.id??null;},
    get used(){return used;},
    open({dead,foreground=true}){
      if(!dead||!foreground||used||session)return null;
      session={id:++sequence,complete:false};return session.id;
    },
    complete(id,{natural,dead,foreground=true}){
      if(!session||session.id!==id||session.complete||used||natural!==true||!dead||!foreground)return false;
      session.complete=true;return true;
    },
    close(id){
      if(!session||session.id!==id)return false;
      session=null;return true;
    },
    consume(id,{dead,foreground=true}){
      if(!session||session.id!==id||!session.complete||used||!dead||!foreground)return false;
      used=true;session=null;return true;
    },
    reset(){sequence++;session=null;used=false;}
  };
}
/** Holds from multiple keyboard/pointer sources share at most one timer. */
export function createRepeatInput({allowed,send,timers,delayMs=180,repeatMs=90}){
  const sources=new Set();let delay=null,interval=null,generation=0;
  function stopAll(){
    generation++;sources.clear();
    if(delay!==null)timers.clearTimeout(delay);
    if(interval!==null)timers.clearInterval(interval);
    delay=null;interval=null;
  }
  function stop(source){sources.delete(source);if(!sources.size)stopAll();}
  function drop(ticket){
    if(ticket!==generation||!sources.size)return false;
    if(!allowed()){stopAll();return false;}
    send();
    if(!allowed()){stopAll();return false;}
    return true;
  }
  function start(source){
    if(!allowed()){if(sources.size)stopAll();return;}
    if(sources.has(source))return;
    const held=sources.size>0;sources.add(source);if(held)return;
    const ticket=++generation;
    if(!drop(ticket))return;
    delay=timers.setTimeout(()=>{
      if(ticket!==generation)return;
      delay=null;
      if(!allowed()||!sources.size){stopAll();return;}
      interval=timers.setInterval(()=>drop(ticket),repeatMs);
    },delayMs);
  }
  return {start,stop,stopAll,snapshot:()=>({sources:new Set(sources),delay,interval})};
}
/** Ignore gestures that started before a pause/death/ad/background transition. */
export function swipeDirection(start,end,epoch,allowed){
  if(!allowed||!start||start.epoch!==epoch||start.pointerId!==end.pointerId)return null;
  const dx=end.clientX-start.x,dy=end.clientY-start.y;
  if(Math.abs(dx)<22&&Math.abs(dy)<22)return null;
  return Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up';
}
