// One local audio element + one original compressed user source across all knowledge clips.
// No synthesized music, network access, second RAF, or copies per clip.
export const KNOWLEDGE_MUSIC_PATH='knowledge/audio/shared-original.m4a';
export const KNOWLEDGE_MUSIC_DURATION=134.293333;
export function createKnowledgeMusicPool({makeAudio,url,claimMedia,releaseMedia,ownsMedia,canPlayMedia}){
  let audio=null,current=null,generation=0,pending=false,confirmed=false,failed=false,listenerMap=null,disposed=false;
  const trackDuration=()=>Number.isFinite(audio?.duration)&&audio.duration>0?audio.duration:KNOWLEDGE_MUSIC_DURATION;
  const playable=s=>!disposed&&s&&!s.disposed&&s.active&&s.available&&s.playing&&s.enabled&&!s.blocked&&!s.preempted&&!failed&&canPlayMedia()&&current===s&&ownsMedia(s.token);
  function status(s,k){if(s&&s.status!==k){s.status=k;s.onStatus(k);}}
  function stop(s,why='paused'){
    if(!s)return;if(current===s){generation++;pending=false;confirmed=false;current=null;try{audio?.pause();}catch{}releaseMedia(s.token);}
    if(!s.enabled)status(s,'muted');else if(s.blocked)status(s,'blocked');else if(s.preempted)status(s,'preempted');else if(failed)status(s,'error');else status(s,why);
  }
  function fail(){failed=true;let s=current;stop(s,'error');}
  function setTime(s,t){const d=trackDuration(),v=Math.max(0,t),cycle=Math.floor(v/d),x=v-cycle*d;s.expected=v;s.cycle=cycle;s.lastTrack=x;
    if(!audio)return false;try{if(Math.abs(audio.currentTime-x)>.025)audio.currentTime=x;return true;}catch{return false;}}
  function finishPlay(s,ticket){
    if(ticket!==generation||current!==s){if(!current)try{audio?.pause();}catch{}return;}
    pending=false;if(!playable(s)){stop(s);return;}if(!audio.paused){if(!confirmed){setTime(s,s.expected);confirmed=true;}status(s,'playing');}
  }
  function create(){
    if(audio)return audio;audio=makeAudio();audio.preload='metadata';audio.loop=true;audio.playbackRate=1;audio.volume=.56;
    listenerMap={
      loadedmetadata(){if(!Number.isFinite(audio.duration)||Math.abs(audio.duration-KNOWLEDGE_MUSIC_DURATION)>.15){fail();return;}if(current)setTime(current,current.expected);},
      playing(){let s=current;if(!playable(s)){try{audio.pause();}catch{}return;}if(!confirmed){setTime(s,s.expected);confirmed=true;}status(s,'playing');},
      waiting(){let s=current;if(s&&playable(s))status(s,'loading');},
      pause(){if(audio.paused){confirmed=false;let s=current;if(playable(s)&&!pending)status(s,'paused');}},
      error:fail,
      ended(){let s=current;if(!playable(s))return; // Defensive fallback if loop flag ignored by a WebView.
        const d=trackDuration();s.cycle++;s.lastTrack=0;setTime(s,s.cycle*d);confirmed=false;begin(s);}
    };for(let [k,v]of Object.entries(listenerMap))audio.addEventListener(k,v);audio.src=url;return audio;
  }
  function begin(s){
    if(!playable(s)||pending)return;let a=audio;if(!a||!a.paused&&confirmed)return;pending=true;confirmed=false;status(s,'loading');const ticket=++generation;
    // Call play synchronously in event-driven retry (preserve the user's gesture).
    try{Promise.resolve(a.play()).then(()=>finishPlay(s,ticket),()=>{if(ticket!==generation||current!==s)return;s.blocked=true;stop(s,'blocked');});}
    catch{if(ticket===generation&&current===s){s.blocked=true;stop(s,'blocked');}}
  }
  function reconcile(s,explicit=false,forceSeek=false){
    if(disposed||s.disposed)return;
    if(explicit){s.blocked=false;s.preempted=false;if(failed){failed=false;if(audio){try{audio.load();}catch{}}}}
    if(!s.active||!s.available||!s.playing||!s.enabled||s.blocked||s.preempted||failed||!canPlayMedia()){stop(s);return;}
    if(current!==s){
      if(current){let prev=current;prev.preempted=true;stop(prev,'preempted');}
      try{create();}catch{failed=true;status(s,'error');return;}
      current=s;confirmed=false;pending=false;
      claimMedia(s.token,()=>{if(current===s){s.preempted=true;stop(s,'preempted');}});
      if(!playable(s)){stop(s);return;}
      audio.volume=s.duck?.20:.56;setTime(s,s.expected);begin(s);return;
    }
    if(!ownsMedia(s.token)){s.preempted=true;stop(s,'preempted');return;}
    audio.volume=s.duck?.20:.56;
    if(forceSeek)setTime(s,s.expected);
    if(audio.paused&&!pending)begin(s);
  }
  function session(onStatus=()=>{}){
    const s={token:{},onStatus,status:'paused',expected:0,cycle:0,lastTrack:0,active:false,available:true,playing:false,enabled:true,blocked:false,preempted:false,duck:false,disposed:false};
    return {
      sync({time,status:st,active,available}){
        if(!Number.isFinite(time)||time<0)return;
        const a=Boolean(active);if(a&&!s.active){s.blocked=false;s.preempted=false;}
        s.active=a;s.available=Boolean(available);s.playing=st==='playing';s.expected=time;reconcile(s);
      },
      seek(time){if(!Number.isFinite(time)||time<0)return;s.expected=time;if(current===s)setTime(s,time);},
      retry(){s.enabled=true;reconcile(s,true,true);},
      mute(){s.enabled=false;stop(s,'muted');},
      duck(v){s.duck=!!v;if(current===s&&audio)audio.volume=s.duck?.20:.56;},
      readTime(){
        if(!playable(s)||!confirmed||!audio||audio.paused)return null;
        let t=audio.currentTime,d=trackDuration();if(!Number.isFinite(t)||t<0)return null;
        if(s.lastTrack>d*.8&&t<d*.2)s.cycle++;s.lastTrack=t;
        // A pending seek/buffer retains the audible transport time. The picture
        // must not advance on a synthetic wall clock while owned audio stalls.
        return s.cycle*d+t;
      },
      get enabled(){return s.enabled;},get status(){return s.status;},
      dispose(){if(s.disposed)return;s.disposed=true;stop(s);}
    };
  }
  function destroy(){if(disposed)return;disposed=true;stop(current);if(audio){for(let [k,v]of Object.entries(listenerMap||{}))audio.removeEventListener(k,v);try{audio.removeAttribute('src');audio.load();}catch{}audio=null;}}
  return {session,destroy,stats:()=>({audioCount:audio?1:0,owned:!!current,pending,confirmed,failed})};
}
