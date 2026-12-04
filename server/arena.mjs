import http from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {createHash,randomInt,randomUUID} from 'node:crypto';
import {createRequire} from 'node:module';
import {simulate} from '../supabase/functions/shared-battle/engine.mjs';
const require=createRequire(import.meta.url);
const WebSocketServer=process.env.ARENA_PREVIEW==='1'?require('playwright-core/lib/utilsBundle').wsServer:require('ws').WebSocketServer;
const project='https://wyvlchgymdgdpgizyedv.supabase.co';
const apikey='sb_publishable_7z9YaXGbqMbvo-kHRQyUTA_mix4G3M4';
const fighters=['papa-herb','shroomette','ganjalf','greenbeard','budette','lady-haze','purple-haze','alfredo-hemp'];
const arenas=['mushroom','inferno','frozen','forest','underground','sky','forgotten','royal'];
const rooms=new Map(), memberships=new Map(), sockets=new Map();
const server=http.createServer((req,res)=>{
 if(req.url==='/health'){
  const key=process.env.GLADIATOR_SCORE_KEY;
  res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});
  res.end(JSON.stringify({service:'gladiators-arena',scoreKeyFingerprint:key?createHash('sha256').update(key).digest('hex'):null}));return;
 }
 res.writeHead(200,{'Content-Type':'text/plain'});res.end('Gladiators arena');
});
const wss=new WebSocketServer({server,maxPayload:8192});
const send=(ws,msg)=>{if(ws?.readyState===1&&ws.bufferedAmount<256000)ws.send(JSON.stringify(msg));};
const broadcast=(r,msg)=>r.players.forEach(p=>send(sockets.get(p.id),msg));
function state(r){
 return {beast:r.beast,beasts:r.beasts||[],code:r.code,host:r.host,capacity:r.capacity,listed:r.listed,style:r.style,arena:r.arena,rounds:r.rounds,round:r.round,phase:r.phase,career:r.career,winner:r.winner??null,rewards:r.rewards||null,
  players:r.players.map(({id,name,pick,ready,wins,build})=>({id,name,pick,ready,wins,build}))};
}
const roster=r=>broadcast(r,{type:'room',room:state(r)});
function settings(m){
 const capacity=Number(m.capacity),rounds=Number(m.rounds);
 if(!Number.isInteger(capacity)||capacity<2||capacity>8||![1,3,5,10,20,0].includes(rounds)||!['sim','manual'].includes(m.style)||!arenas.includes(m.arena))throw Error('Invalid arena settings.');
 return {capacity,rounds,style:m.style,arena:m.arena};
}
async function verify(jwt){
 if(typeof jwt!=='string'||jwt.length>6500)throw Error('Sign in to play.');
 const headers={apikey,Authorization:'Bearer '+jwt};
 const auth=await fetch(project+'/auth/v1/user',{headers});
 if(!auth.ok)throw Error('Sign in to play.');
 const {id}=await auth.json();
 const profile=await fetch(project+'/rest/v1/gladiator_account_names?select=account_name&player_id=eq.'+encodeURIComponent(id),{headers});
 if(!profile.ok)throw Error('Account lookup failed.');
 const name=(await profile.json())[0]?.account_name;
 if(!name)throw Error('Choose a permanent name in Online account first.');
 return {id,name};
}
function closeRoom(r,message){
 clearInterval(r.timer);rooms.delete(r.code);
 for(const p of r.players){memberships.delete(p.id);send(sockets.get(p.id),{type:'left',message});}
}
function leave(r,u){
 if(r.phase==='battle')throw Error('Finish the current battle before leaving.');
 if(u.id===r.host){closeRoom(r,'The host closed the lobby.');return;}
 memberships.delete(u.id);r.players=r.players.filter(p=>p.id!==u.id);send(sockets.get(u.id),{type:'left'});roster(r);
}
function careerBuild(record){
 if(!record||typeof record!=='object')return null;
 const whole=(v,min,max)=>Number.isFinite(v)?Math.min(max,Math.max(min,Math.floor(v))):min;
 const strings=(v,n)=>Array.isArray(v)?v.slice(0,n).filter(s=>typeof s==='string'&&s.length<=80):[];
 return {level:whole(record.level,1,10000),s:Array.from({length:7},(_,i)=>whole(record.s?.[i],1,10)),
  weaponSlotsV2:whole(record.weaponSlotsV2,0,1),sw:whole(record.sw,0,14),rw:whole(record.rw??record.sw,0,14),sh:whole(record.sh,0,13),signature:whole(record.signature,0,1),
  relics:whole(record.relics,0,3),armourOwned:whole(record.armourOwned,0,1023),armourEquipped:whole(record.armourEquipped,0,1023),skills:strings(record.skills,30),loadout:strings(record.loadout,8)};
}
function add(r,u,pick,build){
 if(memberships.has(u.id))throw Error('Leave your current lobby first.');
 if(!fighters.includes(pick))throw Error('That fighter is unavailable. Choose another.');
 if(r.phase!=='lobby'||r.players.length>=r.capacity)throw Error('This lobby is full or already fighting.');
 r.players.push({...u,pick,build:r.career?careerBuild(build):null,ready:false,wins:0});memberships.set(u.id,r);roster(r);
}
function start(r){
 const engine=simulate(r.players.map(p=>p.pick),{beast:r.beast,wave:r.round+1,style:r.style,builds:r.career?r.players.map(p=>p.build):null});
 r.beasts=engine.beastRoster();r.engine=engine;r.rewards=null;r.round++;r.phase='battle';r.winner=null;r.frame=null;r.updated=Date.now();r.startTime=Date.now()+1500;
 roster(r);r.timer=setInterval(()=>{
  if(Date.now()<r.startTime)return;
  if(r.players.every(p=>!sockets.has(p.id))){
   r.emptySince||=Date.now();if(Date.now()-r.emptySince>30000)closeRoom(r,'The abandoned battle expired.');return;
  }
  r.emptySince=0;
  try{
   if(r.style==='manual')r.players.forEach((p,i)=>{
    if(p.lastInput&&Date.now()-p.lastInput>1200){engine.input(i,[],null);p.lastInput=0;}
   });
   const result=engine.advance();if(r.beast&&result.frame.length>r.players.length+r.beasts.length){r.beasts=engine.beastRoster();roster(r);}r.frame=result.frame;broadcast(r,{type:'frame',frame:r.frame,fx:result.fx});
   if(result.winner===null)return;
   clearInterval(r.timer);r.engine=null;r.phase='result';r.winner=result.winner;if(r.winner>=0){if(r.beast)r.players.forEach(p=>p.wins++);else r.players[r.winner].wins++;}
   r.updated=Date.now();for(const p of r.players)p.ready=false;
   r.rewards=result.eliminations.map((kills,i)=>r.beast?10:kills*25+(i===r.winner?50:0));
   record(r,result.eliminations);roster(r);
  }catch(err){console.error('Simulation:',err.message);closeRoom(r,'Battle interrupted. Please create another lobby.');}
 },50);
}
const outbox=new DatabaseSync(process.env.GLADIATOR_SCORE_DB||'arena-results.sqlite');
outbox.exec('create table if not exists pending(id text primary key, result text not null)');
let flushing=false;
function record(r,eliminations){
 const id=randomUUID();
 outbox.prepare('insert into pending values(?,?)').run(id,JSON.stringify({match_in:id,players_in:r.players.map(p=>p.id),picks_in:r.players.map(p=>p.pick),winner_in:r.winner,eliminations_in:eliminations,mode_in:r.beast?'beast':r.career&&!r.listed?'career':'ranked'}));
 flush().catch(err=>console.error('Reward recording:',err.message));
}
async function flush(){
 if(flushing||!process.env.GLADIATOR_SCORE_KEY)return;
 flushing=true;
 try{
  for(const row of outbox.prepare('select * from pending order by rowid limit 30').all()){
   const payload=JSON.parse(row.result);
   const res=await fetch(project+'/rest/v1/rpc/'+(payload.mode_in?'gladiator_round_result':'gladiator_live_result'),{method:'POST',headers:{apikey,'Content-Type':'application/json'},body:JSON.stringify({...payload,key_in:process.env.GLADIATOR_SCORE_KEY}),signal:AbortSignal.timeout(10000)});
   if(!res.ok)throw Error('Score service returned '+res.status);
   outbox.prepare('delete from pending where id=?').run(row.id);
   for(const id of payload.players_in)send(sockets.get(id),{type:'rewardsSaved'});
  }
 }finally{flushing=false;}
}
setInterval(()=>flush().catch(e=>console.error(e.message)),15000).unref();
function handle(ws,u,m){
 const r=memberships.get(u.id);
 if(m.type==='list'){send(ws,{type:'list',request:m.request,games:[...rooms.values()].filter(v=>v.listed&&v.phase==='lobby').map(v=>({code:v.code,host:v.players[0].name,mode:v.beast?'Co-op Beast Battle':(v.style==='manual'?'Manual Battle':'Sim Battle')+(v.career?' · Career':' · Ranked'),players:v.players.length,capacity:v.capacity}))});return;}
 if(m.type==='inspect'){const v=rooms.get(m.code);send(ws,{type:'inspect',request:m.request,room:v?{capacity:v.capacity,rounds:v.rounds,arena:v.arena,style:v.style,career:v.career,beast:v.beast,taken:[]}:null});return;}
 if(m.type==='create'){
  if(r)throw Error('Leave your current lobby first.');
  let code=m.code;if(!code){do{code=String(randomInt(100000,1000000));}while(rooms.has(code));}
  if(!/^\d{6}$/.test(code)||rooms.has(code))throw Error('Choose an unused six-digit code.');
  const v={...settings(m),...(m.beast?{capacity:8,rounds:0}:{}),beast:m.beast===true,career:m.beast===true||m.career===true,code,host:u.id,listed:!!m.listed,players:[],phase:'lobby',round:0,updated:Date.now()};
  add(v,u,m.pick,m.build);rooms.set(code,v);return;
 }
 if(m.type==='join'){const v=rooms.get(m.code);if(!v)throw Error('Lobby code not found.');add(v,u,m.pick,m.build);return;}
 if(!r)throw Error('Join a lobby first.');
 const p=r.players.find(p=>p.id===u.id);r.updated=Date.now();
 if(m.type==='leave')return leave(r,u);
 if(m.type==='input'){
  if(r.phase==='battle'&&r.style==='manual'&&Date.now()>=r.startTime){
   const dirs=Array.isArray(m.dirs)?m.dirs.filter(d=>['w','a','s','d'].includes(d)).slice(0,4):[];
   p.lastInput=Date.now();r.engine.input(r.players.indexOf(p),dirs,m.action);
  }return;
 }
 if(m.type==='next'&&r.phase==='result'&&r.host===u.id&&(!r.beast||r.winner===0)&&(!r.rounds||r.round<r.rounds)){
  if(r.beast){start(r);return;}
  r.phase='lobby';r.frame=null;r.winner=null;roster(r);return;
 }
 if(r.phase!=='lobby')throw Error('The round is already underway.');
 if(m.type==='pick'){
  if(p.ready)throw Error('Cancel ready before changing fighter.');
  if(!fighters.includes(m.pick))throw Error('That fighter is taken.');
  p.pick=m.pick;p.build=r.career?careerBuild(m.build):null;roster(r);
 }else if(m.type==='ready'){p.ready=!p.ready;roster(r);}
 else if(m.type==='start'&&r.host===u.id){
  if(r.players.length<(r.beast?1:2)||r.players.some(p=>(p.id!==r.host&&!p.ready)||!sockets.has(p.id)))throw Error('Joined guests must be ready. Arena duels need at least two players.');
  start(r);
 }
 else if(m.type==='settings'&&r.host===u.id){
  const next=settings(m);if(next.capacity<r.players.length)throw Error('Players already occupy those slots.');
  Object.assign(r,next);for(const seat of r.players)seat.ready=false;roster(r);
 }else throw Error('Action unavailable.');
}
wss.on('connection',ws=>{
 let u,authenticating=false,epoch=Date.now(),messages=0;
 const deadline=setTimeout(()=>{if(!u)ws.close(1008);},12000);
 ws.on('error',()=>{});ws.on('message',async raw=>{
  let m;try{
   if(Date.now()-epoch>1000){epoch=Date.now();messages=0;}if(++messages>75){ws.close(1008);return;}
   m=JSON.parse(raw);
   if(!u){
    if(authenticating||m.type!=='auth')return;authenticating=true;
    u=await verify(m.token);if(ws.readyState!==1)return;
    clearTimeout(deadline);const old=sockets.get(u.id);sockets.set(u.id,ws);old?.close(4001);
    const r=memberships.get(u.id);send(ws,{type:'authenticated',id:u.id,room:r?state(r):null});return;
   }
   if(sockets.get(u.id)!==ws)return;handle(ws,u,m);if(m.request&&!['list','inspect'].includes(m.type))send(ws,{type:'ack',request:m.request});
  }catch(e){send(ws,{type:'error',request:m?.request,message:e.message});if(!u)ws.close(1008);}
 });
 ws.on('close',()=>{clearTimeout(deadline);if(!u||sockets.get(u.id)!==ws)return;sockets.delete(u.id);
 const r=memberships.get(u.id);if(r){const i=r.players.findIndex(p=>p.id===u.id);if(r.phase==='lobby'){r.players[i].ready=false;roster(r);}else r.engine?.input(i,[],null);}});
});
setInterval(()=>{for(const r of rooms.values())if(r.phase!=='battle'&&!r.players.some(p=>sockets.has(p.id))&&Date.now()-r.updated>300000)closeRoom(r,'Lobby expired.');},30000).unref();
server.listen(Number(process.env.PORT||8850),process.env.ARENA_PREVIEW==='1'?'127.0.0.1':'0.0.0.0');
