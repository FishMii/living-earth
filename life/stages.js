// Lifespan per race. Human values are provisional; other races are intentionally unset.
Object.assign(RACES.Human,{average:75,range:[65,90],max:110,adult:18});
const ORIG=JSON.parse(JSON.stringify(NPCS)),SI=()=>RULE.stages.map(x=>x[0]).filter(a=>age()>=a).length-1;
// natural death risk starts at the average lifespan and rises every year; max age is certain
const lifeRoll=()=>{let a=RULE.average;while(a<RULE.max&&Math.random()>(a-RULE.average+1)*.03)a++;return a+Math.random()};
function setup(){S.gen??=1;S.history??=[];S.traits??={};S.world0??=S.anchor-S.age0*RULE.msPerYear;S.dieAt??=Math.min(RULE.max,Math.max(lifeRoll(),years()+.5));S.npcDie??={};S.care??=Date.now();
 Object.assign(NPCS,ORIG,S.roster||{});for(const id in NPCS)S.npcDie[id]??=lifeRoll();save()}
const worldYears=()=>(Date.now()-S.world0)/RULE.msPerYear;
npcYears=id=>Math.min(NPCS[id][2]+worldYears(),S.npcDie[id]);
const alive=id=>NPCS[id][2]+worldYears()<S.npcDie[id];
const NOTE=['Siblings and illness: not built yet.','School and talent discovery: not built yet.','Career training and adventurer guild: not built yet.','Marriage, business, military and politics: not built yet.','Heirs and inheritance planning: not built yet.','Health decline and wills: not built yet.'];
// label, minutes, gain, npc, affinity, map cells, temperament
const BY_STAGE=[
 [['Cry for attention',10,{},'mum',2,0,'Expressive'],['Smile',10,{Social:1},'dad',2,0,'Affectionate'],['Watch the room',20,{Intelligence:1},null,0,0,'Observant'],['Reach for something',15,{Physical:1},null,0,0,'Bold'],['Listen to a voice',20,{},'gran',2,0,'Calm']],
 [['Play',60,{Physical:1},'nia',3,0,'Playful'],['Practise words',60,{Intelligence:1}],['Help at home',30,{Personality:1},'mum',2],['Explore nearby',60,{},null,0,2,'Curious'],['Follow an interest',60,{Intelligence:1},'gran',2,0,'Curious']],
 [['Study',120,{Intelligence:1}],['Train your body',90,{Physical:1,Combat:1}],['Spend time with friends',60,{Social:1},'tom',3],['Try a trade',120,{Leadership:1},'bram',3],['Explore further',120,{},null,0,5]],
 [['Village work',120,{Physical:1},'bram',2,0,null,'Work'],['Serve the community',120,{Leadership:1},'hale',2,0,null,'Community'],['Visit friends',60,{Social:1},'nia',3],['Time with family',60,{Personality:1},'mum',3],['Travel and explore',180,{},null,0,8]],
 [['Manage family matters',90,{Leadership:1},'dad',2,0,null,'Community'],['Teach the young',90,{Intelligence:1},'finn',3,0,null,'Community'],['Advise neighbours',60,{Social:1},'ivy',3,0,null,'Community'],['Walk the land',90,{},null,0,3]],
 [['Tell family stories',45,{Social:1},'finn',3,0,null,'Life deeds'],['Reflect on your life',30,{Personality:1}],['Rest in the sun',30,{}],['Sit with old friends',60,{},'nia',3]]];
