import { simulate } from './engine.mjs';

const url=Deno.env.get('SUPABASE_URL')!;
const admin=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization, apikey, content-type, x-client-info','Content-Type':'application/json'};
const reply=(value:unknown,status=200)=>new Response(JSON.stringify(value),{status,headers});
async function rpc(name:string,body:unknown){
 const response=await fetch(url+'/rest/v1/rpc/'+name,{method:'POST',headers:{apikey:admin,Authorization:'Bearer '+admin,'Content-Type':'application/json'},body:JSON.stringify(body)});
 if(!response.ok){const err=await response.json();throw Error(err.message||'Could not prepare battle');}
 const raw=await response.text();return raw?JSON.parse(raw):null;
}
Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response(null,{headers});
 if(req.method!=='POST')return reply({error:'POST required'},405);
 const authorization=req.headers.get('Authorization')||'';
 if(!authorization.startsWith('Bearer '))return reply({error:'Sign in first'},401);
 const identity=await fetch(url+'/auth/v1/user',{headers:{Authorization:authorization,apikey:Deno.env.get('SUPABASE_ANON_KEY')!}});
 if(!identity.ok)return reply({error:'Sign in first'},401);
 const {id}=await identity.json();
 try{
  const {code}=await req.json();
  if(typeof code!=='string'||!/^\d{6}$/.test(code))return reply({error:'Invalid room code'},400);
  const match=await rpc('gladiator_prepare_battle',{code_in:code,host_in:id});
  if(match.claim){
   const replay=simulate(match.picks);
   const packed=new Blob([JSON.stringify(replay)]).stream().pipeThrough(new CompressionStream('gzip'));
   const bytes=new Uint8Array(await new Response(packed).arrayBuffer());
   let binary='';
   for(let start=0;start<bytes.length;start+=8192)binary+=String.fromCharCode(...bytes.subarray(start,start+8192));
   await rpc('gladiator_publish_battle',{id_in:match.match,claim_in:match.claim,winner_in:replay.winner,duration_in:replay.duration,replay_in:btoa(binary)});
  }
  return reply({match:match.match});
 }catch(error){return reply({error:error instanceof Error?error.message:'Could not start battle'},400);}
});
