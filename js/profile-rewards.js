/* Achievement cosmetics for the account page. IDs 0–9 are portraits, 10–19 are borders. */
window.gladiatorProfileRewards=(()=>{
 const names=['Sunrise Centurion','Ember Shroomette','Stormcaller Ganjalf','Briar GreenBeard','Jade Fist Budette','Rose Duelist','Nightshade Stalker','Tuskguard Alfredo','Frostcap Oracle','Laurel Champion','Victors’ Laurel','Molten Ruby','Moonstone','Forest Antlers','Stormglass','Jade Lotus','Rose Thorns','Ravenwing','Mammoth Ivory','Solar Crown'];
 const tracks=[
  ['Arena veteran','battles',[50,100,200,350,500]],
  ['Champion','wins',[25,50,100,175,250]],
  ['Fighter mastery','wins with one gladiator',[20,40,70,110,160]],
  ['Warband','gladiators with 10 wins each',[2,3,4,6,8]]
 ];
 const art=id=>'assets/profile/'+(id<10?'portrait-'+id:'frame-'+(id-10))+'.webp';
 const initial=()=>({best:[0,0,0,0],owned:[],portrait:null,border:null});
 const earned=best=>tracks.reduce((n,[,,goals],i)=>n+goals.filter(goal=>best[i]>=goal).length,0);
 function local(account,progress,action,item){
  const key='gladiator-cosmetics:'+account.id;
  const state=JSON.parse(localStorage.getItem(key)||'null')||initial();
  const wins=progress.entries.map(e=>e.record?.wins||0);
  const current=[progress.fights,progress.wins,Math.max(0,...wins),wins.filter(n=>n>=10).length];
  state.best=current.map((n,i)=>Math.max(n,state.best[i]));
  if(action==='pick'&&!state.owned.includes(item)){
   if(earned(state.best)<=state.owned.length)throw Error('Earn another achievement first.');
   state.owned.push(item);
  }
  if(action==='pick'||action==='equip'){
   if(!state.owned.includes(item))throw Error('Unlock this reward first.');
   state[item<10?'portrait':'border']=item;
  }
  if(action==='clearPortrait')state.portrait=null;
  if(action==='clearBorder')state.border=null;
  state.picks=earned(state.best)-state.owned.length;
  const value=JSON.stringify(state);if(localStorage.getItem(key)!==value)localStorage.setItem(key,value);
  return state;
 }
 let generation=0;
 async function mount(stage,account,progress){
  const generationAtStart=++generation,identity=window.gladiatorIdentity?.id;
  const root=stage.querySelector('#cosmeticPanel');
  const current=()=>generationAtStart===generation&&identity===window.gladiatorIdentity?.id;
  if(!identity&&!account){if(root)root.textContent='Load a career or sign in to collect achievement rewards.';return;}
  let busy=false;
  async function refresh(action='read',item=null){
   if(busy||!current())return;busy=true;
   if(root)root.setAttribute('aria-busy','true');
   try{
    const run=()=>local(account,progress,action,item);
    const state=identity?await window.gladiatorCosmeticRequest(action,item):
     navigator.locks?await navigator.locks.request('gladiator-rewards:'+account.id,run):run();
    if(!current())return;
    stage.querySelector('.rewardAvatar')?.remove();
    if(state.portrait!==null||state.border!==null){
     const avatar=document.createElement('div');avatar.className='rewardAvatar';
     for(const id of [state.portrait,state.border])if(id!==null){
      const img=new Image();img.src=art(id);img.alt=names[id];avatar.append(img);
     }
     stage.append(avatar);
    }
    if(!root)return;
    root.replaceChildren();
    const add=(parent,tag,content)=>{const n=document.createElement(tag);if(content)n.textContent=content;parent.append(n);return n;};
    add(root,'h2','Achievement rewards');
    add(root,'p',state.picks+' picks available · One achievement unlocks any one portrait or border.');
    const milestones=add(root,'details');add(milestones,'summary','View 20 achievement milestones');
    const grid=add(root,'div');grid.className='cosmeticGrid';
    names.forEach((name,id)=>{
     const owned=state.owned.includes(id),equipped=state.portrait===id||state.border===id;
     const btn=add(grid,'button');btn.type='button';btn.disabled=equipped||(!owned&&!state.picks);
     btn.setAttribute('aria-label',(equipped?'Equipped ':owned?'Equip ':'Unlock ')+name);
     const img=add(btn,'img');img.src=art(id);img.alt='';
     add(btn,'strong',name);add(btn,'small',equipped?'Equipped':owned?'Equip':state.picks?'Use 1 pick':'Locked');
     btn.onclick=()=>refresh(owned?'equip':'pick',id);
    });
    for(const [key,label] of [['portrait','Use original portrait'],['border','Remove border']])if(state[key]!==null){
     const btn=add(root,'button',label);btn.onclick=()=>refresh(key==='portrait'?'clearPortrait':'clearBorder');
    }

    if(identity)add(milestones,'p','Progress uses your ranked results and the career backup saved to this account.');
    const table=add(milestones,'table');
    tracks.forEach(([title,unit,goals],i)=>goals.forEach((goal,j)=>{
     const tr=add(table,'tr');add(tr,'td',title+' '+['I','II','III','IV','V'][j]);add(tr,'td',goal+' '+unit);
     add(tr,'td',state.best[i]>=goal?'Complete':Math.min(state.best[i],goal)+' / '+goal);
    }));
   }catch(e){if(current()&&root){root.textContent=e.message+' ';const retry=document.createElement('button');retry.textContent='Reload rewards';retry.onclick=()=>refresh();root.append(retry);}}
   finally{busy=false;if(root)root.removeAttribute('aria-busy');}
  }
  await refresh();
 }
 return {mount};
})();
