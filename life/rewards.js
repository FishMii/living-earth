// Daily action rewards. Skills use the existing practice-minute scale (300 per level).
const ACTION_REWARDS={
 'Cry for attention':['Social','Language','Content'],
 'Smile':['Social',null,'Content'],
 'Watch the room':['Intelligence','Observation','Calm'],
 'Reach for something':['Physical','Physical Training','Content'],
 'Listen to a voice':['Intelligence','Language','Calm'],
 'Play':['Physical','Physical Training','Content'],
 'Practise words':['Intelligence','Language','Content'],
 'Help at home':['Personality','Crafting','Content'],
 'Explore nearby':['Intelligence','Observation','Content'],
 'Follow an interest':['Intelligence','Learning','Content'],
 'Study':['Intelligence','Learning','Calm'],
 'Train your body':['Physical','Physical Training','Content'],
 'Spend time with friends':['Social','Language','Content'],
 'Try a trade':['Leadership','Crafting','Content'],
 'Explore further':['Physical','Observation','Content'],
 'Village work':['Physical','Crafting','Content'],
 'Serve the community':['Leadership','Language','Content'],
 'Visit friends':['Social','Language','Content'],
 'Time with family':['Personality','Language','Calm'],
 'Travel and explore':['Physical','Observation','Content'],
 'Manage family matters':['Leadership','Learning','Calm'],
 'Teach the young':['Intelligence','Language','Content'],
 'Advise neighbours':['Social','Language','Content'],
 'Walk the land':['Physical','Observation','Calm'],
 'Tell family stories':['Social','Memory','Content'],
 'Reflect on your life':['Personality','Memory','Calm'],
 'Rest in the sun':[null,null,'Calm'],
 'Sit with old friends':['Social','Language','Content'],
 // Legacy in-flight tasks from older releases.
 'Rest':[null,null,'Calm'],'Cuddle with family':['Personality',null,'Content'],
 'Look around':['Intelligence','Observation','Calm'],'Outing with family':['Social','Observation','Content'],
 'Read a book':['Intelligence','Reading','Calm'],'Practise a skill':['Physical','Practice','Content'],
 'Chat with family':['Social','Language','Content'],'Take a walk':['Physical','Physical Training','Calm']
};
function rewardPlan(label,gain,minutes,fraction,count){
 const [attribute,skill,mood]=ACTION_REWARDS[label]||[null,null,'Calm'];
 const factor=count===0?1:count===1?.5:count===2?.25:0;
 const attrs={...gain};if(attribute&&!attrs[attribute])attrs[attribute]=1;
 for(const k of Object.keys(attrs)){attrs[k]=Math.floor(attrs[k]*fraction*factor);if(!attrs[k])delete attrs[k]}
 return {attrs,skill,xp:skill?Math.floor(minutes*fraction*factor):0,mood:fraction>=.25?mood:null};
}
function rewardState(){S.actionHistory??=[];S.actionCounts??={};S.npcActionDay??={}}
function actionDuration(t){return t.duration||BY_STAGE.flat().find(a=>a[0]===t.label)?.[1]*MIN||({'Rest':30,'Cuddle with family':30,'Look around':60,'Outing with family':60,'Read a book':60,'Practise a skill':120,'Chat with family':30,'Take a walk':60}[t.label]||120)*MIN}
function settleAction(stopped){
 const t=S.task;if(!t||S.dead)return false;
 const now=Date.now(),duration=actionDuration(t),start=t.start??t.end-duration;
 const fraction=Math.max(0,Math.min(1,(now-start)/duration));
 if(!stopped&&fraction<1)return false;
 rewardState();const snapshot=JSON.stringify(S),day=Math.floor(now/864e5),key=day+'|'+t.label;
 const count=S.actionCounts[key]||0,p=rewardPlan(t.label,t.gain||{},duration/MIN,fraction,count);
 const record={label:t.label,time:now,fraction,attrs:p.attrs,skill:p.skill,xp:p.xp,mood:p.mood,aff:0,trust:0};
 try{
  if(fraction>=.25){S.actionCounts[key]=count+1;gainIt(p.attrs);
   if(p.xp)S.skills[p.skill]=(S.skills[p.skill]||0)+p.xp;
   if(p.mood)S.mood=p.mood;
   if(t.trait&&fraction===1&&count===0)S.traits[t.trait]=(S.traits[t.trait]||0)+1;
   if(t.cat&&fraction===1&&count<2){earn(t.cat,5);record.points=5;record.category=t.cat} else if(['Read a book','Practise a skill'].includes(t.label)&&fraction===1&&count<2){earn('Life deeds',2);record.points=2;record.category='Life deeds'}
   if(t.npc&&alive(t.npc)){const id=R(t.npc),before=S.known[id]||{a:0,t:0},a=before.a,b=before.t;
    const aff=Math.floor((t.aff||0)*fraction*(count<3?1:.5));if(aff){relate(t.npc,aff);record.person=NPCS[id][0];record.aff=S.known[id].a-a;record.trust=S.known[id].t-b}}
   if(t.cells&&fraction===1){reveal(t.cells);record.cells=t.cells}
  }else{record.attrs={};record.xp=0;record.mood=null}
  S.actionHistory.push(record);S.task=null;S.result='';S.log.push(t.label+(fraction===1?' finished.':' stopped.'));
  // Task removal and all rewards are committed in one storage write.
  localStorage.setItem(KEY,JSON.stringify(S));
 }catch(e){S=JSON.parse(snapshot);S.result='Could not save action rewards. Please free storage and try again.';return false}
 if(record.cells)compose();if(typeof actionFeedback==='function')actionFeedback(record.label,t.npc,'reward',record);return true;
}
const rewardHTML=r=>{const lines=Object.entries(r.attrs).map(([k,v])=>`${k} +${v}`);
 if(r.xp)lines.push(`${r.skill} +${r.xp} XP`);
 if(r.person&&r.aff)lines.push(`${r.person}: Affinity +${r.aff}`);
 if(r.person&&r.trust)lines.push(`${r.person}: Trust +${r.trust}`);
 if(r.mood)lines.push(`Mood: ${r.mood}`);
 if(r.points)lines.push(`${r.category} +${r.points}`);
 if(r.cells)lines.push(`Map cells explored: ${r.cells}`);
 return `<b>${r.label} · ${r.fraction===1?'Completed':'Stopped'} (${Math.floor(r.fraction*100)}%)</b><br><small>${lines.join('<br>')||'No growth earned.'}</small>`};