ACTS=()=>BY_STAGE[SI()].filter(a=>!a[3]||alive(a[3]));
const ev=(lo,hi,title,text,...c)=>EVENTS.push([lo,hi,title,text,c.map(([l,g,n,a,r])=>[l,0,g,n,a,r])]);
ev(0,2,'A loud noise','Something clatters nearby.',['Cry',{},'mum',4,'You are picked up and held.'],['Stare',{Intelligence:1},'dad',3,'You find where it came from.']);
ev(0,2,'Feeding time','Someone brings warm food.',['Reach out',{Physical:1},'mum',4,'You eat well.'],['Turn away',{Personality:1},'dad',2,'They patiently try again.']);
ev(12,17,'A personal goal','You wonder what you want to be good at.',['Strength',{Physical:2},'hale',4,'You begin training.'],['Knowledge',{Intelligence:2},'ivy',4,'You ask for more books.']);
ev(18,44,'A neighbour in need','Bram’s roof has broken.',['Help repair it',{Physical:1},'bram',8,'The village remembers.'],['Gather helpers',{Leadership:2},'bram',8,'Many hands finish it.']);
ev(45,64,'Passing it on','A young neighbour asks for advice.',['Share your experience',{Social:1},'finn',8,'They listen closely.'],['Let them find their way',{Personality:1},'finn',2,'They try on their own.']);
ev(65,200,'Looking back','An old object reminds you of childhood.',['Tell its story',{Social:1},'finn',6,'The story is remembered.'],['Keep it close',{Personality:1},null,0,'You sit quietly for a while.']);
function die(cause,natural){S.dead={cause,natural,age:years()|0};S.task=null;S.pending=[];S.log.push(`Age ${S.dead.age}: died of ${cause}.`);save();render()}
const baseYears=years;years=()=>S.dead?S.dead.age:baseYears();
function nextLife(kind){const old=S,renown=Object.values(old.points).reduce((a,b)=>a+b,0);
 const hist=[...old.history,{gen:old.gen,name:old.name,cause:old.dead.cause,age:old.dead.age,points:renown,log:old.log,notes:old.notes,family:kind==='same'}];
 const person=(role,a)=>[pick(['Mara','Ilan','Tessa','Bren','Lio','Sana','Edda','Corin']),role,a-(Date.now()-old.world0)/RULE.msPerYear,1,pick(['Gentle','Practical','Cheerful','Quiet'])];
 newLife();upgrade();Object.assign(S,{world0:old.world0,history:hist,gen:old.gen+1,roster:{mum:person('Mother',rnd(22,34)),dad:person('Father',rnd(23,38)),gran:person('Grandmother',rnd(48,60))},npcDie:old.npcDie,renown:kind==='same'?renown:0});
 for(const id in S.roster)delete S.npcDie[id];
 if(kind==='same')S.log=[`Born into ${old.name}’s family, a later generation.`];setup();compose();center();render()}
const living=world_;
world_=()=>{if(!S.dead){S.pending=S.pending.filter(i=>age()>=EVENTS[i][0]&&age()<=EVENTS[i][1]);living();$('life').insertAdjacentHTML('beforeend',`<small>${NOTE[SI()]}</small>`);return}
 const d=S.dead;$('life').innerHTML=`<div class="card"><b>${S.name} has died</b><p>Age ${d.age} · Cause: ${d.cause}</p></div>`+(S.watch?'<div class="card">You are watching the world continue.</div>':'')+
 (d.natural?'<button class="btn" data-n="same">Be reborn in the same family</button>':'<p>Family reincarnation is only open after death from natural old age.</p>')+
 '<button class="btn secondary" data-n="other">Be born into another family</button><button class="btn secondary" data-n="other">Choose again (Human only for now)</button><button class="btn secondary" data-n="watch">Keep watching the world</button>'};
$('earth').addEventListener('click',e=>{const k=e.target.closest('[data-n]')?.dataset.n;if(!k||!S.dead)return;if(k==='watch'){S.watch=true;save();render()}else if(k!=='same'||S.dead.natural===true)nextLife(k)});
const basePeople=people;
people=()=>{basePeople();$('profile').querySelector('h2').insertAdjacentHTML('beforebegin',`<h2>Family · Generation ${S.gen}</h2><div class="card">${S.history.map(h=>`${h.gen}. ${h.name}, ${h.age}, ${h.cause}${h.family?'':' (other line)'}`).join('<br>')||'You are the first recorded generation.'}<br><small>Family renown: ${S.renown||0}</small></div><div class="card"><b>Temperament</b><br>${Object.entries(S.traits).map(([k,v])=>k+' '+v).join(' · ')||'Still forming'}</div>`);
 $('index').querySelectorAll('[data-n]').forEach(b=>{if(!alive(b.dataset.n))b.querySelector('small').textContent='Has passed away'})};
function lifeTick(){if(S.dead)return;if(baseYears()>=S.dieAt)return die('natural old age',true);
 if(SI()===0&&Date.now()-S.care>72e5){S.care=Date.now();relate(pick(['mum','dad']),1);S.result='Someone at home fed you and held you.';save();render()}}
setup();render();lifeTick();setInterval(lifeTick,1000);
