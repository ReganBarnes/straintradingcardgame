
(function(){
 const home=document.getElementById('frontHome');
 for(const id of ['menuJoin','menuHost','menuSettings']){
  const b=document.getElementById(id);
  b.addEventListener('click',function(e){
   if(b.dataset.replay48==='1'){delete b.dataset.replay48;return;}
   e.preventDefault();e.stopImmediatePropagation();
   if(home.dataset.transition48==='1')return;
   home.dataset.transition48='1';b.classList.add('pressed48');
   setTimeout(()=>{b.classList.remove('pressed48');delete home.dataset.transition48;b.dataset.replay48='1';b.click();},matchMedia('(prefers-reduced-motion: reduce)').matches?0:165);
  },true);
 }
})();
