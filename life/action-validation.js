// One condition engine for rendered Daily Life options, object menus, clicks and movement.
// Action arrays retain their existing first ten fields; field 10 binds the rendered intent.
// No new save key, clock, health model or NPC schedule is introduced.
const AV_OPTIONAL=new Set(['Cry for attention','Smile','Clap','Laugh']);
const AV_PASSIVE=new Set(['Observe family','Listen to a voice']);
const AV_CALL=new Set(['Call for mother','Call for father']);
const AV_REQUIRED=new Set(['Listen to a voice','Play with family','Talk with family','Ask for help','Observe family',
 'Reach for mother','Reach for father','Reach for family','Smile at family','Wave','Say Hello','Chat with family',
 'Cuddle with family','Outing with family','Spend time with friends','Visit friends','Time with family','Manage family matters',
 'Teach the young','Advise neighbours','Tell family stories','Sit with old friends','Help at home','Follow an interest',
 'Serve the community','Village work']);
const AV_WORK_ROOM=new Set(['Help at home','Try a trade','Village work']);
const AV_HERE=new Set(['Cry for attention','Watch the room','Reach for something','Listen to a voice','Smile','Look Around','Look around','Stretch','Clap','Laugh','Wave','Say Hello','Wait quietly']);
const AV_SHORT=new Set(['Smile','Look Around','Stretch','Clap','Laugh','Wave','Say Hello','Pick Up','Touch','Pet']);
const AV_OBJECT_MIN={'Rest':0,'Read a book':6,'Chat with family':3,'Prepare a meal':12,'Eat a meal':3,'Wash':3,
 'Observe plants':3,'Rest in the sun':3,'Try a trade':12,'Play':1,'Pick Up':1,'Touch':1,'Pet':3};
const AV_OBJECT_KINDS={'Rest':['bed'],'Read a book':['book'],'Chat with family':['sofa'],'Prepare a meal':['hearth'],
 'Eat a meal':['table'],'Wash':['basin','tub'],'Observe plants':['tree','flowers'],'Rest in the sun':['bench'],
 'Try a trade':['workbench','tools'],'Play':['toy']};
const AV_AMBIENT_MIN={'Reach for mother':0,'Reach for father':0,'Reach for family':0,'Call for mother':0,'Call for father':0,
 'Smile at family':0,'Talk with family':3,'Play with family':3,'Observe family':0,'Wait quietly':0,'Ask for help':3};
