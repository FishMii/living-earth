const SEX={mum:'F',dad:'M',gran:'F',nia:'F',tom:'M',bram:'M',ivy:'F',hale:'M',mira:'F',finn:'M'};
const NAMES={F:['Mara','Tessa','Sana','Edda','Lina','Noor','Vera','Isla'],M:['Ilan','Bren','Lio','Corin','Oren','Emil','Tarek','Jun']},TRAITS=['Gentle','Practical','Cheerful','Quiet','Curious','Stubborn'];
const P=id=>S.people[id],note=t=>{S.famlog.push(`Year ${worldYears()|0}: ${t}`)};
function make(o){const id=o.id||'p'+(++S.pn),sex=o.sex||pick(['F','M']);S.npcDie[id]??=lifeRoll();
 return S.people[id]={id,sex,name:pick(NAMES[sex]),trait:pick(TRAITS),wants:rnd(0,3),attr:ATTR.map(()=>rnd(1,6)),look:[pick(['black','brown','red','fair'])+' hair',pick(['brown','green','grey','blue'])+' eyes'],born:worldYears(),f:null,m:null,sp:null,log:[],...o,id,sex}}
const pAge=p=>Math.min(worldYears()-p.born,S.npcDie[p.id]),living_=p=>!p.dead&&worldYears()-p.born<S.npcDie[p.id];
const all=()=>Object.values(S.people),parents=x=>[P(x)?.f,P(x)?.m].filter(Boolean),kids=x=>all().filter(p=>p.f===x||p.m===x).map(p=>p.id),uniq=a=>[...new Set(a)];
const sibs=x=>uniq(parents(x).flatMap(kids)).filter(i=>i!==x);
// everything is derived from father, mother and spouse ids, so every relation works both ways
function relations(x){const s=i=>P(i).sex==='M',out={},add=(i,l)=>{if(i&&i!==x)out[i]??=l},{f,m,sp}=P(x);
 add(f,'Father');add(m,'Mother');add(sp,'Spouse');kids(x).forEach(i=>{add(i,s(i)?'Son':'Daughter');kids(i).forEach(g=>add(g,'Grandchild'))});
 sibs(x).forEach(i=>add(i,s(i)?'Brother':'Sister'));parents(f).forEach(i=>add(i,s(i)?'Grandfather':'Grandmother'));parents(m).forEach(i=>add(i,s(i)?'Maternal Grandfather':'Maternal Grandmother'));
 parents(x).flatMap(sibs).forEach(u=>{add(u,s(u)?'Uncle':'Aunt');kids(u).forEach(c=>add(c,'Cousin'))});// older and younger generations beyond grandparents and grandchildren
 let up=uniq(parents(x).flatMap(parents).flatMap(parents));while(up.length){up.forEach(i=>add(i,'Ancestor'));up=uniq(up.flatMap(parents))}
 let down=uniq(kids(x).flatMap(kids).flatMap(kids));while(down.length){down.forEach(i=>add(i,'Descendant'));down=uniq(down.flatMap(kids))}return out}
const close=(a,b)=>{const up=x=>[x,...parents(x),...parents(x).flatMap(parents)],A=up(a);return up(b).some(i=>A.includes(i))};
function marry(a,b){P(a).sp=b;P(b).sp=a;const t=`${P(a).name} married ${P(b).name}.`;P(a).log.push(t);P(b).log.push(t);note(t)}
function birth(m,f){const M=P(m),F=P(f),c=make({m,f,attr:M.attr.map((v,i)=>Math.max(1,Math.round((v+F.attr[i])/2)+rnd(-2,2))),look:[pick([M,F]).look[0],pick([M,F]).look[1]],trait:Math.random()<.7?pick([M,F]).trait:pick(TRAITS)});
 const t=`${c.name} was born to ${M.name} and ${F.name}.`;M.log.push(t);F.log.push(t);c.log.push('Born.');note(t);return c}
// a single adult player sometimes gets to know a newcomer of a similar age
function meetSomeone(y){const me=P(S.me);if(S.dead||y-me.born<18||y-me.born>45||(P(me.sp)&&!P(me.sp).dead)||Object.keys(S.known).some(i=>P(i)&&P(i).newcomer&&living_(P(i))&&!P(i).sp)||Math.random()>.5)return;
 const c=make({sex:me.sex==='F'?'M':'F',born:me.born+rnd(-4,4),newcomer:true});S.known[c.id]={a:20,t:15};note(`${S.name} got to know ${c.name}.`)}
