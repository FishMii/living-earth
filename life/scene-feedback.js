// Current Scene presentation. Event rewards are committed once before any animation.
// Saved event descriptors are read-only during playback; no timer advances the world.
const EVENT_SCENES={
 'Listen quietly':['listen',5000,'care'],'Babble back':['smile',6000,'smile'],
 'Try to walk':['fall',9500,'care'],'Watch the others':['observe',5500,'talk'],
 'Ask questions':['talk',7500,'talk'],'Fall asleep beside her':['rest',6500,'care'],
 'Play together':['play',9000,'play'],'Show what you found':['show',7000,'observe'],'Stay home':['rest',4000,null],
 'Race him':['race',10000,'race'],'Invent a fairer game':['play',10000,'play'],'Ignore him':['turn',4500,'worried'],
 'Help all season':['craft',9000,'care'],'Organise the children':['talk',10000,'talk'],
 'Study hard':['read',7000,'talk'],'Chat with classmates':['talk',7000,'show'],
 'Ask to learn':['train',9000,'train'],'Ask about the war he saw':['listen',6500,'talk'],
 'Help sell goods':['talk',8500,'talk'],'Look around the cart':['observe',4500,'observe'],
 'Care for it':['bird',9500,'care'],'Fetch an adult':['walk',6500,'care'],
 'Help the family':['craft',8000,'smile'],'Wander and think':['observe',4500,null],
 'Cry':['lift',10000,'care'],'Stare':['observe',4500,'observe'],
 'Reach out':['feed',8500,'care'],'Turn away':['turn',5000,'care'],
 'Strength':['train',6500,'train'],'Knowledge':['read',6500,'talk'],
 'Help repair it':['craft',10000,'craft'],'Gather helpers':['talk',12000,'talk'],
 'Share your experience':['talk',8000,'listen'],'Let them find their way':['observe',4500,'walk'],
 'Tell its story':['talk',8500,'listen'],'Keep it close':['show',4500,null]
};
let dailySceneFeedback=null,sceneFocusSerial=0,sceneEventSettling=false;
function scenePresent(id,room=environmentCurrentRoom()){
 const p=id&&P(id);if(!p||id===S.me||p.dead||!alive(id))return false;
 const s=ambientNPCState(id);return s.location===room&&!s.movingTo
}
function sceneCanRespond(id,room){
 if(!scenePresent(id,room))return false;
 const s=ambientNPCState(id);return !s.busy&&!s.sleeping
}
function sceneDescriptor(label,id,kind,duration,reaction,extra={}){
 const start=Date.now(),room=environmentCurrentRoom();
 return {version:1,actor:S.me,home:S.environment.homeId,room,label,kind,reaction,
  target:sceneCanRespond(id,room)?id:null,start,end:start+duration,...extra}
}
function sceneDescriptorActive(d,now=Date.now()){
 return !!d&&!S.dead&&d.actor===S.me&&d.home===S.environment?.homeId&&d.room===environmentCurrentRoom()&&
  Number.isFinite(d.start)&&Number.isFinite(d.end)&&d.start<=now&&now<d.end
}
function eventScenePlan(index,choice,ev,c,result){
 const [kind,duration,reaction]=EVENT_SCENES[c[0]]||[motionFor(c[0]),5000,'observe'];
 const room=environmentCurrentRoom(),related=R(c[3]);
 const group=['Gather helpers','Organise the children','Invent a fairer game'].includes(c[0])?
  ambientPresentInRoom(room).filter(id=>id!==related&&sceneCanRespond(id,room)&&(c[0]==='Gather helpers'||ageOf(id)<18)).slice(0,2):[];
 return sceneDescriptor(c[0],related,kind,duration,reaction,{phase:'event',event:index,choice,title:ev[2],result,related,group});
}
function settleEventChoice(index,choice){
 if(sceneEventSettling)return false;
 const ev=EVENTS[index],c=ev?.[4]?.[choice];
 if(S.dead||!Number.isInteger(index)||!Number.isInteger(choice)||!ev||!c||!S.pending.includes(index)||age()<ev[0]||age()>ev[1])
  return availabilityReject('This event is no longer available.');
 sceneEventSettling=true;
 const snapshot=JSON.stringify(S);
 try{
  const [label,,gain,id,aff,res]=c;
  gainIt(gain);if(aff>0)earn(id==='bram'||id==='mira'?'Work':'Community',5);
  S.result=res+relate(id,aff);S.mood=aff<0?'Uneasy':'Content';
  S.pending=S.pending.filter(i=>i!==index);S.seen[index]=Date.now();S.log.push(`Age ${age()}: ${ev[2]}. ${res}`);
  const discovered=atlasEventDiscovery(S,ev,c);
  if(discovered)S.result+=' Map cells explored: '+discovered;
  S.eventScene=eventScenePlan(index,choice,ev,c,S.result);
  // All original event effects, pending removal and the visual descriptor are one commit.
  if(!save())throw Error('event storage');
 }catch(e){
  S=JSON.parse(snapshot);sceneEventSettling=false;
  return availabilityReject('Could not save this event. Please free storage and try again.')
 }
 sceneEventSettling=false;availabilityClearNotice();dailySceneFeedback=null;
 // Visual failure must not undo or replay a committed event.
 try{
  clearFeedback();compose();render();refreshCurrentScene();paint();
  const active=sceneAction();playEffect(({lift:'care',fall:'train',feed:'care',turn:'rest',race:'train',bird:'care',show:'reach'})[active?.kind]||active?.kind||motionFor(c[0]),environmentCurrentRoom());
  focusCurrentScene(S.eventScene)
 }catch(e){console.warn('Event committed; scene presentation:',e)}
 return true
}
function focusCurrentScene(event=null){
 const serial=++sceneFocusSerial,page=$('earth');if(!page)return;
 if(!page.classList.contains('on'))document.querySelector('nav [data-p="earth"]')?.click();
 // Wait for the updated canvas to paint, then scroll the actual mobile page container.
 requestAnimationFrame(()=>requestAnimationFrame(()=>{
  if(serial!==sceneFocusSerial||!page.classList.contains('on')||document.hidden)return;
  if(event&&(!sceneDescriptorActive(event)||S.eventScene?.start!==event.start))return;
  const s=$('scene');if(!s)return;
  refreshCurrentScene();paint();
  const top=Math.max(0,s.getBoundingClientRect().top-page.getBoundingClientRect().top+page.scrollTop-10);
  const smooth=!matchMedia('(prefers-reduced-motion: reduce)').matches;
  try{page.scrollTo({top,behavior:smooth?'smooth':'instant'})}catch(e){page.scrollTop=top}
 }));
}
environmentFocusScene=()=>focusCurrentScene();
const taskSceneAction=sceneAction;
function effectiveScene(d){
 const target=sceneCanRespond(d.target,d.room)?d.target:null;
 let kind=d.kind;
 if(!target){if(kind==='lift')kind='cry';else if(kind==='feed')kind='reach'}
 return {...d,target,kind,group:(d.group||[]).filter(id=>sceneCanRespond(id,d.room))}
}
sceneAction=()=>{
 if(sceneDescriptorActive(S.eventScene))return effectiveScene(S.eventScene);
 if(sceneDescriptorActive(dailySceneFeedback)&&!S.task)return effectiveScene(dailySceneFeedback);
 const t=taskSceneAction();
 if(!t)return null;
 return {...t,target:scenePresent(t.target)?t.target:null}
};
const roomCurrent=current;
current=()=>{
 const [room,ids]=roomCurrent(),active=sceneAction(),present=ids.filter(id=>id===S.me||scenePresent(id,room));
 const who=[S.me];
 if(active?.target&&present.includes(active.target))who.push(active.target);
 for(const id of active?.group||[])if(present.includes(id)&&!who.includes(id)&&who.length<4)who.push(id);
 for(const id of present)if(!who.includes(id)&&who.length<4)who.push(id);
 return [room,who]
};
function sceneProgress(a){
 if(!a||!Number.isFinite(a.end)||a.end<=a.start)return 0;
 if(!animationEnabled())return a.kind==='fall'?.48:.62;
 return Math.max(0,Math.min(1,(Date.now()-a.start)/(a.end-a.start)))
}
function sceneLayout(who,active){
 const slots=who.length===1?[44]:who.length===2?[27,59]:who.length===3?[14,43,72]:[7,31,55,79];
 const positions=Object.fromEntries(who.map((id,i)=>[id,slots[i]])),order=[...who];
 if(active?.kind==='lift'&&active.target&&who.includes(active.target)&&age()<3){
  const p=sceneProgress(active),x=positions[active.actor],tx=positions[active.target];
  positions[active.target]=Math.round(tx+(x+10-tx)*Math.min(1,p/.27));
  if(p>=.32&&p<.94){positions[active.actor]=positions[active.target]-5;order.splice(order.indexOf(active.target),1);order.unshift(active.target)}
  if(p>=.94)positions[active.target]=Math.round(x+10+(tx-x-10)*(p-.94)/.06);
 }
 if(active?.kind==='fall'&&active.target&&positions[active.target]!==undefined){
  const p=sceneProgress(active),x=positions[active.actor],tx=positions[active.target];
  const approach=p<.23?0:p<.45?(p-.23)/.22:p<.8?1:(1-p)/.2;
  positions[active.target]=Math.round(tx+(x+18-tx)*Math.max(0,Math.min(1,approach)));
 }
 if(active?.kind==='race'&&animationEnabled()){
  const t=(Date.now()-active.start)/450;
  for(const id of [active.actor,active.target])if(id&&positions[id]!==undefined)positions[id]+=Math.round(Math.sin(t+(id===active.actor?0:1))*4)
 }
 return {positions,order}
}
function sceneActorPlan(id,active){
 if(!active)return ambientActorState(id,true);
 if(id===active.actor)return active;
 if(active.group?.includes(id))return {...active,kind:active.kind==='play'?'play':'talk',actor:id,target:active.actor,participant:true};
 if(id===active.target){
  if(active.phase==='event'||active.phase==='response'||active.phase==='completion'){
   const kind=active.reaction==='worried'?'idle-worried':active.reaction==='race'?'walk':active.reaction||'observe';
   return {...active,kind,actor:id,target:active.actor,participant:true,originalKind:active.kind}
  }
  return active
 }
 return ambientActorState(id,true)
}
function sceneLiftHeight(p){return p<.32||p>=.94?0:p<.46?Math.round(10*(p-.32)/.14):p>.8?Math.round(10*(.94-p)/.14):10}
function drawSceneActor(g,id,L,a,s,x,t,act,i,layout){
 const p=sceneProgress(act),hero=!act.participant;
 if(act.kind==='lift'&&hero&&a<3&&act.target){
  if(p<.32||p>=.94){drawActionActor(g,id,L,a,s,x,t,{...act,kind:p<.32?'cry':'idle-baby'},i);return true}
  g.save();g.translate(0,-sceneLiftHeight(p));
  drawActionActor(g,id,L,a,s,x,t,{...act,kind:p<.5?'idle-baby':'smile'},i);g.restore();return true
 }
 if(act.participant&&act.originalKind==='lift'){
  const kind=p<.27||p>=.94?'walk':'care';g.save();if(p>=.27&&p<.46)g.translate(0,Math.round(3*Math.sin((p-.27)/.19*Math.PI)));else if(p>.8&&p<.94)g.translate(0,Math.round(3*Math.sin((p-.8)/.14*Math.PI)));
  drawActionActor(g,id,L,a,s,x,t,{...act,kind},i);g.restore();return true
 }
 if(act.participant&&act.originalKind==='fall'){
  g.save();if(p>=.35&&p<.78)g.translate(0,2);
  drawActionActor(g,id,L,a,s,x,t,{...act,kind:p<.23?'observe':p<.45?'walk':p<.78?'care':'smile'},i);g.restore();return true
 }
 if(act.kind==='fall'&&hero){
  if(p<.23||p>.78){drawActionActor(g,id,L,a,s,x,t,{...act,kind:p<.23?'walk':(/injured|ill|exhausted|incapacitated/i.test(S.body||'')?'rest':'idle-baby')},i);return true}
  // A real fall pose: head and body turn horizontal, then the child sits up.
  const sit=p>=.56,yy=sit?41:46,xx=x-4;
  box(g,'#00000033',xx,51,19,2);
  box(g,L.cloth,xx+7,sit?46:47,10,5);box(g,INK,xx+15,50,4,2);
  box(g,L.hair,xx,yy-1,8,3);box(g,L.skin,xx+1,yy+1,7,5);
  box(g,INK,xx+2,yy+3,2,1);box(g,INK,xx+5,yy+3,2,1);box(g,'#a8584a',xx+4,yy+5,2,1);
  box(g,L.skin,xx+8,yy+4,5,2);if(p<.56){box(g,GOLD,xx-3,yy-4,2,3);box(g,GOLD,xx+10,yy-5,2,2)}
  else box(g,'#8cd7f5',xx+2,yy+4,1,2);
  return true
 }
 if(act.kind==='feed'&&hero){drawActionActor(g,id,L,a,s,x,t,{...act,kind:p<.3?'reach':p<.75?'care':'smile'},i);return true}
 if(act.kind==='turn'&&hero){
  // Turn away from the interaction partner, then settle into a quiet pose.
  g.save();g.translate(2*x+9,0);g.scale(-1,1);
  drawActionActor(g,id,L,a,s,x,t,{...act,kind:p<.65?'idle-worried':'observe'},i);g.restore();return true
 }
 if(['race','show','bird'].includes(act.kind)){
  drawActionActor(g,id,L,a,s,x,t,{...act,kind:act.kind==='race'?'walk':act.kind==='bird'?'care':'reach'},i);return true
 }
 return false
}
function drawSceneProps(g,act,who,t,layout){
 const positions=layout?.positions||{},x=positions[act.actor]??44,p=sceneProgress(act);
 if(act.kind==='lift'&&act.target&&p>=.32&&p<.94){
  const tx=positions[act.target];if(tx!==undefined){const L=lookOf(act.target),y=45-sceneLiftHeight(p);
   box(g,L.skin,tx-4,y+5,10,2);box(g,L.skin,tx-5,y+3,2,4)}
  drawActionProps(g,{...act,kind:'care',positions},who,t);return
 }
 if(act.kind==='fall')return;
 if(act.kind==='feed'&&act.target){
  const tx=positions[act.target]??x+24,spoon=Math.round(tx+(x+7-tx)*Math.min(1,p/.45));
  box(g,'#b68b61',tx-2,43,8,3);box(g,PAPER,tx-1,42,6,1);box(g,'#8d795d',spoon,39,5,1);box(g,PAPER,spoon-1,38,2,2);return
 }
 if(act.kind==='bird'){
  box(g,'#b38a65',x+11,45,7,4);box(g,'#c6a77c',x+16,42,4,4);box(g,INK,x+18,43,1,1);box(g,'#e2a355',x+20,44,2,1);return
 }
 if(act.kind==='show'){box(g,'#d5a34f',x+11,42,4,4);box(g,GOLD,x+12,41,2,1);return}
 if(act.kind==='turn'||act.kind==='race')return;
 drawActionProps(g,{...act,positions},who,t)
}
// The same sceneAction path handles action starts, completion and NPC responses.
const sceneSettleAction=settleAction;
settleAction=stopped=>{
 const t=S.task,ok=sceneSettleAction(stopped);
 if(ok&&t&&t.type!=='move')try{
  const r=S.actionHistory?.at(-1),id=R(t.npc);
  if(r&&r.fraction>=.25){
   const responded=sceneCanRespond(id,environmentCurrentRoom())&&['warm','friendly','reserved','declined'].includes(r.response);
   const kind=responded?(r.response==='declined'?'turn':r.response==='reserved'?'observe':age()<3?'care':'talk'):
    (r.fraction===1?motionFor(t.label):'rest');
   dailySceneFeedback=sceneDescriptor(t.label,responded?id:null,kind,responded?6000:3500,
    responded?(r.response==='declined'?'idle-worried':r.response==='reserved'?'rest':age()<3?'care':'talk'):null,
    {phase:responded?'response':'completion'});
  }
  refreshCurrentScene();paint()
 }catch(e){console.warn('Action committed; scene presentation:',e)}
 return ok
};
function refreshCurrentScene(){
 const host=$('scene');if(!host)return;
 const [room,who]=current(),active=sceneAction(),r=envRoom(room);
 const key=JSON.stringify([room,who,active?.phase,active?.kind,active?.target,active?.group,active?.related?scenePresent(active.related,room):false,active?.start,active?.label,S.task?.label,S.dead,weather(),new Date().getHours(),language,S.body,S.mood,who.map(id=>[id,ageOf(id),ambientActorState(id,true)?.kind]),animationEnabled()]);
 if(host.dataset.sceneKey===key&&host.querySelector('canvas'))return;
 host.dataset.sceneKey=key;
 if(!host.querySelector('[data-main-scene]')){
  host.innerHTML='<h2>Current Scene</h2><canvas data-main-scene class="scene" width="160" height="96" role="img" aria-label="Current Scene"></canvas><small data-scene-caption></small><p data-scene-result hidden></p>';
 }
 const c=host.querySelector('canvas'),cap=host.querySelector('[data-scene-caption]'),result=host.querySelector('[data-scene-result]');
 c.dataset.place=room;c.dataset.who=who.join(',');c.dataset.action=active?.kind||'idle';c.dataset.phase=active?.phase||'ambient';c.dataset.target=active?.target||'';
 cap.textContent=[r?.name||room,weather(),active?.phase==='event'?`Event: ${active.title} · ${active.label}`:active?.label||S.task?.label||'Daily life'].join(' · ');
 result.hidden=active?.phase!=='event';result.textContent=result.hidden?'':(active.result||'')+(active.related&&!active.target?' · '+(scenePresent(active.related,room)?'The other person is not participating; showing your reaction.':'The other person is not here; showing your reaction.'):'');return true
}
sceneNow=()=>{if(!$('scene'))$('atlas-panel').insertAdjacentHTML('afterend','<div id="scene"></div>');refreshCurrentScene()};
document.addEventListener('visibilitychange',()=>{if(!document.hidden){refreshCurrentScene();paint()}});
render();refreshCurrentScene();paint();
