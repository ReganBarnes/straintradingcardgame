/* V75 HUD only. Existing attack, camera, model and progression code remains unchanged. */
(function(){
 const arena=$('arenaScreen'),controls=$('arenaHud').querySelector('.cameraControls');
 const hud=document.createElement('div');hud.id='hud75';hud.hidden=true;
 hud.innerHTML=`<div id="round75" class="art75"></div><div id="logo75" class="art75" aria-label="PapaHerb Gladiators"></div><div id="clock75" class="art75" title="Elapsed battle time">0:00</div><div id="arena75" class="art75">ARENA: Mushroom Kingdom</div><div id="roster75"><div class="head75" aria-label="Gladiators"></div><div id="rows75"></div></div><div id="player75"><div id="panel75" class="art75"></div><div id="plate75" class="art75"></div><div id="portrait75"></div><div id="rim75" class="art75"></div><div id="level75" class="art75"></div><div id="bars75"><div class="line75"><span class="ico75">♥</span><div class="track75"><i id="hp75"></i><b id="hpText75"></b></div></div><div class="line75"><span class="ico75">⚡</span><div class="track75"><i id="st75"></i><b id="stText75"></b></div></div><div class="line75"><span class="ico75">XP</span><div class="track75"><i id="xp75"></i><b id="xpText75"></b></div></div></div></div><div id="wallet75"><div class="coin75 gold75" title="Career gold"><span id="gold75"></span></div><div class="coin75 xp75" title="Available XP"><span id="totalXP75"></span></div><button class="coin75 pot75" id="pot75" type="button" aria-label="Mission potions" title="Mission potions"><span id="potText75"></span></button><button id="gear75" type="button" aria-label="Camera and battle controls" title="Camera and battle controls" aria-expanded="false"></button></div>`;
 arena.append(hud);arena.classList.add('hudActive75');
 const potion=$('potionBar66');if(potion){arena.append(potion);potion.classList.add('hudPotion75');}
 $('gear75').onclick=()=>{const open=controls.classList.toggle('open75');$('gear75').setAttribute('aria-expanded',String(open));potion?.classList.remove('open75');};
 $('pot75').onclick=()=>{if(potion&&!potion.hidden){potion.classList.toggle('open75');controls.classList.remove('open75');$('gear75').setAttribute('aria-expanded','false');}};
 const set=(id,value)=>{const el=$(id),v=String(value);if(el.textContent!==v)el.textContent=v;};
 const num=v=>Math.max(0,Math.ceil(Number(v)||0));const percent=(v,max)=>Math.min(100,Math.max(0,(Number(v)||0)/Math.max(1,max||1)*100));
 const teamColors=['#397723','#155b8d','#77238a','#9a6911','#92352c','#276c6e','#974f77','#51556a','#69542e','#526d43'];
 function pic(el,w){let src=isBeast(w)?'':portraitFor(w);if(el._src===src&&el._beast===w.beast)return;el._src=src;el._beast=w.beast;el.replaceChildren();if(src){const img=document.createElement('img');img.src=src;img.alt='';el.append(img);}else el.textContent='🐾';}
 let clockStart=0,wasIntro=false,prevRoster='',rowEls=[];
 function resetClock(){clockStart=0;wasIntro=false;controls.classList.remove('open75');potion?.classList.remove('open75');$('gear75').setAttribute('aria-expanded','false');}
 function drawHud(){
  const active=!$('game').hidden&&screen==='arena';hud.hidden=!active||!!battleIntro;
  if(!active){resetClock();return;}
  if(battleIntro){if(!wasIntro)resetClock();wasIntro=true;return;}
  wasIntro=false;if(running&&!clockStart)clockStart=performance.now();
  const focus=controlledFighter()||fighters.find(a=>!a.w.ai&&a.w.id===selected)||fighters.find(a=>!a.w.ai)||fighters[selected]||fighters[0],w=focus?.w;if(!w)return;
  const secs=window.gladiatorSharedSeconds?Math.floor(window.gladiatorSharedSeconds()):clockStart?Math.floor((performance.now()-clockStart)/1000):0;
  set('clock75',Math.floor(secs/60)+':'+String(secs%60).padStart(2,'0'));set('round75',lRules.mode==='beast'?'WAVE '+(round+1):'ROUND '+(round+1)+(lRules.rounds?' / '+lRules.rounds:''));
  set('arena75','ARENA: '+(window.arena76Name?.(lRules.arena76Active)||'Mushroom Kingdom Arena'));
  set('plate75','P'+(w.id+1)+' · '+className(w));set('level75','Lv. '+w.level);pic($('portrait75'),w);
  $('hp75').style.width=percent(focus.hp,focus.max)+'%';set('hpText75',num(focus.hp)+' / '+num(focus.max));$('st75').style.width=percent(focus.stamina,focus.maxStamina)+'%';set('stText75',num(focus.stamina)+' / '+num(focus.maxStamina));
  const needed=w.level*50,progress=Math.max(0,w.xp-(w.level-1)*w.level*25);$('xp75').style.width=percent(progress,needed)+'%';set('xpText75',num(progress)+' / '+needed);set('gold75',num(w.gold).toLocaleString());set('totalXP75',window.careerTraining.balance(w).toLocaleString());const inv=w.career66?.inventory||{};set('potText75',num(inv.heal)+num(inv.stamina));$('pot75').disabled=!potion||potion.hidden;$('pot75').title=$('pot75').disabled?'Potions are usable during career missions':'Use mission potions';
  const rosterKey=fighters.map(a=>a.w.id+':'+a.w.characterId+':'+a.w.n).join('|');
  if(rosterKey!==prevRoster){prevRoster=rosterKey;rowEls=[];$('rows75').replaceChildren();fighters.forEach((a,i)=>{const r=document.createElement('div');r.className='row75';r.innerHTML='<div class="face75"></div><div><div class="name75"><span class="p75"></span><span></span></div><div class="rhp75"><i></i></div><div class="hpnum75"></div></div>';r.style.setProperty('--c',teamColors[i%teamColors.length]);r.querySelector('.p75').textContent='P'+(i+1);r.querySelector('.name75 span:last-child').textContent=a.w.n;rowEls.push(r);$('rows75').append(r);});}
  fighters.forEach((a,i)=>{const r=rowEls[i];if(!r)return;pic(r.querySelector('.face75'),a.w);r.classList.toggle('focus75',a===focus);r.classList.toggle('dead75',a.hp<=0);r.querySelector('.rhp75 i').style.width=percent(a.hp,a.max)+'%';r.querySelector('.hpnum75').textContent=num(a.hp)+' / '+num(a.max)+' HP';});
  for(const el of $('hotbar').querySelectorAll('.moveSlot')){const name=el.querySelector('b')?.textContent||'';const kind=/block|shield|parry|guard|counter/i.test(name)?'shield':/blink|teleport|dash|dodge|quick|flurry|speed/i.test(name)?'dash':/heavy|smash|power|overhead|lightning|fire|frost|magic|venom|poison|shock|whirl|burp|thunder|arcane|blast/i.test(name)?'power':'sword';el.style.setProperty('--move75','var(--art75-'+kind+')');}
 }
 // HUD reads existing state only. Native controls keep their original callbacks.
 setInterval(drawHud,100);
})();
