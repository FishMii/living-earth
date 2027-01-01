var R=id=>S.slot?.[id]||id;
const $=id=>document.getElementById(id),pick=a=>a[Math.random()*a.length|0],rnd=(a,b)=>a+(Math.random()*(b-a+1)|0);
const ATTR=['Physical','Intelligence','Personality','Social','Combat','Leadership'];
// id, name, role, age offset, family, trait
const NPCS={mum:['Elena','Mother · Baker',26,1,'Patient'],dad:['Rowan','Father · Carpenter',29,1,'Stubborn'],gran:['Ada','Grandmother',58,1,'Full of old stories'],
nia:['Nia','Neighbour child',0,0,'Curious'],tom:['Tomas','Neighbour child',1,0,'Competitive'],bram:['Bram','Farmer',38,0,'Generous'],
ivy:['Ivy','Village teacher',31,0,'Strict but fair'],hale:['Hale','Village guard',34,0,'Once a soldier'],mira:['Mira','Merchant',42,0,'Keeps secrets'],finn:['Finn','Apprentice healer',9,0,'Shy']};
// min age, max age, title, text, choices: [label, months, {attr:gain}, npc, affinity, result]
const EVENTS=[
[0,2,'A warm voice','Your mother sings while she works.',[['Listen quietly',4,{Personality:1},'mum',8,'You feel safe.'],['Babble back',4,{Social:1},'mum',10,'She laughs and answers you.']]],
[0,2,'First steps','The floor looks very wide today.',[['Try to walk',5,{Physical:2},'dad',8,'You fall, then stand again.'],['Watch the others',3,{Intelligence:1},'gran',6,'Gran points things out to you.']]],
[1,5,'Stories at night','Gran begins an old tale about the World Tree.',[['Ask questions',3,{Intelligence:2},'gran',10,'Gran says nobody knows everything.'],['Fall asleep beside her',2,{Personality:1},'gran',8,'You dream of green light.']]],
[3,9,'A game outside','A neighbour child waves at you.',[['Play together',4,{Social:2},'nia',14,'You and Nia build a stick fort.'],['Show what you found',3,{Intelligence:1},'nia',8,'Nia wants to find more.'],['Stay home',2,{Personality:1},'mum',4,'A quiet day.']]],
[4,12,'The race','Tomas says he is faster than you.',[['Race him',3,{Physical:2,Combat:1},'tom',8,'It is close. He wants a rematch.'],['Invent a fairer game',4,{Leadership:2},'tom',12,'Others join your game.'],['Ignore him',2,{Personality:1},'tom',-6,'He sulks.']]],
[5,15,'Harvest help','Bram needs hands in the field.',[['Help all season',6,{Physical:2},'bram',14,'Bram shares bread with you.'],['Organise the children',5,{Leadership:2,Social:1},'bram',10,'The work goes faster.']]],
[6,14,'Lessons','Ivy is teaching letters under the big tree.',[['Study hard',8,{Intelligence:3},'ivy',12,'Ivy lends you a book.'],['Chat with classmates',6,{Social:2},'finn',10,'Finn shows you a healing herb.']]],
[8,15,'The guard’s drill','Hale practises with a wooden sword.',[['Ask to learn',7,{Combat:3},'hale',12,'He teaches you how to stand.'],['Ask about the war he saw',3,{Intelligence:1,Personality:1},'hale',8,'He answers only a little.']]],
[7,15,'Market day','A merchant’s cart arrives.',[['Help sell goods',5,{Social:2},'mira',12,'Mira says you have a good voice.'],['Look around the cart',2,{Intelligence:1},'mira',3,'She closes one box quickly.']]],
[9,15,'A hurt bird','You and Finn find a bird with a bad wing.',[['Care for it',4,{Personality:2},'finn',14,'Weeks later, it flies.'],['Fetch an adult',1,{Social:1},'gran',6,'Gran shows you what to do.']]],
[0,15,'An ordinary season','Days pass at home.',[['Help the family',4,{Physical:1},'dad',5,'Dad nods at your work.'],['Wander and think',4,{Intelligence:1},null,0,'You notice small changes.']]]];
const actionTimeLabel=min=>min<1?`${Math.max(1,Math.round(min*60))} sec`:min<60?`${min} min`:`${min/60} h`;
let dailyActionSnapshot=[];
function beginDailyActionData(a,afterMove=false){
 if(typeof actionAvailability==='function'){
  const plan=actionAvailability(a,{afterMove});
  if(!plan.ok)return availabilityReject(plan.reason);
  a=plan.action;
  if(plan.room!==environmentCurrentRoom()){
   const moved=envMoveTo(plan.room,a,true);
   if(moved!==true)return availabilityReject('That room is not reachable.');
   if(!save()){S.task=null;return availabilityReject('Could not save this action. Please free storage and try again.')}
   availabilityClearNotice();render();tick();environmentFocusScene();return true
  }
 }else if(!a||S.dead||S.task)return false;
 if(typeof actionAvailability!=='function'&&!afterMove&&typeof environmentPrepareAction==='function'){
  const prepared=environmentPrepareAction(a);if(prepared==='blocked')return false;
  if(prepared){if(!save()){S.task=null;S.result='Could not save this action. Please free storage and try again.';render();return false}render();tick();if(!afterMove&&typeof environmentFocusScene==='function')environmentFocusScene();return true}
 }
 const [label,min,gain,npc,aff,cells,trait,cat]=a,start=Date.now(),duration=min*MIN;
 S.task={label,gain,npc,aff,cells,trait,cat,start,duration,end:start+duration,objectId:a[8]||null,roomId:typeof environmentCurrentRoom==='function'?environmentCurrentRoom():null,animalId:a[9]||null,availability:a[10]||null};
 if(typeof availabilityClearNotice==='function')availabilityClearNotice();
 S.result='';if(!save()){S.task=null;S.result='Could not save this action. Please free storage and try again.';render();return false}render();tick();if(typeof actionFeedback==='function')actionFeedback(label,npc,'start');
 if(!afterMove&&typeof environmentFocusScene==='function')environmentFocusScene();return true
}
const bar=(label,v)=>`<div class="card"><b>${label}</b> <span style="float:right">${v}</span></div>`;
function person(id){const n=NPCS[id],k=S.known[id];return `<button class="card person" data-n="${id}">${UI.avatar(n[0])}<div><b>${n[0]}</b><small>${n[1]} · age ${npcAge(id)}</small><small>Affinity ${k.a}</small></div></button>`}
function detail(id){const n=NPCS[id],k=S.known[id],s=openSheet(n[0],bar('Role',n[1])+growth(npcYears(id))+(npcYears(id)>=18?bar('Status','Commoner')+bar('Work points',(npcYears(id)-18|0)*5):'')+bar('Affinity',k.a)+bar('Trust',k.t)+bar('Personality',k.a>=30||n[3]?n[4]:'???')+bar('Secret','???')+'<h2>My notes</h2><textarea maxlength="500"></textarea>');
 const t=s.querySelector('textarea');t.value=S.notes[id]||'';t.oninput=()=>{S.notes[id]=t.value;save()}}
