// Development Supabase project. This key is intended for use in the browser.
const projectUrl = 'https://wyvlchgymdgdpgizyedv.supabase.co';
const publishableKey = 'sb_publishable_7z9YaXGbqMbvo-kHRQyUTA_mix4G3M4';

const panel = document.createElement('dialog');
panel.id = 'cloudAccount';
panel.setAttribute('aria-labelledby','cloudHeading');
panel.innerHTML = `<h2 id="cloudHeading">Online account</h2>
<form id="cloudLogin"><label>Email <input name="email" type="email" autocomplete="email" required></label>
<label>Password <input name="password" type="password" autocomplete="current-password" required></label>
<button value="login">Sign in</button> <button value="register">Sign up</button>
<button type="button" id="cloudLink">Email me a sign-in link</button></form>
<section id="cloudSigned" hidden><p id="cloudIdentity"></p>
<label>Local career <select id="cloudLocal"></select></label>
<button id="cloudWrite">Back up career</button>
<p id="cloudSlot"></p><button id="cloudRestore">Restore a local copy</button>
<button id="cloudSignOut">Sign out</button></section>
<p role="status" aria-live="polite" id="cloudStatus"></p><button id="cloudClose">Close</button>`;
document.body.append(panel);
const open = document.createElement('button');
open.id='cloudOpen'; open.type='button'; open.textContent='Online account';
document.getElementById('account91').append(open);
const el=id=>panel.querySelector('#'+id);
let client, session, backup, sequence=0, busy=false, loaded=false;
function status(text){el('cloudStatus').textContent=text;}
function controls(){
 const local=el('cloudLocal');
 el('cloudWrite').disabled=busy||!loaded||!local.value;
 el('cloudRestore').disabled=busy||!loaded||!backup;
 el('cloudSignOut').disabled=busy;el('cloudClose').disabled=busy;
 for(const b of el('cloudLogin').querySelectorAll('button'))b.disabled=busy||!client;
}
function localChoices(){
 const select=el('cloudLocal'), previous=select.value;
 select.replaceChildren(...loadCareers().accounts.map(a=>new Option(a.displayName,a.id)));
 if([...select.options].some(o=>o.value===previous))select.value=previous;
}
async function refresh(next){
 const version=++sequence;session=next;backup=null;loaded=false;
 el('cloudSigned').hidden=!next;el('cloudLogin').hidden=!!next;
 el('cloudIdentity').textContent=next?.user.email||'';
 el('cloudSlot').textContent='';status('');controls();
 if(!next)return;
 localChoices();status('Loading your private backup…');
 const {data,error}=await client.from('gladiator_cloud_saves').select('revision,updated_at,portable').eq('owner_id',next.user.id).maybeSingle();
 if(version!==sequence)return;
 if(error){status('Could not load your backup. Reopen this panel to retry.');return;}
 backup=data;loaded=true;
 el('cloudSlot').textContent=data?'Cloud backup: '+data.portable.accountName+' · '+new Date(data.updated_at).toLocaleString():'No cloud backup yet.';
 status('Private career backups include your saved fighters and career progress. Active battles are saved on this device.');controls();
}
let loading;
async function connect(){
 if(client)return;
 if(!loading)loading=new Promise((resolve,reject)=>{
  const sdk=document.createElement('script');sdk.src='js/vendor/supabase-2.120.0/supabase.js';
  sdk.onload=resolve;sdk.onerror=()=>{loading=null;sdk.remove();reject(Error('Could not load account support.'));};document.head.append(sdk);
 });
 await loading;
 if(client)return;
 client=window.supabase.createClient(projectUrl,publishableKey,{auth:{storageKey:'papaherb-online-dev-v1',detectSessionInUrl:true}});
 client.auth.onAuthStateChange((event,next)=>{
  if(event==='INITIAL_SESSION'||event==='TOKEN_REFRESHED')return;
  if(roomUser&&roomUser!==next?.user.id){
   clearInterval(pollTimer);roomUser=null;drawRoom(null);roomPanel.close();
  }
  if(next?.user.id!==session?.user.id){sequence++;backup=null;loaded=false;controls();setTimeout(()=>refresh(next).catch(e=>status(e.message)),0);}
 });
}
async function run(fn){
 if(busy)return;
 busy=true;controls();
 try{await fn();}catch(error){status(error.message||'The request failed. Please try again.');}
 finally{busy=false;controls();}
}
open.onclick=()=>{panel.showModal();run(async()=>{status('Connecting…');await connect();const {data,error}=await client.auth.getSession();if(error)throw error;await refresh(data.session);});};
el('cloudClose').onclick=()=>panel.close();
panel.addEventListener('close',()=>{el('cloudLogin').elements.password.value='';});
el('cloudLogin').onsubmit=e=>{e.preventDefault();const register=e.submitter?.value==='register';run(async()=>{
 const form=el('cloudLogin'), details={email:form.elements.email.value.trim(),password:form.elements.password.value};
 const {data,error}=register?await client.auth.signUp({...details,options:{emailRedirectTo:'https://papaherb.co.uk/'}}):await client.auth.signInWithPassword(details);
 if(error)throw error;form.elements.password.value='';
 if(data.session){await refresh(data.session);if(welcome)panel.close();}
 else status('Check your email to confirm your account, then return here to sign in.');
});};
el('cloudSignOut').onclick=()=>run(async()=>{const {error}=await client.auth.signOut({scope:'local'});if(error)throw error;await refresh(null);});
el('cloudWrite').onclick=()=>run(async()=>{
 const user=session?.user.id, a=loadCareers().accounts.find(a=>a.id===el('cloudLocal').value);
 if(!a||!user||!loaded)return;
 if(backup&&!window.confirm('Replace the cloud backup of '+backup.portable.accountName+' with '+a.displayName+'?'))return;
 const portable={format:'Papaherb Gladiators local career',schema:1,savedAt:new Date().toISOString(),accountName:a.displayName,careers:{schema:1,accounts:[a]},checkpoint:null};
 validatePortable(JSON.stringify(portable));
 const table=client.from('gladiator_cloud_saves');
 const query=backup?table.update({portable}).eq('owner_id',user).eq('revision',backup.revision):table.insert({portable});
 const {data,error}=await query.select('revision').maybeSingle();
 if(user!==session?.user.id)return;
 await refresh(session);
 if(error?.code==='23505'||(!error&&!data))throw Error('Your cloud backup changed on another device. Review the latest copy before saving again.');
 if(error)throw error;
 status('Career backed up.');
});
el('cloudRestore').onclick=()=>run(async()=>{
 if(!backup||!loaded)return;
 const raw=JSON.stringify(backup.portable);validatePortable(raw);
 const a=JSON.parse(raw).careers.accounts[0], existing=loadCareers();
 const original=a.displayName;let counter=1;
 while(existing.accounts.some(old=>old.key===accountKey(a.displayName))){
  const suffix=' ('+(++counter)+')';a.displayName=original.slice(0,24-suffix.length)+suffix;
 }
 a.key=accountKey(a.displayName);
 if(existing.accounts.some(old=>old.id===a.id))a.id=crypto.randomUUID();
 if(!writeCareers({...existing,accounts:[...existing.accounts,a]}))throw Error('Device storage is full. Your cloud backup is still available.');
 localChoices();status('Restored '+a.displayName+'. Select it in Career Mode.');
});