function simYear(y){meetSomeone(y);const now=p=>y-p.born,ok=p=>!p.dead&&now(p)<S.npcDie[p.id];
 for(const p of all())if(!p.dead&&p.id!==S.me&&now(p)>=S.npcDie[p.id]){p.dead='natural old age';note(`${p.name} died of old age.`);p.log.push('Died of old age.')}
 const single=all().filter(p=>ok(p)&&p.id!==S.me&&now(p)>=18&&now(p)<=45&&!(p.sp&&!P(p.sp).dead));
 for(const a of single){if(P(a.sp)&&!P(a.sp).dead||Math.random()>(a.wants?.2:.08))continue;const c=single.filter(b=>b!==a&&b.sex!==a.sex&&!(b.sp&&!P(b.sp).dead)&&!close(a.id,b.id)&&Math.abs(a.born-b.born)<12);
  if(c.length)marry(a.id,(c.find(b=>b.trait===a.trait)||pick(c)).id);else if(Math.random()<.3){const b=make({sex:a.sex==='F'?'M':'F',born:y-rnd(19,30)});note(`${b.name} moved to the village.`);marry(a.id,b.id)}}
 for(const w of all()){const h=P(w.sp);if(w.sex!=='F'||!h||!ok(w)||!ok(h)||now(w)<18||now(w)>42)continue;const want=w.id===S.me||h.id===S.me?(S.wantKids?3:0):w.wants;
  if(kids(w.id).length<want&&Math.random()<.22){const c=birth(w.id,h.id);c.born=y}}}
function sync(){for(const p of all())if(p.id!==S.me)NPCS[p.id]=[p.name,NPCS[p.id]?.[1]||'Villager',-p.born,0,p.trait];
 const rel=relations(S.me);for(const p of all()){if(p.id===S.me)continue;const r=rel[p.id];NPCS[p.id][3]=r?1:0;if(r){NPCS[p.id][1]=r;S.known[p.id]??={a:30,t:30}}else if(!S.known[p.id]&&!ORIG[p.id])continue}}
function migrate(){if(!S.people){S.people={};S.pn=0;S.famlog=[];S.slot={};const w=worldYears();
 for(const id in ORIG){const n=NPCS[id];make({id,sex:SEX[id],name:n[0],trait:n[4],born:-n[2]});NPCS[id][1]=n[1]}
 const g=(sex,born)=>make({sex,born}).id;P('mum').m='gran';P('mum').f=g('M',-57);P('dad').f=g('M',-60);P('dad').m=g('F',-58);P('gran').sp=P('mum').f;P(P('mum').f).sp='gran';P(P('dad').f).sp=P('dad').m;P(P('dad').m).sp=P('dad').f;P('mum').sp='dad';P('dad').sp='mum';
 S.me=make({sex:S.sex==='Girl'?'F':'M',name:S.name,born:w-years(),f:'dad',m:'mum'}).id;S.npcDie[S.me]=S.dieAt;S.simYear=Math.floor(w);note('Family records begin.')}S.roster=null}
function catchUp(){let n=0;while(S.simYear<Math.floor(worldYears())&&n++<600)simYear(++S.simYear);if(n){sync();save()}return n}
const baseRelate=relate;relate=(id,aff)=>id&&NPCS[R(id)]?baseRelate(R(id),aff):'';
const alive0=alive;alive=id=>!!NPCS[R(id)]&&!P(R(id))?.dead&&alive0(R(id));
const baseDie=die;die=(c,nat)=>{const p=P(S.me);p.dead=c;S.npcDie[S.me]=years();note(`${p.name} died (${c}).`);p.log=[...p.log,...S.log.slice(-8)];baseDie(c,nat)};
// couples among real descendants (own line first, then siblings' lines) who can still have a child
function heirs(){const down=ids=>ids.flatMap(i=>[i,...down(kids(i))]);for(const line of [down(kids(S.me)),down(sibs(S.me))]){const c=line.map(i=>P(i)).map(p=>p.sex==='F'?[p,P(p.sp)]:[P(p.sp),p]).find(([w,h])=>w&&h&&living_(w)&&living_(h)&&pAge(w)>=18&&pAge(w)<=42);if(c)return c}}
nextLife=kind=>{const old=S,same=kind==='same';let pair;if(same){if(old.dead.natural!==true)return;pair=heirs();if(!pair){alert_('No living descendant couple can have a child yet. The line waits: keep watching, or be born into another family.');return}}
 else{pair=[make({sex:'F',born:worldYears()-rnd(22,34)}),make({sex:'M',born:worldYears()-rnd(23,38)})];marry(pair[0].id,pair[1].id)}
 const child=birth(pair[0].id,pair[1].id),renown=Object.values(old.points).reduce((a,b)=>a+b,0),keep={people:old.people,pn:old.pn,famlog:old.famlog,simYear:old.simYear,npcDie:old.npcDie,world0:old.world0,gen:old.gen+1,renown:same?renown:0,
  history:[...old.history,{gen:old.gen,name:old.name,age:old.dead.age,cause:old.dead.cause,points:renown,log:old.log,notes:old.notes,family:same,id:old.me}]};
 newLife();upgrade();S.mind={};Object.assign(S,keep,{me:child.id,name:child.name,sex:child.sex==='F'?'Girl':'Boy',attr:[...child.attr],known:{},dieAt:keep.npcDie[child.id]});
 const m=pair[0],f=pair[1];S.slot={mum:m.id,dad:f.id,gran:m.m||f.m||'none'};if(same){const r=relations(child.id);note(`${old.name} is remembered; ${child.name} continues the family${r[old.me]?' as their '+relations(old.me)[child.id]?.toLowerCase():''}.`)}
 S.log=[`Born to ${m.name} and ${f.name}.`];setup();sync();compose();center();render()};