const groups=()=>({Family:Object.keys(S.known).filter(i=>NPCS[i][3]),Friends:Object.keys(S.known).filter(i=>!NPCS[i][3]&&S.known[i].a>=20),Acquaintances:Object.keys(S.known).filter(i=>!NPCS[i][3]&&S.known[i].a<20)});
const KEY='le-life1',MIN=6e4,YEAR=365.25*864e5,HOME=[133,68],GW=37;let S;
function newLife(){S={freshFamily:true,name:pick(['Ari','Robin','Sol','Wren','Kai']),sex:pick(['Girl','Boy']),birth:Date.now(),attr:ATTR.map(()=>rnd(1,5)),known:{mum:{a:50,t:60},dad:{a:45,t:55},gran:{a:40,t:50}},notes:{},log:['Born in a village on the grassland.']}}
function upgrade(){S.birth??=Date.now()-(S.months||0)*YEAR/12;S.pending??=[];S.seen??={};S.next??=Date.now()+2*MIN;S.task??=null;S.mood??='Calm';S.points??={};S.skills??={};if(S.anchor===undefined){S.age0=(Date.now()-S.birth)/YEAR;S.anchor=Date.now()}
 if(!S.explored){S.explored=[];for(let y=0;y<19;y++)for(let x=0;x<GW;x++)if(Math.hypot(x*8+4-HOME[0],y*8+4-HOME[1])<22)S.explored.push(y*GW+x)}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));return true}catch(e){return false}}
