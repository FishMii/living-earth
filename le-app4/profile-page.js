// sample player data; prototype only, resets on reload
const player={name:'Fish',photo:'',since:'2026-12-29'};
const show=id=>document.querySelectorAll('.page').forEach(p=>p.classList.toggle('on',p.id===id));
const setting=(t)=>`<button class="setting" data-s="${t}">${t}<span class="chev" aria-hidden="true">›</span></button>`;
const toggle=(t,on=true)=>`<label class="setting">${t}<input type="checkbox"${on?' checked':''}></label>`;
const choice=(t,o)=>`<label class="setting">${t}<select>${o.map(x=>`<option>${x}</option>`).join('')}</select></label>`;
const SHEETS={
 'Time & Region':choice('Time zone',['Automatic'])+choice('Date format',['29 Dec 2026','2026-12-29'])+choice('Time display',['24-hour','12-hour']),
 'Earth Display':toggle('Automatic rotation')+choice('Rotation speed',['Normal','Slow','Fast'])+toggle('Clouds')+toggle('City lights')+choice('Graphics quality',['Auto','High','Low']),
 'Notifications':toggle('Notifications',false)+toggle('Reminders',false),
 'Sound':toggle('Music')+toggle('Sound effects')
};
const later='<p>This entry is reserved. Details are not decided yet.</p>';
function paint(el){el.textContent=player.photo?'':(player.name[0]||'?');el.style.background=player.photo?`center/cover url(${player.photo})`:''}
function renderProfile(){
  const empty=emptyWorld;
  byId('profile').innerHTML=`<h1>Profile</h1>
  <button class="card identity" id="open-edit"><span class="avatar big" id="me"></span><b id="me-name"></b><small>Member since ${fmt(player.since)}</small><span class="badge">World Owner</span><span class="edit-link">Edit Profile</span></button>
  <h2>My World</h2><div class="stats">${UI.stat(empty?0:RESIDENTS.length,'Residents')}${UI.stat(empty?0:Object.keys(GROUPS).length,'Groups')}${UI.stat('2 days','World Age')}${UI.stat('30 Dec','Last Updated')}</div>
  <h2>Preferences</h2><div class="list">${Object.keys(SHEETS).map(setting).join('')}</div>
  <h2>Account &amp; Data</h2><div class="list">${['Account Information','Data Backup & Restore','Privacy','About Living Earth'].map(setting).join('')}</div>`;
  paint(byId('me'));byId('me-name').textContent=player.name;
}
const edit=document.createElement('section');edit.className='page';edit.id='edit';
document.querySelector('main').append(edit);
function openEdit(){
  let photo=player.photo;
  edit.innerHTML=`<h1>Edit Profile</h1><p>Avatar and name can be changed.</p>
  <span class="avatar big" id="preview"></span><label class="btn secondary file">Choose photo<input type="file" accept="image/*" id="photo"></label>
  <label for="pname">Player Name</label><div class="search"><input id="pname" maxlength="24" autocomplete="off"></div>
  <div class="card"><b>Member Since</b><p>${fmt(player.since)}</p><b>Status</b><p>World Owner</p></div>
  <button class="btn" id="save">Save</button><button class="btn secondary" id="cancel">Cancel</button>`;
  const name=byId('pname'),pre=byId('preview');name.value=player.name;paint(pre);
  name.oninput=()=>byId('save').disabled=!name.value.trim();
  byId('photo').onchange=e=>{const f=e.target.files[0];if(!f)return;photo=URL.createObjectURL(f);pre.textContent='';pre.style.background=`center/cover url(${photo})`};
  byId('save').onclick=()=>{player.name=name.value.trim();player.photo=photo;renderProfile();show('profile')};
  byId('cancel').onclick=()=>show('profile');
  edit.scrollTop=0;show('edit');
}
byId('profile').onclick=e=>{
  if(e.target.closest('#open-edit'))return openEdit();
  const s=e.target.closest('[data-s]');if(s)openSheet(s.dataset.s,SHEETS[s.dataset.s]||later);
};
byId('toggle').addEventListener('click',renderProfile);
renderProfile();
