// All pixel art is drawn in code: one style, no image downloads.
const seedOf=s=>[...s].reduce((a,c)=>a*31+c.charCodeAt(0)>>>0,7);
const HAIR={black:'#2b2430',brown:'#6e4326',red:'#b0492c',fair:'#e3c46a'},EYES={brown:'#4a2c1a',green:'#2f7d4a',grey:'#6c7a86',blue:'#2c62a8'};
const SKIN=['#f6cfa8','#e8b48a','#c98e62','#9a6640'];
const JOB={Baker:'#f3efe4',Carpenter:'#8a5a33',Farmer:'#5c8a3c',teacher:'#3f679b',guard:'#7d858c',Merchant:'#7d4f8c',healer:'#a9cfb4'};
const box=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
function lookOf(id){const p=S.people?.[id],s=seedOf(id),[hair,eyes]=p?p.look:['brown hair','brown eyes'];
 const role=p?.job||ORIG[id]?.[1]||'',job=Object.keys(JOB).find(k=>role.includes(k));
 return{s,p,hair:HAIR[hair.split(' ')[0]],eye:EYES[eyes.split(' ')[0]],skin:SKIN[s%4],cloth:job?JOB[job]:['#C9785D','#3E7C72','#6F9A55','#5B9FC4','#b58a3c'][s%5]}}
const ageOf=id=>id===S.me?age():Math.floor(Math.min(worldYears()-S.people[id].born,S.npcDie[id]));
const cache={};
// the seed and inherited colours stay the same at every age; only proportions, wrinkles and greying change
function portrait(id){if(!S.people?.[id])return '';const a=ageOf(id),st=RULE.stages.filter(x=>a>=x[0]).length-1,key=id+st+S.people[id].sex;if(cache[key])return cache[key];
 const L=lookOf(id),c=Object.assign(document.createElement('canvas'),{width:32,height:32}),g=c.getContext('2d'),hair=st===5?'#c9ccd1':st===4?'#8d857f':L.hair;
 const w=st===0?20:st===1?18:16,x=16-w/2,top=st===0?9:7,h=st<2?16:18,long=S.people[id].sex==='F'&&st>0;
 box(g,'#DCEAF0',0,0,32,32);if(long)box(g,hair,x-2,top,w+4,h+4);
 box(g,L.cloth,6,top+h,20,32-top-h);box(g,L.skin,13,top+h-1,6,3);box(g,L.skin,x,top,w,h);box(g,L.skin,x-1,top+8,1,3);box(g,L.skin,x+w,top+8,1,3);
 if(st===0){box(g,hair,14,top-1,4,3)}else{box(g,hair,x-1,top-3,w+2,6);box(g,hair,x-1,top+2,2,6);box(g,hair,x+w-1,top+2,2,6);if(L.s%2)box(g,hair,x+1,top+3,w/2,2);else box(g,hair,x+w/2,top+3,w/2-1,2)}
 const ey=top+(st===0?9:8),d=3+(L.s>>3)%2;for(const ex of [16-d-2,16+d]){box(g,'#fff',ex,ey,2,2);box(g,L.eye,ex,ey,st<2?2:1,2)}
 box(g,'#a8584a',14,ey+5,4,1);if((L.s>>5)%3===0){box(g,'#c9785d',x+2,ey+3,1,1);box(g,'#c9785d',x+w-3,ey+3,1,1)}
 if(st>=4){box(g,'#00000033',x+2,ey+3,3,1);box(g,'#00000033',x+w-5,ey+3,3,1)}if(st===5)box(g,'#00000033',x+3,top+5,w-6,1);
 return cache[key]=c.toDataURL()}
