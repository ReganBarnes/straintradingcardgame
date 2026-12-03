
// V57 settings - independent presentation; all controls update the actual engine.
(function(){
 const defaults={master:100,music:100,sfx:100,ui:100,device:matchMedia('(pointer:coarse)').matches?'mobile':'pc',battle:'sim',difficulty:'normal',shop:true,stats:true};
 let p={...defaults};try{const o=JSON.parse(localStorage.getItem('phGlorySettingsV57')||'null');if(o)for(const k of Object.keys(defaults)){if(typeof o[k]===typeof defaults[k])p[k]=o[k];}}catch(e){}
 for(const k of ['master','music','sfx','ui'])p[k]=Math.max(0,Math.min(100,Number(p[k])||0));if(!['pc','mobile'].includes(p.device))p.device=defaults.device;if(!['sim','manual'].includes(p.battle))p.battle='sim';if(!['normal','easy'].includes(p.difficulty))p.difficulty='normal';
 const persist=()=>{try{localStorage.setItem('phGlorySettingsV57',JSON.stringify(p))}catch(e){}};
 window.sfxFactor57=()=>p.master*p.sfx/10000;window.uiFactor57=()=>p.master*p.ui/10000;
 const oldMusic=syncBackgroundMusic;syncBackgroundMusic=function(){bgMusic.volume=.32*p.master*p.music/10000;return oldMusic.apply(this,arguments)};
 function applyAudio(){syncBackgroundMusic();const a=$('menuClickSfx');if(a){a.volume=.65*window.uiFactor57();if(!a.volume)a.pause();}window.syncSelectionVoice58?.(); }
 function device(){document.body.dataset.inputProfile=p.device;const m=p.device==='mobile';$('manualBlock').textContent=m?'Block':'Q · Block';$('manualParry').textContent=m?'Parry':'E · Parry';$('manualDodge').textContent=m?'Dodge':'Space · Dodge';$('manualNextTarget').textContent=m?'Target':'Tab · Target';document.querySelector('#manualHud .manualActions .muted').textContent=m?'Touch arrows · tap moves · defend':'WASD / arrows · 1–8 / numpad';$('hint57').textContent=m?'Touch arrows to move. Tap ability slots, Block, Parry and Dodge.':'WASD / arrows: move · 1–8: abilities · Q: block · E: parry · Space: dodge · Tab: target';manualKeys.clear();}
 function setDefaults(mode){$('lControl').value=p.battle;if(mode==='online'){$('lDifficulty').value='normal';$('lShop').checked=true;$('lStats').checked=true;}else{$('lDifficulty').value=p.difficulty;$('lShop').checked=p.shop;$('lStats').checked=p.stats;}}
 const oldMode=$('lMode').onchange;$('lMode').onchange=function(...args){setDefaults(this.value);return oldMode.apply(this,args)};
 const oldOpen=openHostSelection;openHostSelection=function(mode){setDefaults(mode);return oldOpen.apply(this,arguments)};
 // In the current offline-only game, host settings may still be changed per match.
 for(const [id,key] of [['device57','device'],['battle57','battle'],['difficulty57','difficulty']]){$(id).value=p[key];$(id).onchange=()=>{p[key]=$(id).value;persist();if(key==='device')device();else setDefaults($('lMode').value);};}
 for(const b of document.querySelectorAll('#stage57 [data-step]'))b.onclick=()=>{const s=$(b.dataset.step);s.selectedIndex=(s.selectedIndex+(+b.dataset.dir)+s.options.length)%s.options.length;s.dispatchEvent(new Event('change',{bubbles:true}));};
 for(const [id,key] of [['shop57','shop'],['stats57','stats']]){$(id).checked=p[key];$(id).onchange=()=>{p[key]=$(id).checked;persist();setDefaults($('lMode').value);};}
 for(const k of ['master','music','sfx','ui']){const id='vol'+k[0].toUpperCase()+k.slice(1),el=$(id);const draw=()=>{el.style.setProperty('--fill',p[k]+'%');$(id+'Out').textContent=p[k]+'%';};el.value=p[k];draw();el.oninput=()=>{p[k]=Number(el.value);draw();if(k==='music'&&p.music>0&&!menuPrefs.music)setPref('music',true);applyAudio();persist();};}
 // Do not override the user's existing master mute. Music volume 0 provides mute, nonzero re-enables soundtrack.
 if(!menuPrefs.music){p.music=0;$('volMusic').value=0;$('volMusic').style.setProperty('--fill','0%');$('volMusicOut').textContent='0%';}
 const priorSync=syncPrefs;syncPrefs=function(){const r=priorSync.apply(this,arguments);applyAudio();return r};
 const stage=$('stage57'),screenEl=$('frontSettings');function resize(){if(screenEl.hidden||$('frontMenu').hidden)return;const r=screenEl.getBoundingClientRect();stage.style.transform=`scale(${r.width/1648},${r.height/928})`;}
 const ro=new ResizeObserver(resize);ro.observe(screenEl);window.addEventListener('resize',resize);const priorFront=frontPage;frontPage=function(name){const r=priorFront.apply(this,arguments);if(name==='settings'){resize();syncPrefs();}return r;};
 setDefaults($('lMode').value);device();syncPrefs();resize();
})();
