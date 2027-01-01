const SEX={mum:'F',dad:'M',gran:'F',nia:'F',tom:'M',bram:'M',ivy:'F',hale:'M',mira:'F',finn:'M'};
const NAMES={F:['Mara','Tessa','Sana','Edda','Lina','Noor','Vera','Isla'],M:['Ilan','Bren','Lio','Corin','Oren','Emil','Tarek','Jun']},TRAITS=['Gentle','Practical','Cheerful','Quiet','Curious','Stubborn'];
const P=id=>S.people?.[id],note=t=>{S.famlog.push(`Year ${worldYears()|0}: ${t}`)};
function make(o){const id=o.id||uniquePersonId(),sex=o.sex||pick(['F','M']);S.npcDie[id]??=lifeRoll();
 return S.people[id]={id,sex,name:pick(NAMES[sex]),trait:pick(TRAITS),wants:rnd(0,3),attr:ATTR.map(()=>rnd(1,6)),look:[pick(['black','brown','red','fair'])+' hair',pick(['brown','green','grey','blue'])+' eyes'],born:worldYears(),f:null,m:null,sp:null,log:[],...o,id,sex}}

function uniquePersonId(){
 let id;do{
  if(globalThis.crypto?.randomUUID)id='p-'+crypto.randomUUID();
  else if(globalThis.crypto?.getRandomValues)id='p-'+Array.from(crypto.getRandomValues(new Uint32Array(4)),n=>n.toString(16).padStart(8,'0')).join('');
  else id='p-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)+'-'+(++S.pn);
 }while(P(id));return id
}
const FAMILY_NAMES={F:['Mara','Tessa','Sana','Edda','Lina','Noor','Vera','Isla','Alba','Cora','Liora','Nella','Rhea','Sela','Mina','Anya','Talia','Lena','Mira','Elin','Fara','Dara','Nora','Iona'],M:['Ilan','Bren','Lio','Corin','Oren','Emil','Tarek','Jun','Alden','Evan','Ronan','Soren','Tobin','Milo','Nolan','Arlen','Darin','Elio','Kellan','Neri','Rian','Tarin','Luan','Orin']};
const FAMILY_JOBS=['Baker','Carpenter','Farmer','Village teacher','Village guard','Merchant','Healer','Craftsperson'];
function nativeAdult(sex,born,used){
 const available=FAMILY_NAMES[sex].filter(n=>!used.has(n)),name=pick(available.length?available:FAMILY_NAMES[sex]);used.add(name);
 const job=pick(FAMILY_JOBS),talent=pick(ATTR),background=pick(['Farming household','Artisan household','Trading household','Village household']);
 const p=make({sex,born,name,job,talent,background,status:'Commoner',log:[]});
 p.log.push('Born in a village on the grassland.',`Grew up in a ${background.toLowerCase()}.`,`Learned a trade: ${job}.`);
 if(worldYears()-born>=S.npcDie[p.id]){p.dead='natural old age';p.log.push('Died of old age.')}
 return p
}
function nativeParents(w=worldYears()){
 const used=new Set([...all().map(p=>p.name),...Object.values(ORIG).map(n=>n[0]),S.name]),m=nativeAdult('F',w-rnd(22,34),used),f=nativeAdult('M',w-rnd(23,38),used);
 for(const p of [m,f]){
  const gm=nativeAdult('F',p.born-rnd(19,34),used),gf=nativeAdult('M',p.born-rnd(20,37),used);
  p.m=gm.id;p.f=gf.id;gm.sp=gf.id;gf.sp=gm.id;
  const jobs=[gm.job,gf.job];p.background=jobs.includes('Farmer')?'Farming household':jobs.includes('Merchant')?'Trading household':jobs.some(j=>['Baker','Carpenter','Craftsperson'].includes(j))?'Artisan household':'Village household';
  p.log[1]=`Grew up in a ${p.background.toLowerCase()}.`;
  const wedding=`${gm.name} married ${gf.name}.`,born=`${p.name} was born to ${gm.name} and ${gf.name}.`;
  gm.log.push(wedding,born);gf.log.push(wedding,born);p.log.unshift(born)
 }
 marry(m.id,f.id);return [m,f]
}
function freshNativeFamily(){
 S.people={};S.pn=0;S.famlog=[];S.slot={};const w=worldYears();
 const [m,f]=nativeParents(w);
 S.slot={mum:m.id,dad:f.id,gran:m.m};
 // Fixed story roles are aliases, never permanent person IDs in a new world.
 for(const [alias,n] of Object.entries(ORIG)){
  if(['mum','dad','gran'].includes(alias))continue;
  const p=make({sex:SEX[alias],name:n[0],trait:n[4],born:-n[2],job:n[1]});S.slot[alias]=p.id
 }
 const child=make({sex:S.sex==='Girl'?'F':'M',name:S.name,born:w-years(),f:f.id,m:m.id,attr:[...S.attr],look:[pick([m,f]).look[0],pick([m,f]).look[1]],log:['Born.']});
 S.me=child.id;S.npcDie[child.id]=S.dieAt;
 const born=`${child.name} was born to ${m.name} and ${f.name}.`;m.log.push(born);f.log.push(born);child.log.push(born);
 S.known=Object.fromEntries(Object.entries(S.known).map(([id,v])=>[S.slot[id]||id,v]));
 S.simYear=Math.floor(w);note('Family records begin.');note(born);
 for(const id of Object.keys(S.npcDie))if(!P(id))delete S.npcDie[id];
 delete S.freshFamily
}
// Report ambiguous legacy relationships without inventing or replacing relatives.
// Only an unambiguous, missing reciprocal living spouse pointer is repaired.
function auditFamily(repair=false){
 const issues=[],repaired=[];
 for(const [id,p] of Object.entries(S.people||{})){
  if(p.id!==id)issues.push(['id',id]);
  for(const k of ['f','m','sp'])if(p[k]&&(!P(p[k])||p[k]===id))issues.push([k,id,p[k]]);
  if(p.f&&p.f===p.m)issues.push(['shared parent',id,p.f]);
  if(P(p.f)&&P(p.m)){const overlap=parents(p.f).filter(i=>parents(p.m).includes(i));if(overlap.length)issues.push(['shared grandparent branches',id,...overlap])}
  const sp=P(p.sp);if(sp&&!p.dead&&!sp.dead&&sp.sp!==id){
   if(repair&&!sp.sp&&all().filter(q=>!q.dead&&q.sp===sp.id).length===1){sp.sp=id;repaired.push([id,sp.id])}
   else issues.push(['spouse',id,sp.id])
  }
  const visited=new Set(),path=new Set([id]);
  function walk(i){if(path.has(i)){issues.push(['ancestry cycle',id,i]);return}if(visited.has(i))return;visited.add(i);path.add(i);parents(i).forEach(walk);path.delete(i)}
  parents(id).forEach(walk)
 }
 return {issues,repaired}
}

