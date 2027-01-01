/* Living Earth — official 2D atlas.
 * Source PNG and discovery fog share one atlas-coordinate stage and camera.
 * Markers stay in screen space. Cover-fit bounds never expose image edges.
 * Camera transforms never mutate game state.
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
 // Zoom 1 is cover-fit, not contain-fit. Other presets preserve the old
 // square-window magnifications as closely as possible.
 const levels=[{z:1,en:'World',cn:'世界概览'},{z:2.5*H/W,en:'Region',cn:'区域'},{z:4.5*H/W,en:'Place',cn:'地点'},{z:8.5*H/W,en:'Detail',cn:'近距离'}];
 const camera={zoom:levels[2].z,x:0,y:0,width:0,height:0,baseScale:1,scale:1,bleed:2,initialized:false};
 let ready=false,failed=false,frame=0,fogKey=null,regionKey='',selection=null,markerHits=[],lastMarkerKey='',lastOwner=null,cachedMarkers=null;
 const pointers=new Map();let dragged=false;
 vp.innerHTML='<div class="atlas-stage"><img class="atlas-image" alt="" draggable="false"><canvas class="atlas-fog" aria-hidden="true"></canvas></div><canvas class="atlas-markers" aria-hidden="true"></canvas><div class="atlas-loading" data-no-translate></div>';
 vp.tabIndex=0;vp.setAttribute('role','region');vp.dataset.noTranslate='';
 controls.dataset.noTranslate='';regionHost.dataset.noTranslate='';status.dataset.noTranslate='';
 const stage=vp.querySelector('.atlas-stage'),img=vp.querySelector('img'),fog=vp.querySelector('.atlas-fog'),overlay=vp.querySelector('.atlas-markers'),loading=vp.querySelector('.atlas-loading');
 stage.style.width=W+'px';stage.style.height=H+'px';img.width=W;img.height=H;fog.width=W;fog.height=H;
 const fg=fog.getContext('2d'),mg=overlay.getContext('2d'),cloud=document.createElement('canvas');
 cloud.width=W;cloud.height=H;
 // A deterministic cloud sea, painted in the ORIGINAL atlas coordinates.
 // The cell grid is roughly 45 x 50 source pixels. Cloud lobes are smaller
 // than one cell, with soft low-contrast shadows and overlapping highlights.
 // Both fog and map inherit exactly the same stage transform; never repaint
 // fog at screen resolution or rescale its texture when the camera moves.
 function buildCloud(){
  const g=cloud.getContext('2d');
  g.fillStyle='#e1eaf0';g.fillRect(0,0,W,H);
  let seed=71237;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  const cell=Math.min(W/A.cols,H/A.rows),step=cell*.34;
  function stamp(stops,dx,dy){
   const c=document.createElement('canvas');c.width=c.height=64;
   const ctx=c.getContext('2d'),grad=ctx.createRadialGradient(32+dx,32+dy,1,32,32,31);
   for(const [offset,color] of stops)grad.addColorStop(offset,color);
   ctx.fillStyle=grad;ctx.fillRect(0,0,64,64);return c
  }
  const shade=stamp([[0,'#b0c7d480'],[.55,'#bed1db66'],[1,'#bed1db00']],0,2);
  const shadow=stamp([[0,'#b5cbd588'],[.48,'#c5d6de66'],[1,'#c5d6de00']],0,2);
  const white=stamp([[0,'#fcfdfb'],[.38,'#f7faf9f5'],[.72,'#e9f0f3b0'],[1,'#e9f0f300']],-5,-6);
  const puff=(s,x,y,r)=>g.drawImage(s,x-r,y-r,r*2,r*2);
  // Broad low-contrast depth variation, without large isolated cloud shapes.
  for(let y=-cell;y<H+cell;y+=cell*1.15)for(let x=-cell;x<W+cell;x+=cell*1.15){
   const r=cell*(.85+rand()*.6);
   puff(shade,x+(rand()-.5)*cell,y+(rand()-.5)*cell,r)
  }
  // Smaller, overlapping lobes with jittered centers and irregular spacing.
  // Stamp dimensions are atlas pixels; all layers are fully opaque together.
  for(let row=-1,y=-step;y<H+step;y+=step,row++){
   for(let x=-step;x<W+step;x+=step){
    const cx=x+(row%2)*step*.5+(rand()-.5)*step*.9,cy=y+(rand()-.5)*step*.95;
    const r=cell*(.14+rand()*.15);
    puff(shadow,cx,cy+r*.25,r*1.45);
    for(let j=0;j<3;j++){
     const px=cx+(j-1)*r*.57,py=cy+(rand()-.5)*r*.78,rr=r*(.72+rand()*.42);
     puff(white,px,py,rr)
    }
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
  const w=vp.clientWidth,h=vp.clientHeight;if(!w||!h)return false;
  if(w!==camera.width||h!==camera.height){
   const anchor=camera.initialized?[(camera.width/2-camera.x)/camera.scale,(camera.height/2-camera.y)/camera.scale]:[home.x,home.y];
   camera.width=w;camera.height=h;
   // A small overscan hides the original PNG edges even at maximum pan.
   // One uniform scale covers BOTH dimensions, including rectangular windows.
   camera.bleed=Math.max(2,Math.min(w,h)*.008);
   camera.baseScale=Math.max((w+2*camera.bleed)/W,(h+2*camera.bleed)/H);
   camera.scale=camera.baseScale*camera.zoom;
   camera.x=w/2-anchor[0]*camera.scale;camera.y=h/2-anchor[1]*camera.scale;camera.initialized=true;
   const dpr=Math.min(3,window.devicePixelRatio||1);
   overlay.width=Math.round(w*dpr);overlay.height=Math.round(h*dpr);mg.setTransform(overlay.width/w,0,0,overlay.height/h,0,0);
   constrain()
  }return true
 }
 function constrain(){
  const w=W*camera.scale,h=H*camera.scale,b=camera.bleed;
  camera.x=clamp(camera.x,Math.min(-b,camera.width+b-w),-b);
  camera.y=clamp(camera.y,Math.min(-b,camera.height+b-h),-b)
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
  const w=camera.width,h=camera.height;mg.clearRect(0,0,w,h);markerHits=[];
  if(!ready)return;
  const list=cachedMarkers||markers(),used=[];
  for(const p of list){
   const [sx,sy]=screen(p.x,p.y),x=sx+(p.offset?.[0]||0),y=sy+(p.offset?.[1]||0),r=p.type==='player'?6:p.type==='npc'?8:['quest','event'].includes(p.type)?7:4.5;
   if(x<r+1||y<r+1||x>w-r-1||y>h-r-1||protectedAt(x,y,r+3))continue;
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
 function setZoom(z,px,py,fromX,fromY){
  if(!size())return;
  px=px??camera.width/2;py=py??camera.height/2;
  fromX=fromX??px;fromY=fromY??py;
  const [x,y]=source(fromX,fromY);camera.zoom=clamp(z,1,levels.at(-1).z);camera.scale=camera.baseScale*camera.zoom;
  camera.x=px-x*camera.scale;camera.y=py-y*camera.scale;constrain();schedule()
 }
 function focus(x,y,z=camera.zoom){
  if(!size())return;camera.zoom=clamp(z,1,levels.at(-1).z);camera.scale=camera.baseScale*camera.zoom;
  camera.x=camera.width/2-x*camera.scale;camera.y=camera.height/2-y*camera.scale;constrain();schedule()
 }
 function center(){selection=null;focus(home.x,home.y,levels[2].z);showStatus()}
 function setLevel(i){
  const z=levels[i]?.z;if(!z)return;
  setZoom(z)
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
  focus(...near,levels[1].z);selection={kind:'region',id};showStatus()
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
