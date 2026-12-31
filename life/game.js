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
const KEY='le-life1';let S;
function newLife(){S={name:pick(['Ari','Robin','Sol','Wren','Kai']),sex:pick(['Girl','Boy']),months:0,attr:ATTR.map(()=>rnd(1,5)),
 known:{mum:{a:50,t:60},dad:{a:45,t:55},gran:{a:40,t:50}},notes:{},log:['Born in a village on the grassland.'],ev:0,last:''}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}
if(!S){newLife();S.ev=0;save()}
const age=()=>S.months/12|0,npcAge=id=>NPCS[id][2]+age();
const VX=795,VY=405,view={x:0,y:0,s:1};
$('earth').innerHTML=`<div id="mapwrap"><div id="map"><img src="map.jpg" alt="World map" draggable="false"><div id="fog"></div></div></div><div id="hud"></div><div id="event"></div>`;
const wrap=$('mapwrap'),pts=new Map();
function place(){const w=wrap.clientWidth,h=wrap.clientHeight;view.s=Math.max(w/1774,h/887,Math.min(3,view.s));view.x=Math.min(0,Math.max(w-1774*view.s,view.x));view.y=Math.min(0,Math.max(h-887*view.s,view.y));$('map').style.transform=`translate(${view.x}px,${view.y}px) scale(${view.s})`}
function home(){view.s=1.3;view.x=wrap.clientWidth/2-VX*view.s;view.y=wrap.clientHeight*.35-VY*view.s;place()}
wrap.onpointerdown=e=>{pts.set(e.pointerId,[e.clientX,e.clientY]);wrap.setPointerCapture(e.pointerId)};
wrap.onpointermove=e=>{const p=pts.get(e.pointerId);if(!p)return;
 if(pts.size===1){view.x+=e.clientX-p[0];view.y+=e.clientY-p[1]}
 else{const o=[...pts].find(([i])=>i!==e.pointerId)[1],k=Math.hypot(e.clientX-o[0],e.clientY-o[1])/(Math.hypot(p[0]-o[0],p[1]-o[1])||1),r=wrap.getBoundingClientRect(),cx=(e.clientX+o[0])/2-r.left,cy=(e.clientY+o[1])/2-r.top,s=Math.max(.3,Math.min(3,view.s*k)),f=s/view.s;view.x=cx-(cx-view.x)*f;view.y=cy-(cy-view.y)*f;view.s=s}
 pts.set(e.pointerId,[e.clientX,e.clientY]);place()};
wrap.onpointerup=wrap.onpointercancel=e=>pts.delete(e.pointerId);
const bar=(label,v)=>`<div class="card"><b>${label}</b> <span style="float:right">${v}</span></div>`;
function person(id){const n=NPCS[id],k=S.known[id];return `<button class="card person" data-n="${id}">${UI.avatar(n[0])}<div><b>${n[0]}</b><small>${n[1]} · age ${npcAge(id)}</small><small>Affinity ${k.a}</small></div></button>`}
function detail(id){const n=NPCS[id],k=S.known[id],s=openSheet(n[0],bar('Role',n[1])+bar('Age',npcAge(id))+bar('Affinity',k.a)+bar('Trust',k.t)+bar('Personality',k.a>=30||n[3]?n[4]:'???')+bar('Secret','???')+'<h2>My notes</h2><textarea maxlength="500"></textarea>');
 const t=s.querySelector('textarea');t.value=S.notes[id]||'';t.oninput=()=>{S.notes[id]=t.value;save()}}
const groups=()=>({Family:Object.keys(S.known).filter(i=>NPCS[i][3]),Friends:Object.keys(S.known).filter(i=>!NPCS[i][3]&&S.known[i].a>=20),Acquaintances:Object.keys(S.known).filter(i=>!NPCS[i][3]&&S.known[i].a<20)});
function render(){
 $('hud').innerHTML=`<b>${S.name}</b> · Human ${S.sex}<br><small>Age ${age()} · Year ${age()+1}, Month ${S.months%12+1}</small>`;
 const r=90+Math.min(age(),15)*16;$('fog').style.background=`radial-gradient(circle at ${VX}px ${VY}px,transparent ${r}px,rgba(14,27,36,.96) ${r+90}px)`;
 const ev=EVENTS[S.ev];
 $('event').innerHTML=age()>=16?'<b>Childhood is over</b><p>Adult life comes in the next version.</p>':`<b>${ev[2]}</b><p>${S.result?S.result+'<br><br>':''}${ev[3]}</p>`+ev[4].map((c,i)=>`<button class="btn${i?' secondary':''}" data-c="${i}">${c[0]} · ${c[1]} mo</button>`).join('');
 $('index').innerHTML=`<h1>People</h1><p>Those you have met.</p>`+Object.keys(S.known).map(person).join('');
 $('groups').innerHTML=`<h1>Groups</h1><p>Your circles.</p><div class="cards">`+Object.entries(groups()).map(([g,l],i)=>`<button class="group" data-g="${g}"><span class="cover" style="background:${['#C9785D','#3E7C72','#6F9A55'][i]}">${g[0]}</span><b>${g}</b><small>${l.length} people</small></button>`).join('')+'</div>';
 $('profile').innerHTML=`<h1>${S.name}</h1><p>Human ${S.sex} · age ${age()}</p><div class="stats">${ATTR.map((a,i)=>UI.stat(S.attr[i],a)).join('')}</div><h2>Life story</h2>${S.log.slice(-12).reverse().map(l=>`<div class="card">${l}</div>`).join('')}<button class="btn secondary" id="reset">Start a new life</button>`;
}
$('event').onclick=e=>{const b=e.target.closest('[data-c]');if(!b)return;
 const ev=EVENTS[S.ev],c=ev[4][b.dataset.c],[label,m,gain,id,aff,res]=c;S.months+=m;
 for(const a in gain)S.attr[ATTR.indexOf(a)]+=gain[a];
 let met='';if(id){if(!S.known[id]){S.known[id]={a:0,t:10};met=` You met ${NPCS[id][0]}.`}const k=S.known[id];k.a=Math.max(0,Math.min(100,k.a+aff));k.t=Math.max(0,Math.min(100,k.t+(aff>0?3:-5)))}
 S.result=res+met+' ('+Object.entries(gain).map(([a,v])=>a+' +'+v).join(', ')+')';S.log.push(`Age ${age()}: ${ev[2]}. ${res}`);
 const pool=EVENTS.map((x,i)=>i).filter(i=>i!==S.ev&&age()>=EVENTS[i][0]&&age()<=EVENTS[i][1]);if(pool.length)S.ev=pick(pool);save();render();$('event').scrollTop=0};
$('index').onclick=e=>{const b=e.target.closest('[data-n]');if(b)detail(b.dataset.n)};
$('groups').onclick=e=>{const b=e.target.closest('[data-g]');if(!b)return;const g=b.dataset.g,s=openSheet(g,groups()[g].map(person).join('')||'<p>Nobody yet.</p>');s.querySelectorAll('[data-n]').forEach(x=>x.onclick=()=>detail(x.dataset.n))};
$('profile').onclick=e=>{if(!e.target.closest('#reset'))return;const s=openSheet('New life?','<p>This erases the current life.</p><button class="btn" id="yes">Start again</button>');s.querySelector('#yes').onclick=()=>{newLife();save();render();home();s.querySelector('.close').click()}};
render();home();addEventListener('resize',place);
