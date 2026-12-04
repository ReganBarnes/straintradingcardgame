import {installArena} from './live-arena.mjs?v=account-careers-2';
// Development Supabase project. This key is intended for use in the browser.
const projectUrl = 'https://wyvlchgymdgdpgizyedv.supabase.co';
const publishableKey = 'sb_publishable_7z9YaXGbqMbvo-kHRQyUTA_mix4G3M4';

const panel = document.createElement('dialog');
panel.id = 'cloudAccount';
panel.setAttribute('aria-labelledby','cloudHeading');
panel.innerHTML = `<h2 id="cloudHeading">Online account</h2>
<form id="cloudLogin"><label>Email <input name="email" type="email" autocomplete="email" required></label>
<label>Password <input name="password" type="password" autocomplete="current-password" required></label>
<label id="signupName" hidden>Permanent account name <input name="accountName" autocomplete="nickname" minlength="2" maxlength="24"></label>
<label id="signupConfirm" hidden>Confirm password <input name="confirmation" type="password" autocomplete="new-password"></label>
<div class="accountActions"><button value="login">Sign in</button> <button type="button" id="signupMode">Sign up</button><button value="register" hidden>Create account</button><button type="button" id="loginMode" hidden>Back to sign in</button></div>
<button type="button" id="resendSignup" hidden>Resend confirmation email</button>
<button type="button" id="passwordReset">Set or reset my password</button>
<button type="button" id="cloudLink">Email me a sign-in link</button></form>
<section id="cloudSigned" hidden><p id="cloudIdentity"></p><p id="rankedRewards"></p>
<form id="claimName" hidden><label>Permanent account name <input name="accountName" autocomplete="nickname" minlength="2" maxlength="24" required></label><button>Save account name</button></form>
<details id="passwordSettings"><summary>Set or change password</summary>
<form id="passwordForm"><label>New password <input name="newPassword" type="password" autocomplete="new-password" minlength="8" required></label>
<label>Confirm new password <input name="confirmPassword" type="password" autocomplete="new-password" required></label>
<label id="passwordCode" hidden>Email verification code <input name="nonce" inputmode="numeric" autocomplete="one-time-code"></label>
<button type="submit">Save password</button><button type="button" id="resendCode" hidden>Send another code</button></form></details>
<p id="cloudSlot"></p><button id="cloudRetry">Retry account save</button>
<button id="migrateCareer" hidden>Import previous career from this device</button>
<button id="cloudSignOut">Sign out</button></section>
<p role="status" aria-live="polite" id="cloudStatus"></p><button id="cloudClose">Close</button>`;
document.body.append(panel);
const open = document.createElement('button');
open.id='cloudOpen'; open.type='button'; open.textContent='Online account';
document.getElementById('account91').append(open);
const el=id=>panel.querySelector('#'+id);
let client, session, backup, sequence=0, busy=false, loaded=false;
const emailLinkType=new URLSearchParams(location.hash.slice(1)).get('type');
let passwordSetup=emailLinkType==='recovery'||emailLinkType==='magiclink';
let identity=null, registering=false;
const redirectTo='https://papaherb.co.uk/';
function signupMode(on){
 registering=on;
 const f=el('cloudLogin');
 for(const field of ['accountName','confirmation']){
  f.elements[field].required=on;f.elements[field].disabled=!on;
 }
 el('signupName').hidden=el('signupConfirm').hidden=!on;
 f.querySelector('[value=login]').hidden=el('signupMode').hidden=on;
 f.querySelector('[value=register]').hidden=el('loginMode').hidden=!on;
 f.elements.password.autocomplete=on?'new-password':'current-password';
 f.elements.password.minLength=on?8:0;
 el('resendSignup').hidden=true;status('');
}
el('signupMode').onclick=()=>signupMode(true);
el('loginMode').onclick=()=>signupMode(false);
async function lookupName(user){
 const {data,error}=await client.from('gladiator_account_names').select('account_name').eq('player_id',user.id).maybeSingle();
 if(error)throw error;
 return data?.account_name||'';
}
async function claim(user,name){
 const {error}=await client.from('gladiator_account_names').insert({account_name:name.trim()});
 if(error&&error.code!=='23505')throw error;
 const saved=await lookupName(user);
 if(!saved)throw Error('That account name is already taken. Choose another.');
 return saved;
}
function showIdentity(user,name){
 identity=name?{id:user.id,name}:null;window.gladiatorIdentity=identity;
 el('claimName').hidden=!!name;
 el('cloudIdentity').textContent=name?name+' · '+user.email:user.email;
}
function status(text){el('cloudStatus').textContent=text;}
function controls(){
 el('cloudClose').hidden=!loaded;el('cloudClose').disabled=busy;el('cloudSignOut').disabled=busy;el('cloudRetry').disabled=busy||!session;
 el('passwordForm').querySelector('button').disabled=busy||!session;
 for(const b of el('cloudLogin').querySelectorAll('button'))b.disabled=busy||!client;
}
let legacy=null,dirty=false,conflict=false,saving=null,timer=null,lastSaved='';
const saveNotice=document.createElement('button');
saveNotice.hidden=true;saveNotice.type='button';saveNotice.style.cssText='position:fixed;bottom:8px;right:8px;z-index:99999';
saveNotice.onclick=()=>open.click();document.body.append(saveNotice);
function installCareer(portable,name){
 const a=structuredClone(portable.careers.accounts[0]);
 a.displayName=name;a.key=accountKey(name);careerMemory={schema:1,accounts:[a]};
 sessionMemory=validatedCheckpoint(portable.checkpoint,[a])||false;
 if(sessionMemory)for(const w of sessionMemory.W)if(w.accountId===a.id){w.p=name;w.accountName=name;}
 for(const id of ['careerAccount66','p0','saveAccount','profileLookup']){const field=document.getElementById(id);if(field){field.value=name;if(id==='careerAccount66'||id==='p0')field.readOnly=true;}}
 refreshResume();
}
function hydrate(row,name){
 legacy=null;
 try{
  const old=JSON.parse(localStorage.getItem(CAREER_KEY)||'null')?.accounts?.find(a=>accountKey(a.displayName)===accountKey(name));
  if(old){
   old.preferredFighter??=localStorage.getItem('phLastFighter:'+accountKey(name));
   old.friends93??=JSON.parse(localStorage.getItem('phLeaderboardFriends93')||'{}')[accountKey(name)]||[];
   const checkpoint=JSON.parse(localStorage.getItem('phGlory')||'null');
   legacy={careers:{accounts:[old]},checkpoint:checkpoint?.W?.some(w=>w.accountId===old.id)?checkpoint:null};
  }
 }catch{}
 if(row)validatePortable(JSON.stringify(row.portable));
 const portable=row?.portable||legacy||{careers:{accounts:[{id:identity.id,displayName:name,characters:{}}]}};
 installCareer(portable,name);
 backup=row;loaded=true;conflict=false;
 if(!row&&legacy)careerAccount(name).deviceImported=true;
 el('migrateCareer').hidden=!row||!legacy||!!careerAccount(name).deviceImported;
 lastSaved=row?JSON.stringify(snapshot()):'';dirty=!row;
 el('cloudSlot').textContent='Progress saves automatically to '+name+'.';
}
function snapshot(){
 const a=careerAccount(identity.name);
 return {format:'Papaherb Gladiators local career',schema:1,accountName:identity.name,careers:{schema:1,accounts:[a]},checkpoint:validatedCheckpoint(readCheckpoint(),[a])};
}
function queueSave(){
 if(!loaded)return;dirty=true;clearTimeout(timer);
 if(!conflict)timer=setTimeout(()=>flushSave().catch(()=>{}),200);
}
window.gladiatorQueueAccountSave=queueSave;
async function flushSave(){
 clearTimeout(timer);if(!loaded)return;
 if(saving)return saving;
 if(conflict)throw Error('A newer account save exists. Open Online account to reload it.');
 const owner=session.user.id;
 saving=(async()=>{
  while(dirty&&loaded&&session.user.id===owner){
   dirty=false;
   const portable=structuredClone(snapshot()),raw=JSON.stringify(portable);
   if(raw===lastSaved)continue;
   const table=client.from('gladiator_cloud_saves');
   const query=backup?table.update({portable}).eq('owner_id',owner).eq('revision',backup.revision):table.insert({portable,});
   const {data,error}=await query.select('revision,updated_at').maybeSingle();
   if(!loaded||session.user.id!==owner)return;
   conflict=error?.code==='23505'||(!data&&!error);
   if(conflict)throw Error('Another device saved newer progress. Open Online account to reload it.');
   if(error)throw error;
   backup=data;lastSaved=raw;saveNotice.hidden=true;
   el('cloudSlot').textContent='Saved to '+identity.name+' at '+new Date(data.updated_at).toLocaleTimeString()+'.';
  }
 })().catch(error=>{
  dirty=true;saveNotice.hidden=false;saveNotice.textContent=conflict?'Account save conflict':'Account save pending';
  el('cloudSlot').textContent=error.message;
  if(!conflict)timer=setTimeout(()=>flushSave().catch(()=>{}),5000);
  throw error;
 }).finally(()=>{saving=null;});
 return saving;
}
window.addEventListener('online',()=>flushSave().catch(()=>{}));
document.addEventListener('visibilitychange',()=>{if(document.hidden)flushSave().catch(()=>{});});
window.addEventListener('beforeunload',e=>{if(dirty||saving){e.preventDefault();e.returnValue='';}});
let rewardOwner=null,rewardTotals={};
function applyOnlineCredit(account){
 if(!rewardOwner||accountKey(account.displayName)!==accountKey(rewardOwner.name))return;
 for(const [fighter,total] of Object.entries(rewardTotals)){
  if(!characterIds.includes(fighter)||!Number.isSafeInteger(total)||total<=0)continue;
  const w=account.characters[fighter]??=careerSnapshot(Object.assign(make(0,account.displayName),{characterId:fighter}));
  const delta=total-(w.arenaCredit||0);if(delta<=0)continue;
  w.arenaCredit=total;w.xp+=delta;w.gold+=delta;
  while(w.xp>=w.level*(w.level+1)*25){w.level++;w.points++;}
 }
}
window.gladiatorApplyOnlineCredit=applyOnlineCredit;
async function syncPayouts(){
 const who=identity;if(!who||!client)return;
 const {data,error}=await client.rpc('gladiator_battle_rewards');if(error||identity?.id!==who.id||!data)return;
 rewardOwner=who;rewardTotals=data.fighters||{};
 if(Object.values(rewardTotals).some(n=>n>0)){careerAccount(who.name,true);writeCareers(loadCareers());}
 el('rankedRewards').textContent='Online battles: '+data.matches+' · '+data.xp+' XP · '+data.gold+' gold';
}
window.gladiatorSyncPayouts=()=>syncPayouts().catch(()=>{});
async function refresh(next){
 if(loaded&&next?.user.id===session?.user.id)return;
 const version=++sequence;session=next;backup=null;loaded=false;
 el('cloudSigned').hidden=!next;el('cloudLogin').hidden=!!next;
 el('cloudIdentity').textContent=next?.user.email||'';
 el('rankedRewards').textContent='';
 el('cloudSlot').textContent='';status('');controls();
 if(!next||identity?.id!==next.user.id){identity=null;rewardOwner=null;rewardTotals={};window.gladiatorIdentity=null;}
 el('claimName').hidden=true;
 if(!next){el('passwordForm').reset();el('passwordSettings').open=false;return;}
 let name=await lookupName(next.user),nameMessage='';
 if(!name&&next.user.user_metadata?.signup_name){
  try{name=await claim(next.user,next.user.user_metadata.signup_name);}catch(e){nameMessage=e.message;}
 }
 if(version!==sequence)return;
 showIdentity(next.user,name);
 if(!name){status(nameMessage||'Choose your permanent online account name.');return;}
 const {data,error}=await client.from('gladiator_cloud_saves').select('revision,updated_at,portable').eq('owner_id',next.user.id).maybeSingle();
 if(version!==sequence)return;
 if(error)throw Error('Your account save could not load. Choose Retry account save.');
 hydrate(data,name);await flushSave();await syncPayouts();controls();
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
  if(event==='PASSWORD_RECOVERY')passwordSetup=true;
  if(event==='INITIAL_SESSION'||event==='TOKEN_REFRESHED')return;
  if(roomUser&&roomUser!==next?.user.id){
   clearInterval(pollTimer);roomUser=null;drawRoom(null);roomPanel.close();
  }
  if(!busy&&!welcome&&next?.user.id!==session?.user.id){loaded=false;location.reload();}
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
panel.addEventListener('close',()=>{signupMode(false);el('cloudLogin').reset();resetCode();el('passwordForm').reset();el('passwordSettings').open=false;});
el('cloudLogin').onsubmit=e=>{e.preventDefault();const register=registering;run(async()=>{
 const form=el('cloudLogin'), details={email:form.elements.email.value.trim(),password:form.elements.password.value};
 if(register&&(details.password!==form.elements.confirmation.value||form.elements.accountName.value.trim().length<2))throw Error('Enter an account name of at least two characters and make sure both passwords match.');
 const {data,error}=register?await client.auth.signUp({...details,options:{emailRedirectTo:redirectTo,data:{signup_name:form.elements.accountName.value.trim()}}}):await client.auth.signInWithPassword(details);
 if(error){if(error.code==='email_not_confirmed')el('resendSignup').hidden=false;if(!register&&error.code==='invalid_credentials')throw Error('Email or password was incorrect. Choose “Set or reset my password” if you need a password.');throw error;}form.elements.password.value='';
 if(data.session){await refresh(data.session);if(welcome&&loaded){panel.close();await resumeSharedBattle();}}
 else {signupMode(false);el('resendSignup').hidden=false;status('Check your inbox to confirm a new account once. If you already registered, use Sign in or Set or reset my password.');}
});};
el('resendSignup').onclick=()=>run(async()=>{
 const field=el('cloudLogin').elements.email;if(!field.reportValidity())return;
 const {error}=await client.auth.resend({type:'signup',email:field.value.trim(),options:{emailRedirectTo:redirectTo}});
 if(error)throw error;status('Confirmation requested. Check your inbox and spam folder.');
});
el('claimName').onsubmit=e=>{e.preventDefault();run(async()=>{
 const user=session.user,name=await claim(user,el('claimName').elements.accountName.value);
 await refresh(session);status('Account name saved.');
 if(welcome&&loaded&&!passwordSetup){panel.close();await resumeSharedBattle();}
});};
el('cloudSignOut').onclick=()=>run(async()=>{await flushSave();const {error}=await client.auth.signOut({scope:'local'});if(error)throw error;loaded=false;location.reload();});
el('cloudRetry').onclick=()=>run(async()=>{if(conflict){if(confirm('Load the newer account save and discard this tab’s unsaved changes?')){dirty=false;location.reload();}return;}if(loaded)await flushSave();else await refresh(session);});
el('migrateCareer').onclick=()=>run(async()=>{if(!legacy||!confirm('Replace the online career with the previous career for this account on this device?'))return;await flushSave();installCareer(legacy,identity.name);legacy=null;careerAccount(identity.name).deviceImported=true;el('migrateCareer').hidden=true;queueSave();await flushSave();location.reload();});
panel.addEventListener('cancel',e=>{if(!loaded)e.preventDefault();});
// The existing Host and Join screens share the same authenticated development lobby.
const roomPanel=document.createElement('dialog');
roomPanel.id='cloudRoom';roomPanel.setAttribute('aria-labelledby','roomHeading');
roomPanel.innerHTML=`<h2 id="roomHeading">Online lobby</h2>
<form id="roomForm"><label>Player name <input name="nickname" readonly></label>
<label id="hostCodeChoice">Room code (optional)<input name="customCode" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" placeholder="6 digits, or leave blank"></label>
<label id="publicChoice"><input type="checkbox" name="listed"> Show in public games</label>
<button id="roomSubmit">Host game</button></form>
<section id="roomRoster" hidden><p id="roomCode"></p><ul id="roomPlayers"></ul>
<label>Gladiator <select id="battlePick" disabled></select></label>
<button id="roomReady">Ready</button> <button id="startShared" hidden>Start shared battle</button>
<button id="roomLeave">Leave lobby</button></section>
<p role="status" id="roomNotice"></p><p role="alert" id="roomError" hidden></p><button id="roomClose">Back</button>`;
document.body.append(roomPanel);
const roomEl=id=>roomPanel.querySelector('#'+id);
let room=null, pendingCode=null, pollTimer, roomBusy=false, roomUser=null;
let roomVersion=0,pollPending=false;
function roomMessage(msg){roomEl('roomNotice').textContent=msg;}
function drawRoom(next){
 roomEl('hostCodeChoice').hidden=!!pendingCode;
 roomEl('roomForm').elements.customCode.disabled=!!pendingCode;
 room=next;roomEl('roomForm').hidden=!!room;roomEl('roomRoster').hidden=!room;roomEl('roomClose').hidden=!!room;
 roomEl('publicChoice').hidden=!!pendingCode;roomEl('roomSubmit').textContent=pendingCode?'Join game':'Host game';
 if(!room)return;
 roomEl('roomCode').textContent='Lobby '+room.code+' · '+room.players.length+'/2';
 roomEl('roomPlayers').replaceChildren(...room.players.map(p=>{
  const row=document.createElement('li'),name=document.createElement('strong'),state=document.createElement('span');
  name.textContent=p.name+(p.host?' (host)':'');state.textContent=p.ready?'Ready':'Choosing';
  row.dataset.ready=String(p.ready);row.append(name,document.createTextNode(' · '),state);return row;
 }));
 roomEl('roomReady').textContent=room.players.find(p=>p.self)?.ready?'Cancel ready':'Ready';
 if(!battleInfo)roomMessage('Checking gladiator selection...');
}
async function roomRpc(action,extra={}){
 const {data,error}=await client.rpc('gladiator_lobby',{action,room_code:room?.code||pendingCode,...extra});
 if(error)throw Error(error.message);return data;
}
async function runRoom(fn){
 if(roomBusy)return;roomBusy=true;roomVersion++;
 roomEl('roomError').hidden=true;
 roomEl('battlePick').disabled=true;
 const buttons=['roomReady','roomLeave','roomSubmit','startShared'].map(roomEl);
 for(const button of buttons)button.disabled=true;
 try{await fn();}catch(e){
  if(e.message==='Lobby closed or expired'){clearInterval(pollTimer);drawRoom(null);}
  roomEl('roomError').textContent=e.message;roomEl('roomError').hidden=false;
 }finally{roomBusy=false;for(const button of buttons)button.disabled=false;if(room&&battleInfo)updateBattleControls();}
}
async function pollRoom(){
 if(pollPending||roomBusy||!room||!roomPanel.open||document.hidden)return;
 const version=roomVersion,code=room.code;
 const current=()=>version===roomVersion&&room?.code===code&&roomPanel.open;
 pollPending=true;
 try{
  const next=await roomRpc('poll');
  if(!current())return;
  await syncBattle(null,version,next);
 }catch(e){
  if(!current())return;
  if(e.message==='Lobby closed or expired'){clearInterval(pollTimer);drawRoom(null);}
  roomMessage(e.message);
 }finally{pollPending=false;}
}
function startRoomPolling(){
 clearInterval(pollTimer);
 battleInfo=null;
 roomEl('battlePick').disabled=true;
 roomEl('roomReady').disabled=true;
 syncBattle().catch(e=>roomMessage(e.message));
 pollTimer=setInterval(pollRoom,2500);
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)pollRoom();});
async function currentUser(){
 await connect();const {data,error}=await client.auth.getSession();if(error)throw error;return data.session?.user;
}
async function showRoom(code){
 const user=await currentUser();
 if(!user){open.click();return {ok:false,message:'Sign in under Online account, then try again.'};}
 const accountName=await lookupName(user);
 if(!accountName){open.click();return {ok:false,message:'Choose your permanent account name in Online account first.'};}
 pendingCode=code;roomUser=user.id;roomVersion++;roomEl('roomError').hidden=true;drawRoom(null);roomMessage('Checking your lobby...');
 roomEl('roomForm').hidden=true;roomPanel.showModal();
 const previous=await roomRpc('resume');
 if(previous){drawRoom(previous);startRoomPolling();return {ok:!code||previous.code===code,message:code&&previous.code!==code?'Leave your current lobby first.':''};}
 drawRoom(null);roomMessage('');roomEl('roomForm').elements.nickname.value=accountName;
 return {ok:false,message:'Confirm to enter the shared lobby.'};
}
roomEl('roomForm').onsubmit=e=>{e.preventDefault();runRoom(async()=>{
 const f=e.currentTarget||roomEl('roomForm'),name=f.elements.nickname.value.trim();if(!name)return;
 const next=await roomRpc(pendingCode?'join':'create',{room_code:pendingCode||f.elements.customCode.value||null,player_name:name,public_listing:!pendingCode&&f.elements.listed.checked});
 drawRoom(next);startRoomPolling();
});};
roomEl('roomReady').onclick=()=>runRoom(async()=>{drawRoom(await roomRpc('ready',{is_ready:!room.players.find(p=>p.self)?.ready}));await syncBattle();});
roomEl('roomLeave').onclick=()=>runRoom(async()=>{await roomRpc('leave');clearInterval(pollTimer);drawRoom(null);roomPanel.close();frontPage('home');});
roomEl('roomClose').onclick=()=>roomPanel.close();
roomPanel.addEventListener('cancel',e=>{if(room)e.preventDefault();});
roomPanel.addEventListener('close',()=>{clearInterval(pollTimer);});
const liveArena=installArena(async()=>{await connect();const {data,error}=await client.auth.getSession();if(error)throw error;return data.session;},()=>open.click());
const onlineHost=document.querySelector('[data-host-mode="online"]');
onlineHost.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();
 (liveArena?liveArena.setup(null):showRoom(null)).catch(err=>{if(!roomPanel.open)roomPanel.showModal();roomEl('roomClose').hidden=false;roomMessage(err.message);});
},true);
window.setPapaherbOnlineProvider84({
 async listPublicGames(){
  if(!await currentUser()){const e=new Error('Sign in under Online account to see lobbies.');e.code='LOGIN_REQUIRED';throw e;}
  const {data,error}=await client.rpc('gladiator_public_rooms');if(error)throw error;if(!liveArena)return data;
  try{return [...await liveArena.list(),...data];}catch(error){if(data?.length)return data;throw error;}
 },
 joinGame:async code=>(liveArena&&await liveArena.setup(code))||showRoom(code)
});