const pAge=p=>Math.min(worldYears()-p.born,S.npcDie[p.id]),living_=p=>!p.dead&&worldYears()-p.born<S.npcDie[p.id];
const all=()=>Object.values(S.people),parents=x=>[P(x)?.f,P(x)?.m].filter(i=>P(i)),kids=x=>all().filter(p=>p.f===x||p.m===x).map(p=>p.id),uniq=a=>[...new Set(a)];
const sibs=x=>uniq(parents(x).flatMap(kids)).filter(i=>i!==x);
// everything is derived from father, mother and spouse ids, so every relation works both ways
function relations(x){const s=i=>P(i)?.sex==='M',out={},add=(i,l)=>{if(P(i)&&i!==x)out[i]??=l},{f,m,sp}=P(x);
 add(f,'Father');add(m,'Mother');add(sp,'Spouse');kids(x).forEach(i=>{add(i,s(i)?'Son':'Daughter');kids(i).forEach(g=>add(g,'Grandchild'))});
 sibs(x).forEach(i=>add(i,s(i)?'Brother':'Sister'));parents(f).forEach(i=>add(i,s(i)?'Grandfather':'Grandmother'));parents(m).forEach(i=>add(i,s(i)?'Maternal Grandfather':'Maternal Grandmother'));
 parents(x).flatMap(sibs).forEach(u=>{add(u,s(u)?'Uncle':'Aunt');kids(u).forEach(c=>add(c,'Cousin'))});// older and younger generations beyond grandparents and grandchildren
 let seen=new Set([x]),up=uniq(parents(x).flatMap(parents).flatMap(parents));while(up.length){up=up.filter(i=>!seen.has(i));up.forEach(i=>{seen.add(i);add(i,'Ancestor')});up=uniq(up.flatMap(parents))}
 seen=new Set([x]);let down=uniq(kids(x).flatMap(kids).flatMap(kids));while(down.length){down=down.filter(i=>!seen.has(i));down.forEach(i=>{seen.add(i);add(i,'Descendant')});down=uniq(down.flatMap(kids))}return out}
