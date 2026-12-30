// W3C Web Speech voice.localService is true only for a local speech synthesizer.
// No use of a default/remote voice or APIs that install/download speech data.
export function chooseLocalChineseVoice(synth){
  try{return Array.from(synth?.getVoices?.()||[]).find(voice=>voice?.localService===true&&/^zh(?:[-_]|$)/i.test(voice.lang||''))||null;}
  catch{return null;}
}
let owner=null;
export function createLocalChineseNarrator({synth,makeUtterance,onUnavailable=()=>{}}){
  const token={};let enabled=false,beat=-1,generation=0;
  function stop(){beat=-1;generation++;if(owner===token){owner=null;try{synth.cancel();}catch{}}}
  function unavailable(){enabled=false;stop();onUnavailable();}
  return {
    enable(){if(typeof makeUtterance!=='function'||!chooseLocalChineseVoice(synth))return false;enabled=true;return true;},
    get enabled(){return enabled;},
    disable(){enabled=false;stop();},
    stop,
    read(index,text,seconds){
      if(!enabled||index===beat||typeof text!=='string'||!text)return false;
      // Voice enumeration can change while the OS is running. Re-check before
      // every utterance and explicitly assign the verified local Chinese voice.
      const voice=chooseLocalChineseVoice(synth);if(!voice){unavailable();return false;}
      stop();
      if(owner!==null&&owner!==token){try{synth.cancel();}catch{}}
      try{
        const u=makeUtterance(text),ticket=++generation;
        u.voice=voice;u.lang=voice.lang;u.rate=Math.max(.8,Math.min(1.65,Array.from(text).length/Math.max(2,seconds)/4.2));
        u.onerror=()=>{if(owner===token&&generation===ticket)unavailable();};
        owner=token;beat=index;synth.speak(u);return true;
      }catch{unavailable();return false;}
    },
    dispose(){enabled=false;stop();}
  };
}