try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}
if(!S)newLife();upgrade();save();
for(const p of Object.values(S.people||{}))if(p.id!==S.me)NPCS[p.id]=[p.name,p.job||'Villager',-p.born,0,p.trait];
// growth rule per race. Placeholder values, not canon. msPerYear: real time for one year of age
const RACES={Human:{msPerYear:864e5,stages:[[0,'Infant'],[3,'Child'],[12,'Teenager'],[18,'Adult'],[45,'Middle age'],[65,'Elder']]}},RULE=RACES.Human;
let years=()=>S.age0+(Date.now()-S.anchor)/RULE.msPerYear,age=()=>years()|0;let npcYears=id=>NPCS[id][2]+years(),npcAge=id=>npcYears(id)|0;
const stageOf=y=>RULE.stages.filter(x=>y>=x[0]).at(-1)[1];
const dur=ms=>{const m=Math.ceil(ms/6e4);return m>=1440?`${m/1440|0}d ${m%1440/60|0}h`:`${m/60|0}h ${m%60}m`};
const meter=(label,v,text)=>`<div class="card"><b>${label}</b><progress max="1" value="${v}"></progress><small>${text}</small></div>`;
function growth(y){const next=RULE.stages.find(x=>x[0]>y),f=y%1;
 return meter(`Age ${y|0} · ${stageOf(y)}`,f,`${Math.floor(f*100)}% of this year · next birthday in ${dur((1-f)*RULE.msPerYear)}<br>${next?`Next stage: ${next[1]} in ${dur((next[0]-y)*RULE.msPerYear)} (${new Date(Date.now()+(next[0]-y)*RULE.msPerYear).toLocaleDateString(document.documentElement.lang==='zh-CN'?'zh-CN':'en-GB')})`:'Final life stage'}`)}
const CATS=['Life deeds','Work','Business','Community','Military','Politics'];
const earn=(c,n)=>{S.points[c]=(S.points[c]||0)+n};
const total=()=>Object.values(S.points).reduce((a,b)=>a+b,0);
function statusHTML(){const friends=Object.keys(S.known).filter(i=>!NPCS[i][3]&&S.known[i].a>=20).length;
 // [condition, current, needed]; null current = system not built yet
 const need=[['Progress Points',total(),200],['Adult age',age(),18],['Friends outside family',friends,3],['Wealth and property',null,1]];
 const pct=need.reduce((t,[,c,n])=>t+Math.min(1,(c||0)/n),0)/need.length;
 return `<h2>Social status</h2>`+meter('Commoner → Prosperous',pct,`${Math.floor(pct*100)}% · points never promote you by themselves`)+
 `<div class="card">${need.map(([l,c,n])=>`${c!==null&&c>=n?'✓':'○'} ${l}: ${c===null?'not available yet':`${Math.min(c,n)} / ${n}`}`).join('<br>')}</div><div class="card"><b>Progress Points: ${total()}</b><br><small>${CATS.map(c=>c+' '+(S.points[c]||0)).join(' · ')}</small></div>`}
function skillsHTML(){return '<h2>Attributes</h2>'+ATTR.map((a,i)=>meter(`${a} · Lv ${S.attr[i]/5|0}`,S.attr[i]%5/5,`${S.attr[i]} points · ${Math.round((5-S.attr[i]%5)*1000)/1000} to next level`)).join('')+
 '<h2>Skills</h2>'+(Object.entries(S.skills).map(([k,m])=>meter(`${k} · Lv ${m/300|0}`,m%300/300,`${Math.round(m/60*100)/100} h practised · ${Math.round((300-m%300)/60*100)/100} h to next level`)).join('')||'<div class="card">Finish an activity to start a skill.</div>')+
 '<h2>Other paths</h2><div class="card">Career, adventurer rank, family standing and political standing: not available yet.</div>'}