const AV_REASONS={
 unavailable:'This action is no longer available.',busy:'You are already doing something.',
 age:'You are not old enough for this action.',body:'Your current physical condition prevents this action.',
 npc:'That person is no longer nearby.',npcBusy:'That person is busy right now.',
 object:'That object is no longer accessible.',animal:'That animal is no longer nearby or discovered.',
 room:'That room is not reachable.',locked:'That room has not been discovered.',
 changed:'Your location has changed. Choose an action again.',
 home:'That person is not available at home.',none:'No one is available for this interaction.'
};
const avFail=reason=>({ok:false,reason:AV_REASONS[reason]||reason});
const avCopy=a=>JSON.parse(JSON.stringify(a));
function avBody(){return typeof S.body==='string'?S.body.toLowerCase():''}
function avLimited(){return /exhausted|injured|ill|incapacitated|unconscious|asleep/.test(avBody())}
function avBodyAllows(label){
 if(!avLimited())return true;
 return ['Rest','Rest in the sun','Wait quietly','Watch the room','Look Around','Look around','Observe family','Reflect on your life','Listen to a voice','Smile','Cry for attention'].includes(label)
}
function availabilityMovePlan(target,{frontier=false}={}){
 const k=envState(),from=k.currentRoom;
 if(S.dead)return avFail('unavailable');
 if(!envRoom(target))return avFail('room');
 if(target===from)return {ok:true,path:[from]};
 if(S.task)return avFail('busy');
 if(age()<3)return avFail('age');
 if(avLimited())return avFail('body');
 const known=new Set(k.explored);known.add(from);
 if(!known.has(target)){
  if(!frontier||!envAdjacentKnown(target))return avFail('locked');
  known.add(target)
 }
 const path=envBFS(from,target,known);
 return path&&path.length>1?{ok:true,path}:avFail('room')
}
function avNPC(id){
 const key=R(id),p=key&&P(key);
 return p&&key!==S.me&&alive(key)?key:null
}
function avNPCState(id){return id?ambientNPCState(id):null}
function avInRoom(state,room){return !!state&&state.location===room&&!state.movingTo}
function avAtHome(state){return !!state&&!!envRoom(state.location)&&!state.movingTo}
function avVoice(state,room){return avInRoom(state,room)&&!state.sleeping&&['talk','care'].includes(state.activity)}
function avCanInteract(state,room,passive=false){
 return avInRoom(state,room)&&(passive||(!state.busy&&!state.sleeping))
}
function avMode(label,npc,source=null){
 if(AV_CALL.has(label))return 'call';
 if(AV_OPTIONAL.has(label))return 'optional';
 if(npc||AV_REQUIRED.has(label)||(source==='stage'&&BY_STAGE.some(list=>list.some(a=>a[0]===label&&a[3]))))return 'required';
 return 'none'
}
function avSource(a){
 if(AMBIENT_LABELS.has(a[0]))return 'ambient';
 if(a[0]==='Reach for something')return 'stage';
 if(a[8]||a[9]||['Pick Up','Touch','Pet'].includes(a[0]))return 'object';
 if(AV_SHORT.has(a[0]))return 'short';
 return 'stage'
}
function avObject(a,room){
 const label=a[0],k=envState();
 if(label==='Pet'){
  const animal=S.environment.animals.find(x=>x.id===a[9]);
  if(!animal||animal.room!==room||!k.discoveredObjects.includes(animal.id))return avFail('animal');
  return {ok:true}
 }
 const f=a[8]&&envObjectById(a[8]),o=f?.object;
 if(!o||f.room.id!==room||!k.discoveredObjects.includes(o.id)||o.pickedBy||o.kind==='animal')return avFail('object');
 if(label==='Pick Up'&&!o.pickable)return avFail('object');
 if(AV_OBJECT_KINDS[label]&&!AV_OBJECT_KINDS[label].includes(o.kind))return avFail('object');
 if(!Object.hasOwn(AV_OBJECT_MIN,label))return avFail('unavailable');
 // Infants may only reach safe, small objects or the bed in their current space.
 if(age()<3&&['Pick Up','Touch'].includes(label)&&!['toy','book','bed'].includes(o.kind))return avFail('age');
 return {ok:true}
}
function actionAvailability(raw,{source=null,afterMove=false}={}){
 if(!Array.isArray(raw)||typeof raw[0]!=='string'||!Number.isFinite(raw[1])||raw[1]<=0)return avFail('unavailable');
 if(S.dead)return avFail('unavailable');
 if(S.task)return avFail('busy');
 const a=avCopy(raw),label=a[0],bound=a[10],room=environmentCurrentRoom();
 source=bound?.source||source||avSource(a);
 if(bound&&(bound.actor!==S.me||bound.home!==S.environment.homeId))return avFail('changed');
 if(bound&&!afterMove&&bound.origin!==room)return avFail('changed');
 if(!avBodyAllows(label))return avFail('body');
 if(source==='stage'){
  if(!BY_STAGE[SI()]?.some(x=>x[0]===label))return avFail('age');
  if(label==='Reach for something'){
   const reachable=envRoomObjects(room).filter(o=>['bed','toy','book'].includes(o.kind));
   const object=bound||a[8]?reachable.find(o=>o.id===a[8]):reachable[0];
   if(!object)return avFail('object');
   a[8]=object.id
  }
 }else if(source==='ambient'){
  if(!AMBIENT_LABELS.has(label)||age()<(AV_AMBIENT_MIN[label]??0))return avFail('age');
  if(['Reach for mother','Reach for father','Reach for family','Call for mother','Call for father'].includes(label)&&age()>=3)return avFail('age');
  if(label==='Play with family'&&age()>=18)return avFail('age');
 }else if(source==='object'){
  if(!Object.hasOwn(AV_OBJECT_MIN,label)||age()<AV_OBJECT_MIN[label])return avFail('age');
  const check=avObject(a,room);if(!check.ok)return check
 }else if(source==='short'){
  if(!AV_SHORT.has(label))return avFail('unavailable');
  if(['Wave','Say Hello'].includes(label)&&age()<3)return avFail('age')
 }else return avFail('unavailable');
 let npc=avNPC(a[3]),mode=avMode(label,a[3],source),state=avNPCState(npc);
 // A generic cry/smile/clap/laugh can be performed alone. Bind the target at render
 // time; a stale rendered target must never silently become a different interaction.
 if(mode==='optional'&&!avCanInteract(state,room)){
  if(bound&&a[3])return avFail(avInRoom(state,room)?'npcBusy':'npc');
  npc=null;a[4]=0;state=null
 }
 // A voice is a real nearby person, not a fixed absent story-role alias.
 if(label==='Listen to a voice'&&!bound&&!avVoice(state,room)){
  npc=envPresentNPCs(room).map(avNPC).find(id=>{const s=avNPCState(id);return avVoice(s,room)})||null;
  state=avNPCState(npc)
 }
 if(mode==='call'){
  if(!npc||!avAtHome(state))return avFail('home');
  if(state.busy||state.sleeping)return avFail('npcBusy');
  if(state.location===room)return avFail('changed');
  const p=ambientPlayer(),expected=label==='Call for mother'?p?.m:p?.f;
  if(npc!==expected)return avFail('npc')
 }else if(mode==='required'){
  if(!npc||!avInRoom(state,room))return avFail('npc');
  if(!AV_PASSIVE.has(label)&&(state.busy||state.sleeping))return avFail('npcBusy');
  if(label==='Listen to a voice'&&!avVoice(state,room))return avFail('npcBusy');
  const p=ambientPlayer();
  if(label==='Reach for mother'&&npc!==p?.m||label==='Reach for father'&&npc!==p?.f)return avFail('npc')
 }
 if(source==='ambient'&&label!=='Wait quietly'&&!npc)return avFail('none');
 if(mode==='optional'&&!npc)a[4]=0;
 a[3]=npc;
 // Face-to-face and object interactions never auto-walk to a different room.
 let target=room;
 if(source==='stage'&&!AV_HERE.has(label)){
  if(mode==='none'||AV_WORK_ROOM.has(label))target=envActionRoom(label);
  if(mode==='required'&&target!==room)return avFail('room')
 }
 if(bound&&bound.room!==target)return avFail('changed');
 if(afterMove&&target!==room)return avFail('changed');
 if(target!==room){const move=availabilityMovePlan(target);if(!move.ok)return move}
 a[10]={source,actor:S.me,home:S.environment.homeId,origin:bound?.origin||room,room:target,mode};
 return {ok:true,action:a,room:target,mode}
}
function availabilityFilter(actions,source=null){
 return actions.map(a=>actionAvailability(a,{source})).filter(p=>p.ok).map(p=>p.action)
}
const avPreviousActs=ACTS;
ACTS=()=>{
 if(S.dead||S.task)return [];
 // Keep all original stage definitions, including independent cries when a parent is absent.
 const stage=(BY_STAGE[SI()]||[]).filter(a=>a[0]!=='Smile');
 return [...availabilityFilter(stage,'stage'),...availabilityFilter(envShortActions())]
};
function availabilityRouteCaption(a){
 const target=a[10]?.room;
 return target&&target!==environmentCurrentRoom()?` · Walk to ${envRoom(target)?.name||target}`:''
}
let availabilityNotice='',availabilityNoticeTimer=null;
function availabilityClearNotice(){
 availabilityNotice='';clearTimeout(availabilityNoticeTimer);
 document.querySelector('#availability-notice')?.remove()
}
function availabilityShowNotice(reason){
 availabilityNotice=reason;clearTimeout(availabilityNoticeTimer);
 let node=document.querySelector('#availability-notice');
 if(!node){node=document.createElement('aside');node.id='availability-notice';node.setAttribute('role','status');node.setAttribute('aria-live','polite');document.body.append(node)}
 node.textContent=typeof translate==='function'?translate(reason):reason;
 availabilityNoticeTimer=setTimeout(availabilityClearNotice,5000)
}
function availabilityReject(reason){
 availabilityShowNotice(reason||AV_REASONS.unavailable);
 // Only refresh presentation. No tick, settlement, action-count or save on rejection.
 world_();environmentRender();envRefreshObjectSheets();return false
}
function avTaskObjectPresent(t){
 if(!t.objectId&&!t.animalId)return true;
 if(t.animalId){const a=S.environment.animals.find(x=>x.id===t.animalId);return !!a&&a.room===environmentCurrentRoom()}
 const f=envObjectById(t.objectId);
 return !!f&&f.room.id===environmentCurrentRoom()&&!f.object.pickedBy
}
function availabilityMaintainTask(now=Date.now()){
 const t=S.task;if(!t||t.type==='move'||S.dead||now>=t.end)return false;
 const mode=t.availability?.mode||avMode(t.label,t.npc),id=avNPC(t.npc),state=avNPCState(id),room=environmentCurrentRoom();
 let reason=null;
 if(t.availability&&(t.availability.actor!==S.me||t.availability.home!==S.environment.homeId))reason=AV_REASONS.changed;
 else if(!avTaskObjectPresent(t))reason=t.animalId?AV_REASONS.animal:AV_REASONS.object;
 else if(mode==='required'&&(!id||!avInRoom(state,room)))reason=AV_REASONS.npc;
 else if(mode==='call'&&(!id||!envRoom(state?.location)))reason=AV_REASONS.home;
 else if(mode==='optional'&&t.npc&&(!id||!avInRoom(state,room))){
  // Independent action continues; no affinity reward for an absent optional target.
  const old=t.npc,aff=t.aff;t.npc=null;t.aff=0;
  if(!save()){t.npc=old;t.aff=aff;return false}
  world_();return true
 }else if(t.availability?.room!==undefined&&t.availability.room!==room&&
   (mode==='required'||t.objectId||t.animalId||AV_WORK_ROOM.has(t.label)))reason=AV_REASONS.changed;
 // Being busy, a birthday, a discovery or a mood change is not a reason to cancel
 // a valid action already in progress. Only loss of a necessary dependency is.
 if(!reason)return false;
 if(settleAction(true)){availabilityShowNotice(reason);render();return true}
 return false
}
function availabilityStateSignature(){
 const k=envState(),task=S.task;
 return JSON.stringify([S.me,S.environment.homeId,S.dead,age(),avBody(),k.currentRoom,k.explored,k.discoveredObjects,k.inventory,
  S.environment.rooms.map(r=>[r.id,r.links,r.objects.map(o=>[o.id,o.kind,o.pickable,o.pickedBy,o.animalId])]),
  S.environment.animals.map(a=>[a.id,a.room]),ambientSceneSignature(),
  task&&[task.label,task.start,task.end,task.npc,task.routeIndex]])
}
let availabilityLastSignature='';
function availabilityRefresh(){
 const sig=availabilityStateSignature();
 if(sig!==availabilityLastSignature){availabilityLastSignature=sig;world_();environmentRender();envRefreshObjectSheets()}
}
const availabilityWorld=world_;
world_=()=>{availabilityWorld();if(availabilityNotice&&document.querySelector('#availability-notice'))document.querySelector('#availability-notice').textContent=translate(availabilityNotice)};
availabilityMaintainTask();
availabilityRefresh();
tick();render();
