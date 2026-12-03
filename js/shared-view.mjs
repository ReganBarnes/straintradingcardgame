// Each timestamp selects a frame of the same server-produced battle on both devices.
export async function playSharedBattle(match,serverSample,leave){
 const bytes=Uint8Array.from(atob(match.replay),c=>c.charCodeAt(0));
 const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
 const replay=await new Response(stream).json();
 if(replay.version!==1||replay.frames.length<2)throw Error('Unsupported battle recording.');
 const start=serverSample+Date.parse(match.starts)-Date.parse(match.now);
 window.gladiatorSharedSeconds=()=>Math.max(0,Math.min(replay.duration,(performance.now()-start)/1000));
 frontPage('home');
 $('frontMenu').hidden=true;$('setup').hidden=true;$('game').hidden=false;
 const join=document.getElementById('join84');if(join)join.hidden=true;
 lRules={...lRules,mode:'ai',career:false,easy:false,rounds:1,arena76Active:'mushroom'};
 testMode=true;round=0;order=[];selected=0;particles=[];magicImpacts=[];greenHits=[];
 finishDelay=0;battleIntro=null;roundRewards=[];resetManual();
 W=match.picks.map((id,i)=>Object.assign(make(i,match.names[i],fighterNames[characterIds.indexOf(id)]),{characterId:id,skin:i}));
 fighters=W.map(w=>({w}));running=true;setScreen('arena');render();
 const status=document.createElement('aside');status.id='sharedPlayback';
 const title=document.createElement('strong'),info=document.createElement('span'),exit=document.createElement('button');
 title.textContent='Shared battle';exit.textContent='Return to menu';exit.hidden=true;
 exit.onclick=async()=>{exit.disabled=true;try{await leave();location.reload();}catch{info.textContent='Could not leave the lobby. Try again.';exit.disabled=false;}};
 status.append(title,info,exit);document.body.append(status);
 const keys=new Set(['x','y','hp','max','stamina','maxStamina','heading','phase','hit','attack','guard','dodge']);
 for(const pair of replay.frames)for(const frame of pair)for(const key of Object.keys(frame))keys.add(key);
 const oldAudio=!Object.values(replay.effects||{}).some(fx=>Array.isArray(fx.cues));
 let seen=-1;
 function paint(now){
  const seconds=(now-start)/1000, position=Math.max(0,seconds)*replay.hz;
  const index=Math.min(replay.frames.length-1,Math.floor(position));
  const next=replay.frames[Math.min(index+1,replay.frames.length-1)];
  for(let j=Math.max(seen+1,index-1);j<=index;j++){
   if(oldAudio&&j>0)replay.frames[j].forEach((f,i)=>{
    const prev=replay.frames[j-1][i];
    if(f.attackSerial&&f.attackSerial!==prev.attackSerial&&f.move)cue(W[i],f.move,'move');
    if(f.visualClash77>0&&!prev.visualClash77)cue(W[i],f.move,'clash');
    else if((f.hp||0)<(prev.hp||0))cue(W[i],f.move,'hit');
   });
   const fx=replay.effects?.[j];if(!fx)continue;
   greenHits.push(...fx.hits);magicImpacts.push(...fx.magic);
   for(const args of fx.cues||[])window.playCombatCue?.(...args);for(const args of fx.sounds)tone(...args);
   for(const id of fx.deaths)window.playDeathVoice?.(fighters[id]);
  }
  seen=index;
  for(let i=0;i<fighters.length;i++){
   const sample=replay.frames[index][i], f=fighters[i];
   for(const key of keys)f[key]=sample[key]??0;
   for(const key of ['x','y','vx','vy']){
    const a=sample[key]||0,b=next[i][key]||0;f[key]=a+(b-a)*(position-Math.floor(position));
   }
  }
  if(seconds>=replay.duration){
   running=false;
   const won=replay.winner;
   title.textContent=match.names[won]+' wins';
   info.textContent=W[won].n+' · 100 XP and 100 gold. Runner-up · 75 XP and 75 gold.';
   exit.hidden=false;return;
  }
  info.textContent=window.modelLoadFailed?'3D could not load. Refresh to rejoin.':!window.modelReady?'Loading gladiators...':seconds<0?'Starts in '+Math.ceil(-seconds):W.map((w,i)=>match.names[i]+' · '+Math.ceil(fighters[i].hp)+' HP').join('  /  ');
  requestAnimationFrame(paint);
 }
 paint(performance.now());
}
