
// V54: menu-only sound effects; delegated events also cover dynamically generated controls.
(function(){
 const sfx=document.getElementById('menuClickSfx');
 sfx.volume=.65;
 const controls='button, [role="button"], input[type="button"], input[type="submit"], input[type="checkbox"], input[type="radio"], summary';
 const menus='#frontMenu, #setup, #managementScreen, #skillBrowser, #skillTree69, #mission70';
 const enabled=()=>!muted&&menuPrefs.sound;
 function target(e){
  const b=e.target instanceof Element?e.target.closest(controls):null;
  if(!b||b.disabled||b.getAttribute('aria-disabled')==='true'||b.closest('[hidden], [inert]')||!b.getClientRects().length)return null;
  return b;
 }
 function play(){
  if(!enabled()||(window.uiFactor57?.()??1)<=0)return;
  try{sfx.volume=.65*(window.uiFactor57?.()??1);sfx.currentTime=0;const p=sfx.play();if(p)p.catch(()=>{});}catch(e){}
 }
 function enforceMute(){if(!enabled()){sfx.pause();try{sfx.currentTime=0;}catch(e){}}}
 document.addEventListener('pointerover',e=>{
  if(!e.isTrusted||e.pointerType==='touch')return;
  const b=target(e);
  if(!b||!b.closest('#frontHome')||(e.relatedTarget instanceof Node&&b.contains(e.relatedTarget)))return;
  play();
 },true);
 document.addEventListener('click',e=>{
  // Navigation handlers replay clicks programmatically after animations; ignore those.
  if(!e.isTrusted)return;
  const b=target(e);
  if(b&&b.closest(menus))play();
  queueMicrotask(enforceMute);
 },true);
 const syncBeforeSfx=syncPrefs;
 syncPrefs=function(...args){const result=syncBeforeSfx.apply(this,args);enforceMute();return result;};
 document.addEventListener('change',enforceMute);
})();