const close=(a,b)=>{const up=x=>[x,...parents(x),...parents(x).flatMap(parents)],A=up(a);return up(b).some(i=>A.includes(i))};
function marry(a,b){P(a).sp=b;P(b).sp=a;const t=`${P(a).name} married ${P(b).name}.`;P(a).log.push(t);P(b).log.push(t);note(t)}
function birth(m,f){const M=P(m),F=P(f),c=make({m,f,attr:M.attr.map((v,i)=>Math.max(1,Math.round((v+F.attr[i])/2)+rnd(-2,2))),look:[pick([M,F]).look[0],pick([M,F]).look[1]],trait:Math.random()<.7?pick([M,F]).trait:pick(TRAITS)});
 const t=`${c.name} was born to ${M.name} and ${F.name}.`;M.log.push(t);F.log.push(t);c.log.push('Born.');note(t);if((m===S.me||f===S.me)&&typeof actionFeedback==='function')actionFeedback('A new child',c.id,'birth');return c}
// a single adult player sometimes gets to know a newcomer of a similar age
function meetSomeone(y){const me=P(S.me);if(S.dead||y-me.born<18||y-me.born>45||(P(me.sp)&&!P(me.sp).dead)||Object.keys(S.known).some(i=>P(i)&&P(i).newcomer&&living_(P(i))&&!P(i).sp)||Math.random()>.5)return;
 const c=make({sex:me.sex==='F'?'M':'F',born:me.born+rnd(-4,4),newcomer:true});S.known[c.id]={a:20,t:15};note(`${S.name} got to know ${c.name}.`)}
function simYear(y){meetSomeone(y);const now=p=>y-p.born,ok=p=>!p.dead&&now(p)<S.npcDie[p.id];
 for(const p of all())if(!p.dead&&p.id!==S.me&&now(p)>=S.npcDie[p.id]){p.dead='natural old age';note(`${p.name} died of old age.`);p.log.push('Died of old age.')}
 const single=all().filter(p=>ok(p)&&p.id!==S.me&&now(p)>=18&&now(p)<=45&&!(p.sp&&P(p.sp)&&!P(p.sp).dead));
 for(const a of single){if(P(a.sp)&&!P(a.sp).dead||Math.random()>(a.wants?.2:.08))continue;const c=single.filter(b=>b!==a&&b.sex!==a.sex&&!(b.sp&&P(b.sp)&&!P(b.sp).dead)&&!close(a.id,b.id)&&Math.abs(a.born-b.born)<12);
  if(c.length)marry(a.id,(c.find(b=>b.trait===a.trait)||pick(c)).id);else if(Math.random()<.3){const b=make({sex:a.sex==='F'?'M':'F',born:y-rnd(19,30)});note(`${b.name} moved to the village.`);marry(a.id,b.id)}}
 for(const w of all()){const h=P(w.sp);if(w.sex!=='F'||!h||!ok(w)||!ok(h)||now(w)<18||now(w)>42)continue;const want=w.id===S.me||h.id===S.me?(S.wantKids?3:0):w.wants;
  if(kids(w.id).length<want&&Math.random()<.22){const c=birth(w.id,h.id);c.born=y}}}
function sync(){if(S.me)delete NPCS[S.me];for(const p of all())if(p.id!==S.me)NPCS[p.id]=[p.name,p.job||ORIG[p.id]?.[1]||'Villager',-p.born,0,p.trait];
 const rel=relations(S.me);for(const p of all()){if(p.id===S.me)continue;const r=rel[p.id];NPCS[p.id][3]=r?1:0;if(r){NPCS[p.id][1]=r+(p.job?' · '+p.job:'');S.known[p.id]??={a:30,t:30}}else if(!S.known[p.id]&&!ORIG[p.id])continue}}
function migrate(){if(!S.people&&S.freshFamily){freshNativeFamily()}else if(!S.people){S.people={};S.pn=0;S.famlog=[];S.slot={};const w=worldYears();
 for(const id in ORIG){const n=NPCS[id];make({id,sex:SEX[id],name:n[0],trait:n[4],born:-n[2]});NPCS[id][1]=n[1]}
 const g=(sex,born)=>make({sex,born}).id;P('mum').m='gran';P('mum').f=g('M',-57);P('dad').f=g('M',-60);P('dad').m=g('F',-58);P('gran').sp=P('mum').f;P(P('mum').f).sp='gran';P(P('dad').f).sp=P('dad').m;P(P('dad').m).sp=P('dad').f;P('mum').sp='dad';P('dad').sp='mum';
 S.me=make({sex:S.sex==='Girl'?'F':'M',name:S.name,born:w-years(),f:'dad',m:'mum'}).id;S.npcDie[S.me]=S.dieAt;S.simYear=Math.floor(w);note('Family records begin.')}delete S.freshFamily;S.roster=null;const audit=auditFamily(true);if(audit.repaired.length)save()}
