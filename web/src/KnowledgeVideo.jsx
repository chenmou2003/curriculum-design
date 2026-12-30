import React,{useLayoutEffect,useMemo,useRef,useState} from 'react';
import {canPlayMedia,claimMedia,releaseMedia,ownsMedia} from './animationPlayer.js';
import {createKnowledgeMusicPool,KNOWLEDGE_MUSIC_PATH} from './knowledgeMusic.js';
import {frameAt} from './knowledgeCatalog.js';
import {createKnowledgePlayback} from './knowledgePlayback.js';
import {drawKnowledgeFrame,WIDTH,HEIGHT} from './knowledgeVisual.js';
import {chooseLocalChineseVoice,createLocalChineseNarrator} from './knowledgeSpeech.js';
import './knowledgeVideo.css';

let sharedMusic=null;
const musicPool=()=>sharedMusic??=createKnowledgeMusicPool({makeAudio:()=>new Audio(),url:new URL(KNOWLEDGE_MUSIC_PATH,document.baseURI).href,claimMedia,releaseMedia,ownsMedia,canPlayMedia});
const fmt=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
export default function KnowledgeVideo({video,active,onCopySource}){
 const canvas=useRef(null),player=useRef(null),scrub=useRef(false),[visited,setVisited]=useState(false);
 const [state,setState]=useState({time:0,status:'paused',duration:video.duration});
 const [error,setError]=useState(false);
 const [retry,setRetry]=useState(0);
 const narrator=useRef(null),music=useRef(null),activeRef=useRef(active);activeRef.current=active;
 const [musicState,setMusicState]=useState('paused');
 const [voiceAvailable,setVoiceAvailable]=useState(false),[narration,setNarration]=useState(false);
 const display=useMemo(()=>frameAt(video,state.time),[video,state.time]);
 const seen=useRef(false);
 useLayoutEffect(()=>{
   setError(false);setNarration(false);setMusicState('paused');scrub.current=false;
   const speech=globalThis.speechSynthesis;
   const makeUtterance=typeof globalThis.SpeechSynthesisUtterance==='function'?text=>new globalThis.SpeechSynthesisUtterance(text):null;
   let alive=true;const m=musicPool().session(s=>{if(alive)setMusicState(s)});music.current=m;
   const n=createLocalChineseNarrator({synth:speech,makeUtterance,onUnavailable:()=>{setNarration(false);m.duck(false);}});
   narrator.current=n;
   let failed=false,currentCtx=null,lastDraw=-100,lastNotify=-100,controller;
   const render=t=>{
     if(!alive||failed||!seen.current||!canvas.current)return;
     // Rendering at 30 FPS retains fluid transitions while avoiding duplicate
     // drawing on 60/90/120Hz phones; seeks force synchronous exact frames.
     if(controller?.snapshot().status==='playing'&&Math.abs(t-lastDraw)<1/30&&t!==0&&t!==video.duration)return;
     lastDraw=t;
     try{currentCtx??=canvas.current.getContext('2d');if(!currentCtx)throw Error('无画布');const f=drawKnowledgeFrame(currentCtx,video,t);if(n.enabled&&controller?.snapshot().status==='playing'&&canPlayMedia())n.read(f.index,f.beat.text,Math.max(0,f.beat.end-f.time));}
     catch{failed=true;setError(true);controller?.pause();}
   };
   controller=createKnowledgePlayback(video.duration,{
     now:()=>performance.now(),raf:cb=>requestAnimationFrame(cb),caf:id=>cancelAnimationFrame(id),
     onFrame:render,readMediaTime:()=>m.readTime(),onState:s=>{if(s.status!=='playing')n.stop();m.sync({time:s.time,status:s.status,active:activeRef.current&&seen.current,available:canPlayMedia()});if(!alive||!seen.current)return;
       if(s.status!=='playing'||Math.abs(s.time-lastNotify)>=.12||s.time===0||s.time===video.duration){
         lastNotify=s.time;setState(s);
       }
     }
   });
   player.current={controller,render:t=>{lastDraw=-100;render(t);}};
   const visibility=()=>{const visible=canPlayMedia();if(!visible){n.stop();scrub.current=false;}controller.setAvailable(visible);};
   visibility();
   window.addEventListener('heji:nativepause',visibility);
   window.addEventListener('heji:nativeresume',visibility);
   document.addEventListener('visibilitychange',visibility);
   return()=>{alive=false;scrub.current=false;n.dispose();narrator.current=null;m.dispose();music.current=null;controller.dispose();player.current=null;window.removeEventListener('heji:nativepause',visibility);window.removeEventListener('heji:nativeresume',visibility);document.removeEventListener('visibilitychange',visibility);};
 },[video,retry]);
 useLayoutEffect(()=>{
   if(active&&!seen.current){seen.current=true;setVisited(true);}
   if(!active)narrator.current?.stop();
   if(!active)scrub.current=false;
   player.current?.controller.setActive(active);
   if(active&&seen.current)player.current?.render(player.current.controller.snapshot().time);
 },[active,retry]);
 useLayoutEffect(()=>{if(visited)player.current?.render(player.current.controller.snapshot().time);},[visited]);
 useLayoutEffect(()=>{
   if(!active)return;
   const synth=globalThis.speechSynthesis;
   const check=()=>{const available=typeof globalThis.SpeechSynthesisUtterance==='function'&&!!chooseLocalChineseVoice(synth);setVoiceAvailable(available);if(!available){narrator.current?.disable();setNarration(false);music.current?.duck(false);}};
   check();synth?.addEventListener?.('voiceschanged',check);
   return()=>synth?.removeEventListener?.('voiceschanged',check);
 },[active,retry]);
 const toggleNarration=()=>{
   const n=narrator.current;if(!n)return;
   if(n.enabled){n.disable();setNarration(false);music.current?.duck(false);return;}
   if(n.enable()){
      setNarration(true);music.current?.duck(true);let snap=player.current?.controller.snapshot();
      if(snap?.status==='playing'&&active&&canPlayMedia()){const f=frameAt(video,snap.time);n.read(f.index,f.beat.text,Math.max(0,f.beat.end-f.time));}
   }else{setVoiceAvailable(false);}
 };
 const toggle=e=>{
   e.stopPropagation();
   const c=player.current?.controller;if(!c)return;
   if(c.snapshot().status==='playing')c.pause();else {if(c.snapshot().status==='ended'){music.current?.seek(0);c.restart();}else c.play();const m=music.current;if(m?.enabled&&['blocked','preempted','error'].includes(m.status))m.retry();}
 };
 const toggleMusic=e=>{e.stopPropagation();const m=music.current;if(!m)return;if(m.enabled&&!['blocked','preempted','error'].includes(m.status))m.mute();else m.retry();};
 const beginSeek=()=>{
   const c=player.current?.controller;if(!c||scrub.current)return;
   scrub.current=true;narrator.current?.stop();c.beginScrub();
 };
 const finishSeek=e=>{
   if(!scrub.current)return;
   const c=player.current?.controller,final=Number(e?.currentTarget?.value);
   // Capture the native thumb's last value before resuming; repeated pointer-up,
   // blur and lost-capture events are harmless.
   if(c&&Number.isFinite(final)&&Math.abs(c.snapshot().time-final)>1e-6)c.previewSeek(final);
   scrub.current=false;c?.endScrub();
 };
 // Pointer end may occur outside the range; touch cancellation/blur/native
 // background must also release the scrub. No long-lived timer is needed.
 useLayoutEffect(()=>{
   if(!active)return;
   const done=()=>{if(!scrub.current)return;scrub.current=false;player.current?.controller.endScrub();};
   window.addEventListener('pointerup',done);window.addEventListener('pointercancel',done);
   return()=>{window.removeEventListener('pointerup',done);window.removeEventListener('pointercancel',done);};
 },[active,retry]);
 const rangeKey=e=>['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End','PageUp','PageDown'].includes(e.key);
 const seek=e=>{
   const t=Number(e.currentTarget.value),c=player.current?.controller;if(!c)return;
   if(scrub.current)c.previewSeek(t);
   else if(Math.abs(c.snapshot().time-t)>1e-6){narrator.current?.stop();music.current?.seek(t);c.seek(t);}
   setState(c.snapshot());
 };
 return <section className="knowledge-player" aria-label={video.title}>
  {visited?<canvas ref={canvas} width={WIDTH} height={HEIGHT} className="knowledge-canvas" role="img" aria-label={display.beat.label+'。'+display.beat.text}/>:<div className="knowledge-placeholder"><small>{video.category} · 禾集知识大赏</small><strong>{video.title}</strong><span>即将播放</span></div>}
  {active&&<div className="knowledge-controls" data-media-controls onTouchStart={e=>e.stopPropagation()} onTouchEnd={e=>e.stopPropagation()} onDoubleClick={e=>e.stopPropagation()}>
   {error?<><span>知识动画初始化失败</span><button type="button" onClick={()=>setRetry(x=>x+1)}>重试</button></>:<>
    <button type="button" aria-label={state.status==='playing'?'暂停知识短片':state.status==='ended'?'重播知识短片':'播放知识短片'} onClick={toggle}>{state.status==='playing'?'暂停':state.status==='ended'?'重播':'播放'}</button>
    <input type="range" min="0" max={video.duration} step=".05" value={state.time} onChange={seek}
     onPointerDown={beginSeek} onPointerUp={finishSeek} onPointerCancel={finishSeek} onLostPointerCapture={finishSeek} onBlur={finishSeek}
     onKeyDown={e=>{if(rangeKey(e))beginSeek();}} onKeyUp={e=>{if(rangeKey(e))finishSeek();}}
     aria-label="知识短片播放进度"/>
    <span>{fmt(state.time)}/{fmt(video.duration)}</span>
    <button type="button" aria-pressed={!['muted','blocked','preempted','error'].includes(musicState)} aria-label={['blocked','preempted','error'].includes(musicState)?'点击开启背景音乐':musicState==='muted'?'开启背景音乐':'关闭背景音乐'} onClick={toggleMusic}>{['blocked','preempted','error'].includes(musicState)?'开启音乐':musicState==='muted'?'静音':'音乐'}</button>
    {voiceAvailable&&<button type="button" aria-pressed={narration} aria-label={narration?'关闭本机中文朗读':'开启本机中文朗读'} onClick={toggleNarration}>{narration?'有声':'朗读'}</button>}
    <button type="button" className="knowledge-source" title={video.source.title+'：'+video.source.url} onClick={()=>onCopySource(video.source.url)}>复制来源</button>
   </>}
  </div>}
 </section>;
}