// The existing Host and Join screens share the same authenticated development lobby.
const roomPanel=document.createElement('dialog');
roomPanel.id='cloudRoom';roomPanel.setAttribute('aria-labelledby','roomHeading');
roomPanel.innerHTML=`<h2 id="roomHeading">Online lobby</h2>
<form id="roomForm"><label>Player name <input name="nickname" autocomplete="nickname" maxlength="24" required></label>
<label id="hostCodeChoice">Room code (optional)<input name="customCode" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" placeholder="6 digits, or leave blank"></label>
<label id="publicChoice"><input type="checkbox" name="listed"> Show in public games</label>
<button id="roomSubmit">Host game</button></form>
<section id="roomRoster" hidden><p id="roomCode"></p><ul id="roomPlayers"></ul>
<button id="roomReady">Ready</button> <button id="roomLeave">Leave lobby</button></section>
<p role="status" id="roomNotice"></p><button id="roomClose">Back</button>`;
document.body.append(roomPanel);
const roomEl=id=>roomPanel.querySelector('#'+id);
let room=null, pendingCode=null, pollTimer, roomBusy=false, roomUser=null;
function roomMessage(msg){roomEl('roomNotice').textContent=msg;}
function drawRoom(next){
 roomEl('hostCodeChoice').hidden=!!pendingCode;
 roomEl('roomForm').elements.customCode.disabled=!!pendingCode;
 room=next;roomEl('roomForm').hidden=!!room;roomEl('roomRoster').hidden=!room;roomEl('roomClose').hidden=!!room;
 roomEl('publicChoice').hidden=!!pendingCode;roomEl('roomSubmit').textContent=pendingCode?'Join game':'Host game';
 if(!room)return;
 roomEl('roomCode').textContent='Lobby '+room.code+' · '+room.players.length+'/2';
 roomEl('roomPlayers').replaceChildren(...room.players.map(p=>{const row=document.createElement('li');row.textContent=p.name+(p.host?' (host)':'')+' · '+(p.ready?'Ready':'Choosing');return row;}));
 roomEl('roomReady').textContent=room.players.find(p=>p.self)?.ready?'Cancel ready':'Ready';
 roomMessage('Players can join and ready up. Shared battles are in development.');
}
async function roomRpc(action,extra={}){
 const {data,error}=await client.rpc('gladiator_lobby',{action,room_code:room?.code||pendingCode,...extra});
 if(error)throw Error(error.message);return data;
}
async function runRoom(fn){
 if(roomBusy)return;roomBusy=true;
 const buttons=['roomReady','roomLeave','roomSubmit'].map(roomEl);
 for(const button of buttons)button.disabled=true;
 try{await fn();}catch(e){
  if(e.message==='Lobby closed or expired'){clearInterval(pollTimer);drawRoom(null);}
  roomMessage(e.message);
 }finally{roomBusy=false;for(const button of buttons)button.disabled=false;}
}
function startRoomPolling(){
 clearInterval(pollTimer);
 pollTimer=setInterval(()=>{if(room&&roomPanel.open&&!document.hidden)runRoom(async()=>drawRoom(await roomRpc('poll')));},4000);
}
async function currentUser(){
 await connect();const {data,error}=await client.auth.getSession();if(error)throw error;return data.session?.user;
}
async function showRoom(code){
 const user=await currentUser();
 if(!user){open.click();return {ok:false,message:'Sign in under Online account, then try again.'};}
 pendingCode=code;roomUser=user.id;drawRoom(null);roomMessage('Checking your lobby...');
 roomEl('roomForm').hidden=true;roomPanel.showModal();
 const previous=await roomRpc('resume');
 if(previous){drawRoom(previous);startRoomPolling();return {ok:!code||previous.code===code,message:code&&previous.code!==code?'Leave your current lobby first.':''};}
 drawRoom(null);roomMessage('');roomEl('roomForm').elements.nickname.value=sessionStorage.getItem('gladiator-name-'+user.id)||'';
 return {ok:false,message:'Enter your player name to join the shared lobby.'};
}
roomEl('roomForm').onsubmit=e=>{e.preventDefault();runRoom(async()=>{
 const f=e.currentTarget||roomEl('roomForm'),name=f.elements.nickname.value.trim();if(!name)return;
 const next=await roomRpc(pendingCode?'join':'create',{room_code:pendingCode||f.elements.customCode.value||null,player_name:name,public_listing:!pendingCode&&f.elements.listed.checked});
 sessionStorage.setItem('gladiator-name-'+roomUser,name);drawRoom(next);startRoomPolling();
});};
roomEl('roomReady').onclick=()=>runRoom(async()=>drawRoom(await roomRpc('ready',{is_ready:!room.players.find(p=>p.self)?.ready})));
roomEl('roomLeave').onclick=()=>runRoom(async()=>{await roomRpc('leave');clearInterval(pollTimer);drawRoom(null);roomPanel.close();frontPage('home');});
roomEl('roomClose').onclick=()=>roomPanel.close();
roomPanel.addEventListener('cancel',e=>{if(room)e.preventDefault();});
roomPanel.addEventListener('close',()=>{clearInterval(pollTimer);});
const onlineHost=document.querySelector('[data-host-mode="online"]');
onlineHost.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();
 showRoom(null).catch(err=>{if(!roomPanel.open)roomPanel.showModal();roomEl('roomClose').hidden=false;roomMessage(err.message);});
},true);
window.setPapaherbOnlineProvider84({
 async listPublicGames(){
  if(!await currentUser()){const e=new Error('Sign in under Online account to see lobbies.');e.code='LOGIN_REQUIRED';throw e;}
  const {data,error}=await client.rpc('gladiator_public_rooms');if(error)throw error;return data;
 },
 joinGame:showRoom
});