function catchUp(){let n=0;while(S.simYear<Math.floor(worldYears())&&n++<600)simYear(++S.simYear);if(n){sync();save()}return n}
const baseRelate=relate;relate=(id,aff)=>id&&NPCS[R(id)]?baseRelate(R(id),aff):'';
const alive0=alive;alive=id=>!!NPCS[R(id)]&&!P(R(id))?.dead&&alive0(R(id));
const baseDie=die;die=(c,nat)=>{const p=P(S.me);p.dead=c;S.npcDie[S.me]=years();note(`${p.name} died (${c}).`);p.log=[...p.log,...S.log.slice(-8)];baseDie(c,nat);if(typeof actionFeedback==='function')actionFeedback('End of life',null,'death')};
// couples among real descendants (own line first, then siblings' lines) who can still have a child
function heirs(){const down=ids=>ids.flatMap(i=>[i,...down(kids(i))]);for(const line of [down(kids(S.me)),down(sibs(S.me))]){const c=line.map(i=>P(i)).map(p=>p.sex==='F'?[p,P(p.sp)]:[P(p.sp),p]).find(([w,h])=>w&&h&&living_(w)&&living_(h)&&pAge(w)>=18&&pAge(w)<=42);if(c)return c}}
nextLife=kind=>{const old=S,same=kind==='same';let pair;if(same){if(old.dead.natural!==true)return;pair=heirs();if(!pair){alert_('No living descendant couple can have a child yet. The line waits: keep watching, or be born into another family.');return}}
 else{pair=nativeParents()}
 const child=birth(pair[0].id,pair[1].id),renown=Object.values(old.points).reduce((a,b)=>a+b,0),keep={people:old.people,pn:old.pn,famlog:old.famlog,simYear:old.simYear,npcDie:old.npcDie,world0:old.world0,gen:old.gen+1,renown:same?renown:0,
  explored:[...old.explored],worldMapVersion:old.worldMapVersion,worldMapLegacy:old.worldMapLegacy,
  history:[...old.history,{gen:old.gen,name:old.name,age:old.dead.age,cause:old.dead.cause,points:renown,log:old.log,notes:old.notes,family:same,id:old.me}]};
 newLife();upgrade();S.mind={};Object.assign(S,keep,{me:child.id,name:child.name,sex:child.sex==='F'?'Girl':'Boy',attr:[...child.attr],known:{},dieAt:keep.npcDie[child.id]});
 delete S.freshFamily;const m=pair[0],f=pair[1];S.slot={...old.slot,mum:m.id,dad:f.id,gran:m.m||f.m||'none'};if(same){const r=relations(child.id);note(`${old.name} is remembered; ${child.name} continues the family${r[old.me]?' as their '+relations(old.me)[child.id]?.toLowerCase():''}.`)}
 S.log=[`Born to ${m.name} and ${f.name}.`];setup();sync();save();compose();center();render();if(typeof actionFeedback==='function')actionFeedback('A new life',m.id,'birth')};
function alert_(t){openSheet('Family line',`<p>${t}</p>`)}
function info(id){const p=P(id),names=a=>a.filter(i=>P(i)).map(i=>P(i).name).join(', ')||'Unknown / none';
 return `<div class="card">${p.dead?'† '+p.dead:'Living'} · age ${pAge(p)|0} · ${p.sex==='F'?'Female':'Male'} · ID ${id}<br>${p.look.join(', ')}<br>${p.job?'Occupation: '+p.job+'<br>':''}${p.background?'Background: '+p.background+'<br>':''}${p.talent?'Potential talent: '+p.talent+'<br>':''}${p.status?'Status: '+p.status+'<br>':''}Parents: ${names(parents(id))}<br>Spouse: ${names([p.sp])}<br>Children: ${names(kids(id))}<br>Siblings: ${names(sibs(id))}<br><small>${ATTR.map((a,i)=>a+' '+(id===S.me?S.attr[i]:p.attr[i])).join(' · ')}</small></div><div class="card"><b>Record</b><br><small>${p.log.slice(-8).join('<br>')||'Nothing recorded yet.'}</small></div>`}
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
migrate();catchUp();sync();save();render();setInterval(()=>{if(catchUp()&&!live)render()},3000);