$('earth').innerHTML=`<div id="clock" class="card"></div><div id="vp"><canvas></canvas></div><small id="place">Drag, pinch or scroll the map. Tap a discovered place.</small><div id="life"></div>`;
const PLACES=[[133,68,'Home village','Houses circle a pond.'],[77,71,'Small settlement','A ring of red roofs.'],[108,81,'Small settlement','A few houses near the fields.'],[99,73,'Fields','Golden crops.'],[210,62,'The World Tree','A vast tree in the Primeval Forest.']];
const cv=$('vp').firstChild,cx=cv.getContext('2d'),mk=()=>Object.assign(document.createElement('canvas'),{width:296,height:148}),base=mk(),world=mk(),view={s:3,x:0,y:0},pts=new Map();let moved=0;
const known=(x,y)=>S.explored.includes((y/8|0)*GW+(x/8|0));
function compose(){const w=world.getContext('2d');
 for(let y=0;y<148;y+=2)for(let x=0;x<296;x+=2){w.fillStyle=['#dfe8ee','#cfdbe5','#eef3f6','#c3d1dd'][((Math.sin((x>>3)*12.9+(y>>2)*78.2)*437%4)+4)%4|0];w.fillRect(x,y,2,2)}
 S.explored.forEach(i=>{const x=i%GW*8,y=(i/GW|0)*8;w.drawImage(base,x,y,8,8,x,y,8,8)});draw()}
function draw(){const W=cv.clientWidth,H=cv.clientHeight;if(!W)return;if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
 view.s=Math.max(W/296,H/148,Math.min(10,view.s));view.x=Math.min(0,Math.max(W-296*view.s,view.x));view.y=Math.min(0,Math.max(H-148*view.s,view.y));
 cx.imageSmoothingEnabled=false;cx.drawImage(world,view.x,view.y,296*view.s,148*view.s);
 PLACES.filter(p=>known(p[0],p[1])).forEach(p=>{cx.fillStyle='#fff';cx.fillRect(view.x+p[0]*view.s-4,view.y+p[1]*view.s-4,8,8);cx.fillStyle='#C9785D';cx.fillRect(view.x+p[0]*view.s-2,view.y+p[1]*view.s-2,4,4)})}
function zoom(k,px,py){const s=Math.max(2,Math.min(10,view.s*k)),f=s/view.s;view.x=px-(px-view.x)*f;view.y=py-(py-view.y)*f;view.s=s;draw()}
const at=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
cv.onwheel=e=>{e.preventDefault();zoom(e.deltaY<0?1.15:1/1.15,...at(e))};
cv.onpointerdown=e=>{if(!pts.size)moved=0;pts.set(e.pointerId,at(e));cv.setPointerCapture(e.pointerId)};
cv.onpointermove=e=>{const p=pts.get(e.pointerId);if(!p)return;const n=at(e);moved+=Math.hypot(n[0]-p[0],n[1]-p[1]);
 if(pts.size===1){view.x+=n[0]-p[0];view.y+=n[1]-p[1];draw()}else{const o=[...pts].find(([i])=>i!==e.pointerId)[1];moved+=20;zoom(Math.hypot(n[0]-o[0],n[1]-o[1])/(Math.hypot(p[0]-o[0],p[1]-o[1])||1),(n[0]+o[0])/2,(n[1]+o[1])/2)}pts.set(e.pointerId,n)};
cv.onpointerup=e=>{pts.delete(e.pointerId);if(moved<8){const [a,b]=at(e),p=PLACES.find(p=>known(p[0],p[1])&&Math.hypot(view.x+p[0]*view.s-a,view.y+p[1]*view.s-b)<18);$('place').textContent=p?p[2]+': '+p[3]:'Nothing noted here.'}};
cv.onpointercancel=e=>pts.delete(e.pointerId);
function center(){view.s=4;view.x=cv.clientWidth/2-HOME[0]*4;view.y=cv.clientHeight/2-HOME[1]*4;draw()}
const img=new Image();img.onload=()=>{const b=base.getContext('2d');b.drawImage(img,0,0,296,148);const d=b.getImageData(0,0,296,148);d.data.forEach((v,i)=>{if(i%4<3)d.data[i]=Math.min(255,Math.round(v/36)*36)});b.putImageData(d,0,0);compose();center()};img.src='map.jpg';
// daily actions: label, minutes, gain, npc, affinity, explore cells
let ACTS=()=>age()<5?[['Rest',30,{}],['Cuddle with family',30,{Personality:1},'mum',3],['Look around',60,{Intelligence:1}],['Outing with family',60,{},'dad',3,3]]
 :[['Rest',30,{}],['Read a book',60,{Intelligence:1}],['Practise a skill',120,{Physical:1}],['Chat with family',30,{Social:1},'mum',3],['Take a walk',60,{},null,0,2],['Explore further',120,{},null,0,6]];
