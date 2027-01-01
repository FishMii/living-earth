const tabs=document.querySelectorAll('nav button');
tabs.forEach(b=>b.addEventListener('click',()=>{
  tabs.forEach(x=>x===b?x.setAttribute('aria-current','page'):x.removeAttribute('aria-current'));
  document.querySelectorAll('.page').forEach(p=>p.classList.toggle('on',p.id===b.dataset.p));
  if(b.dataset.p==='earth'){
    const page=document.getElementById('earth');
    if(page)try{page.scrollTo({top:0,behavior:'instant'})}catch(e){page.scrollTop=0}
  }
}));