const pic=(id,cls='face')=>{const u=portrait(id);return u?`<img class="${cls}" src="${u}" alt="">`:''};
// weather is derived from the real date in 3-hour blocks
const weather=()=>{const d=new Date(),r=seedOf(d.toDateString()+(d.getHours()/3|0))%10;return r<5?'Clear':r<7?'Cloudy':seasonName(d.getMonth())==='Winter'?'Snow':'Rain'};
const PLACE={'Rest in the sun':'field','Read a book':'home','Practise a skill':'field','Practise words':'school','Study':'school','Follow an interest':'school','Play':'village','Explore nearby':'forest','Explore further':'forest','Take a walk':'village','Travel and explore':'road','Walk the land':'field','Village work':'field','Try a trade':'market','Serve the community':'village','Visit friends':'village','Spend time with friends':'village','Train your body':'field','Sit with old friends':'village','Outing with family':'field'};
function draw_(c,place,who,tick,feedback=null){const g=c.getContext('2d'),h=new Date().getHours(),night=h<6||h>=20,dusk=h>=17&&!night,W=weather(),se=seasonName(new Date().getMonth()),inside=place==='home'||place==='school';
 const sky=night?'#17213f':W!=='Clear'?'#9db0bd':dusk?'#f2a96b':'#9fd6ef',ground={Winter:'#e6edf0',Spring:'#8ccb5a',Summer:'#6fb64a',Autumn:'#c79a45'}[se],leaf={Winter:'#b9cdc4',Spring:'#5aa843',Summer:'#3c8a3a',Autumn:'#c8692f'}[se];
 const tree=(x,y)=>{box(g,'#6e4326',x+4,y+8,3,8);box(g,leaf,x,y+2,11,8);box(g,leaf,x+2,y,7,3)};
 const hut=(x,y,roof)=>{box(g,'#e9d3a7',x,y+7,18,13);box(g,roof,x-2,y+3,22,5);box(g,roof,x+2,y,14,3);box(g,'#6e4326',x+7,y+12,5,8);box(g,night?'#ffd76a':'#6aa6c8',x+2,y+10,4,4)};
 if(inside){box(g,'#d9b98c',0,0,96,38);box(g,'#9b6a43',0,38,96,18);for(let x=0;x<96;x+=12)box(g,'#875a38',x,38,1,18);
  box(g,'#6e4326',8,7,22,18);box(g,sky,10,9,18,14);box(g,'#6e4326',18,9,2,14);
  if(place==='school'){box(g,'#2f5a46',42,7,40,18);box(g,'#eef3f6',46,11,18,1);box(g,'#eef3f6',46,16,28,1);box(g,'#6e4326',60,36,26,4)}
  else{box(g,'#8c8c96',70,16,20,24);box(g,'#33252a',74,28,12,12);box(g,tick%2?'#ff9b3d':'#ffd15c',77,32+tick%2,6,8);box(g,'#C9785D',38,40,20,6)}}
 else{box(g,sky,0,0,96,30);box(g,ground,0,30,96,26);box(g,night?'#eef3f6':'#ffe27a',80,5,8,8);
  if(night)for(let i=0;i<14;i++)box(g,'#fff',(i*37+5)%96,(i*13)%24,1,1);if(W!=='Clear')for(const x of [8,40,66]){box(g,'#dfe6ea',x,7,18,5);box(g,'#dfe6ea',x+4,4,9,4)}
  if(place==='forest'){for(let i=0;i<9;i++)tree(i*11-2,16+i%3*4)}
  if(place==='village'){hut(6,18,'#b94a3c');hut(70,20,'#a8503f');tree(46,16);box(g,'#d9c08a',30,42,36,14)}
  if(place==='field'){for(let y=34;y<56;y+=5)for(let x=2;x<96;x+=5)box(g,se==='Winter'?'#b7a48a':'#e0b93c',x,y,2,3);tree(78,18)}
  if(place==='market'){for(const [x,col] of [[6,'#C9785D'],[38,'#3E7C72'],[70,'#7d4f8c']]){box(g,col,x,20,22,6);box(g,'#6e4326',x+2,26,2,14);box(g,'#6e4326',x+18,26,2,14);box(g,'#9b6a43',x,34,22,6);box(g,'#ffd15c',x+4,31,4,3);box(g,'#b94a3c',x+12,31,4,3)}}
  if(place==='road'){box(g,'#d9c08a',38,30,14,26);box(g,'#d9c08a',34,44,22,12);tree(10,18);tree(72,24)}}
 const active=feedback||(c.closest?.('#scene')&&typeof sceneAction==='function'?sceneAction():null);
 if(c.closest?.('#scene'))c.dataset.action=active?.kind||'idle';
 const motionTick=active?.phase==='ongoing'?Math.max(0,Math.floor((Date.now()-active.start)/160)):tick;
 who.forEach((id,i)=>{const L=lookOf(id),a=ageOf(id),s=a<3?9:a<12?13:18,x=who.length===1?44:24+i*22;
  const animate=typeof animationEnabled==='function'?animationEnabled():true,step=animate?tick:0;
  if(active&&typeof drawActionActor==='function'){drawActionActor(g,id,L,a,s,x,animate?motionTick:0,active,i);return}
  const y=52-s;box(g,'#00000033',x,51,9,2);box(g,L.cloth,x,y+s*.45,9,s*.55);box(g,L.skin,x+1,y,7,s*.45);box(g,a>=65?'#c9ccd1':L.hair,x,y-1,9,3);box(g,L.eye,x+2,y+s*.2,1,1);box(g,L.eye,x+6,y+s*.2,1,1)});
 if(active&&typeof drawActionProps==='function')drawActionProps(g,active,who,typeof animationEnabled==='function'&&!animationEnabled()?0:motionTick);

 if(night&&inside)box(g,'#0b102a55',0,0,96,56);
 if(!inside&&(W==='Rain'||W==='Snow'))for(let i=0;i<40;i++)box(g,W==='Rain'?'#4f86c6':'#fff',(i*29+tick*3)%96,(i*17+tick*7)%56,1,W==='Rain'?3:1)}
