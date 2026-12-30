const tabs=document.querySelectorAll('nav button');
tabs.forEach(b=>b.addEventListener('click',()=>{
  tabs.forEach(x=>x===b?x.setAttribute('aria-current','page'):x.removeAttribute('aria-current'));
  document.querySelectorAll('.page').forEach(p=>p.classList.toggle('on',p.id===b.dataset.p));
}));
document.getElementById('rows').innerHTML=Array.from({length:20},(_,i)=>`<div class="row">Row ${i+1}</div>`).join('');
document.getElementById('gallery').innerHTML=
 UI.search('Search by name or ID')+
 '<div class="stats">'+UI.stat(12,'Total Residents')+UI.stat(3,'Total Groups')+'</div>'+
 '<h2>Residents</h2>'+UI.person('Mochi','Zodiac','#C9785D')+UI.person('Pebble')+
 '<h2>Buttons</h2><button class="btn">Primary</button><button class="btn secondary">Secondary</button><button class="btn" disabled>Disabled</button>'+
 '<h2>States</h2><div class="card"><div class="skeleton" role="status" aria-label="Loading"></div></div>'+
 UI.empty('No Residents Yet','Your world is waiting for its first resident.')+
 '<div class="card" role="alert"><b>Something went wrong</b><p>Please try again.</p><button class="btn secondary">Retry</button></div>';
document.getElementById('demo').onclick=()=>{
  const names=['Mochi','Pebble','Fern','Clover','Biscuit','Willow','Maple','Sunny','Olive','Hazel','Poppy','Acorn'];
  const g=openSheet('Zodiac',`<p>${UI.dot('#C9785D')}12 members (sample)</p>`+names.map(n=>`<button class="card person" data-n="${n}">${UI.avatar(n)}<b>${n}</b></button>`).join(''));
  g.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>openSheet(b.dataset.n,`<div class="card"><b>Primary Group</b><p>${UI.dot('#C9785D')}Zodiac</p><b>All Groups</b><p>Zodiac, Animals</p></div>`));
};