const rewardWorld=world_;world_=()=>{rewardWorld();const r=S.actionHistory?.at(-1);if(r&&!S.task&&!S.dead&&Date.now()-r.time<3600000)$('life').insertAdjacentHTML('afterbegin',`<div class="card"><h2>Action result</h2>${rewardHTML(r)}</div>`)};
const rewardPeople=people;people=()=>{rewardPeople();$('profile').insertAdjacentHTML('beforeend',`<h2>Growth history</h2>${(S.actionHistory||[]).slice(-30).reverse().map(r=>`<div class="card"><small>${new Date(r.time).toLocaleString(document.documentElement.lang)}</small><br>${rewardHTML(r)}</div>`).join('')||'<p>No actions recorded yet.</p>'}`)};
 // NPCs complete one age-appropriate activity per real day, not per render.
function npcRewards(){rewardState();const day=Math.floor(Date.now()/864e5);let changed=false;
 for(const p of all()){if(p.id===S.me||!living_(p))continue;
  if(S.npcActionDay[p.id]===undefined){S.npcActionDay[p.id]=day;changed=true;continue}
  if(S.npcActionDay[p.id]>=day)continue;
  const stage=RULE.stages.filter(x=>pAge(p)>=x[0]).length-1;if(stage<0)continue;
  const a=pick(BY_STAGE[stage]),r=rewardPlan(a[0],a[2],a[1],1,0);
  for(const [k,v] of Object.entries(r.attrs))p.attr[ATTR.indexOf(k)]+=v;
  p.skills??={};if(r.xp)p.skills[r.skill]=(p.skills[r.skill]||0)+r.xp;
  p.mood=r.mood;p.log.push(a[0]+' finished.');S.npcActionDay[p.id]=day;changed=true;
 }if(changed)save();
}
const rewardDetail=detail;detail=id=>{rewardDetail(id);const p=P(id),body=stack.at(-1)?.querySelector('.body');if(p&&id!==S.me&&body)body.insertAdjacentHTML('beforeend',`<h2>Skills</h2><div class="card">${Object.entries(p.skills||{}).map(([k,v])=>`${k} · ${v} XP`).join('<br>')||'No actions recorded yet.'}<br>Mood: ${p.mood||'Calm'}</div>`)};
rewardState();npcRewards();setInterval(npcRewards,60000);render();tick();