let welcome=false;
el('cloudLink').onclick=()=>run(async()=>{
 const email=el('cloudLogin').elements.email;
 if(!email.reportValidity())return;
 const {error}=await client.auth.signInWithOtp({email:email.value.trim(),options:{shouldCreateUser:false,emailRedirectTo:'https://papaherb.co.uk/'}});
 if(error)throw error;
 status('Check your inbox for your sign-in link.');
});
panel.addEventListener('close',()=>{
 welcome=false;
 el('cloudHeading').textContent='Online account';
 el('cloudClose').textContent='Close';
});
async function showWelcome(){
 welcome=true;
 el('cloudHeading').textContent='Welcome to Papaherb Gladiators';
 el('cloudClose').textContent='Play offline';
 panel.showModal();
 controls();
 try{
  await connect();
  const {data,error}=await client.auth.getSession();
  if(error)throw error;
  if(welcome&&data.session){panel.close();await refresh(data.session);}
 }catch(error){status(error.message);}
 finally{controls();}
}
showWelcome();

window.gladiatorRankings=async function(tab){
 if(!await currentUser())throw Error('Sign in to view online rankings.');
 const players=new Map(), fighters=new Map();
 const pageSize=500;
 for(let offset=0;;offset+=pageSize){
  const {data,error}=await client.rpc('gladiator_rankings',{season:tab==='season'})
    .order('player_key').order('fighter').range(offset,offset+pageSize-1);
  if(error)throw Error('Could not load rankings. Select the tab to try again.');
  for(const record of data){
   const key=record.player_key, id=record.fighter, name=fighterNames[characterIds.indexOf(id)];
   const player=players.get(key)||{key,name:record.nickname,wins:0,fights:0};
   const fighter=fighters.get(id)||{id,name,wins:0,fights:0};
   const wins=Number(record.wins), fights=Number(record.fights);
   player.wins+=wins;player.fights+=fights;
   fighter.wins+=wins;fighter.fights+=fights;
   if(wins&&(!player.fav||wins>player.fav.wins))player.fav={id,name,wins};
   if(wins&&(!fighter.fav||wins>fighter.fav.wins))fighter.fav={id,name:record.nickname,wins};
   players.set(key,player);fighters.set(id,fighter);
  }
  if(data.length<pageSize)break;
 }
 return [...(tab==='characters'?fighters:players).values()];
};
