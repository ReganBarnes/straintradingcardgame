export function simulate(picks,options=null) {
 const effects={}, sounds=[], cues=[], deaths=[];
 const window={playCombatCue:(...args)=>cues.push(args),playDeathVoice:f=>deaths.push(f.w.id)};
 const paint=()=>{};
 const draw=paint, render=paint, prepareManual=paint, startBattleIntro=paint, setScreen=paint;
 const tone=(...args)=>sounds.push(args), note=paint, syncManualHUD=paint, requestAnimationFrame=paint;
 const tellManual=paint,showRare85=paint;
 const finish=()=>{running=false;};
 // BEGIN generated combat declarations
const forgeHouses = {
 'papa-herb': {
  weapons:['Briarblade','Copperleaf Falchion','Amberleaf Sabre','Solstice Rapier','Dawnpetal Edge','Thorncrest Gladius','Marigold Cleaver','Laurelbrand','Corona Longsword','Helios Greatblade'],
  ranged:'Sun caster', shields:['Oakleaf Roundel','Thornwall','Amber Targe','Sunburst Buckler','Dawnleaf Shield','Briar Bastion','Marigold Pavise','Laurel Rampart','Corona Aegis','Shield of High Noon'], power:1, shot:.94, guard:.49},
 'shroomette': {
  weapons:['Morel Wand','Bluecap Crook','Sporeglass Staff','Frostgill Rod','Embercap Sceptre','Starspore Cane','Amethyst Stave','Moonmilk Crozier','Aurora Focus','Mycelial Crownstaff'],
  ranged:'Spore lens',shields:['Morel Ward','Bluecap Veil','Sporeglass Halo','Frostgill Mirror','Embercap Halo','Starspore Screen','Amethyst Veil','Moongill Ward','Aurora Mirror','Celestial Gillward'],power:.91,shot:1.16,guard:.43},
 'ganjalf': {
  weapons:['Reed Pike','Marshland Lance','Gatewatch Spear','Grove Sentinel','Bronze Heron Pike','Banner Lance','Fortress Glaive','Irongate Pike','Crown Sentinel','High Warden Lance'],
  ranged:'Casting javelin',shields:['Reedwall','Marshgate Shield','Gatewatch Tower','Grove Bulwark','Heron Pavise','Bannerwall','Fortress Door','Irongate Wall','Royal Rampart','Warden Bastion'],power:.96,shot:1.07,guard:.60},
 'greenbeard': {
  weapons:['Cloudsplitter','Rainhorn Axe','Flashpine Hew','Runestone Hatchet','Thunderhook','Galefang Axe','Storm Anvil','Fjordbreaker','Tempest Crescent','Skyfall Greataxe'],
  ranged:'Storm rod',shields:['Cloudhide Targe','Rainhorn Rim','Flashpine Guard','Runestone Plate','Thunder Buckler','Galeward','Anvil Shield','Fjordwall','Tempest Targe','Skybreaker Aegis'],power:1.08,shot:1,guard:.46},
 'budette': {
  weapons:['Jade Knuckles','Lotus Wraps','Bronze Mantis Fists','Bamboo Strikers','Snapdragon Cestus','Reed Viper Claws','Pagoda Gauntlets','Twin Lotus Fists','Celadon Talons','Dragon Palm Cestus'],
  ranged:'Palm projector',shields:['Jade Wristguard','Lotus Bracer','Mantis Guard','Bamboo Cuff','Snapdragon Vambrace','Viper Wristplate','Pagoda Guard','Lotus Mirror','Celadon Bracer','Dragon Scale Guard'],power:1.13,shot:.88,guard:.45},
 'lady-haze': {
  weapons:['Rosevine Lash','Briar Ribbon','Velvet Barb','Silvercoil','Orchid Thorn','Silksteel Lash','Nightbloom Scourge','Rosethorn Chain','Royal Serpent','Queen of Thorns'],
  ranged:'Thorn spool',shields:['Rose Buckler','Briar Fan','Velvet Roundel','Silvercoil Mirror','Orchid Guard','Silksteel Fan','Nightbloom Buckler','Rosethorn Guard','Serpent Mirror','Thorn Queen Fan'],power:.97,shot:1.02,guard:.48},
 'purple-haze': {
  weapons:['Violet Fang','Nightglass Tanto','Venom Talon','Gloam Dagger','Widowblade','Crescent Shiv','Amethyst Kris','Moonshadow Knife','Eclipse Fang','Nightshade Reaper'],
  ranged:'Venom shuriken',shields:['Violet Wristplate','Nightglass Disc','Venom Scale','Gloam Buckler','Widow Guard','Crescent Disc','Amethyst Screen','Moonshadow Cuff','Eclipse Mirror','Nightshade Carapace'],power:1.01,shot:1.09,guard:.40},
 'alfredo-hemp': {
  weapons:['Quarry Mallet','Copper Ram','Basalt Knocker','Granite Driver','Furnace Maul','Iron Mammoth','Obsidian Pounder','Siege Bell','Mountain Forge','Worldbreaker'],
  ranged:'Quarry sling',shields:['Quarry Slab','Copper Ramplate','Basalt Wall','Granite Door','Furnace Shield','Mammoth Plate','Obsidian Wall','Siege Pavise','Mountain Gate','Worldstone Bulwark'],power:1.12,shot:.88,guard:.50}
};
function forgeCatalog(id,old,shield){
 const house=forgeHouses[id],names=shield?house.shields:house.weapons;
 const legacy=old.map(([name,price,value])=>[name,price,shield?Math.round(value*80)/100:Math.max(1,Math.round(value*.78))]);
 return legacy.concat(names.map((name,i)=>[name,Math.round((shield?850:1100)+(shield?240:310)*i+45*i*i),shield?Math.round((house.guard-.07+i*.11/9)*100)/100:Math.round((38+i*3.5)*house.power)]));
}
const $=id=>document.getElementById(id);
const colors=['#f34e4e','#559cff','#54e178','#f5cc45','#ba76ff','#ff8b42','#f884c6','#42e0da','#e4e4e4','#9f795b'];
const swords=[['Sharp Stick',0,5],['Bronze blade',85,9],['Iron sword',165,14],['Steel longsword',300,21],['Champion blade',510,29]];
const shields=[['No shield',0,0],['Wooden buckler',60,.12],['Iron shield',150,.23],['Tower shield',285,.35]];
const stats=['Strength','Vitality','Agility','Defence','Stamina','Luck','Intellect'];
const isMage=w=>w?.characterId==='shroomette';
const isTank=w=>w?.characterId==='ganjalf';
const isAxe=w=>w?.characterId==='greenbeard';
const isBud=w=>w?.characterId==='budette';
const isHaze=w=>w?.characterId==='lady-haze';
const isPurple=w=>w?.characterId==='purple-haze';
const isAlf=w=>w?.characterId==='alfredo-hemp';
const isBeast=w=>!!w?.beast;
const isPapa=w=>!isBeast(w)&&!isAlf(w)&&!isPurple(w)&&!isHaze(w)&&!isBud(w)&&!isAxe(w)&&!isTank(w)&&!isMage(w);
const spellPower=[['Ember magic',0,5],['Flame magic',85,9],['Arcane magic',165,14],['Inferno magic',300,21],['Celestial magic',510,29]];
const wards=[['Basic barrier',0,0],['Azure ward',60,.12],['Sapphire ward',150,.23],['Astral ward',285,.32]];
const spears=[['Iron spear',0,5],['Reinforced spear',85,9],['Steel spear',165,14],['Royal pike',300,21],['Champion spear',510,29]];
const longShields=[['Wooden long shield',0,.08],['Reinforced long shield',60,.15],['Iron long shield',150,.24],['Royal tower shield',285,.34]];
const axes=[['Storm axe',0,5],['Runic axe',85,9],['Thunder axe',165,14],['Tempest axe',300,21],['Stormking axe',510,29]];
const axeDefence=[['No shield · axe guard',0,0]];
const fistTraining=[['Bare fists',0,5],['Boxing practice',85,9],['Precision strikes',165,14],['Master technique',300,21],['Champion technique',510,29]];
const budDefence=[['Unarmed guard',0,0]];
const whips=[['Leather whip',0,5],['Braided whip',85,9],['Shock lash',165,14],['Runic whip',300,21],['Tempest lash',510,29]];
const miniShields=[['Mini buckler',0,.05],['Reinforced buckler',60,.11],['Steel buckler',150,.19],['Royal buckler',285,.27]];
const assassinGear=[['Venom stars & dagger',0,5],['Toxic steel',85,9],['Shadow blades',165,14],['Nightshade blades',300,21],['Royal venom blades',510,29]];
const assassinDefence=[['Dagger guard · no shield',0,0]];
const hammers=[['Iron war hammer',0,5],['Reinforced hammer',85,9],['Steel maul',165,14],['Royal war hammer',300,21],['Titan hammer',510,29]];
const hammerDefence=[['Hammer guard · no shield',0,0]];
const forgeWeapons=Object.fromEntries(Object.keys(forgeHouses).map((id,i)=>[id,forgeCatalog(id,[swords,spellPower,spears,axes,fistTraining,whips,assassinGear,hammers][i],false)]));
const forgeShields=Object.fromEntries(Object.keys(forgeHouses).map((id,i)=>[id,forgeCatalog(id,[shields,wards,longShields,axeDefence,budDefence,miniShields,assassinDefence,hammerDefence][i],true)]));
const attackGear=w=>forgeWeapons[w.characterId]||swords;
const defenceGear=w=>forgeShields[w.characterId]||shields;
function legacyRanged(w){return isPurple(w)||isMage(w)||isHaze(w);}
function rangedRank(w){return Math.max(0,Math.min(14,Math.floor(Number.isFinite(w.rw)?w.rw:w.sw||0)));}
function weaponRank(w,m){return !isBeast(w)&&rangedWeaponMove(m)?rangedRank(w):w.sw;}
function baseAttackPower(w,ranged,rank){
 const role=fighterRole(w),beast=isBeast(w);
 const bonus=beast?0:(ranged?role.rangedBase:role.meleeBase)||0;
 const affinity=beast?1:ranged?(forgeHouses[w.characterId]?.shot??1):role.meleePower;
 return (attackGear(w)[rank][2]+bonus+(signatureActive(w)?2:0)+w.s[0]*3+(isMage(w)?1:0))*affinity;
}
const hasShield=w=>!!w.sh||isTank(w)||isHaze(w);
function rangedWeaponMove(m){return !!(m?.magic||m?.throwStar||m?.throwSpear||m?.whip&&!m?.grapple||m?.groundSmash);}
function cue(w,m,event){
 const family=isBeast(w)?'beast':m?.lightning?'storm':m?.magic?'arcane':m?.throwStar?'star':isAlf(w)?'hammer':isBud(w)?'fist':isHaze(w)?'whip':isTank(w)?'spear':'blade';
 window.playCombatCue?.(family,m?.name||event,event);
}
const fighterRole=w=>AI86_PROFILES[w.characterId]||AI86_PROFILES['papa-herb'];
const baseMaxHP=w=>isBeast(w)?w.beastHP:fighterRole(w).hp+18*Math.max(0,w.s[1]-1);
function tavBuff83(w){return !testMode&&lRules?.career&&lRules.mission66&&lRules.tavern83&&w===W[0]&&!w.ai?lRules.tavern83:'';}
const tavMult83=(w,k)=>{const b=tavBuff83(w);return k==='damage'?(b==='strength'?1.2:b==='tonic'?1.1:1):k==='resist'?(b==='defence'?.8:b==='tonic'||b==='ward'?.9:1):k==='speed'?(b==='agility'?1.2:b==='tonic'?1.1:1):k==='hp'?(b==='health'?1.25:b==='tonic'||b==='ward'?1.1:1):k==='sta'?(b==='endurance'?1.25:b==='tonic'?1.1:1):k==='regen'?(b==='recovery'?1.2:1):1;};
const maxHP=w=>(baseMaxHP(w)+wornBonus(w,armourHealth)+skillBonus(w).hp+((w.relics&1)?12:0))*tavMult83(w,'hp');
let testMode=false;
let W=[];
let round=0;
let selected=0;
let running=false;
let last=0;
let order=[];
let particles=[];
let musicTick=0;
function make(i,p,n){return {id:i,p:p||'AI rival',n:n||['Crimson','Cobalt','Viper','Gold','Phantom','Ember','Rose','Tsunami','Ghost','Iron'][i],ai:!p,gold:100,xp:0,level:1,points:0,s:[1,1,1,1,1,1,1],sw:0,rw:0,weaponSlotsV2:1,arenaCredit:0,sh:0,wins:0,fights:0}}
const careerFields=['gold','xp','level','points','s','sw','rw','weaponSlotsV2','arenaCredit','sh','wins','fights','skills','signature','loadout','relics','armourOwned','armourEquipped'];
const armourHealth=[5,4,12,3,4,0,1,3,0,1];
const armourStamina=[0,1,0,2,1,5,5,6,6,5];
function wornBonus(w,values){
 const mask=w.armourEquipped||0;
 if(!mask)return 0;
 return values.reduce((sum,value,i)=>sum+((mask&(1<<i))?value:0),0);
}
function normaliseAttributes(values){
 return stats.map((_,i)=>{
  const value=Math.max(1,Math.floor(Number(values[i])||1));
  return i>=5?Math.min(10,value):value;
 });
}
function trainedRanks(w,index){return Math.min(9,Math.max(0,(w.s?.[index]||1)-1));}
function luckCritChance(w){return trainedRanks(w,5)*.02;}
function intellectBonus(w){return trainedRanks(w,6)*.05;}
function applyCareer(w,record){if(!record)return;for(const k of careerFields){if(k==='skills'){w.skills=validateSkills(w,record.skills);continue;}if(k==='loadout'){w.loadout=Array.isArray(record.loadout)?record.loadout.slice(0,8).map(v=>typeof v==='string'?v:''):undefined;continue;}if(k==='s'){if(Array.isArray(record.s)&&[5,7].includes(record.s.length))w.s=normaliseAttributes(record.s);}else if(Number.isFinite(record[k]))w[k]=Math.max(k==='level'?1:0,Math.floor(record[k]));}w.armourOwned=(w.armourOwned||0)&1023;
const equipped=(w.armourEquipped||0)&w.armourOwned;
w.armourEquipped=equipped&~((equipped&31)<<5);
w.rw=Math.max(rangedRank(record),!record.weaponSlotsV2&&legacyRanged(w)?Math.min(4,w.sw):0);w.weaponSlotsV2=1;w.relics=(w.relics||0)&3;w.sw=Math.min(w.sw,attackGear(w).length-1);w.sh=Math.min(w.sh,defenceGear(w).length-1);w.skills=validateSkills(w,w.skills);w.signature=w.signature&&skillBonus(w).signature?1:0;}
function humans(){return W.filter(w=>!w.ai)}
let fighters=[];
let greenHits=[];
let magicImpacts=[];
let finishDelay=0;
function queueGreenHit(a,b,m,damage,blocked,broken){if(lRules.splat===false||damage<=0||(blocked&&!broken))return;let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1;greenHits.push({x:b.x,y:b.y,dx:dx/d,dy:dy/d,height:m.height||.85,heavy:!!m.heavy,broken:!!broken,damage});if(greenHits.length>96)greenHits.shift();}
let battleIntro=null;
function beginBattle(countdownOnly=false){if(lRules.mode==='beast'){if(!lRules.beastRun)lRules.beastRun={xp:0,gold:0,cleared:0,fights:0};setupBeastWave();}running=true;setScreen('arena');order=[];particles=[];greenHits=[];magicImpacts=[];finishDelay=0;musicTick=0;fighters=W.map((w,i)=>({w,x:480+420*Math.cos(i*Math.PI*2/W.length),y:275+215*Math.sin(i*Math.PI*2/W.length),hp:maxHP(w)*((testMode||lRules.easy)&&w.ai?.55:1),max:maxHP(w)*((testMode||lRules.easy)&&w.ai?.55:1),stamina:staminaMax(w),maxStamina:staminaMax(w),cd:Math.random()*.7,face:1,hit:0,attack:0,heading:Math.atan2(-420*Math.cos(i*Math.PI*2/W.length),-215*Math.sin(i*Math.PI*2/W.length)),phase:Math.random()*6}));if(lRules.mode==='beast')positionBeastWave();prepareManual();render();startBattleIntro(countdownOnly);}
const COMBAT_MOVES=[
{name:'Quick thrust',style:'thrust',cost:8,clip:'hit_to_stomach',mult:.88,wind:.19,recover:.24,reach:44,arc:.42,height:.79},
{name:'Overhead chop',style:'chop',cost:28,heavy:true,clip:'hit_to_head',mult:1.45,wind:.56,recover:.43,reach:43,arc:.52,height:1.13},
{name:'Forehand slash',style:'forehand',cost:14,clip:'hit_to_side',mult:1.08,wind:.34,recover:.36,reach:46,arc:.82,height:.86},
{name:'Backhand slash',style:'backhand',cost:12,clip:'hit_to_side',mult:1.02,wind:.30,recover:.32,reach:45,arc:.82,height:.92},
{name:'Rising cut',style:'rise',cost:17,clip:'hit_to_stomach',mult:1.14,wind:.38,recover:.34,reach:44,arc:.65,height:.84},
{name:'Low sweep',style:'low',cost:16,clip:'hit_to_side',mult:.96,wind:.42,recover:.37,reach:44,arc:.80,height:.54},
{name:'Diagonal cleave',style:'cleave',cost:24,heavy:true,clip:'hit_to_side',mult:1.32,wind:.47,recover:.41,reach:45,arc:.68,height:.93},
{name:'High thrust',style:'high',cost:10,clip:'hit_to_head',mult:1.12,wind:.27,recover:.29,reach:43,arc:.45,height:1.07}];
const MAGIC_MOVES=[
{name:'Ember bolt',style:'thrust',cost:8,clip:'hit_to_stomach',mult:.82,wind:.30,recover:.31,reach:118,arc:.60,height:.79,magic:true,hue:0xff9a37,size:.085},
{name:'Inferno orb',style:'chop',cost:28,heavy:true,clip:'hit_to_head',mult:1.40,wind:.70,recover:.52,reach:112,arc:.60,height:1.10,magic:true,hue:0xff5522,size:.17},
{name:'Fireball',style:'forehand',cost:13,clip:'hit_to_side',mult:1.02,wind:.46,recover:.40,reach:124,arc:.75,height:.85,magic:true,hue:0xff7b19,size:.12,pitch:true},
{name:'Arcane bolt',style:'backhand',cost:12,clip:'hit_to_side',mult:.94,wind:.36,recover:.36,reach:112,arc:.68,height:.92,magic:true,hue:0xad79ff,size:.09},
{name:'Rising flame',style:'rise',cost:16,clip:'hit_to_stomach',mult:1.08,wind:.47,recover:.42,reach:108,arc:.70,height:.85,magic:true,hue:0xffcf55,size:.12},
{name:'Frost wave',style:'low',cost:15,clip:'hit_to_side',mult:.94,wind:.45,recover:.41,reach:100,arc:.82,height:.54,magic:true,hue:0x63d9ff,size:.13},
{name:'Arcane blast',style:'cleave',cost:24,heavy:true,clip:'hit_to_side',mult:1.27,wind:.62,recover:.49,reach:110,arc:.70,height:.93,magic:true,hue:0xc46bff,size:.16},
{name:'Star spark',style:'high',cost:10,clip:'hit_to_head',mult:1.01,wind:.34,recover:.33,reach:116,arc:.60,height:1.07,magic:true,hue:0xffed91,size:.085}];
const MAGIC_COUNTER={name:'Reflect burst',style:'riposte',cost:8,clip:'hit_to_stomach',mult:1.13,wind:.20,recover:.31,reach:115,arc:.8,height:.86,magic:true,hue:0x68cfff,size:.105};
const SPEAR_MOVES=[
{name:'Shielded poke',style:'thrust',cost:9,clip:'hit_to_stomach',mult:.96,wind:.30,recover:.34,reach:65,arc:.48,height:.79,poke:true},
{name:'High spear thrust',style:'high',cost:13,clip:'hit_to_head',mult:1.10,wind:.39,recover:.40,reach:65,arc:.45,height:1.07,poke:true},
{name:'Low spear jab',style:'low',cost:15,clip:'hit_to_side',mult:1.02,wind:.43,recover:.39,reach:66,arc:.64,height:.57,poke:true},
{name:'Power thrust',style:'cleave',cost:24,heavy:true,clip:'hit_to_stomach',mult:1.40,wind:.59,recover:.50,reach:70,arc:.48,height:.84,poke:true},
{name:'Spear throw',style:'forehand',cost:26,clip:'hit_to_side',mult:1.78,wind:.60,recover:.46,reach:220,arc:.66,height:.88,throwSpear:true,pitch:true},
{name:'Whirlwind sweep',style:'spin',cost:42,heavy:true,clip:'hit_to_side',mult:1.30,wind:.40,recover:.42,reach:71,arc:Math.PI,height:.83,spin:true},
{name:'Shield bash',style:'bash',cost:12,clip:'hit_to_stomach',mult:.52,wind:.25,recover:.35,reach:44,arc:.62,height:.76,bash:true}];
const SPEAR_COUNTER={name:'Spear counter',style:'riposte',cost:8,clip:'hit_to_stomach',mult:1.16,wind:.22,recover:.33,reach:67,arc:.62,height:.84,poke:true};
const AXE_MOVES=[
{name:'Sideways axe chop',style:'forehand',cost:15,clip:'hit_to_side',mult:1.20,wind:.36,recover:.43,reach:49,arc:.95,height:.84},
{name:'Reverse axe chop',style:'backhand',cost:13,clip:'hit_to_side',mult:1.08,wind:.32,recover:.39,reach:48,arc:.95,height:.87},
{name:'Overhead axe chop',style:'chop',cost:25,heavy:true,clip:'hit_to_head',mult:1.58,wind:.57,recover:.52,reach:48,arc:.66,height:1.10},
{name:'Rising axe cut',style:'rise',cost:16,clip:'hit_to_stomach',mult:1.18,wind:.38,recover:.43,reach:48,arc:.70,height:.83},
{name:'Low axe sweep',style:'low',cost:15,clip:'hit_to_side',mult:1.03,wind:.36,recover:.43,reach:50,arc:.90,height:.58},
{name:'Lightning bolt',style:'bolt',cost:21,clip:'hit_to_side',mult:1.19,wind:.38,recover:.43,reach:118,arc:.75,height:.90,lightning:true,magic:true,hue:0x80d8ff,size:.09},
{name:'Thunder strike',style:'thunder',cost:38,heavy:true,clip:'hit_to_head',mult:2.05,wind:.71,recover:.62,reach:148,arc:.75,height:1.02,lightning:true,magic:true,hue:0xbdeaff,size:.14}];
const AXE_COUNTER={name:'Axe counter',style:'riposte',cost:9,clip:'hit_to_side',mult:1.25,wind:.22,recover:.36,reach:49,arc:.80,height:.84};
const BUD_MOVES=[
{name:'Body shot',style:'bodyPunch',cost:9,clip:'hit_to_stomach',mult:1.05,wind:.23,recover:.27,reach:41,arc:.55,height:.76,punch:true},
{name:'Heavy head punch',style:'headPunch',cost:24,heavy:true,clip:'hit_to_head',mult:1.46,wind:.42,recover:.42,reach:42,arc:.62,height:1.05,punch:true},
{name:'Quick flurry',style:'flurry',cost:20,clip:'hit_to_side',mult:1.62,wind:.54,recover:.30,reach:41,arc:.72,height:.86,punch:true,flurry:true}];
const BUD_COUNTER={name:'Counter punch',style:'counterPunch',cost:7,clip:'hit_to_stomach',mult:1.20,wind:.15,recover:.24,reach:42,arc:.66,height:.80,punch:true};
const HAZE_MOVES=[
{name:'Whip lash',style:'forehand',cost:12,clip:'hit_to_side',mult:1.08,wind:.38,recover:.40,reach:92,arc:.86,height:.83,whip:true},
{name:'Shock hit',style:'backhand',cost:21,clip:'hit_to_stomach',mult:1.12,wind:.46,recover:.44,reach:97,arc:.82,height:.83,whip:true,shock:true},
{name:'Wrap & headbutt',style:'thrust',cost:32,clip:'hit_to_head',mult:1.42,wind:.56,recover:.94,reach:68,arc:.68,height:.88,whip:true,grapple:true},
{name:'Low whip sweep',style:'low',cost:14,clip:'hit_to_side',mult:.92,wind:.37,recover:.38,reach:86,arc:1.10,height:.54,whip:true}];
const HAZE_COUNTER={name:'Whip counter',style:'riposte',cost:9,clip:'hit_to_side',mult:1.14,wind:.24,recover:.32,reach:90,arc:.75,height:.85,whip:true};
const PURPLE_MOVES=[
{name:'Poison ninja star',style:'starThrow',cost:17,clip:'hit_to_side',mult:.82,wind:.24,recover:.30,reach:185,arc:1.0,height:.86,throwStar:true},
{name:'Dagger jab',style:'thrust',cost:8,clip:'hit_to_stomach',mult:1.13,wind:.23,recover:.30,reach:45,arc:.76,height:.78,dagger:true},
{name:'Shadow slash',style:'forehand',cost:12,clip:'hit_to_side',mult:1.38,wind:.32,recover:.34,reach:46,arc:1.02,height:.88,dagger:true},
{name:'Venom uppercut',style:'rise',cost:19,clip:'hit_to_head',mult:1.64,wind:.43,recover:.42,reach:46,arc:.85,height:1.06,dagger:true,heavy:true}];
const PURPLE_COUNTER={name:'Dagger counter',style:'riposte',cost:7,clip:'hit_to_stomach',mult:1.25,wind:.18,recover:.27,reach:46,arc:.85,height:.84,dagger:true};
const ALF_MOVES=[
{name:'Hammer head smash',style:'chop',cost:24,clip:'hit_to_head',mult:1.65,wind:.66,recover:.60,reach:60,arc:1.0,height:1.08,heavy:true,hammer:true},
{name:'Ground smash',style:'groundSmash',cost:34,clip:'hit_to_side',mult:1.00,wind:.78,recover:.65,reach:108,arc:Math.PI,height:.18,heavy:true,groundSmash:true,hammer:true},
{name:'Confusing burp',style:'burp',cost:28,clip:'hit_to_head',mult:0,wind:.34,recover:.46,reach:52,arc:1.15,height:.86,burp:true}];
const ALF_COUNTER={...ALF_MOVES[0],name:'Hammer counter',cost:13,mult:1.45,wind:.29,recover:.34};
COMBAT_MOVES.push({name:'Sunforge spark',style:'high',cost:17,mult:.95,wind:.38,recover:.39,reach:132,arc:.66,height:.92,clip:'hit_to_side',magic:true,hue:0xffbc44,size:.10});
BUD_MOVES.push({name:'Jade palm wave',style:'bodyPunch',cost:17,mult:.96,wind:.34,recover:.34,reach:123,arc:.68,height:.80,clip:'hit_to_stomach',magic:true,hue:0x64ffae,size:.14,punch:true});
MAGIC_MOVES.push({name:'Ember staff check',style:'bash',cost:10,mult:1.03,wind:.22,recover:.30,reach:43,arc:.8,height:.77,clip:'hit_to_stomach',brace:true});
HAZE_MOVES.push({name:'Coiled hilt strike',style:'bash',cost:11,mult:.94,wind:.25,recover:.34,reach:45,arc:.75,height:.80,clip:'hit_to_stomach',brace:true});
ALF_MOVES.push({name:'Quarry shard',style:'chop',cost:21,mult:.94,wind:.44,recover:.44,reach:128,arc:.66,height:.84,clip:'hit_to_side',magic:true,hue:0xd99962,size:.16});
const baseMoveList=a=>isBeast(a.w)?BEAST_MOVES[a.w.beast]:isAlf(a.w)?ALF_MOVES:isPurple(a.w)?PURPLE_MOVES:isHaze(a.w)?HAZE_MOVES:isBud(a.w)?BUD_MOVES:isAxe(a.w)?AXE_MOVES:isTank(a.w)?SPEAR_MOVES:isMage(a.w)?MAGIC_MOVES:COMBAT_MOVES;
const SKILL_BRANCHES={"papa-herb": [["Blade mastery", "Forehand slash", "heavy", "Royal cross-cut", "Sharpened edge|Measured swing|Long blade|Swift recovery|Sword conditioning|Armour splitter|Execution edge|Battle rhythm|Veteran guard"], ["Shield tactics", "Overhead chop", "guard", "Citadel breaker", "Shield discipline|Economical cleave|High guard reach|Quick reset|Iron constitution|Shield economy|Crushing edge|Second wind|Shield wall"], ["Duelist", "Quick thrust", "counter", "Champion lunge", "Point control|Light grip|Extended lunge|Rapid draw|Duelist endurance|Riposte training|Precision point|Breathing rhythm|Footwork"]], "shroomette": [["Pyromancy", "Fireball", "fire", "Solar fireball", "Ember mastery|Efficient ignition|Far-flung flame|Quick ignition|Heat resistance|Blazing focus|Wildfire core|Mana flow|Flame ward"], ["Frost & barriers", "Frost wave", "guard", "Glacial wave", "Ice shards|Cold efficiency|Far frost|Rapid freeze|Frost reserves|Barrier control|Glacial force|Cold meditation|Ice armour"], ["Arcane arts", "Arcane blast", "magic", "Astral nova", "Arcane focus|Rune economy|Leyline reach|Quick incantation|Astral reserves|Spell mastery|Void rupture|Mana renewal|Ethereal step"]], "ganjalf": [["Phalanx", "Shielded poke", "guard", "Royal phalanx thrust", "Spearhead|Brace economy|Long point|Quick chamber|Phalanx endurance|Shield mastery|Piercing point|Guard recovery|Tower defence"], ["Javelin mastery", "Spear throw", "recall", "Storm javelin", "Throwing strength|Balanced shaft|Long cast|Fast draw|Javelin reserves|Returning spear|Piercing throw|Thrower recovery|Mobile formation"], ["Whirlwind", "Whirlwind sweep", "push", "Cyclone sweep", "Sweeping point|Spin efficiency|Wide arc|Rapid rotation|Wind stamina|Gale force|Cyclone edge|Wind recovery|Steady footing"]], "greenbeard": [["Axe mastery", "Overhead axe chop", "heavy", "Titan cleaver", "Forged edge|Balanced haft|Long swing|Quick chop|Mountain vitality|Armour fracture|Titan edge|Warrior recovery|Iron hide"], ["Stormcalling", "Lightning bolt", "magic", "Forked lightning", "Charged rune|Efficient current|Lightning reach|Quick spark|Storm reserves|Storm conduit|Lightning surge|Current recovery|Storm step"], ["Thunder lord", "Thunder strike", "lightning", "Thunderlord wrath", "Thunder core|Stored charge|Distant thunder|Fast charge|Thunder stamina|High voltage|Skybreaker|Storm meditation|Thunder ward"]], "budette": [["Brawler", "Body shot", "counter", "Phantom body blow", "Knuckle training|Light hands|Long jab|Quick recoil|Boxer endurance|Counter instinct|Rib crusher|Boxer breathing|Forearm defence"], ["Rapid strikes", "Quick flurry", "speed", "Phantom flurry", "Fast fists|Efficient combo|Extended combo|Rapid reset|Combo stamina|Fleet footwork|Flurry mastery|Rapid recovery|Evasive footwork"], ["Blink arts", "Heavy head punch", "blink", "Blink knockout", "Phase knuckles|Energy control|Phantom reach|Fast knockout|Phase reserves|Blink efficiency|Void fist|Phase recovery|Shadow step"]], "lady-haze": [["Whip mastery", "Whip lash", "speed", "Serpent lash", "Leather mastery|Light handle|Long lash|Quick recoil|Lash reserves|Serpent movement|Razor lash|Lash recovery|Whip footwork"], ["Storm lash", "Shock hit", "shock", "Chain shock", "Charged braid|Current economy|Long spark|Quick discharge|Shock reserves|Extended stun|Storm braid|Charge recovery|Insulated guard"], ["Grappler", "Wrap & headbutt", "push", "Viper headbutt", "Coil mastery|Efficient wrap|Long coil|Quick release|Grappler vitality|Constricting force|Viper grip|Grappler recovery|Buckler discipline"]], "purple-haze": [["Venom stars", "Poison ninja star", "poison", "Nightshade star", "Venom coating|Light shuriken|Long throw|Quick release|Venom reserves|Lasting toxin|Deadly star|Throw recovery|Shadow movement"], ["Dagger arts", "Shadow slash", "heavy", "Phantom slash", "Shadow edge|Light grip|Extended blade|Quick sheath|Assassin vitality|Vicious edge|Night blade|Blade recovery|Dagger guard"], ["Shadow mobility", "Dagger jab", "star", "Shadowstep jab", "Needle point|Silent grip|Long jab|Quick jab|Ninja stamina|Rapid star recall|Deep puncture|Silent breathing|Ninja footwork"]], "alfredo-hemp": [["War hammer", "Hammer head smash", "heavy", "Titan head crush", "Hammer forging|Balanced hammer|Long haft|Quick heft|Giant vitality|Crushing force|Titan impact|Giant recovery|Thick skin"], ["Earthshaker", "Ground smash", "push", "Earthquake smash", "Ground force|Efficient slam|Broad quake|Quick lift|Earth reserves|Seismic push|Quake force|Earth recovery|Bedrock stance"], ["Burp master", "Confusing burp", "burp", "Thunder burp", "Deep breath|Efficient belch|Wide breath|Quick breath|Belly reserves|Gastric recovery|Powerful fumes|Belly breathing|Sturdy belly"]]};
const SIGNATURE_GEAR={"papa-herb": ["Sunforge runeblade", 16761706], "shroomette": ["Astral flame focus", 16551935], "ganjalf": ["Stormforged pike", 9234687], "greenbeard": ["Thunderheart axe", 9358079], "budette": ["Phantom fist technique", 14446847], "lady-haze": ["Serpentfang whip", 7927011], "purple-haze": ["Nightshade dagger & stars", 12154623], "alfredo-hemp": ["Earthshatter maul", 16765578]};
const CAPSTONE_EFFECTS={"Royal cross-cut": {"combo": true, "mult": 1.3, "text": "Two-hit cross-cut with a second strike at contact."}, "Citadel breaker": {"knock": 0.5, "mult": 1.2, "text": "Heavy guard-breaker with 50% extra knockback."}, "Champion lunge": {"reach": 16, "wind": 0.85, "mult": 1.16, "text": "Longer, 15% faster thrust."}, "Solar fireball": {"burn": 2, "mult": 1.18, "text": "Burns unblocked targets for 2 seconds (2 HP/sec)."}, "Glacial wave": {"slow": 2.5, "mult": 1.13, "text": "Slows unblocked targets by 35% for 2.5 seconds."}, "Astral nova": {"stun": 0.34, "mult": 1.18, "text": "Interrupts unblocked targets with a 0.34s stagger."}, "Royal phalanx thrust": {"refund": 5, "mult": 1.18, "text": "Refunds 5 stamina on an unblocked hit."}, "Storm javelin": {"recall": 0.55, "reach": 14, "mult": 1.15, "text": "Extra throw range; returns 0.55s faster."}, "Cyclone sweep": {"knock": 0.45, "mult": 1.18, "text": "Wide whirlwind with 45% extra knockback."}, "Titan cleaver": {"stun": 0.3, "mult": 1.2, "text": "Heavy axe hit staggers an unblocked target for 0.30s."}, "Forked lightning": {"reach": 20, "wind": 0.84, "mult": 1.16, "text": "Longer-reaching lightning with 16% faster wind-up."}, "Thunderlord wrath": {"stun": 0.45, "mult": 1.22, "text": "Thunder strike staggers unblocked targets for 0.45s."}, "Phantom body blow": {"combo": true, "mult": 1.26, "text": "Two quick body strikes in a single move."}, "Phantom flurry": {"refund": 4, "mult": 1.2, "text": "Three-hit flurry; refunds 4 stamina on its final unblocked hit."}, "Blink knockout": {"blink": 1.0, "mult": 1.2, "text": "An unblocked knockout reduces teleport cooldown by 1 second."}, "Serpent lash": {"reach": 16, "wind": 0.85, "mult": 1.14, "text": "Longer, 15% faster lash."}, "Chain shock": {"stun": 0.6, "mult": 1.14, "text": "Shock hit stuns an unblocked opponent for at least 0.60s."}, "Viper headbutt": {"knock": 0.5, "mult": 1.2, "text": "Whip capture and headbutt with 50% extra knockback."}, "Nightshade star": {"poison": 1, "mult": 1.14, "text": "Extends poison by an additional second."}, "Phantom slash": {"combo": true, "mult": 1.27, "text": "Two-hit dagger slash."}, "Shadowstep jab": {"refund": 5, "wind": 0.85, "mult": 1.15, "text": "Fast dagger jab that refunds 5 stamina on an unblocked hit."}, "Titan head crush": {"stun": 0.4, "mult": 1.21, "text": "Heavy hammer blow staggers an unblocked target for 0.40s."}, "Earthquake smash": {"knock": 0.3, "reach": 16, "mult": 1.17, "text": "Wider shockwave with 30% extra knockback."}, "Thunder burp": {"reach": 15, "burp": 1.5, "mult": 1, "text": "Extra-wide confusion cloud and 1.5s shorter cooldown."}};
const skillDeps=[[],[0],[0],[1],[2],[1,2],[3],[4],[5],[6,7,8]];
const specialInfo={heavy:['heavy',.06,'Heavy attacks +6% damage'],guard:['guard',.12,'Guard stamina cost −12%'],counter:['counter',.12,'Parry counters +12% damage'],fire:['fire',.10,'Fire spells +10% damage'],magic:['magic',.07,'Ranged magic +7% damage'],recall:['recall',.45,'Spear return 0.45s faster'],push:['push',.18,'Knockback +18%'],lightning:['lightning',.10,'Lightning damage +10%'],speed:['speed',.035,'Movement speed +3.5%'],blink:['blink',.50,'Teleport cooldown −0.5s, cost −3 stamina'],shock:['shock',.12,'Shock stun +0.12 seconds'],poison:['poison',.50,'Poison duration +0.5 seconds'],star:['star',.14,'Star return 0.14s faster'],burp:['burp',1.2,'Burp cooldown −1.2 seconds']};
const SKILL_TREES=Object.fromEntries(Object.entries(SKILL_BRANCHES).map(([id,branches])=>[id,branches.map(([title,move,special,cap,names],b)=>{const n=names.split('|'),belch=move==='Confusing burp',specialNode=specialInfo[special];const effects=[belch?['reach',4,'Burp reach +4 units']:['damage',.045,move+' damage +4.5%'],['cost',.08,move+' stamina cost −8%'],['reach',5,move+' range +5 units'],['recover',.08,move+' recovery −8%'],b===0?['hp',8,'Maximum health +8']:['sta',7,'Maximum stamina +7'],specialNode,b===0?['signature',1,'Unlock '+SIGNATURE_GEAR[id][0]+' • equip for +2 base attack power and a signature appearance.']:belch?['reach',5,'Burp reach +5 units']:['damage',.06,move+' damage +6%'],['regen',.06,'Stamina recovery +6%'],b===2?['speed',.03,'Movement speed +3%']:['resist',.025,'Incoming damage −2.5%'],['unlock',1,'Unlock '+cap+' — '+CAPSTONE_EFFECTS[cap].text+' (+10% base stamina cost.)']];return {title,nodes:effects.map(([type,value,desc],i)=>({id:`${b}-${i}`,name:i===9?cap:b===0&&i===6?SIGNATURE_GEAR[id][0]:n[i],move,type,value,desc,requires:skillDeps[i].map(j=>`${b}-${j}`),level:i===9?10:1,cap:i===9}))};})]));
const skillNodes=w=>(SKILL_TREES[w.characterId]||[]).flatMap(b=>b.nodes);
function validateSkills(w,list){const allowed=new Set(Array.isArray(list)?list:[]),out=[];for(const n of skillNodes(w))if(out.length<Math.max(0,(w.level||1)-1)&&allowed.has(n.id)&&(w.level||1)>=n.level&&n.requires.every(r=>out.includes(r)))out.push(n.id);return out;}
const skillCache=new WeakMap();
function skillBonus(w){const key=(w.skills||[]).join(',');const prev=skillCache.get(w);if(prev?.key===key)return prev.b;const b={hp:0,sta:0,regen:0,speed:0,resist:0,guard:0,heavy:0,counter:0,fire:0,magic:0,recall:0,push:0,lightning:0,blink:0,shock:0,poison:0,star:0,burp:0,signature:0,moves:{},unlocks:[]};for(const n of skillNodes(w)){if(!(w.skills||[]).includes(n.id))continue;if(n.type==='unlock')b.unlocks.push(n);else if(['damage','cost','reach','recover'].includes(n.type)){let m=b.moves[n.move]??={damage:0,cost:0,reach:0,recover:0};m[n.type]+=n.value;}else b[n.type]=(b[n.type]||0)+n.value;}skillCache.set(w,{key,b});return b;}
function skillMove(a,m){if(!m||m.skillPrepared)return m;const b=skillBonus(a.w),base=m.skillBase||m.name,mod=b.moves[base]||{},cap=m.skillVariant?(CAPSTONE_EFFECTS[m.name]||{}):{},extra=cap.mult||1,heavy=m.heavy?b.heavy:0,magic=m.magic?b.magic:0,fire=m.magic&&!m.lightning&&/flame|fire|ember|inferno/i.test(base)?b.fire:0,lightning=m.lightning?b.lightning:0,counter=/counter|riposte|reflect/i.test(base)?b.counter:0;return {...m,skillPrepared:true,cap,wind:m.wind*(cap.wind||1)*(cap.combo?1.45:1),mult:m.mult*extra*(1+(mod.damage||0)+heavy+magic+fire+lightning+counter),cost:Math.max(1,Math.round(m.cost*(m.skillVariant?1.10:1)*(1-(mod.cost||0)))),recover:m.recover*(1-(mod.recover||0))};}
function skilledMoves(a){const list=baseMoveList(a),b=skillBonus(a.w);return [...list,...b.unlocks.map(n=>{const m=list.find(m=>m.name===n.move);return m&&{...m,name:n.name,skillBase:m.name,skillVariant:true};}).filter(Boolean)].map(m=>skillMove(a,m));}
const signatureActive=w=>!!(w.signature&&skillBonus(w).signature);
const moveList=a=>skilledMoves(a);
const HOTBAR_SLOTS=8;
const manualKeys=new Set();
let controlledId=null;
const aiSkill=w=>clampCombat(.78+Math.max(0,(w.level||1)-1)*.022,.78,1.28);
function controlled(a){if(window.gladiatorControlsFighter)return window.gladiatorControlsFighter(a.w.id);return controlledId!==null&&a?.w.id===controlledId&&!a.w.ai;}
function controlledFighter(){return fighters.find(a=>a.w.id===controlledId&&!a.w.ai);}
function availableMoves(w){if(!w||isBeast(w))return [];let list=moveList({w});if(isBud(w))list=[...list,{name:'Teleport',cost:24-(skillBonus(w).blink?3:0),reach:285,teleport:true}];return list;}
function loadoutFor(w){let names=availableMoves(w).map(m=>m.name);if(!Array.isArray(w.loadout)||!w.loadout.length){let slots=names.slice(0,HOTBAR_SLOTS);if(isPapa(w)||isMage(w))slots[HOTBAR_SLOTS-1]=isPapa(w)?'Sunforge spark':'Ember staff check';if(isBud(w)&&!slots.includes('Teleport'))slots[HOTBAR_SLOTS-1]='Teleport';w.loadout=Array.from({length:HOTBAR_SLOTS},(_,i)=>slots[i]||'');}let used=new Set();w.loadout=Array.from({length:HOTBAR_SLOTS},(_,i)=>{const n=w.loadout[i];if(!names.includes(n)||used.has(n))return '';used.add(n);return n;});return w.loadout;}
function humanTarget(a){return targetOf(a)||pickTarget(a,fighters.filter(f=>f.hp>0));}
function cycleManualTarget(){if(window.gladiatorSendAction){window.gladiatorSendAction("Target");return true;}const a=controlledFighter();if(!a||!running||battleIntro||a.hp<=0)return;let options=fighters.filter(b=>opponents(a,b)).sort((x,y)=>distance(a,x)-distance(a,y));if(!options.length)return;let i=options.findIndex(b=>b.w.id===a.targetId);a.targetId=options[(i+1)%options.length].w.id;a.think=999;syncManualHUD(true);}
function manualBusy(a){return !a||!running||!!battleIntro||finishDelay>0||a.hp<=0||a.pending||a.attack>0||a.guard>0||a.dodge>0||a.stagger>0||a.knockTime>0||a.hazeHeld||a.hazeGrab||a.confused>0||a.blinkPose>0;}
function moveProblem(a,m,b){if(!m)return 'Empty slot';if(manualBusy(a))return 'Busy';if(!b)return 'No opponent';if(a.exhausted)return 'Recover stamina';if(a.stamina+1e-6<m.cost)return 'Not enough stamina';if(m.teleport)return a.blinkCd>0?'Teleport cooling down':'';if(a.cd>0)return 'Recovering';if(m.throwStar&&a.starAway>0)return 'Star returning';if(isTank(a.w)&&a.spearAway>0&&!m.bash)return 'Spear returning';if(m.burp&&a.burpCd>0)return 'Burp cooling down';if(m.groundSmash&&a.smashCd>0)return 'Smash cooling down';if(distance(a,b)>reachOf(a,m)+5)return 'Out of range';return '';}
function activateMove(slot){if(window.gladiatorSendAction){window.gladiatorSendAction(slot);return true;}const a=controlledFighter();if(!a||!running||battleIntro||a.hp<=0)return false;const m=availableMoves(a.w).find(m=>m.name===loadoutFor(a.w)[slot]),b=humanTarget(a),problem=moveProblem(a,m,b);if(problem){tellManual(problem);return false;}a.heading=Math.atan2(b.x-a.x,b.y-a.y);if(m.teleport){let alive=fighters.filter(f=>f.hp>0),escape=distance(a,b)<190,ok=blink(a,b,alive,escape)||blink(a,b,alive,!escape);tellManual(ok?'Teleport!':'No clear landing');return ok;}a.vx=a.vy=0;let ok=startAttack(a,b,m);tellManual(ok?m.name:'Cannot use move');return ok;}
function manualDefend(type){if(window.gladiatorSendAction){window.gladiatorSendAction(type);return true;}const a=controlledFighter();if(manualBusy(a)||a.defenceCd>0){tellManual('Defence unavailable');return false;}let b=fighters.filter(f=>f!==a&&f.hp>0&&f.pending&&f.attackTarget===a.w.id).sort((x,y)=>(x.attack-x.pending.recover)-(y.attack-y.pending.recover))[0]||humanTarget(a);if(!b)return false;if(!spendStamina(a,guardCost(a,type),.45)){tellManual('Not enough stamina');return false;}a.heading=Math.atan2(b.x-a.x,b.y-a.y);a.defencePlan=null;a.guardSource=b.w.id;a.defenceCd=.46;a.vx=a.vy=0;if(type==='Dodge'){let dx=(manualKeys.has('d')?1:0)-(manualKeys.has('a')?1:0),dy=(manualKeys.has('s')?1:0)-(manualKeys.has('w')?1:0);if(!dx&&!dy){dx=a.x-b.x;dy=a.y-b.y;}let d=Math.hypot(dx,dy)||1;a.dodge=a.dodgeMax=.23;a.dvx=dx/d*132;a.dvy=dy/d*132;a.cd=Math.max(a.cd,.24);}else{a.guardType=type;a.guard=a.guardMax=type==='Parry'?.20:.62;a.parryAge=0;a.guardStyle=b.pending?.height>1?'high':b.pending?.height<.65?'low':'cross';a.cd=Math.max(a.cd,a.guard+.035);}cue(a.w,{name:type},type==='Dodge'?'dodge':'move');a.state=type;tellManual(type);return true;}
function manualMovement(a,speed,keys=manualKeys){let x=(keys.has('d')?1:0)-(keys.has('a')?1:0),y=(keys.has('s')?1:0)-(keys.has('w')?1:0);if(a.dodge>0)return [a.dvx,a.dvy];if(a.hazeHeld||a.hazeGrab||a.blinkPose>0||a.pending||a.attack>0||a.guard>0||a.stagger>0||a.knockTime>0)return [0,0];if(!x&&!y){a.state=a.exhausted?'Recovering stamina':'Ready';return [0,0];}const d=Math.hypot(x,y);a.heading=Math.atan2(x,y);a.state='Moving';return [x/d*speed,y/d*speed];}
const BEAST_TYPES={wolf:{name:'Grey wolf',hp:43,speed:1.15,str:1,sta:82,scale:1.1},boar:{name:'Wild boar',hp:53,speed:1.02,str:1,sta:90,scale:1.1},bear:{name:'Forest bear',hp:77,speed:.78,str:2,sta:110,scale:1.35},lion:{name:'Lion',hp:86,speed:1.25,str:2,sta:105,scale:1.16},tiger:{name:'Tiger',hp:99,speed:1.38,str:2,sta:96,scale:1.16},bull:{name:'Bull',hp:120,speed:.91,str:3,sta:115,scale:1.35},elephant:{name:'Elephant',hp:155,speed:.62,str:4,sta:125,scale:1.55}};
const beastMove=(name,style,cost,mult,wind,recover,reach,arc,height,extra={})=>({name,style,cost,mult,wind,recover,reach,arc,height,clip:extra.heavy?'hit_to_side':'hit_to_stomach',...extra});
const BEAST_MOVES={
 wolf:[beastMove('Wolf bite','thrust',8,1.10,.23,.32,46,1,.65),beastMove('Pouncing bite','chop',18,1.45,.42,.42,58,.85,.75,{heavy:true,beastCharge:1.6,beastLeap:true,beastPush:15})],
 boar:[beastMove('Tusk jab','thrust',10,1.15,.30,.34,48,.9,.56),beastMove('Boar charge','cleave',23,1.65,.50,.55,76,1,.55,{heavy:true,beastCharge:1.9,beastPush:32})],
 bear:[beastMove('Claw swipe','forehand',12,1.25,.37,.42,57,1.2,.80,{beastSwipe:true}),beastMove('Bear maul','chop',26,1.75,.60,.60,59,1,1.05,{heavy:true,beastPush:24})],
 lion:[beastMove('Raking claws','forehand',10,1.24,.25,.34,55,1.15,.85,{beastSwipe:true}),beastMove('Lion bite combo','thrust',19,1.56,.53,.43,54,1,.75,{beastCombo:true})],
 tiger:[beastMove('Tiger claw rake','backhand',12,1.32,.28,.34,56,1.1,.78,{beastSwipe:true}),beastMove('Ambush pounce','chop',24,1.95,.58,.65,95,.78,.90,{heavy:true,beastCharge:2.2,beastLeap:true,beastPush:28})],
 bull:[beastMove('Horn uppercut','high',12,1.45,.37,.42,58,1,.78,{beastPush:18}),beastMove('Raging bull charge','cleave',30,2.05,.77,.72,110,.72,.78,{heavy:true,beastCharge:2.5,beastPush:64})],
 elephant:[beastMove('Trunk sweep','forehand',16,1.60,.52,.46,76,1.5,.90,{beastSwipe:true,beastPush:35}),beastMove('Earthshaking stomp','chop',35,2.10,.88,.80,102,Math.PI,.45,{heavy:true,beastStomp:true,beastPush:78})]
};
const RARE85={
 cerberus:{name:'Three-headed Wolf',hp:190,speed:1.18,str:4,sta:125,scale:1.42,min:4,weight:12,bonus:85,ability:'Triple-headed bites hit every nearby gladiator.'},
 dragon:{name:'Ancient Dragon',hp:275,speed:.95,str:5,sta:145,scale:1.48,min:7,weight:6,bonus:160,ability:'Fire breath burns targets; wing-assisted dive attacks.'},
 scorpion:{name:'Giant Scorpion',hp:178,speed:1.03,str:4,sta:120,scale:1.38,min:4,weight:12,bonus:85,ability:'Venom sting poisons and slows; crushing pincers.'},
 gorilla:{name:'Armoured Gorilla',hp:225,speed:.84,str:5,sta:130,scale:1.48,min:5,weight:10,bonus:110,ability:'Armoured fists grab and throw opponents.'},
 crocodile:{name:'Giant Crocodile',hp:205,speed:.93,str:5,sta:120,scale:1.4,min:5,weight:11,bonus:100,ability:'Jaw clamp and death roll knock targets away.'},
 mammoth:{name:'Undead Mammoth',hp:345,speed:.65,str:6,sta:155,scale:1.62,min:8,weight:6,bonus:185,ability:'Huge health, tusk charges and seismic stomps.'},
 minotaur:{name:'Minotaur',hp:230,speed:1.02,str:5,sta:135,scale:1.45,min:6,weight:9,bonus:125,ability:'Battleaxe cleave and horn charge.'},
 mushroom:{name:'Mushroom Titan',hp:250,speed:.73,str:4,sta:140,scale:1.45,min:6,weight:9,bonus:120,ability:'Toxic spore clouds poison nearby opponents.'},
 panther:{name:'Shadow Panther',hp:165,speed:1.42,str:4,sta:110,scale:1.35,min:4,weight:12,bonus:90,ability:'Vanishes, repositions and lunges from the shadows.'},
 fallen:{name:'Fallen Gladiator',hp:210,speed:1.05,str:5,sta:135,scale:1.38,min:5,weight:10,bonus:115,ability:'Sword combos, timed blocks and counterattacks.'},
 king:{name:'Corrupted King',hp:260,speed:.86,str:5,sta:150,scale:1.42,min:7,weight:7,bonus:160,ability:'Summons up to two corrupted wolves per encounter.'},
 goldDragon:{name:'Golden Dragon',hp:390,speed:1.10,str:7,sta:170,scale:1.62,min:10,weight:1,bonus:350,ability:'Radiant fire, aerial dive and a golden shockwave.'},
 medusa:{name:'Medusa',hp:195,speed:1.02,str:4,sta:135,scale:1.38,min:6,weight:9,bonus:125,ability:'Petrifying gaze briefly immobilises; venomous snake hair.'},
 thor:{name:'Thor',hp:280,speed:.98,str:6,sta:155,scale:1.48,min:8,weight:6,bonus:185,ability:'Lightning hammer, thunderbolt and thunderclap.'},
 hydra:{name:'Multi-headed Snake',hp:240,speed:1.03,str:5,sta:140,scale:1.42,min:6,weight:9,bonus:135,ability:'Three serpentine heads strike in a wide venomous sweep.'},
 mole:{name:'Mole Man',hp:185,speed:1.12,str:4,sta:125,scale:1.35,min:4,weight:12,bonus:90,ability:'Burrows underground, emerges behind opponents and claws.'}
};
Object.assign(BEAST_TYPES,RARE85);
const rm85=(n,s,c,d,w,r,reach,arc,h,e={})=>beastMove(n,s,c,d,w,r,reach,arc,h,e);
const swipe85=(n,extra={})=>rm85(n,'forehand',12,1.35,.36,.45,70,1.25,.85,{beastSwipe:true,...extra});
const charge85=(n,extra={})=>rm85(n,'cleave',30,1.85,.85,.75,125,.9,.85,{heavy:true,beastCharge:1.9,beastPush:52,...extra});
const area85=(n,extra={})=>rm85(n,'chop',32,1.45,.90,.75,108,Math.PI,.85,{heavy:true,rareArea85:true,...extra});
const beam85=(n,hue,extra={})=>rm85(n,'thrust',30,1.6,.78,.72,185,.85,1.0,{magic:true,hue,heavy:true,...extra});
Object.assign(BEAST_MOVES,{
 cerberus:[swipe85('Twin fang bite',{beastCombo:true}),area85('Triple-headed maul',{beastCombo:true,beastPush:16})],
 dragon:[swipe85('Dragon claw'),beam85('Infernal fire breath',0xff6020,{rareBurn85:5}),charge85('Aerial dive',{beastLeap:true,beastPush:42})],
 scorpion:[swipe85('Pincer crush'),rm85('Venom sting','high',22,1.5,.62,.65,82,.85,1.05,{rarePoison85:5,heavy:true,rareSting85:true})],
 gorilla:[swipe85('Armoured fist'),rm85('Grab and throw','chop',28,1.65,.70,.85,65,.8,.9,{rareGrab85:true,heavy:true,beastPush:110}),area85('Ground pound',{beastStomp:true})],
 crocodile:[swipe85('Snap jaws'),rm85('Jaw clamp and death roll','cleave',26,1.8,.63,.75,77,1,.55,{rareGrab85:true,rareRoll85:true,beastPush:85,heavy:true})],
 mammoth:[swipe85('Bone tusk sweep',{beastPush:42}),charge85('Undead stampede',{beastPush:86}),area85('Graveyard stomp',{beastStomp:true})],
 minotaur:[swipe85('Battleaxe slash'),charge85('Horn charge'),area85('Axe whirlwind',{beastPush:35})],
 mushroom:[swipe85('Root fist'),area85('Poison spore eruption',{rarePoison85:6,rareSpore85:true,beastPush:8})],
 panther:[swipe85('Shadow claw'),charge85('Vanishing ambush',{rareVanish85:true,beastLeap:true,beastPush:24})],
 fallen:[swipe85('Veteran sword cut'),rm85('Precision riposte','thrust',9,1.5,.22,.30,65,.8,.85),rm85('Double blade combo','backhand',24,1.9,.64,.50,75,1.2,1,{beastCombo:true,heavy:true})],
 king:[swipe85('Royal sceptre'),beam85('Corruption bolt',0xa14eff,{rarePoison85:3}),rm85('Summon corrupted wolves','high',35,.8,1.05,1,180,Math.PI,1,{rareSummon85:true})],
 goldDragon:[swipe85('Golden talons'),beam85('Radiant flame',0xffcc42,{rareBurn85:7}),charge85('Solar dive',{beastLeap:true}),area85('Solar shockwave',{beastStomp:true,rareBurn85:3})],
 medusa:[swipe85('Serpent strike',{rarePoison85:4}),beam85('Petrifying gaze',0x9ee354,{rareStone85:1.65}),rm85('Venomous hair lash','backhand',18,1.4,.5,.6,92,1.4,1.05,{rarePoison85:5})],
 thor:[swipe85('Mjolnir swing'),beam85('Thunderbolt',0x8eeaff,{lightning:true,shock:true}),area85('Thunderclap',{beastStomp:true,shock:true})],
 hydra:[swipe85('Serpent bite',{rarePoison85:3}),area85('Three-headed venom sweep',{rarePoison85:5,beastCombo:true}),charge85('Coiled lunge',{beastPush:26})],
 mole:[swipe85('Excavator claws'),charge85('Burrow ambush',{rareVanish85:true,rareBurrow85:true,beastPush:32}),area85('Earth rupture',{beastStomp:true})]
});
function rareRoll85(wave,rand=Math.random){if(wave<4||rand()>=.035)return null;const pool=Object.entries(RARE85).filter(([,v])=>wave>=v.min);let n=rand()*pool.reduce((s,[,v])=>s+v.weight,0);for(const [key,v] of pool){n-=v.weight;if(n<0)return key;}return pool.at(-1)?.[0]||null;}
function rareWave85(wave,stats){
 if(lRules.missionBosses?.length)return lRules.missionBosses.map(type=>{
  const beast=RARE85[type],tier=Math.floor(lRules.missionNumber/10);
  return {type,hp:Math.round(beast.hp*(1+.07*tier)),speed:beast.speed,str:beast.str+tier-1,sta:beast.sta,def:tier,attackPace:.95};
 });
 if(lRules.missionNumber)return beastWaveStats(wave+1+Math.floor(lRules.missionNumber/3));
 if(lRules.mission66)return stats;const key=rareRoll85(wave);if(!key)return stats;const r=RARE85[key],budget=Math.max(beastBudget(wave),Math.ceil(r.hp*(1+.045*(wave-1))));return [{type:key,hp:budget,speed:r.speed*(1+Math.min(.18,.008*(wave-1))),str:r.str+Math.floor((wave-1)/5),sta:r.sta,def:1+Math.floor((wave-1)/7)+(['gorilla','mammoth','fallen'].includes(key)?2:0),attackPace:Math.max(.80,1-.008*(wave-1))}];}
function rareSummon85(a){if(a.hp<=0||a.summons85>=2)return;const p=humans()[0],target=fighters.find(f=>f.w===p);if(!target||target.hp<=0)return;const t=BEAST_TYPES.wolf;for(let i=0;i<2;i++){const id=W.length,w=make(id,'','Corrupted wolf');Object.assign(w,{beast:'wolf',characterId:'beast-wolf',skin:id%colors.length,beastHP:Math.round(35+round*3),beastSpeed:1.15,beastStamina:t.sta,beastPace:1,level:round+1,gate:id%4});w.s[0]=1+Math.floor(round/5);w.s[3]=1;W.push(w);const angle=a.heading+(i?1:-1)*1.4,f={w,x:a.x+Math.sin(angle)*85,y:a.y+Math.cos(angle)*85,hp:w.beastHP,max:w.beastHP,stamina:t.sta,maxStamina:t.sta,cd:.7,face:1,hit:0,attack:0,heading:a.heading,phase:0,targetId:target.w.id,think:0};bound(f);fighters.push(f);magicImpacts.push({x:f.x,y:f.y,h:.55,hue:0x9d48ff,size:.6,element:'blinkSmoke'});}a.summons85=2;note('The Corrupted King summons two corrupted wolves!');render();}
function rareStart85(a,b,m){if(!RARE85[a.w.beast])return;if(m.rareVanish85){a.vanish85=Math.min(.85,m.wind*.83);a.rareCd85=7;const ang=b.heading+Math.PI+(Math.random()-.5)*.8;a.x=b.x+Math.sin(ang)*86;a.y=b.y+Math.cos(ang)*86;bound(a);a.heading=Math.atan2(b.x-a.x,b.y-a.y);m.chargeHeading=a.heading;magicImpacts.push({x:a.x,y:a.y,h:.4,hue:m.rareBurrow85?0xc59a65:0x7139d9,size:.65,element:'blinkSmoke'});note(a.w.n+(m.rareBurrow85?' burrows beneath the arena!':' vanishes into shadow!'));}if(m.rareSummon85)a.rareCd85=10;}
function rareContact85(a,b,m,blocked){if(!RARE85[a.w.beast]||blocked||b.hp<=0)return;if(m.rarePoison85){b.poisonTime=Math.max(b.poisonTime||0,m.rarePoison85);b.poisonRate=Math.max(b.poisonRate||0,2.1);b.poisonSource=a.w.id;magicImpacts.push({x:b.x,y:b.y,h:.6,hue:0x8be34b,size:.45,element:'poison'});note(b.w.n+' is poisoned!');}if(m.rareBurn85)b.burnTime=Math.max(b.burnTime||0,m.rareBurn85);if(m.rareGrab85||m.rareStone85){let t=m.rareStone85||.7;b.pending=null;b.attack=0;b.guard=0;b.dodge=0;b.defencePlan=null;b.stagger=b.staggerMax=Math.max(b.stagger||0,t);b.cd=Math.max(b.cd,t);b.staggerType=m.rareStone85?'Petrified':'Grabbed and thrown';if(m.rareStone85){b.knockTime=0;b.slowTime=Math.max(b.slowTime||0,2.5);}note(b.w.n+' • '+b.staggerType);}}
const BEAST_OPENING=[['wolf'],['boar'],['bear'],['lion'],['tiger'],['bull'],['elephant'],['lion','wolf'],['tiger','boar'],['bull','bear'],['elephant','lion'],['wolf','boar','tiger']];
function beastWave(wave){wave=Math.max(1,Math.floor(wave));if(wave<=BEAST_OPENING.length)return [...BEAST_OPENING[wave-1]];const count=Math.min(5,3+Math.floor((wave-13)/4)),pool=['wolf','boar','bear','lion','tiger','bull','elephant'];const types=Array.from({length:count},(_,i)=>pool[(wave*3+i*2)%pool.length]);if(wave%5===0)types[0]='elephant';return types;}
const beastBudgets=[0];
function beastBudget(wave){for(let n=beastBudgets.length;n<=wave;n++){const nominal=beastWave(n).reduce((sum,t)=>sum+BEAST_TYPES[t].hp,0)*(1+.055*(n-1));beastBudgets[n]=Math.max(Math.ceil(nominal),Math.ceil(beastBudgets[n-1]*1.025),beastBudgets[n-1]+5);}return beastBudgets[wave];}
function beastWaveStats(wave){const types=beastWave(wave),budget=beastBudget(wave),base=types.reduce((sum,t)=>sum+BEAST_TYPES[t].hp,0);let assigned=0;return types.map((type,i)=>{const t=BEAST_TYPES[type],hp=i===types.length-1?budget-assigned:Math.round(budget*t.hp/base);assigned+=hp;return {type,hp,speed:t.speed*(1+Math.min(.28,.012*(wave-1))),str:t.str+Math.floor((wave-1)/4),sta:t.sta+Math.min(60,2*(wave-1)),def:1+Math.floor((wave-1)/6),attackPace:Math.max(.68,1-.012*(wave-1))};});}
function setupBeastWave(){W=humans();const wave=round+1,stats=rareWave85(wave,beastWaveStats(wave));if(lRules.partySize>1){const pack=[...stats];for(let n=0;n<Math.floor(lRules.partySize/2);n++)stats.push(pack[n%pack.length]);}
stats.forEach((v,i)=>{const type=v.type,t=BEAST_TYPES[type],w=make(W.length,'',t.name+(stats.filter(o=>o.type===type).length>1?' '+(i+1):''));w.beast=type;w.characterId='beast-'+type;w.skin=(i+1)%colors.length;w.beastHP=v.hp;w.beastSpeed=v.speed;w.beastStamina=v.sta;w.beastPace=v.attackPace;w.s[0]=v.str;w.s[3]=v.def;w.level=wave;w.gate=i%4;W.push(w);});selected=0;}
function positionBeastWave(){for(const a of fighters){if(!isBeast(a.w)){a.x=480;a.y=275;a.heading=0;continue;}const i=a.w.id-1,gate=a.w.gate,theta=gate*Math.PI/2,offset=i>=4?32:0;a.entry={x:480+Math.cos(theta)*604-Math.sin(theta)*offset,y:275+Math.sin(theta)*374+Math.cos(theta)*offset,tx:480+Math.cos(theta)*475-Math.sin(theta)*offset,ty:275+Math.sin(theta)*270+Math.cos(theta)*offset};a.x=a.entry.x;a.y=a.entry.y;a.heading=Math.atan2(480-a.x,275-a.y);}}
function advanceBeastEntry(progress){if(lRules.mode!=='beast')return;for(const a of fighters){if(!a.entry)continue;const e=a.entry,k=Math.max(0,Math.min(1,progress));const walk=Math.max(0,(k-.22)/.78);a.x=e.x+(e.tx-e.x)*walk;a.y=e.y+(e.ty-e.y)*walk;}}
function beastOver(alive){return lRules.mode==='beast'&&(!alive.some(f=>!isBeast(f.w))||!alive.some(f=>isBeast(f.w)));}
const REACTION_TIME={hit_to_stomach:.14,hit_to_head:.18,hit_to_side:.20};
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const clampCombat=(v,l,h)=>Math.max(l,Math.min(h,v));
const angleDiff=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
const BODY_GAP=39;
const PARRY_WINDOW=.105;
function reachOf(a,m){
 const w=a.w, ranged=rangedWeaponMove(m), beast=isBeast(w);
 const skill=(skillBonus(w).moves[m.skillBase||m.name]?.reach||0)+(m.skillVariant?(m.cap?.reach||8):0);
 const gear=m.magic&&!m.lightning?24:Math.max(0,weaponRank(w,m)-1)*(beast?2:ranged?1.2:.55);
 const native=(m.reach+5+gear)*(ranged&&!beast?fighterRole(w).rangedReach:1);
 return Math.max(beast?0:BODY_GAP+2,native+skill);
}
const RIPOSTE={name:"Riposte",style:"riposte",cost:6,clip:"hit_to_stomach",mult:1.24,wind:.17,recover:.26,reach:45,arc:.66,height:.86};
const staminaMax=w=>((isBeast(w)?(w.beastStamina||90):isAlf(w)?75:isPurple(w)?105:isHaze(w)?110:isBud(w)?105:isAxe(w)?110:isTank(w)?130:isMage(w)?75:100)+10*Math.max(0,w.s[4]-1)+skillBonus(w).sta+wornBonus(w,armourStamina)+((w.relics&2)?10:0))*tavMult83(w,'sta');
function initStamina(a){if(!Number.isFinite(a.maxStamina))a.maxStamina=staminaMax(a.w);if(!Number.isFinite(a.stamina))a.stamina=a.maxStamina;}
function spendStamina(a,cost,delay=.48){initStamina(a);if(a.stamina+1e-6<cost)return false;a.stamina=Math.max(0,a.stamina-cost);a.staminaDelay=Math.max(a.staminaDelay||0,delay);if(a.stamina<12)a.exhausted=true;return true;}
function staminaTick(a,dt){initStamina(a);a.staminaDelay=Math.max(0,(a.staminaDelay||0)-dt);if(!a.staminaDelay&&!a.pending&&!a.guard&&!a.dodge&&!a.stagger&&a.attack<=0){let rate=(a.exhausted?24:17)+Math.min(24,2*Math.max(0,a.w.s[4]-1));a.stamina=Math.min(a.maxStamina,a.stamina+rate*dt*(isMage(a.w)?1.20:1)*(1+skillBonus(a.w).regen)*tavMult83(a.w,'regen'));}if(a.exhausted&&a.stamina>=Math.min(36,a.maxStamina*.36))a.exhausted=false;}
function breakGuard(a,b,m,d){b.guard=0;b.guardImpact=0;b.guardType=null;b.defencePlan=null;b.pending=null;b.attack=0;b.dodge=0;b.stagger=b.staggerMax=.66;b.staggerType='Guard broken';b.guardBreak=b.guardBreakMax=.66;b.cd=Math.max(b.cd,.72);b.defenceCd=Math.max(b.defenceCd,.75);b.staminaDelay=Math.max(b.staminaDelay||0,.55);b.vx=b.vy=0;let push=m.spin?30:m.heavy?(hasShield(b.w)?17:23):13;b.knockTime=.28;b.knockX=(b.x-a.x)/(d||1)*push/.28;b.knockY=(b.y-a.y)/(d||1)*push/.28;b.state='GUARD BROKEN';tone(155,.22,'sawtooth',.055);}
function bound(a){let x=(a.x-480)/520,y=(a.y-275)/300,r=Math.hypot(x,y);if(r>1){a.x=480+(a.x-480)/r;a.y=275+(a.y-275)/r;}}
function opponents(a,b){
 if(!b||a===b||b.hp<=0)return false;
 if(lRules.mission66)return a.w.ai!==b.w.ai;
 return lRules.mode!=='beast'||isBeast(a.w)!==isBeast(b.w);
}
function targetOf(a){return fighters.find(b=>b.w.id===a.targetId&&opponents(a,b));}
function pickTarget(a,alive){let choices=alive.filter(b=>opponents(a,b));if(!choices.length)return null;let count=b=>alive.filter(c=>c!==a&&c.targetId===b.w.id&&c.hp>0).length;let old=targetOf(a);let score=b=>distance(a,b)+count(b)*45-(b.targetId===a.w.id?24:0)-(b===old?65:0)-(b.w.id===a.lastAttacker&&distance(a,b)<90?55:0)+(b.hp/b.max)*10;choices.sort((x,y)=>score(x)-score(y));let b=choices[0];a.targetId=b.w.id;a.think=(1.5+Math.random()*1.2)/aiSkill(a.w);return b;}
function nextMove(a,b){initStamina(a);if(a.exhausted)return null;let history=a.moveHistory||[],d=distance(a,b),opts=moveList(a).map(m=>{let weight=1;
 if(m.style==='thrust'||m.style==='high')weight*=b.pending?1.5:1;
 if(m.style==='chop'||m.style==='cleave')weight*=b.guard>0?4.5:b.stagger>0?2.2:1.05;
 if(['forehand','backhand','low'].includes(m.style))weight*=Math.hypot(b.vx||0,b.vy||0)>20?1.5:1;
 if(m.style==='low')weight*=b.w.sh?1.5:1;
 if(isBeast(a.w)&&m.beastCharge)weight*=d>65?3.0:d>48?1.4:.30;if(isBeast(a.w)&&m.beastStomp)weight*=d<90?1.4:0;if(d>reachOf(a,m)+2)weight*=m.magic||isTank(a.w)||isAxe(a.w)||isHaze(a.w)||isPurple(a.w)?0:.35;
 if(isAlf(a.w)){if(d>reachOf(a,m)+2)weight=0;if(m.burp)weight*=a.burpCd>0||b.confused>0||b.confusionImmune>0?0:2.4;if(m.groundSmash){let nearby=fighters.filter(f=>f!==a&&f.hp>0&&distance(a,f)<reachOf(a,m)).length;weight*=a.smashCd>0?0:nearby>1?3.5:a.hp/a.max<.4?1.6:.55;}if(m.hammer&&!m.groundSmash)weight*=1.7;}if(isPurple(a.w)){if(m.throwStar)weight*=a.starAway>0||d<59?0:d>95?5:2;else if(d>reachOf(a,m)+2)weight=0;}if(isHaze(a.w)){if(m.grapple)weight*=d>58?2.0:.60;if(m.shock)weight*=b.pending?1.5:1.15;}if(isBud(a.w)&&m.heavy)weight*=b.guard>0?3.4:1;if(isBud(a.w)&&m.flurry)weight*=b.stagger>0?1.8:1;if(isAxe(a.w)&&m.heavy&&hasShield(b.w)&&!m.lightning)weight*=1.6;
 if(isAxe(a.w)&&m.lightning){weight*=d>70?3.8:d>55?1.5:.30;if(m.heavy&&a.stamina<65)weight*=.40;}
 if(isTank(a.w)){if(a.spearAway>0&&!m.bash)weight=0;if(m.throwSpear){weight*=d>100?7:d>76?3:0.10;}if(m.spin){let nearby=fighters.filter(f=>f!==a&&f.hp>0&&distance(a,f)<reachOf(a,m)).length;weight*=nearby>1?4:0.48;}if(m.bash&&!(a.spearAway>0))weight*=.38;}

 if(RARE85[a.w.beast]&&((m.rareVanish85||m.rareSummon85)&&a.rareCd85>0||m.rareSummon85&&a.summons85>=2))weight=0; if(a.stamina<45)weight*=m.cost<=12?2.4:m.heavy?.35:.75;const expertise=aiSkill(a.w);if(!controlled(a)){if(m.heavy&&b.guard>0)weight*=expertise;weight*=Math.pow(Math.max(.35,Math.min(2.2,m.mult/Math.max(.4,m.cost/13))),Math.max(0,expertise-.75));}if((history.includes(m.style)&&!isBeast(a.w)&&!isAlf(a.w)&&!m.throwStar&&!(isTank(a.w)&&a.spearAway>0&&m.bash))||a.stamina<m.cost)weight=0;
 return [m,weight];});let r=Math.random()*opts.reduce((s,o)=>s+o[1],0);for(let [m,w] of opts){r-=w;if(w>0&&r<=0)return m;}return opts.find(o=>o[1]>0)?.[0]||null;}
function react(a,clip,heavy=false){if(a.flinchLock>0)return;a.hitClip=clip;a.hit=a.hitMax=REACTION_TIME[clip]+(heavy?.035:0);a.flinchLock=.48;a.reactionId=(a.reactionId||0)+1;/* A flinch is visual: committed attacks keep their timing. */if(!a.attack){a.state='Hit reaction';a.cd=Math.max(a.cd,.07);}}
const guardCost=(b,type)=>(type==='Dodge'?15:type==='Parry'?10:4)*(1-skillBonus(b.w).guard);
function guardAgainst(b,a){if(!opponents(a,b)||controlled(b)||(isBeast(b.w)&&! ["fallen","minotaur","thor"].includes(b.w.beast)))return;
 if(!a.pending||a.hp<=0||b.hp<=0||b.confused>0||b.blinkPose>0||b.pending||b.attack>.10||b.guard>0||b.dodge>0||b.stagger>0||b.defenceCd>0)return;
 let remaining=a.attack-a.pending.recover,toward=Math.atan2(a.x-b.x,a.y-b.y);
 if(remaining<-.055||remaining>.58||distance(a,b)>reachOf(a,a.pending)+12||Math.abs(angleDiff(toward,b.heading??toward))>1.1)return;
 if(b.defenceAgainst!==a.attackSerial){
  if(b.defencePlan&&b.defencePlan.remaining<remaining&&b.defencePlan.target!==a.w.id)return;
  b.defenceAgainst=a.attackSerial;let skill=aiSkill(b.w)*((testMode||lRules.easy)&&b.w.ai?.65:1),roll=Math.random();
  let parry=Math.min(.20,(.085+b.w.s[2]*.012)*skill),block=Math.min(.66,(.49+(isTank(b.w)?b.w.sh+1:b.w.sh)*.045+b.w.s[3]*.012)*(.8+.2*skill)),dodge=Math.min(.15,(.075+b.w.s[2]*.009)*skill);
  if(!isBeast(b.w)){const p=ai86Profile(b),mem=ai86Memory(b,a);block=Math.min(.72,block*p.defence);if(mem.attacks>=3&&mem.heavy/mem.attacks>.5)dodge=Math.min(.23,dodge+.055);if(b.stamina/b.maxStamina<.30){parry*=.55;dodge*=.45;}if(p.flank>.8){dodge=Math.min(.22,dodge+.045);block*=.9;}}initStamina(b);if(a.pending.heavy){block=Math.min(.78,block+.12);dodge=Math.min(.21,dodge+.05);}if(isTank(b.w)&&a.pending.magic)block=Math.min(.84,block+.20);let type=roll<parry?'Parry':roll<parry+block?'Block':roll<parry+block+dodge?'Dodge':null;
  if(!type)return;if(b.stamina<(type==='Parry'?guardCost(b,type)+(isMage(b.w)?8:6):guardCost(b,type))){type=b.stamina>=guardCost(b,'Block')?'Block':null;if(!type)return;}
  // Parry attempts are deliberately imperfect; only a narrow final window succeeds.
  let trigger=type==='Parry'?(Math.random()<Math.min(.94,.77*skill)?.025+Math.random()*.062:.135+Math.random()*.075):type==='Block'?.23+Math.random()*.09:.14;
  b.defencePlan={target:a.w.id,serial:a.attackSerial,type,trigger,remaining};
 }
 let plan=b.defencePlan;if(!plan||plan.serial!==a.attackSerial)return;plan.remaining=remaining;if(remaining>plan.trigger)return;
 b.defencePlan=null;if(plan.type==='Parry'&&b.stamina<guardCost(b,'Parry')+(isMage(b.w)?8:6))return;if(!spendStamina(b,guardCost(b,plan.type),.45))return;b.heading=toward;b.guardSource=a.w.id;b.defenceCd=.46;b.attack=0;b.guardStyle=a.pending.height>1?'high':a.pending.height<.65?'low':a.pending.style==='backhand'?'reverse':'cross';
 if(plan.type==='Dodge'){cue(b.w,{name:'Dodge'},'dodge');let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,side=Math.random()<.5?-1:1;b.dodge=b.dodgeMax=.23;b.dvx=(dx/d*.75-dy/d*side*.66)*132;b.dvy=(dy/d*.75+dx/d*side*.66)*132;b.state='Dodge';b.cd=Math.max(b.cd,.24);return;}
 b.guardType=plan.type;b.guard=b.guardMax=plan.type==='Parry'?.20:.57+Math.random()*.12;b.parryAge=0;b.state=isMage(b.w)?(plan.type==='Block'?'Azure barrier':'Reflect ward'):plan.type;b.cd=Math.max(b.cd,b.guard+.035);
}
function planDefences(alive){
 for(let b of alive){if(b.defencePlan){let p=b.defencePlan,a=fighters.find(f=>f.w.id===p.target);if(!a||!a.pending||a.attackSerial!==p.serial||a.hp<=0||b.pending||b.attack>.10||b.stagger>0)b.defencePlan=null;}}
 for(let a of alive){if(!a.pending||a.hp<=0)continue;let b=fighters.find(f=>f.w.id===a.attackTarget&&f.hp>0);if(b)guardAgainst(b,a);}
}
let attackSerial=0;
function launchMagic(a,b,m){if(!b||b.hp<=0)return;let remaining=Math.max(.02,a.attack-m.recover);let lead=(m.throwSpear||m.throwStar)?Math.min(.24,remaining*.70):Math.min(.11,remaining*.5),tx=b.x+(b.vx||0)*lead,ty=b.y+(b.vy||0)*lead;let d=Math.hypot(tx-a.x,ty-a.y)||1,limit=reachOf(a,m);if(d>limit){tx=a.x+(tx-a.x)*limit/d;ty=a.y+(ty-a.y)*limit/d;}m.flight={x:a.x,y:a.y,tx,ty,duration:remaining};tone(m.heavy?115:390,.15,'sine',.035);}
function wardContact(a,b,m,broken){b.wardFlash=.32;b.wardFlashMax=.32;b.wardFlashAngle=Math.atan2(a.x-b.x,a.y-b.y);b.wardFlashHeight=m.height;b.wardFlashBroken=!!broken;}
function strike(a,b,m){if(!opponents(a,b))return;let d=distance(a,b),bearing=Math.atan2(b.x-a.x,b.y-a.y),facing=a.heading??bearing;if(b.vanish85>0)return;let inArc=m.beastStomp||m.rareArea85||Math.abs(angleDiff(bearing,facing))<=m.arc+.15;let reach=reachOf(a,m);if((m.magic||m.throwSpear||m.throwStar)?(!m.flight||Math.hypot(b.x-m.flight.tx,b.y-m.flight.ty)>(m.throwStar?25:m.throwSpear?27:m.heavy?22:19)||b.dodge>.07):(d>reach+5||!inArc||(b.dodge>.07&&(m.beastCharge||m.beastStomp||d>reach-8)))){if(d<reach+22){b.visualMiss77=.22;b.visualSide77=Math.sin(bearing-(b.heading||0))<0?-1:1;}note(b.w.n+' evades '+a.w.n+' • '+m.name);tone(220,.08);return;}if(m.burp){if(b.confused>0||b.confusionImmune>0||b.dodge>.07)return;b.confused=3;b.confusionImmune=7;b.pending=null;b.attack=0;b.guard=0;b.dodge=0;b.defencePlan=null;b.stagger=b.staggerMax=3;b.staggerType='Confused';b.cd=Math.max(b.cd,3);b.defenceCd=Math.max(b.defenceCd,3);b.vx=b.vy=0;b.knockTime=0;note(b.w.n+' is confused by '+a.w.n+' for 3 seconds!');return;}let guarded=b.guard>0&&Math.abs(angleDiff(Math.atan2(a.x-b.x,a.y-b.y),b.heading??0))<1.25;if(!m.groundSmash&&!m.beastStomp&&guarded&&b.guardType==='Parry'&&b.guardSource===a.w.id&&b.parryAge<=PARRY_WINDOW){
 cue(b.w,m,'parry');if(isMage(b.w))wardContact(a,b,m,false);if(m.magic||isMage(b.w))magicImpacts.push({x:b.x,y:b.y,h:m.height,hue:0x71cfff,size:.24,ward:isMage(b.w),angle:b.wardFlashAngle});note(b.w.n+' • PERFECT PARRY → '+a.w.n);tone(820,.13,'triangle',.075);if((!m.magic&&!m.throwSpear&&!m.throwStar)||d<65){a.pending=null;a.attack=0;a.stagger=a.staggerMax=.44;a.staggerType='Parried';a.cd=Math.max(a.cd,.48);a.defencePlan=null;a.state='Parried';react(a,'hit_to_side');}b.guard=0;b.defencePlan=null;b.targetId=a.w.id;b.heading=Math.atan2(a.x-b.x,a.y-b.y);let counter=isTank(b.w)?(b.spearAway>0?SPEAR_MOVES[6]:SPEAR_COUNTER):isMage(b.w)?MAGIC_COUNTER:isAxe(b.w)?AXE_COUNTER:isBud(b.w)?BUD_COUNTER:isHaze(b.w)?HAZE_COUNTER:isAlf(b.w)?ALF_COUNTER:isPurple(b.w)?PURPLE_COUNTER:RIPOSTE;if(d<=reachOf(b,counter)+2)startAttack(b,a,counter);else{b.state='Spell deflected';b.cd=Math.max(b.cd,.18);}b.defenceCd=.62;return;
 }let blocked=guarded&&b.guardType==='Block';if((blocked||(b.attack>0&&b.move&&!b.move.magic&&!b.move.throwStar&&!b.move.throwSpear&&Math.abs(b.attack-b.move.recover)<.13&&d<reach+5))&&!m.magic&&!m.throwStar&&!m.throwSpear){cue(a.w,m,'clash');a.visualClash77=.20;b.visualClash77=.20;}let braced=isTank(b.w)&&b.pending?.poke&&Math.abs(angleDiff(Math.atan2(a.x-b.x,a.y-b.y),b.heading??0))<.85&&!m.heavy&&b.stamina>=5;if(guarded&&b.guardType==='Parry')note(b.w.n+' mistimes the parry');let dmg=Math.max(2,baseAttackPower(a.w,rangedWeaponMove(m),weaponRank(a.w,m))*m.mult*(m.magic&&!m.lightning?(isMage(a.w)||isBeast(a.w)?1.05:1)*[1.20,1.38,1.42,1.45,1.48][Math.min(4,weaponRank(a.w,m))]:1)*(.82+Math.random()*.4)*(1-defenceGear(b.w)[b.w.sh][2])-b.w.s[3]*.7);
 dmg*=1-skillBonus(b.w).resist;dmg*=tavMult83(a.w,'damage')*tavMult83(b.w,'resist');const critChance=luckCritChance(a.w)+(tavBuff83(a.w)==='focus'?.15:0);if(critChance>0&&Math.random()<critChance){dmg*=1.5;note(a.w.n+' lands a critical hit!');}if(isBeast(a.w))dmg*=Math.min(1.35,.56+(a.w.level-1)*.045);if((testMode||lRules.easy)&&a.w.ai)dmg*=.55;let broken=false;if(blocked){cue(b.w,m,'block');initStamina(b);let drain=isMage(b.w)?(m.heavy?20:Math.max(5,7-b.w.sh*.5)):m.heavy?(hasShield(b.w)?17:22):(hasShield(b.w)?6:9);drain*=1-skillBonus(b.w).guard;if(m.heavy||b.stamina<drain){spendStamina(b,Math.min(b.stamina,drain),.65);broken=true;dmg*=isMage(b.w)?.68:hasShield(b.w)?.54:.72;breakGuard(a,b,m,d);}else{spendStamina(b,drain,.4);dmg*=isMage(b.w)?Math.max(.14,.34-.045*b.w.sh):hasShield(b.w)?.15:.36;b.guardImpact=.17;b.guard=Math.max(b.guard,.25);}}if(m.grapple&&!blocked&&!b.hazeHeld){a.hazeGrab={target:b.w.id,elapsed:0,duration:.48,move:m};b.hazeHeld=a.w.id+1;b.pending=null;b.attack=0;b.guard=0;b.dodge=0;b.defencePlan=null;b.knockTime=0;b.vx=b.vy=0;b.stagger=b.staggerMax=.56;b.staggerType='Whip caught';b.cd=Math.max(b.cd,.65);b.defenceCd=Math.max(b.defenceCd,.65);a.state='Pulling opponent';note(a.w.n+' wraps the whip around '+b.w.n);tone(190,.19,'triangle',.045);return;}if(m.grapple)dmg*=.48;if(braced&&!blocked){spendStamina(b,5,.4);dmg*=.90;b.guardImpact=.17;}if(blocked&&isMage(b.w))wardContact(a,b,m,broken);if(m.magic){magicImpacts.push({x:b.x,y:b.y,h:m.height,hue:m.hue,size:m.heavy?.40:.27,ward:false,blocked:blocked&&!broken,angle:Math.atan2(a.x-b.x,a.y-b.y),heavy:!!m.heavy,element:m.lightning?'lightning':(m.skillBase||m.name)==='Frost wave'?'frost':m.name==='Star spark'?'star':m.name==='Reflect burst'?'ward':(m.skillBase||m.name).includes('Arcane')?'arcane':'fire'});}if(blocked&&isMage(b.w))magicImpacts.push({x:b.x,y:b.y,h:m.height,hue:0x71cfff,size:m.heavy?.36:.22,ward:true,angle:b.wardFlashAngle,heavy:m.heavy});if(m.shock){magicImpacts.push({x:b.x,y:b.y,h:m.height,hue:0x9de7ff,size:.30,blocked:blocked&&!broken,angle:Math.atan2(a.x-b.x,a.y-b.y),element:'lightning'});if(!blocked){b.pending=null;b.attack=0;b.guard=0;b.defencePlan=null;b.stagger=b.staggerMax=.32+skillBonus(a.w).shock;b.staggerType='Shocked';b.cd=Math.max(b.cd,.38);b.defenceCd=Math.max(b.defenceCd,.32);note(b.w.n+' is briefly stunned!');}}if(m.throwStar||m.dagger){magicImpacts.push({x:b.x,y:b.y,h:m.height,hue:m.throwStar?0x9be84a:0xc045ff,size:m.throwStar?.25:.28,blocked:blocked&&!broken,element:m.throwStar?'poison':'arcane',heavy:!!m.heavy});if(m.throwStar&&!blocked){b.poisonTime=3+skillBonus(a.w).poison+(m.cap?.poison||0);b.poisonRate=1.45*(1+Math.min(4,rangedRank(a.w))*.22+Math.max(0,a.w.s[0]-1)*.07)*(((testMode||lRules.easy)&&a.w.ai)?.55:1);b.poisonSource=a.w.id;note(b.w.n+' poisoned · 30% slower for '+b.poisonTime.toFixed(1)+' seconds');}}if(!blocked&&m.cap){const c=m.cap;if(c.refund&&!m.comboPart&&!m.flurryPart)a.stamina=Math.min(a.maxStamina,a.stamina+c.refund);if(c.blink)a.blinkCd=Math.max(0,(a.blinkCd||0)-c.blink);if(c.burn){b.burnTime=Math.max(b.burnTime||0,c.burn);b.burnSource=a.w.id;}if(c.slow)b.slowTime=Math.max(b.slowTime||0,c.slow);if(c.stun&&b.hp>dmg){b.pending=null;b.attack=0;b.defencePlan=null;b.stagger=b.staggerMax=Math.max(b.stagger||0,c.stun);b.staggerType="Skill stagger";b.cd=Math.max(b.cd,c.stun);}}let actualDamage=Math.min(b.hp,dmg);b.hp=Math.max(0,b.hp-dmg);window.recordDirect66?.(a,b,actualDamage);queueGreenHit(a,b,m,actualDamage,blocked,broken);if(isBud(a.w)&&m.punch){a.fistFlash=.20;magicImpacts.push({x:b.x,y:b.y,h:m.height,hue:0xbc43ff,size:m.heavy?.42:.25,blocked:blocked&&!broken,angle:Math.atan2(a.x-b.x,a.y-b.y),heavy:!!m.heavy,element:'purplePunch'});}b.lastAttacker=a.w.id;note(a.w.n+' • '+m.name+' → '+b.w.n+(broken?' (GUARD BROKEN, ':blocked?' (blocked, ':' (')+Math.round(dmg)+' HP)');tone(broken?175:blocked?480:100+Math.random()*150,.10,'square',.025);a.contactId=(a.contactId||0)+1;a.contactTarget=b.w.id;if(b.hp<=0){b.pending=null;b.attack=0;b.defeatedBy=a.w.id;order.push(b.w.id);note(b.w.n+' defeated by '+a.w.n);window.playDeathVoice?.(b);}else if(!blocked){react(b,m.clip,m.mult>=1.3);let push=m.beastPush|| (m.headbutt?47:m.spin?29:m.bash?12:m.mult>=1.3?5:2);if(m.headbutt){b.pending=null;b.attack=0;b.stagger=b.staggerMax=.48;b.staggerType='Headbutted';b.cd=Math.max(b.cd,.55);b.defenceCd=Math.max(b.defenceCd,.48);}else if(m.spin){b.pending=null;b.attack=0;b.stagger=b.staggerMax=.38;b.staggerType='Swept back';b.cd=Math.max(b.cd,.45);}else if(m.bash){b.cd=Math.max(b.cd,.20);}push*=1+skillBonus(a.w).push+(m.cap?.knock||0);b.knockX=(b.x-a.x)/(d||1)*push/.12;b.knockY=(b.y-a.y)/(d||1)*push/.12;b.knockTime=.12;}rareContact85(a,b,m,blocked);if((m.groundSmash||m.beastStomp)&&b.hp>0){let push=(m.beastStomp?(blocked?42:78):(blocked?70:110))*(1+skillBonus(a.w).push+(m.cap?.knock||0));b.pending=null;b.attack=0;b.guard=0;b.defencePlan=null;b.dodge=0;b.stagger=b.staggerMax=Math.max(b.stagger||0,.46);b.staggerType=m.beastStomp?'Beast shockwave':'Hammer shockwave';b.cd=Math.max(b.cd,.60);b.vx=b.vy=0;b.knockTime=.46;b.knockX=(b.x-a.x)/(d||1)*push/.46;b.knockY=(b.y-a.y)/(d||1)*push/.46;}}
function startAttack(a,b,m){m=skillMove(a,m);if(!m||a.confused>0||(m.burp&&a.burpCd>0)||(m.groundSmash&&a.smashCd>0)||(m.throwStar&&a.starAway>0)||(isTank(a.w)&&a.spearAway>0&&!m.bash)||!spendStamina(a,m.cost,.50))return false;let pace=clampCombat((.86+Math.random()*.28)/(1+Math.max(0,a.w.s[4]-1)*.035),.64,1.16);m={...m,wind:m.wind*pace*(a.w.beastPace||1),recover:m.recover*(.88+Math.random()*.25)*(a.w.beastPace||1)};if(m.beastCharge)m.chargeHeading=a.heading;if(m.throwStar){m.castWind=m.wind;m.travel=clampCombat(distance(a,b)/720,.08,.32);m.wind+=m.travel;}else if(m.lightning){m.castWind=m.wind;m.travel=clampCombat(distance(a,b)/650,.09,.26);m.wind+=m.travel;}else if(m.magic){m.wind*=.80/1.10;m.recover*=.90;m.castWind=m.wind;m.travel=clampCombat(distance(a,b)/350,.08,.45);m.wind+=m.travel;}if(isTank(a.w)&&!m.spin){m.wind*=1.09;m.recover*=1.14;}if(m.throwSpear){m.castWind=m.wind;m.travel=clampCombat(distance(a,b)/420,.14,.62);m.wind+=m.travel;}if(m.brace){a.guardType='Block';a.guardStyle='cross';a.guard=a.guardMax=m.wind;a.guardSource=b.w.id;}if(m.burp)a.burpCd=Math.max(5,12-skillBonus(a.w).burp-(m.cap?.burp||0));if(m.groundSmash)a.smashCd=6.5;a.pending=m;a.move=m;a.attackTarget=b.w.id;a.attack=a.attackMax=m.wind+m.recover;a.attackType=m.name;a.lastMove=m.name;a.moveHistory=[m.style,...(a.moveHistory||[])].slice(0,isPurple(a.w)||isBud(a.w)?1:isHaze(a.w)?2:3);a.defencePlan=null;a.attackSerial=++attackSerial;a.state=m.name;a.cd=a.attack+Math.max(.10,.32-a.w.s[4]*.012)+Math.random()*.24+((testMode||lRules.easy)&&a.w.ai?.15:0);if(isAlf(a.w))a.cd+=.29;if(isBeast(a.w))a.cd+=Math.max(.05,.24-.008*(a.w.level-1));a.tacticTime=0;rareStart85(a,b,m);return true;}
function tickHazeGrapples(dt){for(const a of fighters){const g=a.hazeGrab;if(!g)continue;const b=fighters.find(f=>f.w.id===g.target);if(!b||b.hp<=0||a.hp<=0||a.stagger>0||a.attack<=0||b.hazeHeld!==a.w.id+1){if(b&&b.hazeHeld===a.w.id+1)b.hazeHeld=0;a.hazeGrab=null;continue;}g.elapsed+=dt;const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1;const targetGap=BODY_GAP+1,delta=Math.min(Math.max(0,d-targetGap),230*dt);b.x-=dx/d*delta;b.y-=dy/d*delta;b.vx=b.vy=0;b.knockTime=0;b.stagger=Math.max(b.stagger,.10);b.staggerType='Pulled by whip';b.heading=Math.atan2(-dx,-dy);a.heading=Math.atan2(dx,dy);bound(b);if(g.elapsed>=g.duration){b.hazeHeld=0;a.hazeGrab=null;if(distance(a,b)<=targetGap+14){b.guard=0;b.dodge=0;strike(a,b,{...g.move,name:'Whip headbutt',grapple:false,headbutt:true,reach:48,arc:1.2,height:1.03});}else note(b.w.n+' escapes the headbutt');}}}
function blinkDestination(a,b,alive,escape){
 const options=[];
 for(let i=0;i<100;i++){
  const angle=Math.random()*Math.PI*2,r=Math.sqrt(155**2+Math.random()*(285**2-155**2));
  const p={x:a.x+Math.cos(angle)*r,y:a.y+Math.sin(angle)*r};
  if(Math.hypot((p.x-480)/520,(p.y-275)/300)>.91)continue;
  if(alive.some(c=>c!==a&&c.hp>0&&distance(c,p)<66))continue;
  if(escape&&distance(b,p)<125)continue;
  if(!escape&&distance(b,p)>distance(a,b)-50)continue;
  options.push(p);
 }
 return options.length?options[Math.floor(Math.random()*options.length)]:null;
}
function blink(a,b,alive,escape=false){
 const blinkCost=24-(skillBonus(a.w).blink?3:0);if(!isBud(a.w)||a.hazeHeld||a.blinkCd>0||a.blinkPose>0||a.exhausted||a.stamina<blinkCost||a.pending||a.attack>0||a.guard>0||a.dodge>0||a.stagger>0||a.knockTime>0)return false;
 const pos=blinkDestination(a,b,alive,escape);if(!pos||!spendStamina(a,blinkCost,.78))return false;
 window.playCombatCue?.('arcane','Teleport','move');for(const p of [a,pos])magicImpacts.push({x:p.x,y:p.y,h:.70,hue:0xb86aff,size:.65,element:'blinkSmoke',heavy:true});
 a.x=pos.x;a.y=pos.y;a.vx=a.vy=0;a.heading=Math.atan2(b.x-a.x,b.y-a.y);a.blinkCd=3.4-skillBonus(a.w).blink;a.blinkPose=.42;a.cd=Math.max(a.cd,.42);a.defencePlan=null;a.dodge=0;a.state='Teleport';tone(710,.17,'sine',.04);return true;
}
function tryBudBlink(a,b,alive){
 if(!isBud(a.w)||a.confused>0||a.blinkCd>0||a.blinkPose>0||a.exhausted)return false;
 const d=distance(a,b),threat=alive.find(c=>c!==a&&c.pending&&c.attackTarget===a.w.id&&c.attack-c.pending.recover<=.48&&distance(a,c)<Math.max(95,reachOf(c,c.pending)+15));
 if(threat&&a.stamina>=40&&(!threat.pending.magic||threat.attack-threat.pending.recover<.24)&&!a.defencePlan)return blink(a,threat,alive,true);
 // Relocate occasionally when surrounded; otherwise use long jumps to close a big gap.
 if(a.stamina>=55&&d<70&&alive.filter(c=>c!==a&&distance(a,c)<100).length>=2)return blink(a,b,alive,true);
 if(a.cd<=.10&&a.stamina>=52&&d>85&&!b.pending&&b.guard<=0)return blink(a,b,alive,false);
 return false;
}
const AI86_PROFILES={
 'papa-herb':{style:'Duelist',hp:118,pace:1,meleePower:1.08,meleeBase:4,rangedBase:1.5,rangedReach:1.00,range:46,reserve:19,retreat:.24,flank:.72,bait:.72,heavy:1.05,defence:1.05},
 'shroomette':{style:'Ranged controller',hp:85,pace:1.03,meleePower:0.82,rangedBase:-1,rangedReach:1.14,range:118,reserve:22,retreat:.35,flank:.50,bait:.65,heavy:.95,defence:.95},
 'ganjalf':{style:'Shield tactician',hp:134,pace:0.84,meleePower:0.88,rangedBase:-0.6,rangedReach:0.71,range:64,reserve:24,retreat:.22,flank:.40,bait:.75,heavy:1.05,defence:1.17},
 'greenbeard':{style:'Aggressive bruiser',hp:133,pace:0.95,meleePower:1.09,rangedReach:0.92,range:50,reserve:15,retreat:.17,flank:.65,bait:.30,heavy:1.25,defence:.85},
 'budette':{style:'Mobile brawler',hp:104,pace:1.32,meleePower:1.12,meleeBase:5,rangedBase:1.7,rangedReach:0.91,range:42,reserve:28,retreat:.29,flank:1.0,bait:.85,heavy:1.0,defence:.94},
 'lady-haze':{style:'Range duelist',hp:101,pace:1.07,meleePower:0.94,rangedBase:-0.3,rangedReach:1.08,range:85,reserve:21,retreat:.32,flank:.85,bait:.90,heavy:.95,defence:1.0},
 'purple-haze':{style:'Poison assassin',hp:97,pace:1.17,meleePower:0.92,rangedBase:-1,rangedReach:1.02,range:48,reserve:18,retreat:.30,flank:1.0,bait:.85,heavy:1.05,defence:.92},
 'alfredo-hemp':{style:'Heavy counterfighter',hp:155,pace:0.80,meleePower:1.04,meleeBase:4,rangedBase:0.7,rangedReach:0.88,range:59,reserve:19,retreat:.20,flank:.30,bait:.60,heavy:1.25,defence:.90}
};
const ai86Profile=a=>AI86_PROFILES[a.w.characterId]||AI86_PROFILES['papa-herb'];
const ai86Enemy=(a,b)=>opponents(a,b);
function ai86Brain(a){return a.ai86||(a.ai86={clock:0,next:0,plan:'engage',until:0,retreatUntil:0,retreatReady:0,baitReady:0,side:a.w.id%2?1:-1,seen:new Map(),recent:[],lastHp:a.hp,pressure:0,decisionCount:0});}
function ai86Memory(a,b){const q=ai86Brain(a);let m=q.seen.get(b.w.id);if(!m){m={attacks:0,heavy:0,guards:0,dodges:0,attempts:0,blocks:0,misses:0,hits:0,damage:0,styles:{},outcomes:{},lastSerial:-1,lastSeen:0};q.seen.set(b.w.id,m);}return m;}
function ai86Observe(a,alive,dt){const q=ai86Brain(a);q.clock+=dt;q.pressure=Math.max(0,q.pressure-dt*.36)+Math.max(0,q.lastHp-a.hp)/Math.max(1,a.max)*3;q.lastHp=a.hp;if(q.clock<q.nextObserve)return;q.nextObserve=q.clock+.16;for(const b of alive){if(!ai86Enemy(a,b)||distance(a,b)>260||b.vanish85>0)continue;const m=ai86Memory(a,b);m.lastSeen=q.clock;m.guards=m.guards*.96+(b.guard>0?1:0);m.dodges=m.dodges*.96+(b.dodge>0?1:0);if(b.pending&&b.attackSerial!==m.lastSerial){m.lastSerial=b.attackSerial;m.attacks++;m.heavy+=b.pending.heavy?1:0;m.styles[b.pending.style]=(m.styles[b.pending.style]||0)+1;}}}
function ai86Target(a,alive){const q=ai86Brain(a),p=ai86Profile(a),old=targetOf(a);let best=null,score=-Infinity;for(const b of alive){if(!ai86Enemy(a,b)||b.vanish85>0)continue;const d=distance(a,b),m=ai86Memory(a,b),crowd=alive.filter(c=>c!==a&&c!==b&&c.targetId===b.w.id&&distance(c,b)<165).length;let s=100-d*.36-crowd*(p.flank>.8?29:38)+(1-b.hp/Math.max(1,b.max))*28+(1-b.stamina/Math.max(1,b.maxStamina))*18+(b.stagger>0?17:0)+(b===old?22:0)+(b.w.id===a.lastAttacker&&d<115?24:0)+Math.min(10,m.damage/Math.max(1,m.attempts)*.3);if(b.pending&&b.attackTarget===a.w.id)s+=15;if(b.guard>0)s-=8;if(s>score){score=s;best=b;}}if(best){a.targetId=best.w.id;a.think=(.85+Math.random()*.65)/aiSkill(a.w);return best;}return null;}
function ai86Available(a,b,m){if(a.exhausted||a.stamina<m.cost||distance(a,b)>reachOf(a,m)+2)return false;if(m.throwStar&&a.starAway>0||isTank(a.w)&&a.spearAway>0&&!m.bash||m.burp&&(a.burpCd>0||b.confused>0||b.confusionImmune>0)||m.groundSmash&&a.smashCd>0)return false;return true;}
function ai86Move(a,b,alive,random=Math.random){const q=ai86Brain(a),p=ai86Profile(a),mem=ai86Memory(a,b),d=distance(a,b),sta=a.stamina/a.maxStamina,opening=b.stagger>.12||(!b.pending&&b.attack>.12)||b.exhausted||b.cd>.35&&!b.pending, incoming=b.pending&&b.attackTarget===a.w.id&&b.attack-b.pending.recover>0;let scored=[];for(const m of moveList(a)){if(!ai86Available(a,b,m))continue; if(m.magic&&!m.lightning&&p.meleeBase&&d>p.range+5&&!b.exhausted&&b.stagger<=0&&q.recent.includes(m.name))continue;const heavy=!!m.heavy,range=reachOf(a,m),ranged=m.magic||m.throwStar||m.throwSpear;let score=1.5*m.mult+.75/(m.wind+.2)-m.cost/(sta<.45?9:26);if(heavy)score+=p.heavy-.8;if(opening)score+=heavy?1.6:.65;if(incoming)score+=m.wind<.32?1.1:-1.0;if(b.guard>0||mem.blocks/Math.max(1,mem.attempts)>.35||mem.guards>3)score+=heavy?2.3:m.bash?1.8:-.65;if(b.guard>0&&m.grapple)score-=2;if(b.hp/b.max<.19)score+=m.wind<.35?1.2:0;if(a.stamina-m.cost<p.reserve&&!opening)score-=2.8;if(m.wind>.5&&mem.dodges>2)score-=1.1;score-=q.recent.slice(0,3).filter(n=>n===m.name).length*1.05;const hist=mem.styles[m.style];if(hist&&mem.attacks>4&&hist/mem.attacks>.65&&m.wind>.45)score-=.3;
 if(m.throwStar)score+=b.slowTime>0?-2.8:d>65?3.5:-.8;
 if(m.throwSpear)score+=d>105&&sta>.55?3.3:d<78?-5:0;
 if(m.lightning)score+=d>65?2.8:-.8;
 if(m.brace&&incoming)score+=2.5;
 if(m.flurry)score+=opening?2.1:b.guard>0?-2:0;
 if(m.shock)score+=incoming||b.stagger<=0?1.15:0;
 if(m.grapple)score+=d>65&&!b.pending&&!b.guard?2.2:-1.7;
 if(m.burp)score+=b.pending||b.stamina/b.maxStamina>.45?3.1:1.1;
 if(m.spin||m.groundSmash){const n=alive.filter(c=>ai86Enemy(a,c)&&distance(a,c)<range+2).length;score+=n>=2?4+n:opening&&b.hp/b.max<.35?.6:-3.4;}
 if(ranged&&Math.hypot(b.vx||0,b.vy||0)>65&&!opening)score-=m.wind*.8;
 if(!ranged&&!m.whip&&d>range-2)score-=.35;
 const result=mem.outcomes[m.name];if(result&&result.n>=2){score+=1.1*(result.hits/result.n-.5)-1.3*result.misses/result.n-.55*result.blocks/result.n;}
 score+=(random()-.5)*(lRules.easy?2.6:1.0)/(1+intellectBonus(a.w));scored.push({m,score});}scored.sort((a,b)=>b.score-a.score);return scored[0]?.m||null;}
function ai86Steer(a,b,alive,speed,dt,turn){const q=ai86Brain(a),p=ai86Profile(a),d=distance(a,b)||1,ux=(b.x-a.x)/d,uy=(b.y-a.y)/d,sta=a.stamina/a.maxStamina,hp=a.hp/a.max,close=alive.filter(c=>ai86Enemy(a,c)&&distance(a,c)<100),incoming=close.some(c=>c.pending&&c.attackTarget===a.w.id&&c.attack-c.pending.recover<.55),ideal=p.range+(isPurple(a.w)&&a.starAway<=0&&sta>.5&&d>70?65:0);let vx=0,vy=0;
 const steer=(x,y,f)=>{let len=Math.hypot(x,y)||1;vx=x/len*speed*f;vy=y/len*speed*f;};
 const escape=f=>{let x=-ux,y=-uy;for(const c of close){if(c===b)continue;let dd=distance(a,c)||1;x+=(a.x-c.x)/dd*.85;y+=(a.y-c.y)/dd*.85;}steer(x,y,f);};
 if(q.clock>=q.next){q.next=q.clock+(.18+Math.random()*.14)/(aiSkill(a.w)*(1+intellectBonus(a.w)));q.decisionCount++;if((sta<.27||a.exhausted||hp<p.retreat&&q.pressure>.10)&&q.clock>=q.retreatReady){q.retreatUntil=q.clock+(sta<.27?1.3:1.0);q.retreatReady=q.clock+3.0;q.plan='recover';}else if(q.clock>=q.retreatUntil&&(q.plan==='recover'||q.clock>=q.until)){const crowded=alive.some(c=>c!==a&&c!==b&&c.hp>0&&c.targetId===b.w.id&&distance(c,b)<110);const frontal=Math.abs(angleDiff(Math.atan2(a.x-b.x,a.y-b.y),b.heading||0))<1.15;let bait=frontal&&!incoming&&d<ideal+24&&d>40&&sta>.48&&q.clock>q.baitReady&&Math.random()<p.bait*.42;const flank=crowded||b.guard>0||frontal&&b.pending&&b.attackTarget!==a.w.id;q.plan= bait?'bait':flank&&sta>.30&&Math.random()<p.flank?'flank':'engage';q.until=q.clock+(q.plan==='flank'?.65+Math.random()*.55:q.plan==='bait'?.42+Math.random()*.30:.4);if(q.plan==='bait')q.baitReady=q.clock+3.5;if(q.plan==='flank'){let sideScore=sign=>{let x=a.x-uy*sign*70,y=a.y+ux*sign*70;return alive.reduce((s,c)=>c===a||c===b?s:s+Math.max(0,100-Math.hypot(x-c.x,y-c.y)),0)+Math.max(0,Math.hypot((x-480)/520,(y-275)/300)-.78)*500;};q.side=sideScore(1)<=sideScore(-1)?1:-1;}}}
 // Brief retreats only: low health alone cannot cause endless running. Exhausted fighters resume when recovered.
 if(a.exhausted||q.clock<q.retreatUntil&&sta<.64){if(d<ideal+55||close.length>1)escape(.67);a.state='Recovering stamina';}
 else if(q.clock<q.retreatUntil&&hp<p.retreat){escape(.68);a.state='Tactical withdrawal';}
 else if(isTank(a.w)&&a.spearAway>0){if(a.cd<=0&&d<50&&Math.abs(turn)<.8){const m=ai86Move(a,b,alive);if(m?.bash&&startAttack(a,b,m))return [0,0];}if(d<ideal+13)escape(.38);a.state='Shield ready · spear returning';}
 else {const m=a.cd<=0&&Math.abs(turn)<.72?ai86Move(a,b,alive):null;const punish=b.stagger>.12||b.exhausted||(!b.pending&&b.attack>.12)||b.pending&&b.attackTarget!==a.w.id;
 if(m&&(!incoming||m.wind<.33||punish)&& (q.plan!=='bait'||punish||incoming) && (q.plan!=='flank'||punish||d<ideal-8||m.magic||m.throwStar||m.throwSpear)){if(startAttack(a,b,m))return [0,0];}
 if(q.plan==='bait'&&d<ideal+24&&!punish){steer(-ux-uy*q.side*.7,-uy+ux*q.side*.7,.47);a.state='Baiting an attack';}
 else if(q.plan==='flank'&&d<ideal+85&&!punish){let radial=clampCombat((d-ideal)/45,-.65,.85);steer(ux*radial-uy*q.side,uy*radial+ux*q.side,.78);a.state='Flanking';}
 else if(d>ideal+5||!m&&a.cd<=0&&d>ideal-5){let lead=Math.min(.18,d/480);steer(b.x-a.x+(b.vx||0)*lead,b.y-a.y+(b.vy||0)*lead,.92);a.state=punish?'Punishing opening':'Closing in';}
 else if(d<ideal-12){escape(.36);a.state='Maintaining range';}
 else if(incoming){steer(-ux-uy*q.side*.55,-uy+ux*q.side*.55,.48);a.state='Reading attack';}
 else if(a.cd>0&&d<ideal+8){steer(-uy*q.side,ux*q.side,.24);a.state='Watching opening';}
 else a.state='Ready';}
 // Soft separation and ellipse-edge steering are applied only during free locomotion.
 for(const c of alive){if(c===a||c===b)continue;let dd=distance(a,c);if(dd>0&&dd<76){let k=(76-dd)/76*speed*.95;vx+=(a.x-c.x)/dd*k;vy+=(a.y-c.y)/dd*k;}}
 const nx=(a.x-480)/520,ny=(a.y-275)/300,edge=Math.hypot(nx,ny);if(edge>.82){let ex=nx/520,ey=ny/300,len=Math.hypot(ex,ey)||1;ex/=len;ey/=len;let out=vx*ex+vy*ey;if(out>0){vx-=ex*out*1.15;vy-=ey*out*1.15;if(Math.hypot(vx,vy)<speed*.18){vx=-ey*q.side*speed*.45-ex*speed*.20;vy=ex*q.side*speed*.45-ey*speed*.20;}}}return [vx,vy];}
const ai86OldStrike=strike;
strike=function(a,b,m){if(!b||!ai86Enemy(a,b))return ai86OldStrike(a,b,m);const hp=b.hp,guard=b.guard>0,stagger=b.stagger||0;const r=ai86OldStrike(a,b,m);if(b.hp<hp)cue(a.w,m,'hit');if(!controlled(a)&&!isBeast(a.w)){const mem=ai86Memory(a,b);mem.attempts++;if(b.hp<hp){mem.hits++;mem.damage+=hp-b.hp;}else if(!guard&&!(b.stagger>stagger))mem.misses++;if(guard)mem.blocks++;const o=mem.outcomes[m.name]||={n:0,hits:0,misses:0,blocks:0};o.n++;if(b.hp<hp||b.stagger>stagger)o.hits++;else if(!guard)o.misses++;if(guard)o.blocks++;}return r;};
const ai86OldStart=startAttack;
startAttack=function(a,b,m){const r=ai86OldStart(a,b,m);if(r)cue(a.w,m,'move');if(r&&!controlled(a)&&!isBeast(a.w)){const q=ai86Brain(a);q.recent=[m.name,...q.recent].slice(0,5);q.plan='engage';q.until=q.clock+.20;}return r;};
function tickPoison(dt){for(const b of fighters){if(b.hp>0&&b.burnTime>0){const elapsed=Math.min(dt,b.burnTime);b.burnTime=Math.max(0,b.burnTime-dt);b.hp=Math.max(0,b.hp-elapsed*2);if(b.hp<=0){b.pending=null;b.attack=0;b.guard=0;b.defeatedBy=b.burnSource;order.push(b.w.id);note(b.w.n+" defeated by fire");window.playDeathVoice?.(b);continue;}}if(b.hp<=0||!(b.poisonTime>0))continue;const elapsed=Math.min(dt,b.poisonTime);b.poisonTime=Math.max(0,b.poisonTime-dt);b.hp=Math.max(0,b.hp-elapsed*b.poisonRate);if(b.hp<=0){b.pending=null;b.attack=0;b.guard=0;b.defeatedBy=b.poisonSource;order.push(b.w.id);note(b.w.n+' defeated by poison');window.playDeathVoice?.(b);}}}
function step(t){if(!running)return;let dt=Math.max(0,Math.min(.05,(t-last)/1000));last=t;if(finishDelay>0){finishDelay-=dt;for(let a of fighters){a.attack=Math.max(0,(a.attack||0)-dt);a.hit=Math.max(0,(a.hit||0)-dt);a.wardFlash=Math.max(0,(a.wardFlash||0)-dt);a.guard=Math.max(0,(a.guard||0)-dt);}if(finishDelay<=0){finishDelay=0;finish();}else requestAnimationFrame(step);return;}/* Background music uses the looping audio element. */tickPoison(dt);let alive=fighters.filter(f=>f.hp>0);
for(let a of alive){for(let k of ['cd','hit','guard','dodge','attack','think','tacticTime','defenceCd','flinchLock','knockTime','stagger','guardImpact','guardBreak','wardFlash','spearAway','blinkCd','blinkPose','fistFlash','starAway','slowTime','confused','confusionImmune','burpCd','smashCd','vanish85','rareCd85'])a[k]=Math.max(0,(a[k]||0)-dt);staminaTick(a,dt);if(!controlled(a)&&!isBeast(a.w))ai86Observe(a,alive,dt);if(a.guard>0&&a.guardType==='Parry')a.parryAge=(a.parryAge||0)+dt;if(!Number.isFinite(a.heading))a.heading=Math.atan2(480-a.x,275-a.y);if(a.knockTime>0){a.x+=a.knockX*dt;a.y+=a.knockY*dt;bound(a);}}
for(let a of alive){if(a.attack>0||a.pending||a.guard>0||a.defencePlan||a.stagger>0)continue;let b=targetOf(a);if(!b||(!controlled(a)&&a.think<=0)){if(!controlled(a)&&!isBeast(a.w))ai86Target(a,alive);else pickTarget(a,alive);}}
for(const a of alive){const b=targetOf(a);if(b&&!controlled(a))tryBudBlink(a,b,alive);}
planDefences(alive);
// Predictive approach, committed facing and brief tactical footwork (no continuous orbit).
for(let a of alive){if(a.hp<=0)continue;if(a.confused>0){a.heading+=dt*5.7;a.vx=a.vy=0;a.state="Confused";continue;}let b=a.attack>0||a.pending?fighters.find(f=>f.w.id===a.attackTarget&&f.hp>0):(a.guard>0||a.defencePlan)?fighters.find(f=>f.w.id===(a.defencePlan?.target??a.guardSource)&&f.hp>0)||targetOf(a):targetOf(a);let vx=0,vy=0,speed=(69+Math.min(65,7*a.w.s[2]))*(1+skillBonus(a.w).speed)*tavMult83(a.w,'speed')*(isBeast(a.w)?a.w.beastSpeed:fighterRole(a.w).pace)*(a.slowTime>0?.65:a.poisonTime>0?.70:1)*((testMode||lRules.easy)&&a.w.ai?.88:1);if(controlled(a)){[vx,vy]=manualMovement(a,speed,window.gladiatorInputKeys?.(a.w.id));}else if(b){let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,desired=Math.atan2(dx,dy);let turn=angleDiff(desired,a.heading);let rate=a.pending?13:a.attack>0?5:12;a.heading+=clampCombat(turn,-rate*dt,rate*dt);a.face=dx>=0?1:-1;let mage=isMage(a.w),ideal=isAlf(a.w)?57:isPurple(a.w)?160:isHaze(a.w)?83:mage?119:isTank(a.w)?(a.spearAway>0?52:59):Math.max(BODY_GAP+3,reachOf(a,COMBAT_MOVES[0])-4);
const meleeThreat=mage&&!isMage(b.w);const retreat=(fraction)=>{let rx=-ux,ry=-uy;let nx=(a.x-480)/520,ny=(a.y-275)/300;let edge=Math.hypot(nx,ny);if(edge>.78){let ex=nx/520,ey=ny/300,el=Math.hypot(ex,ey)||1;ex/=el;ey/=el;let outward=rx*ex+ry*ey;if(outward>0){rx-=ex*outward*1.65;ry-=ey*outward*1.65;let len=Math.hypot(rx,ry);if(len<.25){let sign=(a.w.id%2?1:-1);rx=-ey*sign-ex*.25;ry=ex*sign-ey*.25;}}}let len=Math.hypot(rx,ry)||1;vx=rx/len*speed*fraction;vy=ry/len*speed*fraction;};
if(a.hazeHeld||a.hazeGrab){a.state=a.hazeHeld?'Caught by whip':'Pulling opponent';}else if(isBud(a.w)&&a.blinkPose>0){a.state='Teleport';}
else if(a.dodge>0){vx=a.dvx;vy=a.dvy;}
else if(a.stagger>0){a.state=a.staggerType||'Staggered';}
else if(a.pending){let m=a.pending;let need=Math.max(BODY_GAP+1,reachOf(a,m)-4);if(m.beastCharge){let q=1-(a.attack-m.recover)/m.wind;if(q>.33){a.heading=m.chargeHeading;vx=Math.sin(m.chargeHeading)*speed*m.beastCharge;vy=Math.cos(m.chargeHeading)*speed*m.beastCharge;a.state=m.name;}}else if(!m.magic&&!m.throwSpear&&!m.throwStar&&!m.spin&&!m.whip&&!m.groundSmash&&!m.beastStomp&&d>need){let v=Math.min(speed*1.3,(d-need)*12);vx=ux*v;vy=uy*v;}else if(meleeThreat&&d<ideal-12){retreat(.065);}else if(d<BODY_GAP){vx=-ux*30;vy=-uy*30;}}
else if(a.attack>0||a.guard>0||a.defencePlan){if(!isBeast(a.w)&&fighterRole(a.w).rangedReach<1&&!a.guard&&!a.defencePlan&&d>ideal+10){vx=ux*speed*.55;vy=uy*speed*.55;}else if(meleeThreat&&d<ideal-10){retreat((a.guard>0||a.defencePlan?.type==='Parry') ? .08 : .12);}else if(d<BODY_GAP){vx=-ux*25;vy=-uy*25;}}
else if(!isBeast(a.w)){[vx,vy]=ai86Steer(a,b,alive,speed,dt,turn);}
else if(a.exhausted){a.state='Recovering stamina';if(d<ideal+7){if(meleeThreat)retreat(.40);else{vx=-ux*speed*.32;vy=-uy*speed*.32;}}}
else if(isBeast(a.w)){let m=a.cd<=0&&Math.abs(turn)<.95?nextMove(a,b):null;if(m&&d<=reachOf(a,m)+2)startAttack(a,b,m);else if(d>46){vx=ux*speed;vy=uy*speed;a.state="Hunting";}else a.state="Preparing attack";}
if(!a.blinkPose&&!a.pending&&!a.attack&&!a.guard&&!a.dodge&&!a.defencePlan&&!a.stagger){for(let c of alive){if(c===a||c===b||c.hp<=0)continue;let dd=distance(a,c);if(dd<52&&dd>.01){let k=(52-dd)/52*speed*.75;vx+=(a.x-c.x)/dd*k;vy+=(a.y-c.y)/dd*k;}}}}
else if(a.dodge>0){vx=a.dvx;vy=a.dvy;}
let blend=1-Math.exp(-dt*(a.dodge>0?28:15));a.vx=(a.vx||0)+(vx-(a.vx||0))*blend;a.vy=(a.vy||0)+(vy-(a.vy||0))*blend;let mag=Math.hypot(a.vx,a.vy),limit=a.dodge>0?145:speed*(a.pending?.beastCharge||1.35);if(mag>limit){a.vx*=limit/mag;a.vy*=limit/mag;}a.x+=a.vx*dt;a.y+=a.vy*dt;bound(a);}
// Iterative capsule separation, including head/helmet clearance. Remove inward velocity rather than repeatedly pushing models through each other.
for(let pass=0;pass<5;pass++)for(let i=0;i<alive.length;i++)for(let j=i+1;j<alive.length;j++){
 let a=alive[i],b=alive[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d>=BODY_GAP)continue;
 if(d<.001){dx=Math.cos(i+j);dy=Math.sin(i+j);d=.001;}let ux=dx/Math.hypot(dx,dy),uy=dy/Math.hypot(dx,dy),push=(BODY_GAP-d)*.5;
 a.x-=ux*push;a.y-=uy*push;b.x+=ux*push;b.y+=uy*push;bound(a);bound(b);
 let av=(a.vx||0)*ux+(a.vy||0)*uy,bv=(b.vx||0)*ux+(b.vy||0)*uy;if(av>bv){let impulse=(av-bv)*.5;a.vx-=ux*impulse;a.vy-=uy*impulse;b.vx+=ux*impulse;b.vy+=uy*impulse;}
}
tickHazeGrapples(dt);
planDefences(alive);
// Resolve contact once, at the matching animation impact keyframe. Dead targets never get retargeted mid-swing.
for(let a of alive){if(a.hp<=0||!a.pending)continue;let m=a.pending,b=fighters.find(f=>f.w.id===a.attackTarget&&f.hp>0);if((m.magic||m.throwSpear||m.throwStar)&&!m.flight&&a.attack<=m.recover+m.travel){launchMagic(a,b,m);if(m.throwStar&&m.flight){a.starAway=m.travel+Math.max(.2,.55-skillBonus(a.w).star);a.starFlight={...m.flight,travel:m.travel,height:m.height,total:a.starAway};}if(m.throwSpear&&m.flight){a.spearAway=3.2-skillBonus(a.w).recall-(m.cap?.recall||0);a.spearFlight={...m.flight,travel:m.travel,height:m.height,serial:a.attackSerial,total:a.spearAway};}}
if(!m.rareArea85&&(m.cap?.combo||m.beastCombo)&&!m.comboFirst&&a.attack<=m.recover+m.wind*.48){m.comboFirst=true;if(b?.hp>0)strike(a,b,{...m,mult:m.mult*.45,comboPart:true});if(a.pending!==m)continue;}if(m.flurry){let phase=1-(a.attack-m.recover)/m.wind;let count=m.flurryHits||0;while(count<2&&phase>=[.38,.70][count]&&a.pending===m&&b?.hp>0){m.flurryHits=++count;strike(a,b,{...m,mult:m.mult/3,flurry:false,flurryPart:true});}if(a.pending!==m)continue;}if(a.attack<=m.recover){a.pending=null;if(m.rareSummon85){rareSummon85(a);}else if(m.rareArea85&&!m.beastStomp){magicImpacts.push({x:a.x,y:a.y,h:.22,element:m.rareSpore85?'poison':'hammerWave',hue:m.rareSpore85?0x8cea47:0xd6b16a,size:reachOf(a,m)/48});for(const enemy of alive){if(enemy!==a&&enemy.hp>0&&distance(a,enemy)<=reachOf(a,m)+5)strike(a,enemy,m);}}else if(m.groundSmash||m.beastStomp){magicImpacts.push({x:a.x,y:a.y,h:.08,element:'hammerWave',hue:0xe9c294,size:reachOf(a,m)/48});tone(70,.40,'triangle',.12);for(const enemy of alive){if(enemy!==a&&enemy.hp>0&&distance(a,enemy)<=reachOf(a,m)+5)strike(a,enemy,m);}}else if(m.burp){magicImpacts.push({x:a.x,y:a.y,h:.87,element:'burpCloud',hue:0xb5c65b,size:.65,angle:a.heading});tone(73,.38,'sawtooth',.08);strike(a,b,m);}else if(m.spin){for(const enemy of alive){if(a.stagger>0||a.hp<=0)break;if(enemy!==a&&enemy.hp>0&&distance(a,enemy)<=reachOf(a,m)+5)strike(a,enemy,m);}}else strike(a,b,m.flurry?{...m,mult:m.mult/3,flurry:false}:(m.cap?.combo||m.beastCombo)?{...m,mult:m.mult*.55}:m);}}
syncManualHUD();draw();alive=fighters.filter(f=>f.hp>0);const missionLost=lRules.mission66&&lRules.mode==='ai'&&!alive.some(f=>!f.w.ai);if(missionLost||alive.length<=1||beastOver(alive)){if(missionLost){for(const f of alive)if(!order.includes(f.w.id))order.push(f.w.id);}else if(alive[0])order.push(alive[0].w.id);if(lRules.splat!==false){finishDelay=.85;requestAnimationFrame(step);}else finish();return;}requestAnimationFrame(step);}
let lRules={mode:"ai",rounds:0,easy:false,reward:1,shop:true,stats:true,bars:true,splat:true};
const fighterNames=['Papa Herb','Shroomette','Ganjalf','GreenBeard','Budette','Lady Haze','Purple Haze','AlfredoHemp'];
const characterIds=['papa-herb','shroomette','ganjalf','greenbeard','budette','lady-haze','purple-haze','alfredo-hemp'];
const count=()=>+$('lCount').value;
 // END generated combat declarations
 if(picks.length<(options?.beast?1:2)||picks.length>8||picks.some(id=>!characterIds.includes(id)))throw Error('Invalid fighter selection');
 const keys=picks.map(()=>new Set());
 if(options?.style==='manual'){
  window.gladiatorControlsFighter=id=>id>=0&&id<picks.length;
  window.gladiatorInputKeys=id=>keys[id];
 }
 W=picks.map((id,i)=>Object.assign(make(i,'Player '+(i+1),fighterNames[characterIds.indexOf(id)]),{characterId:id,skin:i}));
 W.forEach((w,i)=>{if(options?.builds?.[i])applyCareer(w,options.builds[i]);});
 if(options?.beast){lRules.mode='beast';lRules.partySize=picks.length;round=Math.max(0,(options.wave||1)-1);}
 beginBattle();
 if(options?.beast){
  advanceBeastEntry(1);
  for(let i=0;i<picks.length;i++){const a=2*Math.PI*i/picks.length;fighters[i].x=480+Math.cos(a)*34;fighters[i].y=275+Math.sin(a)*34;}
 }
 const beastRoster=()=>W.slice(picks.length).map(w=>({id:w.id,n:w.n,beast:w.beast,characterId:w.characterId,skin:w.skin,beastHP:w.beastHP,level:w.level}));
 const frames=[];
 const visible='x y vx vy heading phase hp max stamina maxStamina state attack attackMax attackSerial attackTarget blinkPose burnTime confused dodge dodgeMax dvx dvy exhausted fistFlash guard guardBreak guardBreakMax guardImpact guardMax guardStyle guardType hazeGrab hit hitClip hitMax knockTime move pending poisonTime reactionId slowTime spearAway spearFlight stagger staggerMax starAway starFlight targetId cd defenceCd exhausted targetId vanish85 visualClash77 visualMiss77 visualSide77 wardFlash wardFlashAngle wardFlashBroken wardFlashHeight'.split(' ');
 function snapshot(){
  if(cues.length||sounds.length||deaths.length||greenHits.length||magicImpacts.length)
   effects[frames.length]={cues:cues.splice(0),sounds:sounds.splice(0),deaths:deaths.splice(0),hits:greenHits.splice(0),magic:magicImpacts.splice(0)};
  frames.push(fighters.map(f=>{
   const sample={};
   for(const key of visible){
    const v=f[key];
    if(v!==undefined&&v!==null&&v!==false&&v!==0)sample[key]=typeof v==='number'?Math.round(v*1000)/1000:v;
   }
   return JSON.parse(JSON.stringify(sample));
  }));
 }
 let tick=0;
 if(options)return {
  beastRoster,
  input(id,dirs,action){
   if(!keys[id]||options.style!=='manual')return;
   keys[id]=new Set(dirs);controlledId=id;manualKeys.clear();
   for(const dir of keys[id])manualKeys.add(dir);
   if(Number.isInteger(action)&&action>=0&&action<8)activateMove(action);
   else if(['Block','Dodge','Parry'].includes(action))manualDefend(action);
   else if(action==='Target')cycleManualTarget();
  },
  advance(){
   for(let i=0;i<3&&running;i++)step(++tick*1000/60);
   particles.length=0;snapshot();const frame=frames.pop(),fx=effects[0];delete effects[0];
   const timedOut=tick>=60*300;
   let winner=running?null:order.at(-1);
   if(running&&timedOut){
    const standings=[...fighters].sort((a,b)=>b.hp/b.max-a.hp/a.max);
    winner=standings[0].hp/standings[0].max===standings[1].hp/standings[1].max?-1:standings[0].w.id;
   }
   if(options.beast&&winner!==null)winner=fighters.some(f=>f.w.beast&&f.hp>0)?-1:0;
   const eliminations=winner===null?null:picks.map((_,id)=>fighters.slice(0,picks.length).filter(f=>f.hp<=0&&f.w.id!==id&&f.defeatedBy===id).length);
   return {frame,fx,winner,eliminations};
  }
 };
 snapshot();

 while(running&&tick<60*300){
  step(++tick*1000/60);
  if(tick%6===0||!running)snapshot();
  particles.length=0;
 }
 if(running||order.length!==picks.length)throw Error('Battle did not resolve');
 return {version:1,hz:10,duration:tick/60,winner:order.at(-1),frames,effects};
}