function alert_(t){openSheet('Family line',`<p>${t}</p>`)}
function info(id){const p=P(id),names=a=>a.filter(Boolean).map(i=>P(i).name).join(', ')||'Unknown / none';
 return `<div class="card">${p.dead?'† '+p.dead:'Living'} · age ${pAge(p)|0} · ${p.sex==='F'?'Female':'Male'} · ID ${id}<br>${p.look.join(', ')}<br>Parents: ${names(parents(id))}<br>Spouse: ${names([p.sp])}<br>Children: ${names(kids(id))}<br>Siblings: ${names(sibs(id))}<br><small>${ATTR.map((a,i)=>a+' '+(id===S.me?S.attr[i]:p.attr[i])).join(' · ')}</small></div><div class="card"><b>Record</b><br><small>${p.log.slice(-8).join('<br>')||'Nothing recorded yet.'}</small></div>`}
const baseDetail=detail;detail=id=>{if(id===S.me){openSheet(S.name,info(id));return}S.known[id]??={a:0,t:0};baseDetail(id);document.querySelector('body>div:last-child .sheet .body')?.insertAdjacentHTML('beforeend',info(id))};
let zoomT=1;
function tree(){const rel=relations(S.me),of=(...l)=>Object.keys(rel).filter(i=>l.includes(rel[i])),node=i=>`<button class="node${P(i).dead?' gone':''}" data-n="${i}"><b>${P(i).dead?'† ':''}${P(i).name}</b><small>${i===S.me?'You':rel[i]}</small></button>`;
 const rows=[of('Ancestor'),of('Grandfather','Grandmother','Maternal Grandfather','Maternal Grandmother'),of('Father','Mother','Uncle','Aunt'),[S.me,...of('Spouse','Brother','Sister','Cousin')],of('Son','Daughter'),of('Grandchild'),of('Descendant')];
 return `<div class="zoom"><button class="btn secondary" data-z="-1">−</button><button class="btn secondary" data-z="1">+</button></div><div class="tree"><div style="zoom:${zoomT}">${rows.filter(r=>r.length).map(r=>`<div class="rank">${r.map(node).join('')}</div>`).join('')}</div></div>`}
function marriageHTML(){const me=P(S.me);if(S.dead||age()<18)return '';if(P(me.sp)&&!P(me.sp).dead)return `<label class="card" style="display:block">Open to having children <input type="checkbox" data-kids${S.wantKids?' checked':''}></label>`;
 const c=Object.keys(S.known).filter(i=>P(i)&&living_(P(i))&&!P(i).dead&&P(i).sex!==me.sex&&pAge(P(i))>=18&&Math.abs(P(i).born-me.born)<12&&!(P(i).sp&&!P(P(i).sp).dead)&&!close(S.me,i)&&S.known[i].a>=20);
 return c.map(i=>`<button class="btn" data-wed="${i}">Propose to ${P(i).name}</button>`).join('')||'<p>To marry: reach affinity 20 with a single, unrelated adult near your age.</p>'}
const basePeople2=people;people=()=>{basePeople2();if(tab!=='Family')return;const box=$('index'),tabs=box.querySelector('.tabs').outerHTML;
 box.innerHTML=`<h1>People</h1>${tabs}${tree()}${marriageHTML()}<h2>Family history</h2><div class="card"><small>${S.famlog.slice(-20).reverse().join('<br>')}</small></div><p>Inheritance, property and family economy: not built yet.</p>`};
const click0=$('index').onclick;$('index').onclick=e=>{const d=e.target.dataset;if(d.z){zoomT=Math.max(.6,Math.min(1.6,zoomT+d.z*.2));people()}else if(d.wed){marry(S.me,d.wed);S.log.push(`Married ${P(d.wed).name}.`);S.wantKids??=true;sync();save();render()}else if('kids'in d){S.wantKids=e.target.checked;save()}else click0(e)};
migrate();catchUp();sync();render();setInterval(()=>{if(catchUp()&&!live)render()},3000);
