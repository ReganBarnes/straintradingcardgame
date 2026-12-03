// Short, layered Web Audio cues share the game's sound context and volume slider.
(()=>{
 const voices=new Map();let noiseBuffer;
 window.playCombatCue=(family,name,event)=>{
  const volume=window.sfxFactor57?.()??1;
  if(muted||volume<=0)return;
  try{
   ac??=new (window.AudioContext||window.webkitAudioContext)();
   if(ac.state!=='running')return;
   const t=ac.currentTime,key=event+':'+family;
   if(t-(voices.get(key)??-1)<.042)return;
   voices.set(key,t);
   let hash=0;for(const c of name)hash=(Math.imul(hash,31)+c.charCodeAt(0))>>>0;
   const pitch=.91+(hash%23)/100;
   function ring(hz,end,len,gain,type='sine'){
    const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(hz*pitch,t);o.frequency.exponentialRampToValueAtTime(end*pitch,t+len);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(gain*volume+.0001,t+.005);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+len+.01);
   }
   function rush(hz,end,len,gain){
    if(!noiseBuffer){noiseBuffer=ac.createBuffer(1,ac.sampleRate*.45,ac.sampleRate);const data=noiseBuffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;}
    const o=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();o.buffer=noiseBuffer;f.type='bandpass';f.Q.value=.85;f.frequency.setValueAtTime(hz*pitch,t);f.frequency.exponentialRampToValueAtTime(end*pitch,t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(gain*volume,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(f).connect(g).connect(ac.destination);o.start(t);o.stop(t+len);
   }
   if(event==='clash'||event==='parry'){rush(6200,1800,.09,.14);for(const [i,hz] of [810,1620,2450,3530].entries())ring(hz,hz*.94,.14+i*.024,.070/(i+1));return;}
   if(event==='block'){rush(2100,320,.115,.19);ring(240,95,.14,.085);return;}
   if(event==='dodge'){rush(700,2350,.16,.14);return;}
   if(event==='hit'){rush(family==='fist'?720:1900,190,.10,.20);ring(family==='hammer'?130:205,54,.12,.075);return;}
   switch(family){
    case 'arcane':ring(420,1100,.18,.064);ring(810,570,.24,.038);break;
    case 'storm':rush(5500,460,.23,.22);ring(130,54,.22,.052);break;
    case 'whip':rush(900,6200,.105,.23);ring(1650,420,.035,.036);break;
    case 'star':ring(1600,850,.15,.038);rush(3800,1900,.13,.12);break;
    case 'fist':rush(1300,380,.085,.17);ring(145,80,.065,.045);break;
    case 'hammer':rush(780,240,.22,.21);ring(110,58,.19,.07);break;
    case 'beast':rush(1200,180,.21,.20);ring(135,66,.14,.046,'sawtooth');break;
    default:rush(550,2800,.155,.18);ring(family==='spear'?720:910,450,.105,.021);
   }
  }catch{/* Audio can remain suspended until the first player gesture. */}
 };
})();