let welcome=false;
el('passwordReset').onclick=()=>run(async()=>{
 const email=el('cloudLogin').elements.email;
 if(!email.reportValidity())return;
 const {error}=await client.auth.resetPasswordForEmail(email.value.trim(),{redirectTo:'https://papaherb.co.uk/'});
 if(error)throw error;
 status('If this email has an account, open the password setup link in your inbox and choose a new password.');
});
function resetCode(){el('passwordCode').hidden=el('resendCode').hidden=true;el('passwordForm').elements.nonce.required=false;el('passwordForm').elements.nonce.value='';}
async function sendPasswordCode(){
 const {error}=await client.auth.reauthenticate();if(error)throw error;
 el('passwordCode').hidden=el('resendCode').hidden=false;
 const input=el('passwordForm').elements.nonce;input.required=true;input.value='';input.focus();
 status('Enter the verification code emailed to you, then choose Save password.');
}
el('resendCode').onclick=()=>run(sendPasswordCode);
el('passwordForm').onsubmit=e=>{e.preventDefault();run(async()=>{
 const form=el('passwordForm');
 if(form.elements.newPassword.value!==form.elements.confirmPassword.value)throw Error('The two passwords must match.');
 const nonce=form.elements.nonce.value.trim();
 const {error}=await client.auth.updateUser({password:form.elements.newPassword.value,...(nonce?{nonce}:{})});
 if(error?.code==='reauthentication_needed'){await sendPasswordCode();return;}
 if(error)throw error;
 passwordSetup=false;resetCode();form.reset();el('passwordSettings').open=false;
 status('Password saved. Next time, enter your email and password and choose Sign in.');
});};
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
 el('cloudHeading').textContent='Sign in or sign up';
 el('cloudClose').textContent='Continue to game';
 panel.showModal();
 controls();
 try{
  await connect();
  const {data,error}=await client.auth.getSession();
  if(error)throw error;
  if(welcome&&data.session){
   if(passwordSetup){
    await refresh(data.session);el('cloudHeading').textContent='Set your password';el('cloudClose').textContent='Continue to game';
    el('passwordSettings').open=true;el('passwordForm').elements.newPassword.focus();
    status('Choose a password to use for future sign-ins.');
   }else{await refresh(data.session);if(loaded){panel.close();await resumeSharedBattle();}}
  }
 }catch(error){status(error.message);}
 finally{controls();}
}
let battleInfo=null,watching=null,launching=false;
const battlePick=roomEl('battlePick');
battlePick.replaceChildren(new Option('Choose a gladiator',''),...characterIds.map((id,i)=>new Option(fighterNames[i],id)));
function updateBattleControls(){
 const mine=battleInfo.players.find(p=>p.self), other=battleInfo.players.find(p=>!p.self);
 if(!mine)return;
 battlePick.value=mine.pick||'';
 for(const opt of battlePick.options)opt.disabled=!!opt.value&&other?.pick===opt.value;
 battlePick.disabled=roomBusy||mine.ready||!battleInfo.canPick;
 roomEl('roomReady').disabled=roomBusy||(!mine.ready&&!mine.pick);
 roomEl('startShared').hidden=!room.players.find(p=>p.self)?.host;
 roomEl('startShared').disabled=roomBusy||!(mine.ready&&other?.ready&&mine.pick&&other?.pick);
}
async function syncBattle(pick=null,version=roomVersion,roster=null){
 const code=room?.code;if(!code||watching)return;
 const {data,error}=await client.rpc('gladiator_battle_room',{code_in:code,pick_in:pick});
 if(room?.code!==code||roomVersion!==version||!roomPanel.open)return;
 if(error)throw error;
 if(roster)drawRoom(roster);
 battleInfo=data;updateBattleControls();
 if(data.match){await watchBattle(data.match);return;}
 const mine=data.players.find(p=>p.self);
 roomMessage(data.players.length<2?'Waiting for a second player.':!data.canPick?'The other player picks first.':!mine.pick?'Choose your gladiator.':!mine.ready?'Ready up when you are happy with your pick.':data.players.every(p=>p.ready)?'Both players are ready. The host can start the battle.':'Waiting for the other player.');
}
battlePick.onchange=()=>runRoom(()=>syncBattle(battlePick.value));
roomEl('startShared').onclick=()=>runRoom(async()=>{
 roomMessage('Preparing the shared battle...');
 const {data,error}=await client.functions.invoke('shared-battle',{body:{code:room.code}});
 if(error){const details=await error.context?.json?.().catch(()=>null);throw Error(details?.error||error.message);}
 await watchBattle(data.match);
});
async function resumeSharedBattle(){
 if(liveArena&&await liveArena.resume())return;
 const {data,error}=await client.rpc('gladiator_watch_battle');
 if(!error&&data?.id)await watchBattle(data.id);
}
async function watchBattle(id){
 if(watching===id||launching)return;
 launching=true;
 try{
  const sent=performance.now();
  const {data,error}=await client.rpc('gladiator_watch_battle',{id_in:id});
  const received=performance.now();
  if(error||!data)throw Error('Could not load your battle. Reopen the lobby to retry.');
  const {playSharedBattle}=await import('./shared-view.mjs?v=account-careers-2');
  await playSharedBattle(data,(sent+received)/2,async()=>{
   const {error}=await client.rpc('gladiator_exit_battle',{id_in:id});if(error)throw error;
  });
  watching=id;roomPanel.close();panel.close();
 }finally{launching=false;}
}
signupMode(false);showWelcome();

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
   players.set(key,player);if(name)fighters.set(id,fighter);
  }
  if(data.length<pageSize)break;
 }
 return [...(tab==='characters'?fighters:players).values()];
};

window.gladiatorCosmeticRequest=async(action,item)=>{
 if(!client||!session||!identity)throw Error('Sign in to load account rewards.');
 const {data,error}=await client.rpc('gladiator_cosmetics',{action_in:action,item_in:item});
 if(error)throw Error(error.message);return data;
};
