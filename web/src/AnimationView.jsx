import React, {useLayoutEffect,useRef,useState} from 'react';
import {createAnimation} from './animationPlayer.js';
import {createLazyAnimationSession} from './feedLifecycle.js';
const initial={status:'idle',time:0,duration:1};
export default function AnimationView({id, active=true, reward=false, onComplete, autoplay=true, placeholder=''}) {
  const host=useRef(null), player=useRef(null), complete=useRef(onComplete);
  complete.current=onComplete;
  const [state,setState]=useState(initial);
  const [retry,setRetry]=useState(0);
  // Identity change/retry/unmount are the only reasons to destroy a session.
  useLayoutEffect(()=>{
    setState(initial);
    const owner=createLazyAnimationSession(()=>{
      setState({status:'loading',time:0,duration:1});
      try{return createAnimation(id,host.current,{reward,autoplay,onState:setState,onComplete:r=>complete.current?.(r)});}
      catch(e){setState({status:'error',time:0,duration:1,message:e.message||'动画初始化失败'});return null;}
    });
    player.current=owner;
    return ()=>{player.current=null;owner.destroy();};
  },[id,reward,autoplay,retry]);
  // Brand neighbors stay mounted but unvisited neighbors never instantiate audio
  // or load animation scripts. Temporarily hidden sessions keep their clock.
  useLayoutEffect(()=>{
    player.current?.setActive(active);
  },[id,active,reward,autoplay,retry]);
  const playing=state.status==='playing'||state.status==='buffering';
  const idle=state.status==='idle';
  return <div className="heji-animation">
    <div className="heji-animation-stage" ref={host} style={idle?{display:'none'}:undefined}/>
    {idle&&<div className="animation-placeholder">{placeholder}</div>}
    {active&&<div className="heji-animation-controls" data-media-controls onTouchStart={e=>e.stopPropagation()} onTouchEnd={e=>e.stopPropagation()} onDoubleClick={e=>e.stopPropagation()}>
      {state.status==='error' ? <><span>{state.message}</span><button onClick={()=>setRetry(r=>r+1)}>重试</button></> :
        <><button disabled={idle||state.status==='loading'} onClick={()=>playing?player.current?.current?.pause():state.status==='ended'?player.current?.current?.restart():player.current?.current?.play()}>
        {idle||state.status==='loading'?'正在准备':playing?'暂停':state.status==='ended'?'重播':'播放'}</button>
        {!reward ? <input type="range" min="0" step=".05" max={state.duration} value={Math.min(state.time,state.duration)} aria-label="播放进度" onChange={e=>player.current?.current?.seek(Number(e.target.value))}/> : <progress max={state.duration} value={state.time}/>}
        <span>{Math.floor(state.time)} / {Math.ceil(state.duration)} 秒</span>
        {reward&&state.status==='ended'&&!state.rewardEligible&&<span role="status">尚未完整观看，请重播</span>}</>}
    </div>}
  </div>;
}