function reveal(n){for(;n>0;n--){const f=[];for(let i=0;i<GW*19;i++)if(!S.explored.includes(i)&&[i%GW?i-1:-1,i%GW<GW-1?i+1:-1,i-GW,i+GW].some(j=>S.explored.includes(j))){f.push(i)}if(!f.length)return;const d=i=>Math.hypot(i%GW*8-HOME[0],(i/GW|0)*8-HOME[1]);f.sort((a,b)=>d(a)-d(b));S.explored.push(pick(f.slice(0,8)))}}
function relate(id,aff){if(!id)return '';let met='';if(!S.known[id]){S.known[id]={a:Math.min(10,(S.renown||0)/50|0),t:10};met=` You met ${NPCS[id][0]}.`}const k=S.known[id];k.a=Math.max(0,Math.min(100,k.a+aff));k.t=Math.max(0,Math.min(100,k.t+(aff>0?1:-3)));return met}
const gainIt=g=>{for(const a in g){const i=ATTR.indexOf(a);if(i>=0)S.attr[i]=Math.round((S.attr[i]+g[a])*1000)/1000}if(Object.keys(g).length&&S.people?.[S.me])S.people[S.me].attr=[...S.attr]};
const doing=id=>{const h=new Date().getHours(),p=S.people?.[R(id)],job=p?.job||NPCS[R(id)]?.[1]||'';return p?.dead?'Has passed away':h<6||h>=22?'sleeping':job.includes('Baker')&&h<12?'baking':job.includes('Carpenter')&&h<17?'working wood':h<12?'busy with morning work':h<18?'out in the village':'at home'};
const seasonName=m=>['Winter','Spring','Summer','Autumn'][(m+1)%12/3|0];
function clock(){const d=new Date();$('clock').innerHTML=`<b>${d.toLocaleDateString(document.documentElement.lang==='zh-CN'?'zh-CN':'en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</b><br><span>${d.toLocaleTimeString(document.documentElement.lang==='zh-CN'?'zh-CN':'en-GB')}</span> · ${seasonName(d.getMonth())}<br><small>${S.name} · Human ${S.sex} · age ${age()}</small>`}
function world_(){const h=new Date().getHours(),night=h<6||h>=22,t=S.task,list=ACTS();
 dailyActionSnapshot=list.map(a=>JSON.parse(JSON.stringify(a)));
 const state=t?(t.type==='move'?`You are moving: ${t.label}.`:`You are busy: ${t.label.toLowerCase()}.`):night?'The house is quiet. You are resting in bed.':h<12?(age()<5?'Morning light falls on your blanket while your mother works.':'You sit by the window and watch the village wake.'):h<18?(age()<5?'You watch the people moving around the house.':'The afternoon is calm. You are at home, thinking.'):'The family gathers as the evening cools.';
 $('life').innerHTML=S.pending.map(i=>{const e=EVENTS[i];return `<div class="card"><small>Event</small><br><b>${e[2]}</b><p>${e[3]}</p>${e[4].map((c,j)=>`<button class="btn secondary" data-e="${i}" data-c="${j}">${c[0]}</button>`).join('')}</div>`}).join('')+
 `<div class="card" data-daily-life><b>Daily life</b><p>${state}</p><small>Mood: ${S.mood} · Body: ${night?'Sleepy':'Well'} · Place: ${typeof environmentActionRoomName==='function'?environmentActionRoomName():'Home village'}<br>${NPCS[R('mum')]?.[0]||'Your mother'} is ${doing('mum')}; ${NPCS[R('dad')]?.[0]||'your father'} is ${doing('dad')}.</small>${S.result?`<p>${S.result}</p>`:''}</div>`+
 (t?`<div class="card"><b>${t.label}</b><p id="left"></p><button class="btn secondary" id="stop">Stop action</button></div>`:'<h2>What will you do?</h2>'+list.map((a,i)=>`<button class="btn secondary" data-a="${i}">${a[0]} · ${actionTimeLabel(a[1])}${typeof availabilityRouteCaption==='function'?availabilityRouteCaption(a):''}</button>`).join(''))}
