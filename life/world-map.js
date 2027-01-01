/* Living Earth — official 2D atlas.
 * Three independent layers: unchanged source PNG, opaque discovery fog,
 * and screen-space markers. Camera transforms never mutate game state.
 */
(()=>{
 'use strict';
 const A=WORLD_ATLAS,W=A.width,H=A.height,home=ATLAS_HOME;
 const vp=$('vp'),controls=$('atlas-controls'),regionHost=$('atlas-regions'),status=$('place');
 const zh=()=>document.documentElement.lang==='zh-CN';
 const tr=(en,cn)=>zh()?cn:en;
 const name=p=>zh()?(p.zh||p.name):p.name;
 const desc=p=>zh()?(p.descriptionZh||p.description||''):p.description||'';
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const levels=[{z:1,en:'World',cn:'世界概览'},{z:2.5,en:'Region',cn:'区域'},{z:4.5,en:'Place',cn:'地点'},{z:8.5,en:'Detail',cn:'近距离'}];
 const camera={zoom:4.5,x:0,y:0,size:0,scale:1,initialized:false};
 let ready=false,failed=false,frame=0,fogKey='',regionKey='',selection=null,markerHits=[],lastMarkerKey='',lastOwner=null,cachedMarkers=null;
 const pointers=new Map();let dragged=false;
 vp.innerHTML='<div class="atlas-stage"><img class="atlas-image" alt="" draggable="false"><canvas class="atlas-fog" aria-hidden="true"></canvas></div><canvas class="atlas-markers" aria-hidden="true"></canvas><div class="atlas-loading" data-no-translate></div>';
 vp.tabIndex=0;vp.setAttribute('role','region');vp.dataset.noTranslate='';
 controls.dataset.noTranslate='';regionHost.dataset.noTranslate='';status.dataset.noTranslate='';
 const stage=vp.querySelector('.atlas-stage'),img=vp.querySelector('img'),fog=vp.querySelector('.atlas-fog'),overlay=vp.querySelector('.atlas-markers'),loading=vp.querySelector('.atlas-loading');
 stage.style.width=W+'px';stage.style.height=H+'px';img.width=W;img.height=H;fog.width=W;fog.height=H;
 const fg=fog.getContext('2d'),mg=overlay.getContext('2d'),cloud=document.createElement('canvas');
 cloud.width=W;cloud.height=H;
 // Opaque, stationary cloud texture. Clearing discovered cells only changes
 // this canvas; the source PNG remains untouched and fully present below it.
 function buildCloud(){
  const g=cloud.getContext('2d');
  g.fillStyle='#b9ccd7';g.fillRect(0,0,W,H);
  let seed=71237;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  // Broad shadow bands and overlapping cloud lobes, rather than a flat mask.
  for(let i=0;i<145;i++){
   const x=rand()*W,y=rand()*H,r=45+rand()*105;
   const shadow=g.createRadialGradient(x,y+12,0,x,y+12,r*1.3);
   shadow.addColorStop(0,'#91aabb9c');shadow.addColorStop(1,'#91aabb00');
   g.fillStyle=shadow;g.fillRect(x-r*1.3,y-r*1.3+12,r*2.6,r*2.6);
   for(let j=0;j<4;j++){
    const px=x+(j-1.5)*r*.40,py=y+(rand()-.5)*r*.6,rr=r*(.38+rand()*.30);
    const grad=g.createRadialGradient(px-rr*.13,py-rr*.20,rr*.08,px,py,rr);
    grad.addColorStop(0,'#f6f8f4');grad.addColorStop(.52,'#e7eff1');grad.addColorStop(.82,'#d0dfe6c9');grad.addColorStop(1,'#d0dfe600');
    g.fillStyle=grad;g.fillRect(px-rr,py-rr,rr*2,rr*2)
   }
  }
 }
 buildCloud();
 function refreshFog(){
  const cells=atlasValidCells(S.explored),key=cells.slice().sort((a,b)=>a-b).join(',');
  if(key===fogKey)return false;
  fogKey=key;fg.globalCompositeOperation='source-over';fg.clearRect(0,0,W,H);fg.drawImage(cloud,0,0);
  for(const i of cells){
   const x=i%A.cols,y=Math.floor(i/A.cols),x0=Math.ceil(x*W/A.cols),x1=Math.ceil((x+1)*W/A.cols),y0=Math.ceil(y*H/A.rows),y1=Math.ceil((y+1)*H/A.rows);
   fg.clearRect(x0,y0,x1-x0,y1-y0)
  }
  vp.dataset.explored=String(cells.length);return true
 }
 function size(){
  const n=vp.clientWidth;if(!n)return false;
  if(n!==camera.size){
   const old=camera.size,oldScale=camera.scale;
   const anchor=camera.initialized&&old?[(old/2-camera.x)/oldScale,(old/2-camera.y)/oldScale]:[home.x,home.y];
   camera.size=n;camera.scale=n/W*camera.zoom;camera.x=n/2-anchor[0]*camera.scale;camera.y=n/2-anchor[1]*camera.scale;camera.initialized=true;
   const dpr=Math.min(3,window.devicePixelRatio||1);
   overlay.width=Math.round(n*dpr);overlay.height=Math.round(n*dpr);mg.setTransform(overlay.width/n,0,0,overlay.height/n,0,0)
  }return true
 }
 function constrain(){
  const n=camera.size,w=W*camera.scale,h=H*camera.scale;
  camera.x=w<=n?(n-w)/2:clamp(camera.x,n-w,0);
  camera.y=h<=n?(n-h)/2:clamp(camera.y,n-h,0)
 }
 function screen(x,y){return [camera.x+x*camera.scale,camera.y+y*camera.scale]}
 function source(x,y){return [(x-camera.x)/camera.scale,(y-camera.y)/camera.scale]}
 function protectedAt(x,y,r=0){
  return A.protectedAreas.some(p=>{
   const a=screen(p.x0,p.y0),b=screen(p.x1,p.y1);
   return x+r>=a[0]&&x-r<=b[0]&&y+r>=a[1]&&y-r<=b[1]
  })
 }
 function localNPCs(){
  if(typeof ambientNPCState!=='function'||typeof envRoom!=='function')return [];
  const result=[];
  for(const id of Object.keys(S.known||{})){
   const p=S.people?.[id];if(!p||p.dead||id===S.me||(typeof alive==='function'&&!alive(id)))continue;
   const state=ambientNPCState(id),loc=state.location;
   // The current game has room-level and local-village schedules, not global
   // NPC coordinates. Aggregate those actual local states at the village.
   if(!envRoom(loc)&&!['outside:village','outside:market','outside:field','outside:workshop','outside:school'].includes(loc))continue;
   result.push({id,name:p.name,location:loc,activity:state.activity,movingTo:state.movingTo||null})
  }return result
 }
 function activeEvent(){
  if(typeof sceneDescriptorActive==='function'&&sceneDescriptorActive(S.eventScene))return S.eventScene;
  return null
 }
 function markers(){
  const list=[],npc=localNPCs(),event=activeEvent(),task=S.task;
  if(atlasKnown(S,home.x,home.y)){
   list.push({...home,id:'player',type:'player',name:S.dead?'Last location':'Your location',zh:S.dead?'最后所在位置':'玩家当前位置'});
   if(npc.length)list.push({...home,id:'local-npcs',type:'npc',name:'Known local NPCs',zh:'已认识的本地 NPC',npc,offset:[-15,17]});
   if(task&&!S.dead)list.push({...home,id:'active-task',type:'quest',name:'Current action',zh:'当前行动',task,offset:[17,17]});
   if(event)list.push({...home,id:'active-event',type:'event',name:'Current event',zh:'当前事件',event,offset:[0,-19]})
  }
  for(const p of A.places)if(p.marker&&p.id!==A.home&&atlasKnown(S,p.x,p.y))list.push(p);
  // Explicitly geolocated future territory, quest, city and event records only.
  // Empty by default; never infer race ownership or invent coordinates.
  for(const p of [...A.territories,...A.quests,...(Array.isArray(S.worldMapMarkers)?S.worldMapMarkers:[])]){
   if(!p||typeof p.id!=='string'||typeof p.name!=='string'||!['territory','quest','event','city','village','npc','landmark'].includes(p.type)||!atlasKnown(S,p.x,p.y))continue;
   list.push(p)
  }return list
 }
 const colors={player:'#f1bf61',npc:'#80b6c9',quest:'#f0d095',event:'#e6a2a3',city:'#fff0cc',village:'#d1e1b3',landmark:'#e5e5e0',territory:'#bba8db'};
 function drawMarker(p,x,y,r){
  mg.save();mg.lineWidth=1.6;mg.strokeStyle='#30463d';mg.fillStyle=colors[p.type]||'#e5e5e0';
  mg.beginPath();
  if(p.type==='city'||p.type==='quest'||p.type==='event'){
   mg.moveTo(x,y-r);mg.lineTo(x+r,y);mg.lineTo(x,y+r);mg.lineTo(x-r,y);mg.closePath()
  }else if(p.type==='village'||p.type==='territory'){mg.rect(x-r,y-r,r*2,r*2)}
  else mg.arc(x,y,r,0,Math.PI*2);
  mg.fill();mg.stroke();
  if(p.type==='player'){
   mg.beginPath();mg.strokeStyle='#fff8df';mg.lineWidth=2;mg.arc(x,y,r+2,0,Math.PI*2);mg.stroke();
   mg.fillStyle='#30463d';mg.beginPath();mg.arc(x,y,2,0,Math.PI*2);mg.fill()
  }else if(p.type==='npc'){
   mg.fillStyle='#243b3c';mg.font='bold 9px sans-serif';mg.textAlign='center';mg.textBaseline='middle';mg.fillText(String(Math.min(99,p.npc?.length||1)),x,y+.5)
  }else if(p.type==='event'){
   mg.fillStyle='#563c40';mg.font='bold 9px sans-serif';mg.textAlign='center';mg.textBaseline='middle';mg.fillText('!',x,y+.5)
  }mg.restore()
 }
 function drawMarkers(){
  const n=camera.size;mg.clearRect(0,0,n,n);markerHits=[];
  if(!ready)return;
  const list=cachedMarkers||markers(),used=[];
  for(const p of list){
   const [sx,sy]=screen(p.x,p.y),x=sx+(p.offset?.[0]||0),y=sy+(p.offset?.[1]||0),r=p.type==='player'?6:p.type==='npc'?8:['quest','event'].includes(p.type)?7:4.5;
   if(x<r+1||y<r+1||x>n-r-1||y>n-r-1||protectedAt(x,y,r+3))continue;
   if(used.some(q=>Math.hypot(x-q.x,y-q.y)<r+q.r+3))continue;
   drawMarker(p,x,y,r);used.push({x,y,r});markerHits.push({p,x,y,r:Math.max(11,r+4)})
  }
  vp.dataset.markers=String(markerHits.length)
 }
 function renderFrame(){
  frame=0;if(!size())return;constrain();
  stage.style.transform=`translate3d(${camera.x}px,${camera.y}px,0) scale(${camera.scale})`;
  stage.classList.toggle('atlas-enlarged',camera.scale>=1);
  drawMarkers();updateLevel();
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(renderFrame)}
 function setZoom(z,px=camera.size/2,py=camera.size/2,fromX=px,fromY=py){
  if(!size())return;
  const [x,y]=source(fromX,fromY);camera.zoom=clamp(z,1,levels.at(-1).z);camera.scale=camera.size/W*camera.zoom;
  camera.x=px-x*camera.scale;camera.y=py-y*camera.scale;constrain();schedule()
 }
 function focus(x,y,z=camera.zoom){
  if(!size())return;camera.zoom=clamp(z,1,levels.at(-1).z);camera.scale=camera.size/W*camera.zoom;
  camera.x=camera.size/2-x*camera.scale;camera.y=camera.size/2-y*camera.scale;constrain();schedule()
 }
 function center(){selection=null;focus(home.x,home.y,4.5);showStatus()}
 function setLevel(i){
  const z=levels[i]?.z;if(!z)return;
  if(i===0)focus(W/2,H/2,z);else setZoom(z)
 }
 function updateLevel(){
  const nearest=levels.reduce((a,b)=>Math.abs(Math.log(b.z/camera.zoom))<Math.abs(Math.log(a.z/camera.zoom))?b:a);
  controls.querySelectorAll('[data-atlas-level]').forEach(b=>b.setAttribute('aria-pressed',String(levels[+b.dataset.atlasLevel]===nearest)));
  vp.dataset.zoom=camera.zoom.toFixed(3)
 }
 function buildControls(){
  controls.innerHTML='<div class="atlas-levels">'+levels.map((l,i)=>`<button type="button" data-atlas-level="${i}" aria-pressed="false">${tr(l.en,l.cn)}</button>`).join('')+'</div><button type="button" class="atlas-home" data-atlas-home>'+tr('My location','我的位置')+'</button>';
  updateLevel();vp.setAttribute('aria-label',tr('World map. Drag, pinch, scroll or use arrow keys.','世界地图。拖动、双指缩放、滚轮或方向键操作。'));
  loading.textContent=failed?tr('Map image could not load.','地图图片加载失败。'):tr('Loading world atlas…','正在加载世界地图…')
 }
 function updateRegions(){
  const groups=atlasDiscoveredRegions(S),cells=atlasValidCells(S.explored),key=[zh(),cells.length,...groups.keys()].join('|');
  if(regionKey===key)return;regionKey=key;
  const open=regionHost.querySelector('details')?.open||false;
  regionHost.innerHTML=`<details${open?' open':''}><summary>${tr('Discovered regions','已发现区域')} ${groups.size}/${A.regions.length} <span>${tr('Explored','探索进度')} ${Math.round(cells.length/(A.cols*A.rows)*100)}%</span></summary><div class="atlas-region-list"></div><small class="atlas-legend">${tr('Gold: you · Blue: known local NPCs · Diamond: city, action or event · Square: village','金色：玩家 · 蓝色：已认识的本地 NPC · 菱形：城市、行动或事件 · 方形：村庄')}</small></details>`;
  const list=regionHost.querySelector('.atlas-region-list');
  for(const r of A.regions){
   const b=document.createElement('button');b.type='button';b.disabled=!groups.has(r.id);b.dataset.atlasRegion=r.id;
   b.textContent=groups.has(r.id)?name(r):tr('Unexplored region','未探索区域');list.append(b)
  }
 }
 function showStatus(){
  if(!selection){status.textContent=tr('Drag, pinch or scroll the map. Tap a discovered place.','拖动、双指缩放或滚轮查看地图。点击已探索地点。');return}
  if(selection.kind==='unknown'){status.textContent=tr('Unexplored area.','未探索区域。');return}
  if(selection.kind==='empty'){status.textContent=tr('Nothing noted here.','此处暂无地点记录。');return}
  if(selection.kind==='region'){
   const r=A.regions.find(r=>r.id===selection.id);if(!r)return;
   const groups=atlasDiscoveredRegions(S);if(!groups.has(r.id)){selection={kind:'unknown'};return showStatus()}
   const names=A.places.filter(p=>p.region===r.id&&atlasKnown(S,p.x,p.y)).map(name);
   status.textContent=name(r)+' · '+(zh()?r.terrainZh:r.terrain)+(names.length?' · '+tr('Known places: ','已知地点：')+names.join(' / '):'');return
  }
  const p=markers().find(p=>p.id===selection.id)||A.places.find(p=>p.id===selection.id);
  if(!p||!atlasKnown(S,p.x,p.y)){selection=null;return showStatus()}
  if(p.id==='player'){
   const room=typeof environmentActionRoomName==='function'?environmentActionRoomName():'Home village';
   status.textContent=name(p)+' · '+name(home)+' · '+(typeof translate==='function'?translate(room):room);return
  }
  if(p.id==='local-npcs'){
   const lines=p.npc.map(n=>typeof ambientNPCStateText==='function'?ambientNPCStateText(n.id):n.name);
   status.textContent=name(p)+' ('+p.npc.length+') · '+tr('Village-level location; exact map coordinates unavailable. ','村庄级位置，暂无精确世界坐标。')+lines.map(s=>typeof translate==='function'?translate(s):s).join(' / ');return
  }
  if(p.id==='active-task'){status.textContent=name(p)+' · '+(typeof translate==='function'?translate(p.task.label):p.task.label)+' · '+name(home);return}
  if(p.id==='active-event'){status.textContent=name(p)+' · '+(typeof translate==='function'?translate(p.event.title):p.event.title)+' · '+name(home);return}
  status.textContent=name(p)+(desc(p)?' · '+desc(p):'')
 }
 function tap(x,y){
  const hit=markerHits.slice().reverse().find(h=>Math.hypot(x-h.x,y-h.y)<=h.r);
  if(hit){selection={kind:'place',id:hit.p.id};showStatus();return}
  const [sx,sy]=source(x,y);
  if(atlasCell(sx,sy)<0){selection={kind:'empty'};showStatus();return}
  if(!atlasKnown(S,sx,sy)){selection={kind:'unknown'};showStatus();return}
  const tree=A.places.find(p=>p.id==='world_tree'),p=A.protectedAreas[0];
  if(sx>=p.x0&&sx<=p.x1&&sy>=p.y0&&sy<=p.y1&&atlasKnown(S,tree.x,tree.y)){selection={kind:'place',id:tree.id};showStatus();return}
  const r=atlasRegionAt(sx,sy);selection=r?{kind:'region',id:r.id}:{kind:'empty'};showStatus()
 }
 const at=e=>{const r=vp.getBoundingClientRect();return [e.clientX-r.left-vp.clientLeft,e.clientY-r.top-vp.clientTop]};
 vp.addEventListener('pointerdown',e=>{
  if(e.pointerType==='mouse'&&e.button!==0)return;
  if(!pointers.size)dragged=false;else dragged=true;
  const p=at(e);pointers.set(e.pointerId,{p,start:p});try{vp.setPointerCapture(e.pointerId)}catch(_){}
 });
 vp.addEventListener('pointermove',e=>{
  const old=pointers.get(e.pointerId);if(!old)return;const n=at(e),p=old.p;
  if(Math.hypot(n[0]-old.start[0],n[1]-old.start[1])>6)dragged=true;
  if(pointers.size===1){camera.x+=n[0]-p[0];camera.y+=n[1]-p[1];constrain();schedule()}
  else{
   const other=[...pointers].find(([id])=>id!==e.pointerId)?.[1].p;
   if(other){const d0=Math.hypot(p[0]-other[0],p[1]-other[1]),d1=Math.hypot(n[0]-other[0],n[1]-other[1]);
    if(d0>3&&d1>3)setZoom(camera.zoom*d1/d0,(n[0]+other[0])/2,(n[1]+other[1])/2,(p[0]+other[0])/2,(p[1]+other[1])/2);
    dragged=true
   }
  }old.p=n
 });
 function endPointer(e,cancel=false){
  if(!pointers.has(e.pointerId))return;const single=pointers.size===1;pointers.delete(e.pointerId);
  if(!cancel&&single&&!dragged){if(frame){cancelAnimationFrame(frame);renderFrame()}tap(...at(e))}
 }
 vp.addEventListener('pointerup',e=>endPointer(e));vp.addEventListener('pointercancel',e=>endPointer(e,true));vp.addEventListener('lostpointercapture',e=>endPointer(e,true));
 vp.addEventListener('wheel',e=>{e.preventDefault();setZoom(camera.zoom*Math.exp(clamp(-e.deltaY*.0018,-.35,.35)),...at(e))},{passive:false});
 vp.addEventListener('keydown',e=>{
  const step=40;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-','Home','0'].includes(e.key))e.preventDefault();else return;
  if(e.key==='Home')center();else if(e.key==='0')setLevel(0);else if(['+','='].includes(e.key))setZoom(camera.zoom*1.25);else if(e.key==='-')setZoom(camera.zoom/1.25);
  else{camera.x+=e.key==='ArrowLeft'?step:e.key==='ArrowRight'?-step:0;camera.y+=e.key==='ArrowUp'?step:e.key==='ArrowDown'?-step:0;constrain();schedule()}
 });
 controls.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.hasAttribute('data-atlas-home'))center();else if(b.dataset.atlasLevel!==undefined)setLevel(+b.dataset.atlasLevel)});
 regionHost.addEventListener('click',e=>{
  const id=e.target.closest('[data-atlas-region]')?.dataset.atlasRegion;if(!id)return;
  const cells=atlasDiscoveredRegions(S).get(id);if(!cells?.length)return;
  const coords=cells.map(atlasCellCenter),avg=[coords.reduce((s,p)=>s+p[0],0)/coords.length,coords.reduce((s,p)=>s+p[1],0)/coords.length];
  const near=coords.sort((a,b)=>Math.hypot(a[0]-avg[0],a[1]-avg[1])-Math.hypot(b[0]-avg[0],b[1]-avg[1]))[0];
  focus(...near,2.5);selection={kind:'region',id};showStatus()
 });
 function compose(){
  if(lastOwner!==S.me){lastOwner=S.me;selection=null}
  refreshFog();cachedMarkers=markers();updateRegions();showStatus();schedule()
 }
 function draw(){if(size()){cachedMarkers=markers();schedule()}}
 function refresh(){
  if(document.hidden||!$('earth').classList.contains('on'))return;
  const changed=refreshFog();if(changed)updateRegions();
  const next=markers(),key=JSON.stringify([S.me,S.dead,typeof environmentCurrentRoom==='function'?environmentCurrentRoom():null,next.map(p=>[p.id,p.type,p.x,p.y,p.name,p.npc,p.task?.label,p.event?.start])]);
  if(changed||key!==lastMarkerKey){lastMarkerKey=key;cachedMarkers=next;showStatus();schedule()}
 }
 window.LEWorldMap={compose,draw,center,focus,setLevel,camera,source,screen,markers,refreshFog,refresh};
 buildControls();compose();center();
 img.onload=()=>{
  if(img.naturalWidth!==W||img.naturalHeight!==H){img.onerror();return}
  ready=true;vp.dataset.atlasReady='true';stage.style.visibility='visible';loading.hidden=true;schedule()
 };
 img.onerror=()=>{failed=true;ready=false;vp.dataset.atlasReady='false';stage.style.visibility='hidden';loading.hidden=false;buildControls()};
 img.src=A.image+'?v='+A.version;
 if(typeof ResizeObserver==='function')new ResizeObserver(draw).observe(vp);
 new MutationObserver(()=>{regionKey='';buildControls();updateRegions();showStatus();schedule()}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 setInterval(refresh,1000);document.addEventListener('visibilitychange',()=>{if(!document.hidden){compose();draw()}});
})();
