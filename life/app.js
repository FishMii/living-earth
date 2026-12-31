const tabs=document.querySelectorAll('nav button');
tabs.forEach(b=>b.addEventListener('click',()=>{
  tabs.forEach(x=>x===b?x.setAttribute('aria-current','page'):x.removeAttribute('aria-current'));
  document.querySelectorAll('.page').forEach(p=>p.classList.toggle('on',p.id===b.dataset.p));
}));
