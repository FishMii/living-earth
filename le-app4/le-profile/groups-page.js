// sample "added" dates for groups
const GROUP_ADDED={Zodiac:'2026-06-01','Lunar New Year':'2026-09-15',Animals:'2026-07-20',Forest:'2026-11-05'};
const membersOf=g=>RESIDENTS.filter(r=>r.groups.includes(g));
const countLabel=n=>n+(n===1?' member':' members');
function openGroup(name){
  const members=membersOf(name);
  const sheet=openSheet(name,`<p>${UI.dot(GROUPS[name])}${countLabel(members.length)}</p>`+members.map(row).join(''));
  sheet.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>openProfile(members.find(r=>r.id===b.dataset.id)));
}
function renderGroups(){
  const q=byId('group-search').value.trim().toLowerCase(),s=byId('group-sort').value;
  const all=emptyWorld?[]:Object.keys(GROUPS);
  const az=(a,b)=>a.localeCompare(b),n=g=>membersOf(g).length;
  const list=all.filter(g=>g.toLowerCase().includes(q)).sort({az,new:(a,b)=>GROUP_ADDED[b].localeCompare(GROUP_ADDED[a]),most:(a,b)=>n(b)-n(a)||az(a,b),least:(a,b)=>n(a)-n(b)||az(a,b)}[s]);
  byId('group-stats').innerHTML=UI.stat(all.length,'Total Groups')+UI.stat(emptyWorld?0:RESIDENTS.length,'Total Residents');
  byId('cards').innerHTML=list.map(g=>`<button class="group" data-g="${g}"><span class="cover" style="background:${GROUPS[g]}" aria-hidden="true">${g[0]}</span><b>${g}</b><small>${UI.dot(GROUPS[g])}${countLabel(n(g))}</small></button>`).join('');
  byId('group-empty').innerHTML=list.length?'':all.length?UI.empty('No matches','Try another group name.'):UI.empty('No Groups Yet','Groups will gather your residents into communities.');
}
byId('groups').innerHTML=`<h1>Groups</h1><p>Communities in your world.</p><div class="stats" id="group-stats"></div>${UI.search('Search groups')}
<div class="controls one"><select id="group-sort" aria-label="Sort groups"><option value="az">Name A–Z</option><option value="new">Recently Added</option><option value="most">Most Residents</option><option value="least">Least Residents</option></select></div>
<div class="cards" id="cards"></div><div id="group-empty"></div>`;
byId('groups').querySelector('input').id='group-search';
byId('group-search').addEventListener('input',renderGroups);
byId('group-sort').onchange=renderGroups;
byId('cards').onclick=e=>{const b=e.target.closest('[data-g]');if(b)openGroup(b.dataset.g)};
byId('toggle').addEventListener('click',renderGroups);
renderGroups();
