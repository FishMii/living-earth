/* Living Earth Comic Narrative V2.0.
   Presentation adapter. Never writes saves, time, rewards, NPC schedules or maps.
   Existing settleEventChoice / beginDailyActionData / settleAction own all mutations.
   Event art is a static SVG image composed from the shared character and room references. */
(()=>{
'use strict';
const A=window.LEEnvironmentArt;
if(!A||typeof refreshCurrentScene!=='function'||typeof settleEventChoice!=='function'||
 typeof LECharacterArt==='undefined'||typeof S==='undefined')return;
const $id=id=>document.getElementById(id);
const zh=()=>document.documentElement.lang==='zh-CN';
const t=(en,cn)=>zh()?cn:en;
const tr=s=>typeof translate==='function'?translate(String(s??'')):String(s??'');
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
const btn=(cls,text,fn)=>{const b=el('button',cls,text);b.type='button';b.addEventListener('click',fn);return b};
const set=(n,v)=>{if(n.textContent!==String(v))n.textContent=v};
const safe=fn=>{try{return fn()}catch(e){console.warn('Optional comic presentation:',e);return null}};
const pending=()=>S.dead?[]:(S.pending||[]).filter(i=>EVENTS[i]);
const roomLabels={bedroom:'卧室',guestroom:'客房',livingroom:'客厅',kitchen:'厨房',bathroom:'洗漱间',hallway:'走廊',workroom:'工作间',study:'书房',pantry:'食品储藏室',storeroom:'储藏室',garden:'花园',yard:'庭院',village:'村庄',forest:'森林',field:'田野',road:'道路',market:'集市',school:'学校',coast:'海边',mountain:'山区',castle:'城堡',town:'城镇',waterfall:'瀑布',home:'家中'};
const roomName=id=>zh()?(roomLabels[id]||tr(A.roomNames[id]||id)):(S.environment?.rooms?.find(r=>r.id===id)?.name||A.roomNames[id]||id);
const context=(room,when=new Date())=>({room:room||environmentCurrentRoom(),home:S.environment?.homeId||'home',season:seasonName(when.getMonth()),weather:weather(),night:when.getHours()<6||when.getHours()>=20,dusk:when.getHours()>=17&&when.getHours()<20});
const isPresent=(id,room)=>!!id&&id!==S.me&&!!S.people?.[id]&&!S.people[id].dead&&scenePresent(id,room);
function actor(id,x,exp='neutral',ground=515,view='front',flip=false){
 const person=S.people?.[id];if(!person)return null;
 return safe(()=>{
  const a=Math.max(0,ageOf(id)||0),identity=LECharacterArt.identity(id,lookOf(id),person);
  return {id,x,ground,flip,scale:a<3?1.03:a<12?.93:1.05,body:LECharacterArt.body(identity,a,exp,a<3?'front':view)};
 });
}
// Stable event IDs are the original EVENTS titles, not translated display strings.
// Each stage can specify a static asset motif and an optional exact dialogue field.
// No new event definitions or dialogue are injected into the game.
const registry=window.LEComicArtCatalog||Object.freeze({});
const defaultStage={motif:'',expression:'neutral'};
function eventPicture(ev,ctx,choice=null,desc=null){
 const def=registry[ev[2]],stage=choice?def?.results?.[choice[0]]||defaultStage:def?.main||defaultStage;
 const ids=choice?[desc?.target]:[...new Set(ev[4].map(c=>c[3]?R(c[3]):null))];
 const target=ids.find(id=>isPresent(id,ctx.room)&&(!choice||desc?.target===id));
 const painted=!!A.paintedRooms?.[ctx.room];
 const ground=painted?535:526;
 const hero=actor(S.me,target?390:500,stage.expression,ground,target?'threeQuarter':'front');
 const npc=target?actor(target,590,choice?'smile':'neutral',ground,'threeQuarter',true):null;
 // If the NPC is absent, the image shows only the player's response; no teleport.
 const motif=target?stage.motif:(stage.motif==='quiet'?'quiet':'');
 return {svg:A.scene(ctx,[hero,npc].filter(Boolean),motif),target,asset:def?.id||'shared-room',stage:choice?'result':'main'};
}
function actionPicture(ctx,task,record){
 const id=task?.npc?R(task.npc):null,target=isPresent(id,ctx.room)?id:null;
 const expression=record?(record.fraction===1?'smile':'thinking'):'neutral';
 return A.scene(ctx,[actor(S.me,target?390:500,expression,526),target?actor(target,590,'neutral',526):null].filter(Boolean));
}
let lastRefresh=0,lastHost=null,observed=null,visible=true,lastAction=null,active=null,locked=false,restoreFocus=null,background=[];
let overlay=null,drawer=null,body=null,heading=null,closeButton=null;
const motion=()=>typeof animationEnabled!=='function'||animationEnabled();
const observer=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
 visible=entries[0]?.isIntersecting??true;pauseScene()
},{threshold:0}):null;
function pauseScene(){
 const svg=$id('scene')?.querySelector('.le-env-art');
 if(svg){const paused=String(document.hidden||!$id('earth')?.classList.contains('on')||!visible||!!active||!motion());if(svg.dataset.paused!==paused)svg.dataset.paused=paused}
 if(overlay)overlay.dataset.motion=motion()?'on':'off';
}
function sceneShell(host){
 const shell=el('div','le-env-shell');shell.setAttribute('data-no-translate','');
 const header=el('div','le-env-heading');header.append(el('h2',''),el('span','le-env-live'));
 const frame=el('div','le-env-frame'),meta=el('div','le-env-meta'),roster=el('div','le-env-roster');
 const event=btn('le-env-event','',()=>{const i=pending()[0];if(i!==undefined)openEvent(i)});event.hidden=true;
 const result=btn('le-env-result','',()=>openLatest());result.hidden=true;
 shell.append(header,frame,meta,roster,event,result);host.replaceChildren(shell);
 host.dataset.renderer='illustrated-environment';host.dataset.leArtKey='';host.dataset.leRosterKey='';
 if(observer){observer.disconnect();observed=frame;visible=true;observer.observe(frame)}
 return shell
}
function recentEvent(){
 const d=S.eventScene;return d&&d.actor===S.me&&d.home===S.environment?.homeId&&EVENTS[d.event]?.[4]?.[d.choice]&&
  S.seen?.[d.event]!==undefined?d:null;
}
function recentAction(){
 const r=S.actionHistory?.at(-1);return r&&Date.now()-r.time<3600000?r:null;
}
function latest(){
 const ev=recentEvent(),r=recentAction();
 if(ev&&(!r||ev.start>=r.time))return {kind:'event',d:ev};
 if(r)return {kind:'action',r};
 return null
}
function refresh(force=false){
 const host=$id('scene');if(!host)return false;
 if(force!==true&&host===lastHost&&performance.now()-lastRefresh<800&&host.querySelector('.le-env-shell'))return false;
 lastHost=host;lastRefresh=performance.now();
 const room=environmentCurrentRoom(),ctx=context(room),shell=host.querySelector('.le-env-shell')||sceneShell(host);
 const frame=shell.querySelector('.le-env-frame'),key=JSON.stringify(ctx);
 let changed=false;
 if(host.dataset.leArtKey!==key){frame.innerHTML=A.scene(ctx);host.dataset.leArtKey=key;frame.dataset.artQuality=A.paintedRooms?.[room]?'illustrated':'placeholder';changed=true}
 set(shell.querySelector('h2'),t('Current Scene','当前场景'));
 set(shell.querySelector('.le-env-live'),t('LIVING ENVIRONMENT','动态环境'));
 set(shell.querySelector('.le-env-meta'),[roomName(room),tr(ctx.weather),tr(ctx.season),S.task?tr(S.task.label):tr('Daily life')].join(' · '));
 const ids=S.dead?[]:[S.me,...(typeof ambientPresentInRoom==='function'?ambientPresentInRoom(room):[])].filter((id,i,arr)=>S.people?.[id]&&!S.people[id].dead&&arr.indexOf(id)===i);
 const rk=JSON.stringify(ids.map(id=>[id,S.people[id].name,ageOf(id),S.people[id].look,S.people[id].job]));
 if(host.dataset.leRosterKey!==rk){
  const roster=shell.querySelector('.le-env-roster');roster.replaceChildren();
  for(const id of ids.slice(0,5)){
   const chip=el('span','le-env-person'),u=portrait(id);
   if(u){const im=el('img');im.src=u;im.alt='';chip.append(im)}
   chip.append(el('span','',S.people[id].name));roster.append(chip)
  }
  roster.hidden=!ids.length;host.dataset.leRosterKey=rk
 }
 const n=pending().length,event=shell.querySelector('.le-env-event');
 event.hidden=!n;if(n)set(event,t(`✦ ${n} event${n===1?'':'s'} · Open comic ›`,`✦ ${n} 个待处理事件 · 打开漫画 ›`));
 const l=latest(),result=shell.querySelector('.le-env-result');result.hidden=!l||S.dead;
 if(l)set(result,t('Read latest result ›','查看最近的结果漫画 ›'));
 if(active&&active.actor!==S.me)close();
 pauseScene();return changed
}
function decorateEvents(){
 const life=$id('life');if(!life)return;
 for(const b of life.querySelectorAll('button[data-e][data-c]')){
  const i=Number(b.dataset.e),card=b.closest('.card');
  if(!card||!EVENTS[i])continue;
  if(!card.querySelector('.le-comic-open')){
   const open=btn('btn secondary le-comic-open',t('Open event comic','打开事件漫画'),()=>openEvent(i));
   open.setAttribute('data-no-translate','');card.append(open)
  }
  b.classList.add('le-comic-original')
 }
}
function ensureOverlay(){
 if(overlay)return;
 overlay=el('div');overlay.id='le-comic-overlay';overlay.dataset.open='false';overlay.setAttribute('data-no-translate','');overlay.setAttribute('aria-hidden','true');
 const shade=el('div','le-comic-shade');shade.addEventListener('click',close);
 drawer=el('section','le-comic-drawer');drawer.setAttribute('role','dialog');drawer.setAttribute('aria-modal','true');drawer.setAttribute('aria-labelledby','le-comic-title');
 const header=el('header','le-comic-header'),titles=el('div');titles.append(el('div','le-comic-kicker','LIVING EARTH · COMIC'));
 heading=el('h2');heading.id='le-comic-title';titles.append(heading);
 closeButton=btn('le-comic-close','×',close);header.append(titles,closeButton);
 body=el('div','le-comic-body');drawer.append(header,body);overlay.append(shade,drawer);document.body.append(overlay)
}
function show(title,state){
 ensureOverlay();if(!active){restoreFocus=document.activeElement;background=[...document.querySelectorAll('body>main,body>nav')].map(n=>[n,n.inert]);for(const [n] of background)n.inert=true}
 active={...state,actor:S.me};set(heading,title);closeButton.setAttribute('aria-label',t('Close comic','关闭漫画'));
 overlay.dataset.open='true';overlay.setAttribute('aria-hidden','false');body.replaceChildren();body.scrollTop=0;closeButton.focus({preventScroll:true});pauseScene()
}
function close(){
 if(!active)return;
 active=null;locked=false;overlay.dataset.open='false';overlay.setAttribute('aria-hidden','true');
 for(const [n,was] of background)n.inert=was;background=[];
 if(restoreFocus?.isConnected)restoreFocus.focus({preventScroll:true});else $id('scene')?.querySelector('button:not([hidden])')?.focus({preventScroll:true});
 restoreFocus=null;pauseScene()
}
function figure(svg,caption,asset){
 const f=el('figure','le-comic-panel'),im=el('img');im.src=A.uri(svg);im.alt=caption;im.decoding='async';if(asset)im.dataset.asset=asset;
 f.append(im,el('figcaption','',caption));body.append(f)
}
function note(text){body.append(el('p','le-comic-note',text))}
function description(text){body.append(el('p','le-comic-description',text))}
function returnButton(){body.append(btn('le-comic-return',t('Return to daily life','返回日常生活'),close))}
function openEvent(i){
 if(!pending().includes(i))return false;
 const ev=EVENTS[i],ctx=context(environmentCurrentRoom()),pic=safe(()=>eventPicture(ev,ctx))||{svg:A.scene(ctx),asset:'shared-room',target:null};
 show(tr(ev[2]),{kind:'event',index:i,ctx});
 figure(pic.svg,t('01 · The event','01 · 事件场景'),pic.asset+':main');description(tr(ev[3]));
 const related=ev[4].some(c=>c[3]);
 if(related&&!pic.target)note(t('The related character is not in this room. The illustration shows your perspective.','相关人物目前不在这个房间，插画仅呈现你的视角。'));
 // Only show actual authored dialogue if supplied by the event asset registry.
 const dialogue=registry[ev[2]]?.main?.dialogue;
 if(dialogue)body.append(el('p','le-comic-dialogue',tr(dialogue)));
 const choices=el('div','le-comic-choices');choices.append(el('h3','',t('What will you do?','你想怎么做？')));
 ev[4].forEach((c,j)=>choices.append(btn('le-comic-choice',tr(c[0]),()=>choose(i,j))));
 body.append(choices,el('p','le-comic-error',''));return true
}
function choose(i,j){
 if(locked||active?.kind!=='event'||active.index!==i)return;
 locked=true;const error=body.querySelector('.le-comic-error'),buttons=[...body.querySelectorAll('.le-comic-choice')];buttons.forEach(b=>b.disabled=true);
 try{
  // This is the only call to the existing authoritative event transaction.
  const ok=settleEventChoice(i,j);
  if(ok){const d=S.eventScene;showEventResult(d,active?.ctx);return}
  set(error,typeof availabilityNotice==='string'&&availabilityNotice?tr(availabilityNotice):t('This choice could not be saved or is no longer available.','选择未能保存，或事件已不可用。'));
 }catch(e){set(error,t('Unable to display the result. Check the original event status.','无法显示结果，请查看原有事件状态。'));console.warn(e)}
 finally{locked=false;buttons.forEach(b=>b.disabled=!pending().includes(i))}
}
function showEventResult(d,previousCtx){
 const ev=d&&EVENTS[d.event],choice=ev?.[4]?.[d.choice];if(!ev||!choice){close();return}
 const ctx=previousCtx&&previousCtx.room===d.room?previousCtx:context(d.room,new Date(d.start));
 const pic=safe(()=>eventPicture(ev,ctx,choice,d))||{svg:A.scene(ctx),asset:'shared-room',target:null};
 show(tr(ev[2]),{kind:'event-result',index:d.event});
 figure(pic.svg,t('02 · Your choice','02 · 你的选择'),pic.asset+':'+choice[0]);
 description(tr(d.result||choice[5]));note(t('Choice: ','选择：')+tr(choice[0]));
 if(d.related&&!pic.target)note(t('The other character is not participating in this illustration.','相关人物未参与当前插画。'));
 returnButton()
}
function actionResultText(r){
 const parts=Object.entries(r.attrs||{}).map(([k,v])=>`${tr(k)} +${v}`);
 if(r.xp)parts.push(`${tr(r.skill)} +${r.xp} XP`);
 if(r.aff)parts.push(`${tr('Affinity')} ${r.aff>0?'+':''}${r.aff}`);
 if(r.trust)parts.push(`${tr('Trust')} ${r.trust>0?'+':''}${r.trust}`);
 if(r.mood)parts.push(`${tr('Mood')}: ${tr(r.mood)}`);
 if(r.points)parts.push(`${tr(r.category)} +${r.points}`);
 if(r.cells)parts.push(`${tr('Map cells explored')}: ${r.cells}`);
 if(r.response)parts.push(`${t('Response','回应')}: ${tr(r.response)}`);
 if(r.item)parts.push(`${t('Picked up','拾取')}: ${tr(r.item)}`);
 if(r.pet)parts.push(`${t('Bond','羁绊')}: ${r.pet} ${r.petBond??''}`);
 return parts.join(' · ')||tr('No growth earned.')
}
function showAction(task,record=null,ctx=context(environmentCurrentRoom())){
 const label=task?.label||record?.label;if(!label)return;
 show(tr(label),{kind:record?'action-result':'action',taskStart:task?.start,ctx});
 figure(safe(()=>actionPicture(ctx,task,record))||A.scene(ctx),record?t('02 · Result','02 · 行动结果'):t('01 · Daily action','01 · 日常行动'),'shared-room');
 if(record){description(`${tr(record.fraction===1?'Completed':'Stopped')} · ${Math.floor(record.fraction*100)}%`);note(actionResultText(record))}
 else{description(t('Your action has started. Time and progress continue while the comic is open.','行动已开始。打开漫画时，时间与行动进度仍会继续。'));note(t('You can close this panel at any time.','你可以随时关闭分镜。'))}
 returnButton()
}
function openLatest(){
 const l=latest();if(!l)return;
 if(l.kind==='event')showEventResult(l.d);
 else showAction(lastAction?.record===l.r?lastAction.task:null,l.r,lastAction?.record===l.r?lastAction.ctx:context(environmentCurrentRoom()))
}
document.addEventListener('keydown',e=>{
 if(!active)return;
 if(e.key==='Escape'){e.preventDefault();close()}
 if(e.key==='Tab'){
  const nodes=[...drawer.querySelectorAll('button:not(:disabled)')],first=nodes[0],last=nodes.at(-1);
  if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus()}
  else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus()}
 }
});
const originalRefresh=refreshCurrentScene,originalSceneNow=sceneNow,originalWorld=world_;
refreshCurrentScene=()=>{try{return refresh()}catch(e){console.warn('Environment fallback:',e);return originalRefresh()}};
sceneNow=()=>{try{if(!$id('scene'))return originalSceneNow();return refresh(true)}catch(e){console.warn('Environment fallback:',e);return originalSceneNow()}};
world_=()=>{const value=originalWorld();safe(decorateEvents);return value};
const originalBegin=beginDailyActionData;
beginDailyActionData=(a,afterMove=false)=>{
 const ok=originalBegin(a,afterMove);
 if(ok&&S.task&&S.task.type!=='move'&&!active&&!document.hidden&&(!afterMove||$id('earth')?.classList.contains('on')))safe(()=>showAction({...S.task}));
 return ok
};
const originalSettle=settleAction;
settleAction=stopped=>{
 const task=S.task,ctx=task?safe(()=>context(environmentCurrentRoom())):null;
 const ok=originalSettle(stopped);
 if(ok&&task&&task.type!=='move')safe(()=>{
  const record=S.actionHistory?.at(-1);if(!record||record.label!==task.label)return;
  lastAction={task:{...task},record,ctx:ctx||context(environmentCurrentRoom())};
  if(active?.kind==='action'&&active.taskStart===task.start)showAction(lastAction.task,record,lastAction.ctx);
  refresh(true)
 });
 return ok
};
document.addEventListener('visibilitychange',()=>{pauseScene();if(!document.hidden)safe(()=>refresh(true))});
document.querySelectorAll('nav button').forEach(b=>b.addEventListener('click',()=>{pauseScene();if(b.dataset.p==='earth')safe(()=>refresh(true))}));
window.LEComicNarrative=Object.freeze({version:'2.0.0',registry,openEvent,openLatest,close});
safe(()=>{refresh(true);decorateEvents()});
})();
