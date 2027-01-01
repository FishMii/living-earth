// Living Earth Environment: persistent household floorplan, per-character discovery,
// real-time room movement and location-aware actions. All data lives in le-life1.
const ENV_VERSION=1,ENV_KEY='environment';
const ROOM_META={
 bedroom:{name:'Bedroom',type:'private',floor:'#cdbb9d',wall:'#8b7054'},
 hallway:{name:'Hallway',type:'passage',floor:'#c6b08c',wall:'#846b4e'},
 livingroom:{name:'Living room',type:'social',floor:'#cbb48d',wall:'#96734e'},
 kitchen:{name:'Kitchen',type:'service',floor:'#b9a17b',wall:'#80674c'},
 bathroom:{name:'Washroom',type:'service',floor:'#b8c9c2',wall:'#728b83'},
 garden:{name:'Garden',type:'outdoor',floor:'#86a96c',wall:'#52784c'},
 workroom:{name:'Workshop',type:'work',floor:'#ad8c68',wall:'#79583d'},
 pantry:{name:'Pantry',type:'storage',floor:'#bda27a',wall:'#826848'},
 yard:{name:'Yard',type:'outdoor',floor:'#91ad72',wall:'#5c7d50'},
 study:{name:'Study',type:'study',floor:'#c5ad88',wall:'#80664a'},
 storeroom:{name:'Storeroom',type:'storage',floor:'#ad9978',wall:'#78684f'},
 guestroom:{name:'Guest room',type:'private',floor:'#cdbb9d',wall:'#8b7054'}
};
const ROOM_SLOTS={
 bedroom:[0,0],hallway:[1,0],livingroom:[2,0],kitchen:[3,0],
 bathroom:[1,1],garden:[0,1],workroom:[2,1],pantry:[3,1],
 yard:[0,2],study:[1,2],guestroom:[2,2],storeroom:[3,2]
};
const ROOM_OBJECTS={
 bedroom:[['bed','Bed',false],['wardrobe','Wardrobe',false],['book','Book',true],['toy','Toy',true]],
 hallway:[['coat','Coat hooks',false],['lamp','Lantern',false]],
 livingroom:[['sofa','Sofa',false],['table','Family table',false],['shelf','Bookshelf',false],['fireplace','Hearth',false]],
 kitchen:[['hearth','Cooking hearth',false],['table','Kitchen table',false],['cupboard','Cupboard',false],['jug','Water jug',true]],
 bathroom:[['basin','Washbasin',false],['tub','Wash tub',false],['towel','Towels',true]],
 garden:[['tree','Tree',false],['flowers','Flowers',true],['bench','Garden bench',false]],
 workroom:[['workbench','Workbench',false],['tools','Tools',true],['wood','Wood pieces',true]],
 pantry:[['jars','Storage jars',true],['sacks','Grain sacks',true]],
 yard:[['tree','Fruit tree',false],['flowers','Herb patch',true],['bench','Outdoor seat',false]],
 study:[['desk','Writing desk',false],['book','Books',true],['shelf','Book shelf',false]],
 storeroom:[['chest','Storage chest',false],['rope','Rope bundle',true]],
 guestroom:[['bed','Guest bed',false],['chest','Small chest',false]]
};
const ROOM_TRANSLATIONS={
 'Bedroom':'卧室','Hallway':'走廊','Living room':'客厅','Kitchen':'厨房','Washroom':'浴室','Garden':'花园',
 'Workshop':'工作间','Pantry':'储藏室','Yard':'庭院','Study':'书房','Storeroom':'储物间','Guest room':'客房',
 'Bed':'床','Wardrobe':'衣柜','Book':'书籍','Toy':'玩具','Coat hooks':'衣帽钩','Lantern':'灯笼','Sofa':'沙发',
 'Family table':'家庭桌','Bookshelf':'书架','Hearth':'壁炉','Cooking hearth':'炉灶','Kitchen table':'餐桌',
 'Cupboard':'橱柜','Water jug':'水壶','Washbasin':'洗脸盆','Wash tub':'浴盆','Towels':'毛巾','Tree':'树木',
 'Flowers':'花草','Garden bench':'花园长椅','Workbench':'工作台','Tools':'工具','Wood pieces':'木料',
 'Storage jars':'储物罐','Grain sacks':'谷物袋','Fruit tree':'果树','Herb patch':'香草圃','Outdoor seat':'户外座椅',
 'Writing desk':'书桌','Books':'书籍','Book shelf':'书架','Storage chest':'储物箱','Rope bundle':'绳索',
 'Guest bed':'客床','Small chest':'小箱子','Unexplored area':'未探索区域','Explore nearby area':'探索附近区域',
 'Current location':'当前位置','Discovered rooms':'已发现房间','Objects in this room':'房间内的物品',
 'No objects discovered yet. Look around to learn more.':'尚未发现物品。环顾四周可以逐步了解这里。',
 'Move here':'前往这里','Explore this area':'探索这片区域','You need to be older to move independently.':'你需要长大一些才能独立移动。',
 'You are moving':'正在移动','Movement cancelled.':'移动已取消。','Pick Up':'捡起','Touch':'触摸','Pet':'抚摸动物',
 'Wave':'挥手','Look Around':'环顾四周','Stretch':'伸展身体','Clap':'拍手','Laugh':'大笑','Say Hello':'打招呼',
 'Smile':'微笑','Rest':'休息','Read a book':'读书','Chat with family':'与家人聊天','Prepare a meal':'准备饭菜',
 'Eat a meal':'吃饭','Wash':'清洁身体','Observe plants':'观察植物','Pet the animal':'抚摸动物',
 'Household environment':'家庭环境','House type':'房屋类型','Exploration progress':'探索进度',
 'Inventory':'随身物品','In progress':'进行中','A family pet':'家庭宠物','Cat':'猫','Dog':'狗',
 'You are here':'你在这里','Unknown':'未知','No animal is here.':'这里没有动物。'
};
if(typeof ZH!=='undefined')Object.assign(ZH,ROOM_TRANSLATIONS);
const envTr=s=>ROOM_TRANSLATIONS[s]||(typeof translate==='function'?translate(s):(language==='zh'?s:s));
for(const r of Object.values(ROOM_META))ROOM_TRANSLATIONS[`Walk to ${r.name}`]=`前往${ROOM_TRANSLATIONS[r.name]||r.name}`;
function envHash(s){return typeof seedOf==='function'?seedOf(String(s)):[...String(s)].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7)}
function envPlayer(){return S.people?.[S.me]}
function envParents(){const p=envPlayer();return [p?.f,p?.m].filter(id=>id&&S.people?.[id]).map(id=>S.people[id])}
function envFamilyResidents(){
 const ids=new Set([S.me,...parents(S.me),...kids(S.me),...sibs(S.me)]);
 const spouse=envPlayer()?.sp;if(spouse)ids.add(spouse);
 for(const id of parents(S.me))parents(id).forEach(x=>ids.add(x));
 return [...ids].filter(id=>id&&S.people?.[id])
}
function envHouseProfile(){
 const ps=envParents(),bg=ps.map(p=>p.background).find(Boolean)||'Village household';
 const points=S.points||{},wealth=(points.Business||0)+(points.Work||0)+(points['Life deeds']||0);
 let type=bg.includes('Farming')?'farm':bg.includes('Artisan')?'artisan':bg.includes('Trading')?'trade':'village';
 const rooms=['bedroom','hallway','livingroom','kitchen','garden'];
 if(type==='farm')rooms.push('pantry','yard');
 if(type==='artisan')rooms.push('workroom','bathroom');
 if(type==='trade')rooms.push('pantry','storeroom','bathroom');
 if(type==='village'&&wealth>25)rooms.push('bathroom');
 if(wealth>100||ps.some(p=>p.status==='Prosperous'))rooms.push('study','guestroom');
 if(type==='farm'&&wealth>60)rooms.push('workroom');
 return {type,bg,wealth,rooms}
}
function envCreateObjects(homeId,roomId,type,wealth=0){
 const defs=(ROOM_OBJECTS[roomId]||[]).map(x=>x.slice());
 if(type==='farm'&&roomId==='pantry')defs.push(['basket','Harvest baskets',true]);
 if(type==='artisan'&&roomId==='workroom')defs.push(['loom','Hand loom',false]);
 if(type==='trade'&&roomId==='storeroom')defs.push(['scales','Trade scales',false]);
 if(wealth>100){
  const extra={bedroom:['carpet','Woven rug',false],livingroom:['vase','Decorative vase',false],kitchen:['cookware','Fine cookware',false],study:['ink','Ink set',true]};
  if(extra[roomId])defs.push(extra[roomId])
 }
 const h=envHash(homeId+'|'+roomId);
 // Modest homes have fewer furnishings; household background changes the actual contents.
 const max=type==='village'&&h%3===0?Math.min(2,defs.length):defs.length;
 return defs.slice(0,max).map(([kind,name,pickable],i)=>({id:`${homeId}:${roomId}:${i}`,kind,name,pickable,discovered:false,pickedBy:null}));
}
function envCreateHome(){
 const profile=envHouseProfile(),homeId=`home-${S.me}-${Date.now().toString(36)}-${envHash(S.name).toString(36)}-${Math.random().toString(36).slice(2,8)}`;
 const rooms=profile.rooms.map(id=>{const [x,y]=ROOM_SLOTS[id];return{id,name:ROOM_META[id].name,x,y,objects:envCreateObjects(homeId,id,profile.type,profile.wealth)}});
 for(const r of rooms)r.links=rooms.filter(q=>Math.abs(q.x-r.x)+Math.abs(q.y-r.y)===1).map(q=>q.id);
 const animals=[];
 if(envHash(homeId+'|animal')%4===0){
  const species=envHash(homeId+'|species')%2?'Cat':'Dog',name=species==='Cat'?'Moss':'Pip';
  const room=rooms.some(r=>r.id==='garden')?'garden':'livingroom';
  const animal={id:`${homeId}:animal:1`,species,name,room,affinity:0,discovered:false};
  animals.push(animal);const r=rooms.find(x=>x.id===room);r.objects.push({id:animal.id,kind:'animal',name:`${name} · ${species}`,pickable:false,animalId:animal.id,discovered:false,pickedBy:null});
 }
 return {version:ENV_VERSION,homeId,houseType:profile.type,background:profile.bg,wealthBand:profile.wealth>100?'comfortable':'modest',
  rooms,animals,residents:envFamilyResidents(),inventory:{},knowledge:{},history:[],createdAt:Date.now()};
}
function envInitialKnowledge(id){
 const p=S.people?.[id],room=id===S.me||p&&pAge(p)<3?'bedroom':p?.job?.includes('Baker')?'kitchen':'livingroom';
 const r=S.environment.rooms.find(x=>x.id===room)||S.environment.rooms[0];
 const ids=(r.objects||[]).slice(0,id===S.me?2:1).map(o=>o.id);
 ids.forEach(oid=>{const o=r.objects.find(x=>x.id===oid);if(o)o.discovered=true;const a=S.environment.animals.find(x=>x.id===oid);if(a)a.discovered=true});
 return {currentRoom:r.id,explored:[r.id],roomProgress:{[r.id]:.5},discoveredObjects:ids,inventory:[],travelLog:[]}
}
function envEnsure(){
 if(!S.environment||S.environment.version!==ENV_VERSION||!Array.isArray(S.environment.rooms)||!S.environment.rooms.length)S.environment=envCreateHome();
 S.environmentArchive??=[];const e=S.environment;e.knowledge??={};e.inventory??={};e.animals??=[];e.history??=[];
 if(!e.knowledge[S.me])e.knowledge[S.me]=envInitialKnowledge(S.me);
 const k=e.knowledge[S.me];k.explored??=[k.currentRoom||'bedroom'];k.roomProgress??={};k.discoveredObjects??=[];k.inventory??=[];k.travelLog??=[];
 if(!e.rooms.some(r=>r.id===k.currentRoom))k.currentRoom=e.rooms[0].id;
 e.residents=envFamilyResidents();
 for(const id of e.residents)if(!e.knowledge[id])e.knowledge[id]=envInitialKnowledge(id);
 const room=e.rooms.find(r=>r.id===k.currentRoom);if(room)room.objects.forEach(o=>{if(k.discoveredObjects.includes(o.id))o.discovered=true});
}
function envState(){envEnsure();return S.environment.knowledge[S.me]}
function environmentCurrentRoom(){envEnsure();return envState().currentRoom}
function envRoom(id){envEnsure();return S.environment.rooms.find(r=>r.id===id)}
function envCurrentRoomData(){return envRoom(environmentCurrentRoom())}
function envRoomDiscovered(id){return envState().explored.includes(id)}
function envAdjacentKnown(id){const r=envRoom(id);return !!r&&S.environment.rooms.some(q=>envRoomDiscovered(q.id)&&q.links.includes(id))}
function envDiscoverObject(room,object){
 const k=envState();if(!k.discoveredObjects.includes(object.id)){k.discoveredObjects.push(object.id);object.discovered=true;
  const animal=S.environment.animals.find(a=>a.id===object.animalId||a.id===object.id);if(animal)animal.discovered=true;return true}return false
}
function envRevealRoom(id){
 const r=envRoom(id),k=envState();if(!r)return;
 if(!k.explored.includes(id))k.explored.push(id);
 k.roomProgress[id]=Math.max(k.roomProgress[id]||0,.25);
 const next=(r.objects||[]).find(o=>!k.discoveredObjects.includes(o.id));if(next)envDiscoverObject(r,next);
 k.travelLog.push({room:id,time:Date.now()});S.environment.history.push({character:S.me,room:id,time:Date.now()});
}
function envBFS(from,to,allowed=null){
 const queue=[[from]],seen=new Set([from]);
 while(queue.length){const path=queue.shift(),last=path.at(-1);if(last===to)return path;
  const r=envRoom(last);for(const n of r?.links||[])if(!seen.has(n)&&(!allowed||allowed.has(n))){seen.add(n);queue.push([...path,n])}}
 return null
}
function envMoveSeconds(){
 const a=age();return a<3?0:a<12?10:a<18?8:a<65?5:10
}
function envMoveTo(target,pendingAction=null,allowRoute=false){
 envEnsure();const k=envState(),from=k.currentRoom;
 if(typeof availabilityMovePlan==='function'){
  const plan=availabilityMovePlan(target,{frontier:!pendingAction&&!allowRoute});
  if(!plan.ok){if(!pendingAction)availabilityReject(plan.reason);return 'blocked'}
  if(target===from)return true;
  const seconds=envMoveSeconds()*1000,now=Date.now();
  S.task={type:'move',label:`Walk to ${envRoom(target).name}`,start:now,duration:seconds,end:now+seconds,segmentStart:now,segmentDuration:seconds,route:plan.path,routeIndex:1,targetRoom:target,pendingAction:pendingAction?JSON.parse(JSON.stringify(pendingAction)):null};
  if(typeof availabilityClearNotice==='function')availabilityClearNotice();
  return true
 }
 if(target===from){if(pendingAction)beginDailyActionData(pendingAction,true);return true}
 if(S.task)return false;
 const room=envRoom(target);if(!room)return false;
 if(age()<3){openSheet(envTr('Environment'),`<p>${envTr('You need to be older to move independently.')}</p>`);return 'blocked'}
 if(!allowRoute&&!envRoomDiscovered(target)&&!envAdjacentKnown(target)){openSheet(envTr('Environment'),`<p>${envTr('Unexplored area')}</p>`);return 'blocked'}
 const path=envBFS(from,target);if(!path||path.length<2)return false;
 const seconds=envMoveSeconds()*1000,now=Date.now();
 S.task={type:'move',label:`Walk to ${room.name}`,start:now,duration:seconds,end:now+seconds,segmentStart:now,segmentDuration:seconds,route:path,routeIndex:1,targetRoom:target,pendingAction:pendingAction?JSON.parse(JSON.stringify(pendingAction)):null};
 return true
}
function envCompleteMove(stopped){
 const t=S.task;if(!t||t.type!=='move')return false;
 if(stopped){S.environment.history.push({character:S.me,from:envState().currentRoom,to:t.targetRoom,time:Date.now(),cancelled:true});S.task=null;save();render();return true}
 const now=Date.now();if(now<t.end)return false;
 const roomId=t.route[t.routeIndex],from=environmentCurrentRoom();
 if(!envRoom(roomId)||!envRoom(from)?.links.includes(roomId)){
  S.task=null;save();if(typeof availabilityReject==='function')availabilityReject('That room is not reachable.');render();return true
 }
 envState().currentRoom=roomId;envRevealRoom(roomId);
 if(t.routeIndex<t.route.length-1){
  t.routeIndex++;t.segmentStart=now;t.start=now;t.end=now+t.segmentDuration;t.duration=t.segmentDuration;
  save();render();return true
 }
 const pending=t.pendingAction;S.environment.history.push({character:S.me,from:t.route[0],to:roomId,time:now,completed:true});S.task=null;save();render();
 if(pending)beginDailyActionData(pending,true);
 return true
}
const settleWithEnvironment=settleAction;
settleAction=(stopped)=>{
 const t=S.task;if(t?.type==='move')return envCompleteMove(stopped);
 const ok=settleWithEnvironment(stopped);
 if(ok&&t)environmentOnActionComplete(t,S.actionHistory?.at(-1));
 return ok
};
function envActionRoom(label){
 const room=environmentCurrentRoom(),map={
 'Cry for attention':'bedroom','Smile':age()<3?'bedroom':room,'Watch the room':'bedroom','Reach for something':'bedroom','Listen to a voice':'bedroom',
 'Play':'livingroom','Practise words':'study','Help at home':'kitchen','Explore nearby':'garden','Follow an interest':'study',
 'Study':'study','Train your body':'garden','Spend time with friends':'livingroom','Try a trade':'workroom','Explore further':'garden',
 'Village work':'workroom','Serve the community':'livingroom','Visit friends':'livingroom','Time with family':'livingroom',
 'Travel and explore':'garden','Manage family matters':'livingroom','Teach the young':'livingroom','Advise neighbours':'livingroom',
 'Walk the land':'garden','Tell family stories':'livingroom','Reflect on your life':'bedroom','Rest in the sun':'garden',
 'Sit with old friends':'livingroom','Rest':'bedroom','Cuddle with family':'bedroom','Look around':'current','Look Around':'current',
 'Wave':'livingroom','Stretch':'current','Clap':'livingroom','Laugh':'current','Say Hello':'livingroom',
 'Pick Up':'current','Touch':'current','Pet':'current','Read a book':'current','Chat with family':'livingroom',
 'Prepare a meal':'kitchen','Eat a meal':'kitchen','Wash':'bathroom','Observe plants':'garden'
 };
 let target=map[label]||'livingroom';
 const fallbacks={study:['livingroom'],workroom:['kitchen','livingroom'],bathroom:['bedroom'],pantry:['kitchen'],storeroom:['kitchen'],yard:['garden','livingroom'],garden:['livingroom'],kitchen:['livingroom']};
 if(target==='current')return room;
 if(!envRoom(target)){target=(fallbacks[target]||['livingroom']).find(id=>envRoom(id))||room}
 return target
}
function environmentPrepareAction(a){
 envEnsure();const label=a[0],target=(a[8]||a[9])?environmentCurrentRoom():envActionRoom(label);
 if(label==='Pet'&&!envAnimalInRoom(environmentCurrentRoom())){openSheet(envTr('Pet'),`<p>${envTr('No animal is here.')}</p>`);return 'blocked'}
 if(['Wave','Say Hello'].includes(label)&&!envPresentNPCs('livingroom').length){openSheet(envTr(label),`<p>${envTr('No one is here.')}</p>`);return 'blocked'}
 if(target!==environmentCurrentRoom())return envMoveTo(target,a,true);
 return false
}
function envPresentNPCs(roomId=environmentCurrentRoom()){
 const ids=envFamilyResidents().filter(id=>id!==S.me&&S.people?.[id]&&!S.people[id].dead);
 const p=envPlayer(),mother=p?.m,father=p?.f;
 if(roomId==='bedroom')return age()<3&&mother&&ids.includes(mother)?[mother]:[];
 if(roomId==='kitchen')return mother&&ids.includes(mother)?[mother]:[];
 if(roomId==='workroom')return father&&ids.includes(father)?[father]:[];
 if(roomId==='garden'||roomId==='yard'){
  const grandparents=parents(mother).concat(parents(father));
  return grandparents.find(id=>ids.includes(id))?[grandparents.find(id=>ids.includes(id))]:[];
 }
 return ids
}
function envAnimalInRoom(roomId){
 const known=envState().discoveredObjects;const ids=S.environment.animals.filter(a=>a.room===roomId&&known.includes(a.id));
 return ids[0]||null
}
function envObjectById(id){
 for(const r of S.environment.rooms){const o=r.objects.find(x=>x.id===id);if(o)return {room:r,object:o}}
 return null
}
function envRoomObjects(roomId){
 const k=envState(),r=envRoom(roomId);return (r?.objects||[]).filter(o=>k.discoveredObjects.includes(o.id)&&!o.pickedBy&&(o.kind!=='animal'||S.environment.animals.some(a=>a.id===(o.animalId||o.id)&&a.room===roomId)))
}
function envMakeAction(label,seconds,gain,npc=null,aff=0,objectId=null,animalId=null){
 const a=[label,seconds/60,gain||{},npc,aff,0,null,null,objectId,animalId];return a
}
function envShortActions(){
 envEnsure();const room=environmentCurrentRoom(),objects=envRoomObjects(room),npc=envPresentNPCs().find(id=>typeof ambientNPCState!=='function'||(!ambientNPCState(id).busy&&!ambientNPCState(id).sleeping));
 const add=[],has=label=>ACTS_BASE_LABELS.has(label),socialNpc=npc;
 add.push(envMakeAction('Smile',3,{Social:1},npc||null,npc?1:0));
 add.push(envMakeAction('Look Around',5,{Intelligence:1}));
 add.push(envMakeAction('Stretch',5,{Physical:1}));
 add.push(envMakeAction('Clap',3,{Physical:.5,Social:.5},npc,1));
 add.push(envMakeAction('Laugh',4,{Personality:.5,Social:.5},npc,1));
 if(age()>=3&&socialNpc){add.push(envMakeAction('Wave',10,{Social:1},socialNpc,1));add.push(envMakeAction('Say Hello',12,{Social:1},socialNpc,2))}
 if(age()>=1){const pickable=objects.find(o=>o.pickable&&(age()>=3||['toy','book'].includes(o.kind)));if(pickable)add.push(envMakeAction('Pick Up',8,{Physical:.5},null,0,pickable.id));
  const touchable=objects.find(o=>!o.animalId&&(age()>=3||['toy','book','bed'].includes(o.kind)));if(touchable)add.push(envMakeAction('Touch',3,{Intelligence:.5},null,0,touchable.id))}
 const animal=envAnimalInRoom(room);if(age()>=3&&animal)add.push(envMakeAction('Pet',12,{Social:1},null,0,null,animal.id));
 return add.filter(a=>a[0]==='Smile'||!has(a[0]))
}
const ACTS_BASE=ACTS,ACTS_BASE_LABELS=new Set(BY_STAGE.flat().map(a=>a[0]));
ACTS=()=>{const base=ACTS_BASE(),short=envShortActions();return [...base.filter(a=>a[0]!=='Smile'),...short]};
function envActionAvailableInRoom(label,roomId){return envActionRoom(label)===roomId||envActionRoom(label)==='current'}
function envObjectActions(o){
 const id=o.id,actions=[];
 if(o.kind==='bed'){actions.push(envMakeAction('Rest',15,{Personality:.2},null,0,id));}
 if(o.kind==='book')actions.push(envMakeAction('Read a book',30,{Intelligence:1},null,0,id));
 if(o.kind==='sofa')actions.push(envMakeAction('Chat with family',15,{Social:.5},envPresentNPCs().find(id=>typeof ambientNPCState!=='function'||(!ambientNPCState(id).busy&&!ambientNPCState(id).sleeping))||null,1,id));
 if(o.kind==='hearth')actions.push(envMakeAction('Prepare a meal',30,{Physical:.5},null,0,id));
 if(o.kind==='table')actions.push(envMakeAction('Eat a meal',15,{Personality:.2},null,0,id));
 if(o.kind==='basin'||o.kind==='tub')actions.push(envMakeAction('Wash',10,{Personality:.2},null,0,id));
 if(o.kind==='tree'||o.kind==='flowers')actions.push(envMakeAction('Observe plants',10,{Intelligence:.5},null,0,id));
 if(o.kind==='bench')actions.push(envMakeAction('Rest in the sun',15,{},null,0,id));
 if(o.kind==='workbench'||o.kind==='tools')actions.push(envMakeAction('Try a trade',30,{Leadership:.5},null,0,id));
 if(o.kind==='toy')actions.push(envMakeAction('Play',15,{Physical:.5},null,0,id));
 if(o.kind==='animal')actions.push(envMakeAction('Pet',12,{Social:1},null,0,null,o.animalId||o.id));
 if(o.pickable&&!o.pickedBy)actions.push(envMakeAction('Pick Up',8,{Physical:.5},null,0,id));
 if(o.kind!=='animal')actions.push(envMakeAction('Touch',3,{Intelligence:.5},null,0,id));
 return typeof availabilityFilter==='function'?availabilityFilter(actions,'object'):actions
}
function environmentOnActionComplete(t,record){
 if(!record)return;
 const k=envState(),roomId=k.currentRoom,room=envRoom(roomId);
 record.location=room?.name||roomId;
 if(record.fraction<.25){save();return}
 if(['Look Around','Watch the room','Observe plants'].includes(t.label)){
  k.roomProgress[roomId]=Math.min(1,(k.roomProgress[roomId]||0)+.25*record.fraction);
  if(record.fraction>=.5){const next=(room?.objects||[]).find(o=>!k.discoveredObjects.includes(o.id));if(next)envDiscoverObject(room,next)}
  for(const link of room?.links||[])if(!envRoomDiscovered(link))k.roomProgress[link]=Math.min(.5,(k.roomProgress[link]||0)+.1*record.fraction);
 }
 if(t.label==='Touch'&&t.objectId){k.roomProgress[roomId]=Math.min(1,(k.roomProgress[roomId]||0)+.1*record.fraction)}
 if(t.label==='Pick Up'&&t.objectId&&record.fraction===1){
  const found=envObjectById(t.objectId);if(found){found.object.pickedBy=S.me;k.inventory.push(t.objectId);record.item=found.object.name}
 }
 if(t.label==='Pet'&&t.animalId&&record.fraction===1){
  const a=S.environment.animals.find(x=>x.id===t.animalId);if(a){const bond=record.repeat<2?1:0;a.affinity=Math.min(100,a.affinity+bond);record.pet=a.name;record.petBond=a.affinity;record.bondGain=bond}
 }
 save();environmentRender()
}
function environmentRender(){
 envEnsure();const page=$('environment');if(!page)return;
 const k=envState(),current=envRoom(k.currentRoom),explored=S.environment.rooms.filter(r=>k.explored.includes(r.id));
 const neighbors=S.environment.rooms.filter(r=>!k.explored.includes(r.id)&&envAdjacentKnown(r.id)&&(typeof availabilityMovePlan!=='function'||availabilityMovePlan(r.id,{frontier:true}).ok));
 const objects=envRoomObjects(k.currentRoom),moving=S.task?.type==='move';
 const canMove=id=>typeof availabilityMovePlan!=='function'||availabilityMovePlan(id,{frontier:true}).ok;
 page.innerHTML=`<header class="env-header"><div><h1>${envTr('Environment')}</h1><p>${envTr('Household environment')} · ${envTr(S.environment.houseType)}</p></div><span class="env-chip">${explored.length}/${S.environment.rooms.length}</span></header>
 <div class="env-card"><b>${envTr('Current location')}: ${envTr(current?.name||'Bedroom')}</b><small>${envTr('You are here')} · ${S.task?envTr(S.task.label):envTr('Daily life')}</small>
 <canvas id="env-map" width="480" height="270" role="img" aria-label="Environment floor plan"></canvas>
 <div class="env-progress"><span>${envTr('Exploration progress')}</span><b>${Math.round(explored.length/S.environment.rooms.length*100)}%</b></div>
 <div class="env-progress-track"><i style="width:${explored.length/S.environment.rooms.length*100}%"></i></div></div>
 <h2>${envTr('Discovered rooms')}</h2><div class="env-room-list">${explored.map(r=>`<button class="env-room-btn${r.id===k.currentRoom?' active':''}" data-env-room="${r.id}" ${canMove(r.id)?'':'disabled'}>${envTr(r.name)}${r.id===k.currentRoom?' · ●':''}</button>`).join('')}</div>
 ${neighbors.length?`<div class="env-card"><b>${envTr('Unexplored area')}</b><p>${envTr('Explore nearby area')}</p><div class="env-room-list">${neighbors.map(r=>`<button class="env-room-btn secondary" data-env-frontier="${r.id}">＋ ${envTr('Explore this area')}</button>`).join('')}</div></div>`:''}
 <h2>${envTr('Objects in this room')}</h2><div class="env-card">${objects.length?`<div class="env-object-list">${objects.map(o=>`<button class="env-object" data-env-object="${o.id}"><span>${envObjectIcon(o.kind)}</span><b>${envTr(o.name)}</b><small>${o.kind==='animal'?envTr('A family pet'):o.pickable?envTr('Pick Up'):'·'}</small></button>`).join('')}</div>`:`<p>${envTr('No objects discovered yet. Look around to learn more.')}</p>`}
 ${S.task?.type==='move'?`<p>${envTr('You are moving')}: ${envTr(S.task.label)} · <span id="env-move-left">${Math.max(0,Math.ceil((S.task.end-Date.now())/1000))}s</span> <button class="btn secondary" data-env-stop>Stop</button></p>`:''}
 </div><h2>${envTr('Inventory')}</h2><div class="env-card">${k.inventory.length?k.inventory.map(id=>{const f=envObjectById(id);return f?envTr(f.object.name):''}).filter(Boolean).join(' · '):'—'}</div>`;
 const canvas=page.querySelector('#env-map');drawEnvironmentMap(canvas);
 canvas.onclick=e=>{const rect=canvas.getBoundingClientRect(),x=(e.clientX-rect.left)*canvas.width/rect.width,y=(e.clientY-rect.top)*canvas.height/rect.height;
  const room=S.environment.rooms.find(r=>x>=r.x*120+4&&x<(r.x+1)*120-4&&y>=r.y*90+4&&y<(r.y+1)*90-4);
  if(!room)return;if(envRoomDiscovered(room.id))envMoveTo(room.id);else if(envAdjacentKnown(room.id))envMoveTo(room.id);else openSheet(envTr('Environment'),`<p>${envTr('Unexplored area')}</p>`);
  save();render()
 };
 page.querySelectorAll('[data-env-room]').forEach(b=>b.onclick=()=>{envMoveTo(b.dataset.envRoom);save();render()});
 page.querySelectorAll('[data-env-frontier]').forEach(b=>b.onclick=()=>{envMoveTo(b.dataset.envFrontier);save();render()});
 page.querySelectorAll('[data-env-object]').forEach(b=>b.onclick=()=>envOpenObject(b.dataset.envObject));
 page.querySelector('[data-env-stop]')?.addEventListener('click',()=>{settleAction(true)});
}
function envObjectIcon(k){return ({bed:'🛏️',wardrobe:'🧥',book:'📖',toy:'🧸',coat:'🪝',lamp:'🏮',sofa:'🛋️',table:'🪑',shelf:'📚',fireplace:'🔥',hearth:'🍲',cupboard:'🗄️',jug:'🏺',basin:'🚰',tub:'🛁',towel:'🧺',tree:'🌳',flowers:'🌼',bench:'🪵',workbench:'🪚',tools:'🔨',wood:'🪵',jars:'🏺',sacks:'🌾',desk:'✒️',chest:'📦',rope:'🪢',basket:'🧺',loom:'🧵',scales:'⚖️',vase:'🏺',cookware:'🍲',ink:'🖋️',carpet:'🧶',animal:'🐾'})[k]||'·'}
function envDrawPixelObject(ctx,kind,x,y){
 const r=(c,dx,dy,w,h)=>{ctx.fillStyle=c;ctx.fillRect(x+dx,y+dy,w,h)};
 const wood='#815d3f',light='#e8d2a8',dark='#554739';
 if(kind==='bed'){r(wood,1,1,18,11);r('#d8c6a9',2,2,16,3);r('#b96f61',2,5,16,6);r(light,3,2,5,3)}
 else if(kind==='sofa'){r(wood,0,3,20,8);r('#9d6857',2,1,16,7);r('#bd8a72',1,8,18,3)}
 else if(kind==='table'||kind==='workbench'||kind==='desk'){r(wood,1,2,18,7);r(dark,3,9,2,4);r(dark,15,9,2,4);r(light,3,3,14,2)}
 else if(kind==='hearth'||kind==='fireplace'){r(dark,1,2,18,10);r('#c88b55',5,5,10,6);r('#f2c46e',8,3,4,6)}
 else if(kind==='tree'||kind==='flowers'||kind==='plant'){r('#6c4b32',8,7,3,6);r('#5b8c4d',3,1,13,8);r('#8eb66b',6,0,7,5);if(kind==='flowers'){r('#e7c46d',7,2,4,4);r('#e8a2a0',4,4,3,3)}}
 else if(kind==='animal'){r('#9c795e',5,5,10,6);r('#9c795e',12,2,5,5);r('#4e4238',14,1,2,2);r('#4e4238',17,3,2,2);r('#e7d4b9',7,7,2,2)}
 else if(kind==='book'){r('#a75f52',2,2,8,10);r('#476b68',10,2,8,10);r(light,9,2,2,10);r('#f2e4c9',3,4,5,1);r('#f2e4c9',12,4,5,1)}
 else if(kind==='toy'){r('#d39a53',5,2,10,9);r('#f1d99d',8,0,4,4);r(dark,7,5,2,2);r(dark,12,5,2,2)}
 else if(kind==='basin'||kind==='tub'){r('#77938d',2,3,16,8);r('#d9e3d8',4,4,12,5);r('#8ea9a2',8,1,4,3)}
 else if(kind==='animal'){r('#9c795e',5,5,10,6)}
 else{r(wood,2,3,16,8);r(light,4,4,12,2);r(dark,5,10,2,2);r(dark,13,10,2,2)}
}
function envDrawFurniture(ctx,room,x,y,w,h){
 const visible=(room.objects||[]).filter(o=>envState().discoveredObjects.includes(o.id)&&!o.pickedBy);
 const positions=[[x+8,y+8],[x+w-30,y+8],[x+8,y+h-25],[x+w-30,y+h-25],[x+w/2-10,y+h/2-8]];
 visible.forEach((o,i)=>{const [px,py]=positions[i%positions.length];envDrawPixelObject(ctx,o.kind,px,py)})
}
function drawEnvironmentMap(canvas){
 if(!canvas)return;const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height,k=envState();c.clearRect(0,0,w,h);c.fillStyle='#263c32';c.fillRect(0,0,w,h);
 c.fillStyle='#d6c49f';c.fillRect(2,2,w-4,h-4);
 for(const room of S.environment.rooms){
  const x=room.x*120+4,y=room.y*90+4,rw=112,rh=82,known=envRoomDiscovered(room.id),partial=!known&&(k.roomProgress[room.id]||0)>0;
  if(known){c.fillStyle=ROOM_META[room.id].floor;c.fillRect(x,y,rw,rh);c.strokeStyle=ROOM_META[room.id].wall;c.lineWidth=4;c.strokeRect(x+1,y+1,rw-2,rh-2);c.fillStyle='#6f604c22';for(let xx=x+7;xx<x+rw;xx+=18)c.fillRect(xx,y+4,1,rh-8);envDrawFurniture(c,room,x,y,rw,rh);c.fillStyle='#354c38';c.font='12px sans-serif';c.fillText(envTr(room.name),x+6,y+rh-7);
  }else{
   c.fillStyle=partial?'#56665b':'#101820';c.fillRect(x,y,rw,rh);
   if(partial){c.save();c.filter='blur(7px)';c.strokeStyle='#9cae94';c.lineWidth=8;c.strokeRect(x+15,y+15,rw-30,rh-30);c.fillStyle='#8a987d';c.fillRect(x+30,y+25,35,25);c.restore()}
   c.fillStyle='#101820cc';c.fillRect(x,y,rw,rh);c.fillStyle='#d4dfd1';c.font='22px sans-serif';c.textAlign='center';c.fillText('?',x+rw/2,y+rh/2+7);c.textAlign='left';
  }
  if(room.id===k.currentRoom){c.fillStyle='#e5a34d';c.beginPath();c.arc(x+rw/2,y+rh/2,9,0,Math.PI*2);c.fill();c.strokeStyle='#fff4d5';c.lineWidth=3;c.stroke();c.fillStyle='#354c38';c.font='bold 10px sans-serif';c.textAlign='center';c.fillText('YOU',x+rw/2,y+rh/2+3);c.textAlign='left'}
 }
 if(S.task?.type==='move'){
  const t=S.task,from=envRoom(t.route[t.routeIndex-1]),to=envRoom(t.route[t.routeIndex]);
  if(from&&to){const p=Math.max(0,Math.min(1,(Date.now()-t.segmentStart)/t.segmentDuration)),x1=from.x*120+60,y1=from.y*90+45,x2=to.x*120+60,y2=to.y*90+45;c.strokeStyle='#f7d38b';c.lineWidth=4;c.setLineDash([6,4]);c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();c.setLineDash([]);c.fillStyle='#fff';c.beginPath();c.arc(x1+(x2-x1)*p,y1+(y2-y1)*p,6,0,Math.PI*2);c.fill();c.strokeStyle='#354c38';c.lineWidth=2;c.stroke()}
 }
}
function envRenderObjectSheet(layer,id){
 const found=envObjectById(id),body=layer.querySelector('.body');
 if(!body)return;
 const accessible=found&&envState().discoveredObjects.includes(id)&&!found.object.pickedBy&&found.room.id===environmentCurrentRoom();
 const actions=accessible?envObjectActions(found.object):[];
 const signature=JSON.stringify([accessible,actions]);
 if(layer.dataset.envActionSignature===signature)return;
 layer.dataset.envActionSignature=signature;
 body.innerHTML=(accessible?`<p>${envTr(found.room.name)} · ${envTr(found.object.kind==='animal'?'A family pet':'Objects in this room')}</p>`:'')+
  (actions.length?actions.map((a,i)=>`<button class="btn secondary" data-env-do="${i}">${envTr(a[0])} · ${actionTimeLabel(a[1])}</button>`).join(''):`<p>${envTr('No actions currently available.')}</p>`);
 body.querySelectorAll('[data-env-do]').forEach(b=>b.onclick=()=>{const a=actions[Number(b.dataset.envDo)];layer.querySelector('.close').click();beginDailyActionData(a)});
}
function envRefreshObjectSheets(){
 for(const layer of stack)if(layer.dataset.envObjectId)envRenderObjectSheet(layer,layer.dataset.envObjectId)
}
function envOpenObject(id){
 const found=envObjectById(id);
 if(!found||!envState().discoveredObjects.includes(id)||found.object.pickedBy||found.room.id!==environmentCurrentRoom()){
  if(typeof availabilityReject==='function')availabilityReject('That object is no longer accessible.');return
 }
 const layer=openSheet(envTr(found.object.name),'');layer.dataset.envObjectId=id;envRenderObjectSheet(layer,id)
}
function environmentOnActionComplete(t,record){
 if(!record)return;
 const k=envState(),roomId=k.currentRoom,room=envRoom(roomId);
 record.location=room?.name||roomId;
 if(record.fraction<.25){save();return}
 if(['Look Around','Watch the room','Observe plants'].includes(t.label)){
  k.roomProgress[roomId]=Math.min(1,(k.roomProgress[roomId]||0)+.25*record.fraction);
  if(record.fraction>=.5){const next=(room?.objects||[]).find(o=>!k.discoveredObjects.includes(o.id));if(next)envDiscoverObject(room,next)}
  for(const link of room?.links||[])if(!envRoomDiscovered(link))k.roomProgress[link]=Math.min(.5,(k.roomProgress[link]||0)+.1*record.fraction);
 }
 if(t.label==='Touch'&&t.objectId){k.roomProgress[roomId]=Math.min(1,(k.roomProgress[roomId]||0)+.1*record.fraction)}
 if(t.label==='Pick Up'&&t.objectId&&record.fraction===1){
  const found=envObjectById(t.objectId);if(found){found.object.pickedBy=S.me;k.inventory.push(t.objectId);record.item=found.object.name}
 }
 if(t.label==='Pet'&&t.animalId&&record.fraction===1){
  const a=S.environment.animals.find(x=>x.id===t.animalId);if(a){const bond=record.repeat<2?1:0;a.affinity=Math.min(100,a.affinity+bond);record.pet=a.name;record.petBond=a.affinity;record.bondGain=bond}
 }
 save();environmentRender()
}
function environmentFocusScene(){
 const page=$('earth'),scene=$('scene');if(!page||!scene)return;
 if(!page.classList.contains('on'))document.querySelector('nav [data-p="earth"]')?.click();
 requestAnimationFrame(()=>setTimeout(()=>{const p=$('earth'),s=$('scene');if(!p||!s)return;
  const top=s.getBoundingClientRect().top-p.getBoundingClientRect().top+p.scrollTop-10;p.scrollTo({top:Math.max(0,top),behavior:'smooth'})
 },80))
}
function environmentActionRoomName(){return envRoom(environmentCurrentRoom())?.name||'Bedroom'}
const baseCurrent=current;
current=()=>{const [_,who]=baseCurrent();return [environmentCurrentRoom(),who]};
const baseSceneAction=sceneAction;
sceneAction=()=>S.task?.type==='move'?{kind:'walk',actor:S.me,target:null,phase:'ongoing',start:S.task.segmentStart,end:S.task.end,label:S.task.label}:baseSceneAction();
const baseDraw=draw_;
draw_=(c,place,who,tick,feedback=null)=>{
 const room=envRoom(place);if(!room)return baseDraw(c,place,who,tick,feedback);
 const g=c.getContext('2d'),meta=ROOM_META[room.id],night=new Date().getHours()<6||new Date().getHours()>=21;
 g.clearRect(0,0,96,56);g.fillStyle=meta.wall;g.fillRect(0,0,96,56);g.fillStyle=meta.floor;g.fillRect(3,3,90,50);
 for(let x=6;x<94;x+=12){g.fillStyle='#6d5b4622';g.fillRect(x,4,1,48)}
 g.fillStyle='#6e4326';g.fillRect(9,7,18,12);g.fillStyle=night?'#ffd76a':'#9fd6ef';g.fillRect(11,9,14,8);
 const objectShapes={bed:[7,31,27,14,'#927052'],sofa:[59,10,28,13,'#9c6756'],table:[38,31,20,13,'#9a704b'],hearth:[63,31,22,15,'#80604a'],basin:[62,31,20,12,'#9eb8b0'],workbench:[57,30,29,14,'#8a6645'],desk:[58,29,27,15,'#8a6645'],tree:[65,8,17,18,'#6e9654'],bench:[38,37,20,7,'#8b6544'],book:[9,31,18,10,'#b9785c'],toy:[42,18,10,9,'#d59b52']};
 room.objects.filter(o=>envState().discoveredObjects.includes(o.id)&&!o.pickedBy).slice(0,3).forEach(o=>{const a=objectShapes[o.kind];if(a){g.fillStyle=a[4];g.fillRect(...a.slice(0,4))}});
 const mainScene=!!c.closest?.('#scene'),active=feedback||(mainScene?sceneAction():null),actorActions=[];
 const layout=mainScene&&typeof sceneLayout==='function'?sceneLayout(who,active):null;
 if(mainScene){c.dataset.action=active?.kind||'idle';c.dataset.phase=active?.phase||'ambient';c.dataset.target=active?.target||''}
 const drawOrder=layout?.order||who;
 drawOrder.forEach(id=>{const i=who.indexOf(id),L=lookOf(id),a=ageOf(id),s=a<3?9:a<12?13:18,x=layout?.positions[id]??(who.length===1?44:24+i*22);
  const action=mainScene&&typeof sceneActorPlan==='function'?sceneActorPlan(id,active):(active&&(id===active.actor||id===active.target)?active:(mainScene&&typeof ambientActorState==='function'?ambientActorState(id):null));
  actorActions.push([id,action]);
  const step=typeof animationEnabled==='function'&&!animationEnabled()?0:action?.start&&action.phase!=='ambient'?Math.max(0,Math.floor((Date.now()-action.start)/160)):tick;
  if(action&&typeof drawActionActor==='function'){
   if(mainScene&&typeof drawSceneActor==='function'&&drawSceneActor(g,id,L,a,s,x,step,action,i,layout))return;
   drawActionActor(g,id,L,a,s,x,step,action,i);return
  }
  const y=52-s;g.fillStyle=L.cloth;g.fillRect(x+1,y+Math.round(s*.45),7,Math.round(s*.5));g.fillStyle=L.skin;g.fillRect(x+1,y,7,Math.round(s*.45));g.fillStyle=L.hair;g.fillRect(x,y-2,9,3);g.fillStyle=L.eye;g.fillRect(x+2,y+4,1,1);g.fillRect(x+6,y+4,1,1)
 });
 if(active&&typeof drawActionProps==='function'){
  const step=typeof animationEnabled==='function'&&!animationEnabled()?0:active.start?Math.max(0,Math.floor((Date.now()-active.start)/160)):tick;
  if(mainScene&&typeof drawSceneProps==='function')drawSceneProps(g,active,who,step,layout);
  else drawActionProps(g,active,who,step)
 }else if(mainScene&&typeof drawActionProps==='function')actorActions.forEach(([id,a])=>{if(a)drawActionProps(g,{...a,positions:layout?.positions},[id],tick)});

 if(night){g.fillStyle='#10182a22';g.fillRect(3,3,90,50)}
};
const baseSceneNow=sceneNow;
sceneNow=()=>{baseSceneNow();const cap=$('scene')?.querySelector('small'),r=envRoom(environmentCurrentRoom());if(cap)cap.textContent=`${envTr(r?.name||'Bedroom')} · ${weather()} · ${S.task?.label||envTr('Daily life')}`};
const baseRender=render;
render=()=>{envEnsure();baseRender();environmentRender()};
const baseNextLife=nextLife;
nextLife=kind=>{
 const oldEnv=S.environment,oldArchive=[...(S.environmentArchive||[])],oldNew=newLife;
 newLife=function(){oldNew();if(kind==='same'&&oldEnv)S.environment=oldEnv};
 try{baseNextLife(kind)}finally{newLife=oldNew}
 if(kind==='other'&&oldEnv)S.environmentArchive=[...oldArchive,oldEnv];else S.environmentArchive=oldArchive;
 envEnsure();save();render()
};
// Called by a future move-house feature; new family generations use the same initializer.
function environmentNewHome(){S.environmentArchive??=[];if(S.environment)S.environmentArchive.push(S.environment);S.environment=envCreateHome();save();render();return S.environment.homeId}
function environmentInitialise(){envEnsure();save()}
function envRefreshLoop(){
 if(S.task?.type==='move'&&$('environment')?.classList.contains('on')){const c=$('env-map');if(c)drawEnvironmentMap(c);const left=$('env-move-left');if(left)left.textContent=Math.max(0,Math.ceil((S.task.end-Date.now())/1000))+'s'}
}
setInterval(envRefreshLoop,250);

environmentInitialise();render();
