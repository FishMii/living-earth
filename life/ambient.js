// Ambient Life: deterministic real-time NPC schedules, character-specific idle animation,
// contextual family interactions and persisted reactions. No game clock or age-rate changes.
const AMBIENT_VERSION=1;
let ambientChoices=[];
const AMBIENT_LABELS=new Set([
 'Reach for mother','Reach for father','Reach for family','Call for mother','Call for father',
 'Smile at family','Talk with family','Play with family','Observe family','Wait quietly','Ask for help'
]);
const AMBIENT_TEXT={
 'You are alone in the':'你独自在','Mother':'母亲','Father':'父亲','is at home':'在家','is away at':'正在外出，地点：',
 'is in the':'正在','is resting':'正在休息','is reading':'正在阅读','is working':'正在工作',
 'is caring for family':'正在照顾家人','is talking with family':'正在与家人交谈','is on the way':'正在赶来',
 'Nearby family':'附近的家人','No family members are nearby.':'附近没有家人。',
 'Reach for mother':'向母亲伸手','Reach for father':'向父亲伸手','Reach for family':'向家人伸手',
 'Call for mother':'呼唤母亲','Call for father':'呼唤父亲','Smile at family':'向家人微笑',
 'Talk with family':'与家人交谈','Play with family':'与家人一起玩','Observe family':'观察家人',
 'Wait quietly':'安静等待','Ask for help':'向家人寻求帮助',
 'Mother is not nearby.':'母亲不在附近。','Father is not nearby.':'父亲不在附近。',
 'The family member is busy.':'这位家人目前正忙。',
 'Your mother is on the way.':'母亲正在赶来。','Your father is on the way.':'父亲正在赶来。',
 'The house is quiet.':'屋里很安静。','You are spending time with family.':'你正在与家人相处。',
 'The family is nearby.':'家人就在附近。','at the market':'在集市','at the field':'在田野','at the workshop':'在工作间',
 'at school':'在学校','in the village':'在村庄','in the garden':'在花园','in the kitchen':'在厨房',
 'in the living room':'在客厅','in the bedroom':'在卧室','in the workroom':'在工作间'
};
if(typeof ZH!=='undefined')Object.assign(ZH,AMBIENT_TEXT);
function ambientTranslate(s){return typeof translate==='function'?translate(s):s}
function ambientHash(s){return [...String(s)].reduce((a,c)=>(a*33+c.charCodeAt(0))>>>0,5381)}
function ambientRoomExists(id){return !!envRoom(id)}
function ambientPlayer(){return S.people?.[S.me]}
function ambientName(id){return S.people?.[id]?.name||NPCS[R(id)]?.[0]||'Family member'}
function ambientFamilyIds(){
 if(typeof envFamilyResidents==='function')return envFamilyResidents().filter(id=>id!==S.me&&S.people?.[id]);
 const p=ambientPlayer();return [...new Set([p?.m,p?.f,...parents(S.me),...sibs(S.me),...kids(S.me)])].filter(id=>id&&id!==S.me&&S.people?.[id])
}
function ambientOutside(label){return 'outside:'+label}
function ambientNPCState(id,now=Date.now()){
 const p=S.people?.[id];if(!p)return {location:'away',activity:'away',busy:true};
 if(p.dead)return {location:'away',activity:'dead',busy:true};
 const player=ambientPlayer(),mother=player?.m,father=player?.f;
 const arrival=p.ambientArrival;
 if(arrival){
  if(now<arrival.end)return {location:arrival.from,activity:'walk',busy:true,movingTo:arrival.to,eta:arrival.end};
  if(now<arrival.end+14000)return {location:arrival.to,activity:arrival.activity||'care',busy:false,arrived:true,start:arrival.end};
 }
 const response=p.ambientResponse;
 if(response&&response.until>now&&response.room)return {location:response.room,activity:response.activity||'talk',busy:response.busy??['work','bake','study'].includes(response.activity),sleeping:!!response.sleeping,response:true,start:response.start||now};
 if(!ambientFamilyIds().includes(id))return {location:'outside:village',activity:'away',busy:true};
 const rawHour=new Date(now).getHours(),offset=ambientHash(id)%3,h=(rawHour+offset)%24,ageNow=Math.floor(Math.max(0,worldYears()-p.born)),job=(p.job||NPCS[id]?.[1]||'').toLowerCase();
 const has=id=>ambientRoomExists(id);
 const choose=(room,outside,activity,busy=false)=>({location:has(room)?room:ambientOutside(outside),activity,busy});
 const playerInfant=age()<3,isMother=id===mother,isFather=id===father,isGrandparent=ageNow>=60;
 // Night routine: family members settle into the household's sleeping area.
 if(h>=22||h<6)return {...choose('bedroom','village','rest',false),sleeping:true};
 // A parent stays close to an infant for part of the morning.
 if(isMother&&playerInfant&&h>=6&&h<9)return choose('bedroom','village','care',false);
 if(h>=17&&h<22){
  if(isGrandparent&&h>=20)return choose('bedroom','village','rest',false);
  return choose('livingroom','village','talk',false);
 }
 if(job.includes('baker')){
  if(h>=5&&h<11)return choose('kitchen','market','bake',true);
  if(h>=11&&h<16)return {location:ambientOutside('market'),activity:'work',busy:true};
 }
 if(job.includes('carpenter')||job.includes('craft')){
  if(h>=7&&h<17)return choose('workroom','workshop','work',true);
 }
 if(job.includes('farmer')){
  if(h>=6&&h<17)return {location:ambientOutside('field'),activity:'work',busy:true};
 }
 if(job.includes('teacher')){
  if(h>=7&&h<16)return {location:ambientOutside('school'),activity:'work',busy:true};
 }
 if(job.includes('guard')){
  if(h>=7&&h<18)return {location:ambientOutside('village'),activity:'work',busy:true};
 }
 if(job.includes('merchant')){
  if(h>=8&&h<17)return {location:ambientOutside('market'),activity:'work',busy:true};
 }
 if(isGrandparent){
  if(h>=8&&h<11)return choose('garden','village','walk',false);
  if(h>=13&&h<17)return choose('livingroom','village','read',false);
 }
 if(ageNow<18&&h>=8&&h<14)return {location:ambientOutside('school'),activity:'study',busy:true};
 if(ageNow<18&&h>=14&&h<17)return choose('garden','village','play',false);
 if(isMother&&h>=9&&h<13)return choose('kitchen','village','bake',true);
 if(isFather&&h>=8&&h<17)return choose('workroom','workshop','work',true);
 if(h>=8&&h<11)return choose('kitchen','village','home',false);
 if(h>=11&&h<16)return {location:ambientOutside('village'),activity:'work',busy:true};
 if(h>=16)return choose('garden','village','walk',false);
 return choose('livingroom','village','rest',false)
}
function ambientNPCStateText(id,state=ambientNPCState(id)){
 const name=ambientName(id),room=state.location;
 if(state.activity==='dead')return `${name} has passed away`;
 if(state.movingTo)return `${name} is on the way`;
 if(room.startsWith('outside:')){
  const place=room.slice(8),words={market:'at the market',field:'at the field',workshop:'at the workshop',school:'at school',village:'in the village'};
  return `${name} ${words[place]||'away from home'}`
 }
 const where=envRoom(room)?.name||room,act={rest:'is resting',read:'is reading',work:'is working',bake:'is working',care:'is caring for family',talk:'is talking with family',walk:'is walking nearby',play:'is playing',study:'is studying',home:'is at home'}[state.activity]||'is at home';
 return `${name} ${act} (${where})`
}
function ambientActorState(id,ignoreTask=false){
 if(!id||!S.people?.[id])return null;
 if(!ignoreTask&&S.task&&S.task.type!=='move'&&(id===S.me||id===R(S.task.npc)))return null;
 if(id===S.me){
  if(S.dead)return {kind:'rest',actor:id,target:null,phase:'ambient',start:0};
  const a=age(),m=S.mood;
  let kind=a<3?'idle-baby':a<12?'idle-child':a>=65?'idle-elder':'idle-adult';
  if(m==='Uneasy'||m==='uneasy'||/shy|quiet|nervous/i.test(S.people?.[id]?.trait||''))kind='idle-worried';
  if(m==='Sleepy'||m==='Tired'||/tired|exhausted|injured|ill|incapacitated|unconscious|asleep/i.test(S.body||''))kind='rest';
  if(/playful|curious/i.test(S.people?.[id]?.trait||'')&&a>=3&&a<18)kind='idle-child';
  return {kind,actor:id,target:null,phase:'ambient',start:0,mood:m}
 }
 const state=ambientNPCState(id),room=environmentCurrentRoom();
 if(state.location!==room)return null;
 const a=Math.floor(Math.max(0,worldYears()-S.people[id].born));
 let kind=a<3?'idle-baby':a<12?'idle-child':a>=65?'idle-elder':'idle-adult';
 if(state.activity==='rest')kind='rest';
 else if(state.activity==='read'||state.activity==='study')kind='read';
 else if(state.activity==='work'||state.activity==='bake')kind='craft';
 else if(state.activity==='care')kind='care';
 else if(state.activity==='talk')kind='talk';
 else if(state.activity==='play')kind='play';
 else if(state.activity==='walk')kind='observe';
 return {kind,actor:id,target:null,phase:'ambient',start:state.start||0,activity:state.activity}
}
function ambientTrackedIds(){
 const family=ambientFamilyIds(),now=Date.now();
 const visitors=Object.values(S.people||{}).filter(p=>p.id!==S.me&&!p.dead&&!family.includes(p.id)&&
  ((p.ambientResponse?.until>now&&envRoom(p.ambientResponse.room))||(p.ambientArrival?.end+14000>now&&envRoom(p.ambientArrival.to)))).map(p=>p.id);
 return [...new Set([...family,...visitors])]
}
function ambientPresentInRoom(roomId=environmentCurrentRoom()){
 return ambientTrackedIds().filter(id=>{const s=ambientNPCState(id);return s.location===roomId&&!s.movingTo})
}
const ambientEnvPresentBase=envPresentNPCs;
envPresentNPCs=(roomId=environmentCurrentRoom())=>ambientPresentInRoom(roomId);
const ambientPrepareBase=environmentPrepareAction;
environmentPrepareAction=a=>{
 if(AMBIENT_LABELS.has(a?.[0])){
  const id=a[3],state=id?ambientNPCState(id):null;
  if(a[0].startsWith('Call for ')){
   if(!state||!S.environment.rooms.some(r=>r.id===state.location)||state.location===environmentCurrentRoom())return 'blocked';
   return false
  }
  if(id&&(!state||state.location!==environmentCurrentRoom()))return 'blocked';
  return false
 }
 return ambientPrepareBase(a)
};
function ambientMakeAction(label,seconds,gain,npc=null,aff=0){
 return envMakeAction(label,seconds,gain,npc,aff)
}
function ambientChoicesForPlayer(){
 if(S.dead||S.task)return [];
 const room=environmentCurrentRoom(),present=ambientPresentInRoom(room),player=ambientPlayer(),out=[];
 const add=(caption,label,seconds,gain,npc=null,aff=0)=>out.push({caption,action:ambientMakeAction(label,seconds,gain,npc,aff)});
 const mother=player?.m,father=player?.f;
 const mState=mother?ambientNPCState(mother):null,fState=father?ambientNPCState(father):null;
 if(age()<3){
  if(mother&&present.includes(mother)){
   if(mState?.busy||mState?.sleeping)add(`Watch ${ambientName(mother)}`,'Observe family',5,{Intelligence:.05},mother,0);
   else{
    add(`Reach for ${ambientName(mother)}`,'Reach for mother',8,{Social:.1},mother,1);
    add(`Smile at ${ambientName(mother)}`,'Smile at family',3,{Social:.05},mother,1);
    add(`Watch ${ambientName(mother)}`,'Observe family',5,{Intelligence:.05},mother,0);
   }
  }else if(mState&&!mState.movingTo&&S.environment.rooms.some(r=>r.id===mState.location)){
   add('Call for mother','Call for mother',10,{Social:.1},mother,0);
  }
  if(father&&present.includes(father)){
   if(fState?.busy||fState?.sleeping)add(`Watch ${ambientName(father)}`,'Observe family',5,{Intelligence:.05},father,0);
   else add(`Reach for ${ambientName(father)}`,'Reach for father',8,{Social:.1},father,1);
  }else if(father&&fState&&!fState.movingTo&&S.environment.rooms.some(r=>r.id===fState.location)&&!out.some(x=>x.action[0]==='Call for father')){
   add('Call for father','Call for father',10,{Social:.1},father,0);
  }
  const other=present.find(id=>id!==mother&&id!==father);
  if(other)add(`Smile at ${ambientName(other)}`,'Smile at family',3,{Social:.05},other,1);
  if(!present.length)add('Wait quietly','Wait quietly',15,{Personality:.05},null,0);
 }else{
  for(const id of present.slice(0,4)){
   const state=ambientNPCState(id),name=ambientName(id);
   if(state.busy||state.sleeping)add(`Observe ${name}`,'Observe family',8,{Intelligence:.1},id,0);
   else add(`Talk with ${name}`,'Talk with family',12,{Social:.1},id,1);
   if(age()<18&&!state.busy&&!state.sleeping)add(`Play with ${name}`,'Play with family',15,{Social:.1,Physical:.1},id,1);
   if(!state.busy&&!state.sleeping)add(`Ask ${name} for help`,'Ask for help',10,{Intelligence:.05},id,1);
  }
  if(present.length)add('Observe family','Observe family',8,{Intelligence:.1},present[0],0);
  if(!present.length)add('Wait quietly','Wait quietly',20,{Personality:.1},null,0);
 }
 const valid=typeof actionAvailability==='function'?out.map(c=>({c,plan:actionAvailability(c.action,{source:'ambient'})})).filter(x=>x.plan.ok).map(x=>({...x.c,action:x.plan.action})):out;
 return valid.slice(0,6)
}
function ambientEscape(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function ambientRenderDailyLife(){
 const card=$('life').querySelector('[data-daily-life]')||[...$('life').querySelectorAll('.card')].find(c=>c.querySelector('b')?.textContent.trim()==='Daily life');
 if(!card)return;
 const room=environmentActionRoomName(),present=ambientPresentInRoom(),family=ambientTrackedIds(),p=ambientPlayer();
 const status=family.map(id=>({id,state:ambientNPCState(id)}));
 const nearby=status.filter(x=>present.includes(x.id));
 const away=status.filter(x=>x.state.location.startsWith('outside:'));
 let description;
 if(S.task?.type==='move')description=`You are moving toward ${envRoom(S.task.targetRoom)?.name||'another room'}.`;
 else if(S.task)description=`You are occupied with ${S.task.label.toLowerCase()}.`;
 else if(!nearby.length)description=`You are alone in the ${room.toLowerCase()}.`;
 else description=`You are in the ${room}. ${nearby.map(x=>ambientNPCStateText(x.id,x.state)).join('; ')}.`;
 const para=card.querySelector('p');if(para)para.textContent=ambientTranslate(description);
 const small=card.querySelector('small');if(small){
  const lines=[`Mood: ${S.mood}`,`Place: ${room}`,...status.map(x=>ambientNPCStateText(x.id,x.state))];
  small.textContent=ambientTranslate(lines.join(' · '))
 }
 let host=card.querySelector('.ambient-choices');if(!host){host=document.createElement('div');host.className='ambient-choices';card.append(host)}
 ambientChoices=ambientChoicesForPlayer();
 host.innerHTML=ambientChoices.map((c,i)=>`<button class="btn secondary ambient-choice" data-ambient-action="${i}">${ambientEscape(ambientTranslate(c.caption))} · ${actionTimeLabel(c.action[1])}</button>`).join('');
}
const ambientBaseWorld=world_;
world_=()=>{ambientBaseWorld();ambientRenderDailyLife()};
const ambientBaseCurrent=current;
current=()=>{
 const [place]=ambientBaseCurrent(),room=environmentCurrentRoom();
 const people=[S.me,...ambientPresentInRoom(room)];
 if(S.task?.npc){const id=R(S.task.npc),s=ambientNPCState(id);if(s.location===room&&!s.movingTo&&!people.includes(id))people.push(id)}
 return [place,people]
};
function ambientAfterAction(task,record){
 if(!task||!record||record.fraction<.25)return;
 const id=R(task.npc),p=S.people?.[id],now=Date.now(),room=environmentCurrentRoom();
 if(task.label==='Call for mother'||task.label==='Call for father'){
  if(p&&record.fraction===1){
   const state=ambientNPCState(id);
   if(envRoom(state.location)&&!state.movingTo&&!state.busy&&!state.sleeping){
    if(state.location!==room){p.ambientArrival={from:state.location,to:room,start:now,end:now+12000,activity:'care'};record.response=`${p.name} is on the way`}
    else{p.ambientResponse={room,activity:'care',until:now+14000,start:now,response:'friendly'};record.response='friendly'}
    p.log??=[];p.log.push(`${p.name} was called by ${S.name}.`);save()
   }else{record.response='declined';save()}
  }
  return
 }
 if(id&&p&&!['Observe family','Listen to a voice'].includes(task.label)&&ambientPresentInRoom(room).includes(id)){
  const state=ambientNPCState(id),busy=state.busy||state.sleeping,aff=S.known[id]?.a||0;
  if(busy){record.response='brief';save();return}
  const warm=aff>=30||/gentle|affectionate|generous|cheerful/i.test(p.trait||'');
  const reserved=/shy|quiet|stubborn/i.test(p.trait||''),refused=task.label==='Ask for help'&&/stubborn|strict/i.test(p.trait||'')&&aff<30;
  const activity=refused||reserved?'rest':age()<3?'care':'talk',response=refused?'declined':busy?'brief':warm?'warm':reserved?'reserved':'friendly';
  p.ambientResponse={room,activity,until:now+(refused?8000:14000),start:now,response};
  p.mood=refused||busy?'Uneasy':reserved?'Calm':'Content';p.log??=[];p.log.push(`${p.name} responded to ${S.name} (${response}).`);
  record.response=response;S.log.push(`${p.name} responded to ${S.name}.`);save()
 }
}
const ambientBaseSettle=settleAction;
settleAction=stopped=>{
 const t=S.task,ok=ambientBaseSettle(stopped);
 if(ok&&t&&t.type!=='move')ambientAfterAction(t,S.actionHistory?.at(-1));
 return ok
};
$('earth').addEventListener('click',e=>{
 const b=e.target.closest('[data-ambient-action]');if(!b)return;
 e.preventDefault();const a=ambientChoices[Number(b.dataset.ambientAction)];if(!a)return;
 beginDailyActionData(a.action)
});
function ambientSceneSignature(){
 return ambientTrackedIds().map(id=>{const s=ambientNPCState(id);return `${id}:${s.location}:${s.activity}:${s.busy?'busy':'free'}:${s.sleeping?'sleep':'awake'}:${s.response?'r':''}:${s.movingTo||''}`}).join('|')
}
let lastAmbientSignature='';
function ambientUpdateLoop(){
 if(typeof availabilityMaintainTask==='function')availabilityMaintainTask();
 const now=Date.now();let savedStateChanged=false;
 for(const id of ambientFamilyIds()){
  const p=S.people[id],state=ambientNPCState(id,now),next={location:state.location,activity:state.activity,busy:!!state.busy,updatedAt:now};
  const prev=p.ambientState;
  if(!prev||prev.location!==next.location||prev.activity!==next.activity||prev.busy!==next.busy){p.ambientState=next;savedStateChanged=true}
 }
 if(savedStateChanged)save();
 const signature=ambientSceneSignature();
 if(signature!==lastAmbientSignature){lastAmbientSignature=signature;if(typeof availabilityRefresh!=='function'){ambientRenderDailyLife();if($('scene'))sceneNow()}}
 if(typeof availabilityRefresh==='function')availabilityRefresh()
}
setInterval(ambientUpdateLoop,1000);
const ambientBaseDraw=draw_;
draw_=(c,place,who,tick,feedback=null)=>{
 ambientBaseDraw(c,place,who,tick,feedback);
 if(!c.closest?.('#scene')||typeof animationEnabled==='function'&&!animationEnabled())return;
 const g=c.getContext('2d'),room=envRoom(place),w=96;
 if(room&&room.id!=='garden'&&room.id!=='yard'){
  const sway=Math.round(Math.sin(tick/8)*2);
  g.fillStyle='#d9b98c';g.fillRect(8+sway,7,2,3);g.fillRect(28-sway,7,2,3);
  if(new Date().getHours()>=7&&new Date().getHours()<18){g.fillStyle='#fff2bf22';g.fillRect(32+Math.round(Math.sin(tick/18)*3),8,5,24)}
  for(let i=0;i<3;i++){const x=(tick*2+i*31)%92,y=12+(i*13)%22;g.fillStyle='#fff3d188';g.fillRect(x,y,1,1)}
 }else{
  for(let i=0;i<5;i++){const x=8+i*17+Math.round(Math.sin((tick+i*4)/9)*2),y=12+(i%3)*5;g.fillStyle='#8eb66b';g.fillRect(x,y,3,2);g.fillStyle='#5b8c4d';g.fillRect(x+1,y-2,2,2)}
  const wx=weather();
  if(wx==='Rain')for(let i=0;i<12;i++){const x=(i*23+tick*2)%94,y=(i*13+tick*3)%52;g.fillStyle='#83a9c8';g.fillRect(x,y,1,3)}
  else if(wx==='Snow')for(let i=0;i<10;i++){const x=(i*19+tick)%94,y=(i*11+tick*2)%52;g.fillStyle='#f5f4e8';g.fillRect(x,y,2,2)}
 }
 const pet=typeof envAnimalInRoom==='function'?envAnimalInRoom(place):null;
 if(pet){const x=62+Math.round(Math.sin(tick/10)*4),y=45+Math.round(Math.sin(tick/7));g.fillStyle='#9c795e';g.fillRect(x,y,7,4);g.fillRect(x+5,y-3,4,4);g.fillStyle='#4e4238';g.fillRect(x+7,y-2,1,1);g.fillRect(x+9,y-1,1,1)}
};
ambientUpdateLoop();render();