function people(){
 $('index').innerHTML=`<h1>People</h1><p>Those you have met.</p>`+Object.keys(S.known).map(person).join('');
 $('groups').innerHTML=`<h1>Groups</h1><p>Your circles.</p><div class="cards">`+Object.entries(groups()).map(([g,l],i)=>`<button class="group" data-g="${g}"><span class="cover" style="background:${['#C9785D','#3E7C72','#6F9A55'][i]}">${g[0]}</span><b>${g}</b><small>${l.length} people</small></button>`).join('')+'</div>';
 $('profile').innerHTML=`<h1>${S.name}</h1><p>Human ${S.sex} · age ${age()}</p><div id="grow">${growth(years())}</div>${statusHTML()}${skillsHTML()}<h2>Life story</h2>${S.log.slice(-12).reverse().map(l=>`<div class="card">${l}</div>`).join('')}<button class="btn secondary" id="reset">Start a new life</button>`}
let render=()=>{world_();people();clock()};
function tick(){const now=Date.now(),t=S.task;let changed=false;clock();if($('grow'))$('grow').innerHTML=growth(years());if(S.lastAge!==age()){S.lastAge=age();changed=true}
 if(t&&now>=t.end&&typeof settleAction==='function'&&typeof actionAvailability==='function'){changed=settleAction(false)||changed}
 if(!S.dead&&typeof alive==='function'&&now>=S.next){const pool=EVENTS.map((e,i)=>i).filter(i=>age()>=EVENTS[i][0]&&age()<=EVENTS[i][1]&&!S.pending.includes(i)&&EVENTS[i][4].every(c=>!c[3]||alive(c[3]))&&now-(S.seen[i]||0)>864e5);if(pool.length&&S.pending.length<3){S.pending.push(pick(pool));changed=true}S.next=now+rnd(15,45)*MIN;save()}
 if(changed){save();render()}
 if(S.task&&$('left')){const s=Math.ceil((S.task.end-now)/1000);$('left').textContent=`Time left: ${s/3600|0}h ${s%3600/60|0}m ${s%60}s`}}
$('earth').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.e){if(S.dead||!S.pending.includes(+b.dataset.e))return;const ev=EVENTS[b.dataset.e],[label,,gain,id,aff,res]=ev[4][b.dataset.c];gainIt(gain);if(aff>0)earn(id==='bram'||id==='mira'?'Work':'Community',5);S.result=res+relate(id,aff);S.mood=aff<0?'Uneasy':'Content';S.pending=S.pending.filter(i=>i!=b.dataset.e);S.seen[b.dataset.e]=Date.now();S.log.push(`Age ${age()}: ${ev[2]}. ${res}`);if(typeof actionFeedback==='function')actionFeedback(label,id,'event',{place:typeof eventPlace==='function'?eventPlace(ev):null})}
 else if(b.dataset.a){const a=dailyActionSnapshot[Number(b.dataset.a)];beginDailyActionData(a);return}
 else if(b.id==='stop'){settleAction(true);}else return;save();render();tick()});
$('index').onclick=e=>{const b=e.target.closest('[data-n]');if(b)detail(b.dataset.n)};
$('groups').onclick=e=>{const b=e.target.closest('[data-g]');if(!b)return;const g=b.dataset.g,s=openSheet(g,groups()[g].map(person).join('')||'<p>Nobody yet.</p>');s.querySelectorAll('[data-n]').forEach(x=>x.onclick=()=>detail(x.dataset.n))};
$('profile').onclick=e=>{if(!e.target.closest('#reset'))return;const s=openSheet('New life?','<p>This erases the current life and explored map.</p><button class="btn" id="yes">Start again</button>');s.querySelector('#yes').onclick=()=>{newLife();upgrade();for(const id of Object.keys(NPCS))delete NPCS[id];setup();migrate();sync();S.mind={};save();render();compose();center();s.querySelector('.close').click()}};
render();setInterval(tick,1000);addEventListener('resize',draw);
document.querySelector('[data-p=earth]').addEventListener('click',()=>setTimeout(draw,50));
