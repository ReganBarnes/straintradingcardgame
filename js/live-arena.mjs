const rounds=[1,3,5,10,20,0];
const arenas=['mushroom','inferno','frozen','forest','underground','sky','forgotten','royal'];
const defaults={beast:false,capacity:2,rounds:1,arena:'mushroom',style:'sim',career:true};
export function installArena(getSession,login,getCloudCareer){
 const endpoint=document.querySelector('meta[name="gladiator-arena"]')?.content||(location.hostname==='127.0.0.1'||location.hostname==='localhost'?'ws://127.0.0.1:8850':'');
 if(!endpoint)return null;
 let ws,opening,retry,joined=false,activeRound='',selectedCode='',requests=new Map(),serial=0;
 let frameKeys=new Set(),lastDirs='',lastSent=0,loop=0,authenticatedUser;
 const svc={hostBeast:pick=>setup(null,pick),room:null,id:null,notice:'',editing:false,details,lobbyClick,cancelEdit(){svc.editing=false;receive(svc.room);}};window.gladiatorArena=svc;
 const opts=document.createElement('section');opts.id='arenaOnlineOptions';opts.hidden=true;
 opts.innerHTML='<label>Battle style <select name="style"><option value="sim">Sim Battle</option><option value="manual">Manual Battle</option></select></label><label>Arena <select name="arena"></select></label><label>Fighters <select name="career"><option value="career">Career fighters · unranked</option><option value="ranked">Standard fighters · ranked</option></select></label><label>My career <select name="profile"></select></label><label>Room code (optional) <input name="code" maxlength="6" inputmode="numeric" placeholder="6 digits"></label><label><input name="listed" type="checkbox" checked> Show in Public Games</label>';
 $('c53dialog').append(opts);const field=n=>opts.querySelector('[name='+n+']');
 for(const arena of arenas)field('arena').add(new Option(window.arena76Name(arena),arena));
 const cloudId='@cloud';
 let cloudCareer=null;
 function profile(id=field('profile').value){
  return id===cloudId?cloudCareer:loadCareers().accounts.find(a=>a.id===id);
 }
 function preferredFighter(){
  const a=profile(),preferred=lastFighter(a?.displayName||window.gladiatorIdentity?.name);
  const available=i=>!conf.taken.includes(characterIds[i]);
  if(!a||!conf.career)return preferred;
  const remembered=localStorage.getItem('phLastFighter:'+accountKey(a.displayName))||a.history92?.recent?.find(entry=>characterIds.includes(entry.character))?.character;
  const rememberedIndex=characterIds.indexOf(remembered);
  if(a.characters?.[remembered]&&available(rememberedIndex))return rememberedIndex;
  const saved=characterIds.map((id,i)=>({i,r:a.characters?.[id]})).filter(x=>x.r&&available(x.i));
  saved.sort((a,b)=>(b.r.xp||0)-(a.r.xp||0));return saved[0]?.i??preferred;
 }
 function profileOptions(){
  const select=field('profile'),accounts=loadCareers().accounts;
  select.replaceChildren(...accounts.map(a=>new Option(a.displayName,a.id)));
  if(cloudCareer)select.add(new Option(cloudCareer.displayName+' (cloud save)',cloudId));
  if(!select.options.length)select.add(new Option('New fighter',''));
  const active=careerAccount(lastAccount());if(active&&Object.keys(active.characters||{}).length)select.value=active.id;else if(cloudCareer)select.value=cloudId;
 }
 function buildFor(pick){
  const a=profile();
  const r=a?.characters?.[pick];if(!r||field('career').value!=='career')return null;
  const {level,s,sw,rw,weaponSlotsV2,sh,relics,armourOwned,armourEquipped,skills,signature,loadout}=r;
  return {level,s,sw,rw,weaponSlotsV2,sh,relics,armourOwned,armourEquipped,skills,signature,loadout};
 }
 const conf={...defaults,preferredFighter,profileName:()=>profile()?.displayName||'',previewRecord:buildFor,taken:[],guest:false,notice:'',step(key,d){if(this.guest)return;this[key]=key==='capacity'?Math.max(2,Math.min(8,this.capacity+d)):rounds[Math.max(0,Math.min(rounds.length-1,rounds.indexOf(this.rounds)+d))];quickRender();},async confirm(pick){
  if(this.pending)return;this.pending=true;
  if(field('career').value==='career'){try{sessionStorage.setItem('arenaCareerProfile:'+svc.id,field('profile').value);}catch{}}
  try{if(svc.editing){await request('pick',{pick,build:buildFor(pick)});svc.editing=false;receive(svc.room);return;}await request(this.guest?'join':'create',{...defaults,beast:this.beast,capacity:this.capacity,rounds:this.rounds,style:field('style').value,arena:field('arena').value,code:this.guest?selectedCode:field('code').value.trim(),listed:field('listed').checked,career:field('career').value==='career',pick,build:buildFor(pick)});}
  catch(e){this.notice=e.message;quickRender();}finally{this.pending=false;}
 }};
 window.gladiatorSetup=conf;
 const send=m=>{if(ws?.readyState!==1)throw Error('Arena disconnected. Reconnecting…');ws.send(JSON.stringify(m));};
 async function connect(){
  const ses=await getSession();if(!ses||!window.gladiatorIdentity){login();throw Error('Sign in and choose your account name first.');}
  if(ws?.readyState===1&&authenticatedUser===ses.user.id)return;
  if(opening)return opening;
  opening=(async()=>{cloudCareer=await getCloudCareer(ses.user.id);return new Promise((resolve,reject)=>{
   let sock=new WebSocket(endpoint);ws=sock;
   sock.onopen=()=>sock.send(JSON.stringify({type:'auth',token:ses.access_token}));
   sock.onmessage=e=>{const m=JSON.parse(e.data);
    if(m.type==='authenticated'){authenticatedUser=ses.user.id;svc.id=m.id;
     if(m.room)receive(m.room);else if(joined){clear();frontPage('home');}resolve();return;}
    if(m.request&&requests.has(m.request)){const pending=requests.get(m.request);requests.delete(m.request);m.type==='error'?pending.reject(Error(m.message)):pending.resolve(m);}
    if(m.type==='error'){svc.notice=m.message;if(!authenticatedUser)reject(Error(m.message));}
    if(m.type==='room')receive(m.room);
    if(m.type==='rewardsSaved')window.gladiatorSyncPayouts?.();
    if(m.type==='left'){clear();frontPage('home');}
    if(m.type==='frame'&&svc.room?.phase==='battle')paint(m);
   };
   sock.onclose=()=>{authenticatedUser=null;opening=null;reject(Error('Could not connect to the battle server.'));
    for(const entry of requests.values())entry.reject(Error('Arena disconnected.'));requests.clear();
    if(joined){svc.notice='Connection lost. Rejoining…';$('liveBattleStatus')?.replaceChildren(svc.notice);clearTimeout(retry);retry=setTimeout(()=>connect().catch(()=>{}),1200);}
   };
  });})().catch(e=>{opening=null;throw e});return opening;
 }
 async function request(type,data={}){
  await connect();const id=++serial;
  return new Promise((resolve,reject)=>{const timer=setTimeout(()=>{requests.delete(id);reject(Error('The arena did not reply. Try again.'));},10000);
   requests.set(id,{resolve:v=>{clearTimeout(timer);resolve(v);},reject:e=>{clearTimeout(timer);reject(e);}});send({type,request:id,...data});});
 }
 async function setup(code,beastPick){
  await connect();if(svc.room)return {ok:true};
  const found=code?(await request('inspect',{code})).room:null;
  if(code&&!found)return null;
  selectedCode=code||'';Object.assign(conf,defaults,found||{},{guest:!!code,taken:found?.taken||[],notice:''});
  field('arena').value=conf.arena;field('style').value=conf.style;field('code').value=code||'';field('listed').checked=true;
  for(const node of opts.querySelectorAll('input,select'))node.disabled=!!code;
  cloudCareer=await getCloudCareer(svc.id);profileOptions();field('profile').disabled=false;field('career').value=conf.career?'career':'ranked';
  frontPage('home');const j=$('join84');if(j)j.hidden=true;
  if(beastPick){Object.assign(conf,{beast:true,capacity:8,rounds:0,style:'manual'});field('style').value='manual';await conf.confirm(beastPick);if(!svc.room)throw Error(conf.notice||'Could not host the beast battle.');}
  else{openHostModeCards();openHostSelection('online');}return {ok:true};
 }
 field('profile').onchange=()=>quickRender();field('career').onchange=()=>{conf.career=field('career').value==='career';quickRender();};
 function receive(r){
  const was=svc.room;svc.room=r;joined=true;sessionStorage.setItem('gladiator-live-seat','1');svc.notice='';
  $('c53extra').hidden=true;$('setup').hidden=true;$('frontMenu').hidden=true;if($('join84'))$('join84').hidden=true;
  if(r.phase==='lobby'&&svc.editing){conf.taken=[];$('setup').hidden=false;quickRender();return;}
  if(r.phase==='lobby'){
   if(was?.phase!=='lobby')stopBattle();
   $('game').hidden=false;window.refreshGladiatorLobby();return;
  }
  const key=r.code+'/'+r.round;
  if(activeRound!==key){stopBattle();activeRound=key;enterBattle(r);}
  for(const beast of r.beasts||[]){if(!W[beast.id]){const w=Object.assign(make(beast.id,'',beast.n),beast);W.push(w);fighters.push({w,x:480,y:275,hp:w.beastHP,max:w.beastHP,heading:0,phase:0});}}
  if(r.phase==='result'){
   running=false;resetManual();cancelAnimationFrame(loop);
   const won=r.players[r.winner];$('liveBattleStatus').textContent=(r.beast?(won?'Party cleared wave ':'Party fell on wave ')+r.round:won?won.name+' wins round '+r.round:'Round '+r.round+' ended in a draw')+' · '+r.players.map(p=>p.name+' '+p.wins).join(' / ')+' · '+(r.rewards?('+'+r.rewards[r.players.findIndex(p=>p.id===svc.id)]+' gold and XP · '+(window.gladiatorIdentity?.name||svc.room.players.find(p=>p.id===svc.id)?.name)+' career'):'Round complete');
   $('liveArenaNext').textContent=r.beast?'Next wave':'Next round';$('liveArenaExit').hidden=false;$('liveArenaNext').hidden=r.host!==svc.id||r.beast&&!won||!!r.rounds&&r.round>=r.rounds;
  }
 }
 function clear(){svc.editing=false;joined=false;sessionStorage.removeItem('gladiator-live-seat');svc.room=null;stopBattle();$('game').hidden=true;window.refreshGladiatorLobby();$('l87modal').hidden=true;}
 function stopBattle(){cancelAnimationFrame(loop);delete window.gladiatorSendAction;activeRound='';lastDirs='';if($('liveArenaBar')){running=false;resetManual();$('liveArenaBar').remove();$('game').hidden=true;}}
 function enterBattle(r){
  $('lobby87').hidden=true;$('l87modal').hidden=true;$('game').hidden=false;
  const me=r.players.findIndex(p=>p.id===svc.id);
  lRules={mode:r.beast?'beast':'ai',control:r.style,controlId:me,career:false,rounds:r.rounds,arena76Choice:r.arena,arena76Active:r.arena,splat:true,bars:true,reward:0};
  W=r.players.map((p,i)=>Object.assign(make(i,p.name,fighterNames[characterIds.indexOf(p.pick)]),{characterId:p.pick,skin:i}));
  W.forEach((w,i)=>{if(r.career&&r.players[i].build)applyCareer(w,r.players[i].build);});
  if(r.career&&me>=0){
   let profileId=field('profile').value;
   try{profileId=sessionStorage.getItem('arenaCareerProfile:'+svc.id)??profileId;}catch{}
   const saved=profile(profileId)?.characters?.[W[me].characterId];
   if(saved){W[me].gold=saved.gold;W[me].xp=saved.xp;W[me].career66={xpSpent90:saved.career66?.xpSpent90||0};}
  }
  fighters=W.map(w=>({w,hp:maxHP(w),max:maxHP(w),stamina:staminaMax(w),maxStamina:staminaMax(w),x:480,y:275,heading:0,phase:0}));
  selected=me;round=r.round-1;testMode=true;order=[];particles=[];magicImpacts=[];greenHits=[];finishDelay=0;battleIntro=null;running=true;roundRewards=[];setScreen('arena');render();prepareManual();frameKeys=new Set();
  const bar=document.createElement('aside');bar.id='liveArenaBar';bar.innerHTML='<span id="liveBattleStatus"></span> <button id="liveArenaNext" hidden>Next round</button> <button id="liveArenaExit" hidden>Return to menu</button>';
  document.body.append(bar);$('liveBattleStatus').textContent='Round '+r.round+' · '+(r.style==='manual'?'You control '+W[me].n:'Sim Battle');
  $('liveArenaNext').onclick=()=>action('next');$('liveArenaExit').onclick=()=>action('leave');
  window.gladiatorSendAction=a=>{if(svc.room?.style==='manual'&&ws?.readyState===1)send({type:'input',dirs:[...manualKeys],action:a});};
  function update(now){
   if(!running||!activeRound)return;
   if(r.style==='manual'){const dirs=[...manualKeys].sort().join('');if(ws?.readyState===1&&(dirs!==lastDirs||now-lastSent>500)){lastDirs=dirs;lastSent=now;send({type:'input',dirs:[...manualKeys]});}syncManualHUD();}
   loop=requestAnimationFrame(update);
  }loop=requestAnimationFrame(update);
 }
 function paint(m){
  if(!running)return;
  for(let i=0;i<fighters.length;i++){const f=fighters[i],sample=m.frame[i];if(!sample)continue;for(const k of frameKeys)if(!(k in sample))f[k]=0;Object.assign(f,sample);for(const k of Object.keys(sample))frameKeys.add(k);}
  if(m.fx){greenHits.push(...m.fx.hits);magicImpacts.push(...m.fx.magic);for(const args of m.fx.cues||[])window.playCombatCue?.(...args);for(const args of m.fx.sounds)tone(...args);for(const id of m.fx.deaths)window.playDeathVoice?.(fighters[id]);}
 }
 function details(kind){
  const r=svc.room;if(!r)return;
  $('l87native').hidden=true;$('l87dialogTitle').textContent=kind==='players'?'Players and readiness':'Battle settings';
  $('l87dialogContent').textContent=kind==='players'?r.players.map(p=>p.name+' · '+fighterNames[characterIds.indexOf(p.pick)]+' · Level '+(p.build?.level||1)+' · '+(p.ready?'Ready':'Choosing')).join(' / '):
   r.capacity+' players · '+(r.style==='manual'?'Manual Battle':'Sim Battle')+' · '+(r.rounds||'Unlimited')+' rounds · '+window.arena76Name(r.arena);
  if(kind==='players'){
   const mine=r.players.find(p=>p.id===svc.id),button=document.createElement('button');
   button.textContent='Change my gladiator';button.disabled=mine.ready;button.onclick=()=>{
    svc.editing=true;$('l87modal').hidden=true;$('lobby87').hidden=true;
    Object.assign(conf,r,{guest:true,taken:[],notice:'Choose your gladiator'});
    for(const node of opts.querySelectorAll('select,input'))node.disabled=true;
    field('profile').disabled=false;field('career').value=r.career?'career':'ranked';field('style').value=r.style;field('arena').value=r.arena;field('code').value=r.code;
    openHostModeCards();openHostSelection('online');
   };$('l87dialogContent').append(document.createElement('br'),button);
  }else if(kind==='settings'){
   const fullscreen=document.createElement('button');fullscreen.textContent='Toggle fullscreen';fullscreen.onclick=()=>$('manageFullscreen').click();
   const sound=document.createElement('button');sound.textContent=$('sound').textContent;sound.onclick=()=>{$('sound').click();sound.textContent=$('sound').textContent;};
   $('l87dialogContent').append(document.createElement('br'),fullscreen,sound);
  }
  $('l87modal').hidden=false;
 }
 function action(type,data){request(type,data).catch(e=>{svc.notice=e.message;window.refreshGladiatorLobby();});}
 function lobbyClick(id){
  const r=svc.room;
  if(id==='l87ready')action('ready');
  else if(id==='l87start')action('start');
  else if(id==='l87leave')action('leave');
  else if(id==='l87navLobby')$('l87modal').hidden=true;
  else if(/(Prev|Next)$/.test(id)){
   const d=id.endsWith('Next')?1:-1,next={...r};
   if(id.includes('style'))next.style=r.style==='manual'?'sim':'manual';
   if(id.includes('round'))next.rounds=rounds[(rounds.indexOf(r.rounds)+d+rounds.length)%rounds.length];
   if(id.includes('arena'))next.arena=arenas[(arenas.indexOf(r.arena)+d+arenas.length)%arenas.length];
   action('settings',{capacity:next.capacity,rounds:next.rounds,arena:next.arena,style:next.style});
  }else details(id==='l87navPlayers'?'players':id==='l87navSettings'?'settings':'rules');
 }
 return {setup,list:async()=>(await request('list')).games,resume:async()=>{if(!sessionStorage.getItem('gladiator-live-seat'))return false;await connect();return joined;},close:()=>{clear();clearTimeout(retry);ws?.close();}};
}