const canParent=()=>['mum','dad'].map(R).filter(i=>S.people?.[i]&&!S.people[i].dead);
// The saved task is the single source of truth. No independent animation timer or task state.
function sceneAction(){
 const t=S.task;if(!t||S.dead||Date.now()>=t.end||typeof motionFor!=='function')return null;
 const id=R(t.npc),target=id&&id!==S.me&&S.people?.[id]&&!S.people[id].dead?id:null;
 return {kind:motionFor(t.label),actor:S.me,target,phase:'ongoing',start:t.start??t.end-(typeof actionDuration==='function'?actionDuration(t):60*MIN),end:t.end,label:t.label}
}
function current(){
 const h=new Date().getHours(),t=S.dead?null:S.task,place=t?PLACE[t.label]||'home':S.dead?'field':(h>=12&&h<18&&age()>=3?'village':'home');
 const who=[S.me],id=t?.npc&&R(t.npc),fam=canParent();
 // Include the actual interaction partner first, even for children at home.
 if(id&&id!==S.me&&S.people?.[id]&&!S.people[id].dead)who.push(id);
 if(!S.dead&&place==='home'&&age()<18)for(const p of fam)if(!who.includes(p)&&who.length<3)who.push(p);
 return [place,who]
}
function eventPlace(e){const t=(e[2]+' '+e[3]).toLowerCase();return /lesson|letters/.test(t)?'school':/market|cart/.test(t)?'market':/harvest|field|drill/.test(t)?'field':/bird|tree/.test(t)?'forest':/race|game|neighbour|roof|gathering/.test(t)?'village':'home'}
const canvas=(place,who,cls='scene')=>`<canvas class="${cls}" width="96" height="56" data-place="${place}" data-who="${who.join(',')}" role="img" aria-label="${place} scene"></canvas>`;
let frame=0;const paint=(force=true)=>{frame++;document.querySelectorAll('canvas[data-place]').forEach(c=>{
 if(!force){const page=c.closest('.page');if(page&&!page.classList.contains('on'))return;const r=c.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight||r.width===0)return}
 draw_(c,c.dataset.place,c.dataset.who.split(',').filter(i=>S.people?.[i]),typeof animationEnabled==='function'&&!animationEnabled()?0:frame)
})};
function sceneNow(){if(!$('scene'))$('vp').insertAdjacentHTML('beforebegin','<div id="scene"></div>');const [place,who]=current();
 $('scene').innerHTML='<h2>Current Scene</h2>'+canvas(place,who)+`<small>${place[0].toUpperCase()+place.slice(1)} · ${weather()} · ${S.task?S.task.label:'Daily life'}</small>`}
const world0_=world_;world_=()=>{world0_();sceneNow();
 if(S.dead)$('life').insertAdjacentHTML('afterbegin',canvas('field',[S.me]));
 paint()};
const person0=person;person=id=>person0(id).replace(/<span class="avatar".*?<\/span>/,m=>pic(id)||m);
const people0=people;people=()=>{people0();document.querySelectorAll('#index .node').forEach(n=>n.insertAdjacentHTML('afterbegin',pic(n.dataset.n)));$('profile').insertAdjacentHTML('afterbegin',pic(S.me,'face big-face'))};
const detail0=detail;detail=id=>{detail0(id);document.querySelector('body>div:last-child .sheet .body')?.insertAdjacentHTML('afterbegin',pic(id,'face big-face'))};
const marry0=marry;marry=(a,b)=>{marry0(a,b);if((a===S.me||b===S.me)&&!S.dead){openSheet('A wedding',canvas('village',[a,b])+`<p>${S.people[a].name} married ${S.people[b].name}.</p>`);paint();if(typeof actionFeedback==='function')actionFeedback('A wedding',a===S.me?b:a,'wedding')}};
let visualLastFrame=0,visualLastRoster=0;
function visualFrame(ts){
 requestAnimationFrame(visualFrame);if(document.hidden)return;
 if(ts-visualLastRoster>=160){visualLastRoster=ts;
  if(typeof refreshCurrentScene==='function'){if(refreshCurrentScene())paint()}
  else if($('scene')&&$('scene').dataset.k!==current().join()+'|'+(S.task?.label||'')+'|'+weather()+new Date().getHours()){$('scene').dataset.k=current().join()+'|'+(S.task?.label||'')+'|'+weather()+new Date().getHours();sceneNow();paint()}
 }
 if(ts-visualLastFrame>=32&&(typeof animationEnabled!=='function'||animationEnabled())){visualLastFrame=ts;paint(false)}
}
requestAnimationFrame(visualFrame);
render();
