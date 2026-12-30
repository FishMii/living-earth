const byId=id=>document.getElementById(id);
const fmt=d=>new Date(d+'T00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
const primary=r=>r.groups[0]||'';
let emptyWorld=false;
function openProfile(r){
  openSheet(r.name,`<div class="card person">${UI.avatar(r.name)}<div><b>${r.name}</b><small>${r.id}</small></div></div>
  <div class="card"><b>Primary Group</b><p>${UI.dot(GROUPS[primary(r)])}${primary(r)||'No group'}</p>
  <b>All Groups</b><p>${r.groups.map(g=>UI.dot(GROUPS[g])+g).join('<br>')||'No group'}</p>
  <b>Added</b><p>${fmt(r.added)}</p><b>Location</b><p>${r.place}</p></div>`);
}
function row(r){
  const extra=r.groups.length>1?` +${r.groups.length-1}`:'';
  return `<button class="card person" data-id="${r.id}">${UI.avatar(r.name)}<div><b>${r.name}</b><small>${UI.dot(GROUPS[primary(r)])}${primary(r)||'No group'}${extra}</small><small>Added ${fmt(r.added)}</small></div><span class="chev" aria-hidden="true">›</span></button>`;
}
function renderList(){
  const q=byId('search').value.trim().toLowerCase(),g=byId('filter').value,s=byId('sort').value;
  const all=emptyWorld?[]:RESIDENTS;
  const list=all.filter(r=>(r.name+' '+r.id).toLowerCase().includes(q)&&(!g||r.groups.includes(g)));
  const az=(a,b)=>a.name.localeCompare(b.name);
  list.sort({new:(a,b)=>b.added.localeCompare(a.added),old:(a,b)=>a.added.localeCompare(b.added),az,group:(a,b)=>(primary(a)||'~').localeCompare(primary(b)||'~')||az(a,b)}[s]);
  byId('stats').innerHTML=UI.stat(all.length,'Total Residents')+UI.stat(emptyWorld?0:Object.keys(GROUPS).length,'Total Groups');
  byId('rows').innerHTML=list.length?list.map(row).join(''):all.length?UI.empty('No matches','Try another name, ID or group.'):UI.empty('No Residents Yet','Your world is waiting for its first resident.')+'<button class="btn" disabled>Add Resident (coming later)</button>';
}
byId('index').innerHTML=`<h1>Index</h1><p>Everyone who lives in your world.</p>${UI.search('Search by name or ID')}
<div class="controls"><select id="filter" aria-label="Filter by group"><option value="">All groups</option>${Object.keys(GROUPS).map(g=>`<option>${g}</option>`).join('')}</select>
<select id="sort" aria-label="Sort"><option value="new">Recently Added</option><option value="old">Oldest Added</option><option value="az">Name A–Z</option><option value="group">Group</option></select></div>
<div class="stats" id="stats"></div><div id="rows"></div><button class="btn secondary" id="toggle">Test: show empty world</button>`;
byId('index').querySelector('input').id='search';
byId('search').addEventListener('input',renderList);
byId('filter').onchange=byId('sort').onchange=renderList;
byId('rows').onclick=e=>{const b=e.target.closest('[data-id]');if(b)openProfile(RESIDENTS.find(r=>r.id===b.dataset.id))};
byId('toggle').onclick=e=>{emptyWorld=!emptyWorld;e.target.textContent=emptyWorld?'Test: show sample world':'Test: show empty world';renderList()};
renderList();
document.getElementById('demo').onclick=()=>{
  const members=RESIDENTS.filter(r=>r.groups.includes('Zodiac'));
  const sheet=openSheet('Zodiac',`<p>${UI.dot(GROUPS.Zodiac)}${members.length} members</p>`+members.map(row).join(''));
  sheet.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>openProfile(members.find(r=>r.id===b.dataset.id)));
};
