/* Living Earth — palette-preserving raster sprites, articulated poses and shared scene director.
 * Scene: a quiet household, warm daylight / cool night, small lived-in details.
 * Layers: cached room, slow light & fabric, floor shadows, far limbs, torso, face, near limbs,
 * hand-held props, actual pet. Every contact uses the same joint coordinates.
 * This module never writes the game save or changes a person's location, age or rewards.
 */
const PX_W=160,PX_H=96,PX_GROUND=86;
const PX_DIMS=[[7,3,3,4,3],[10,6,5,5,5],[12,7,7,6,6],[13,8,7,7,6],[13,8,7,7,6],[12,7,7,6,6]];
const pxClamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),pxMix=(a,b,t)=>a+(b-a)*t;
const pxEase=t=>{t=pxClamp(t);return t*t*(3-2*t)};
const pxRange=(p,a,b)=>pxEase((p-a)/(b-a));
const pxPoint=(x,y)=>({x,y}),pxAdd=(a,b)=>pxPoint(a.x+b.x,a.y+b.y);
const pxPaletteCache=new Map(),pxRasterCache=new Map(),pxRoomCache=new Map();
const pxBaseColors={O:'#463b40',W:'#fff4de',m:'#a35b54',F:'#987050',f:'#c5a17a',G:'#f2d7a1',g:'#b8a88e',T:'#d28a48',t:'#a9673c',K:'#788d91',k:'#4d666b',V:'#9dcbd2',v:'#6599a9',A:'#79978b',a:'#4e716b',N:'#b7c5a3',n:'#68875f',B:'#d5a094'};
function pxRGB(hex){const s=(hex||'#8d7565').replace('#','');return [parseInt(s.slice(0,2),16),parseInt(s.slice(2,4),16),parseInt(s.slice(4,6),16)]}
function pxTint(hex,other,t){const a=pxRGB(hex),b=pxRGB(other);return '#'+a.map((v,i)=>Math.round(pxMix(v,b[i],t)).toString(16).padStart(2,'0')).join('')}
function pxPalette(id,L,st){
 const hair=st===5?'#c9ccd1':st===4?'#8d857f':L.hair||'#6e4326',skin=L.skin||'#e8b48a',cloth=L.cloth||'#3e7c72',eye=L.eye||'#4a2c1a';
 const key=[hair,skin,cloth,eye].join('|');if(pxPaletteCache.has(key))return pxPaletteCache.get(key);
 const p={...pxBaseColors,S:skin,s:pxTint(skin,'#895d55',.30),H:pxTint(skin,'#fff2d5',.33),B:pxTint(skin,'#c56f65',.5),R:hair,r:pxTint(hair,'#463b40',.28),h:pxTint(hair,'#e7c39a',.23),C:cloth,c:pxTint(cloth,'#443b42',.31),L:pxTint(cloth,'#fff0cf',.28),P:pxTint(cloth,'#343f49',.58),p:pxTint(cloth,'#34313b',.72),D:'#635047',d:'#403c40',E:eye};
 const out={key,colors:Object.fromEntries(Object.entries(p).map(([k,v])=>[k,pxRGB(v)]))};if(pxPaletteCache.size>=128)pxPaletteCache.delete(pxPaletteCache.keys().next().value);pxPaletteCache.set(key,out);return out
}
const pxPropPalette={key:'props',colors:Object.fromEntries(Object.entries(pxBaseColors).map(([k,v])=>[k,pxRGB(v)]))};
// Rasterize rotated sprites once, using nearest-neighbour sampling at integer pixel coordinates.
// No fractional canvas transforms or vector outlines are used for the characters.
function pxRaster(name,pal,angle=0,flip=false){
 const src=PIXEL_SPRITES[name];if(!src)return null;
 const step=((Math.round(angle*180/Math.PI/10)%36)+36)%36,key=name+'|'+pal.key+'|'+step+'|'+(+flip);
 let out=pxRasterCache.get(key);if(out)return out;
 const rad=step*Math.PI/18,cs=Math.cos(rad),sn=Math.sin(rad),[ox,oy]=src.p;
 const corners=[[0,0],[src.w,0],[0,src.h],[src.w,src.h]].map(([x,y])=>{x=(x-ox)*(flip?-1:1);y-=oy;return [x*cs-y*sn,x*sn+y*cs]});
 const x0=Math.floor(Math.min(...corners.map(p=>p[0])))-1,y0=Math.floor(Math.min(...corners.map(p=>p[1])))-1;
 const w=Math.ceil(Math.max(...corners.map(p=>p[0])))-x0+1,h=Math.ceil(Math.max(...corners.map(p=>p[1])))-y0+1;
 const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),data=g.createImageData(w,h);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const rx=x+x0+.5,ry=y+y0+.5,sx=Math.floor((rx*cs+ry*sn)*(flip?-1:1)+ox),sy=Math.floor(-rx*sn+ry*cs+oy);
  if(sx<0||sy<0||sx>=src.w||sy>=src.h)continue;
  const color=pal.colors[src.rows[sy][sx]];if(!color)continue;
  const i=(y*w+x)*4;data.data[i]=color[0];data.data[i+1]=color[1];data.data[i+2]=color[2];data.data[i+3]=255
 }
 g.putImageData(data,0,0);out={c,x:x0,y:y0};
 if(pxRasterCache.size>=1400)pxRasterCache.delete(pxRasterCache.keys().next().value);
 pxRasterCache.set(key,out);return out
}
function pxBlit(g,name,pal,p,angle=0,flip=false){const r=pxRaster(name,pal,angle,flip);if(r)g.drawImage(r.c,Math.round(p.x)+r.x,Math.round(p.y)+r.y)}
function pxStage(a){return a<3?0:a<12?1:a<18?2:a<45?3:a<65?4:5}
function pxPose(st){
 return {h:st===0?.40:.96,lean:st===5?.12:0,head:0,feet:st===0?[[.50,0],[.78,0]]:[[-.17,0],[.18,0]],
  hands:st===0?[[.15,.72],[.44,.68]]:[[.02,.93],[.05,.93]],face:'calm',gaze:0,prop:null,open:0,turn:0}
}
function pxBlend(a,b,t){
 t=pxClamp(t);const o={...a,...(t>=.5?b:{})};
 for(const k of ['h','lean','head','gaze','open','turn','breath'])o[k]=pxMix(a[k]||0,b[k]||0,t);
 for(const k of ['feet','hands'])o[k]=a[k].map((p,i)=>p.map((v,j)=>pxMix(v,b[k][i][j],t)));
 return o
}
function pxKeyframes(keys,p){
 if(p<=keys[0][0])return keys[0][1];
 for(let i=1;i<keys.length;i++)if(p<=keys[i][0])return pxBlend(keys[i-1][1],keys[i][1],pxRange(p,keys[i-1][0],keys[i][0]));
 return keys.at(-1)[1]
}
function pxWalk(st,t,run=false){
 const base=pxPose(st),cycle=t*(run?2.1:1.35)*(st===5?.72:1),stride=st===0?.32:run?.62:.48;
 const foot=k=>{const q=(cycle+k)%1;return q<.58?[pxMix(stride,-stride,q/.58),0]:[pxMix(-stride,stride,(q-.58)/.42),Math.sin((q-.58)/.42*Math.PI)*(run?.40:.27)]};
 const sw=Math.cos(cycle*2*Math.PI);
 return {...base,h:st===0?.77:.88+.035*Math.cos(cycle*4*Math.PI),lean:run?.24:.10,head:-.07,feet:[foot(.5),foot(0)],hands:[[.43*sw,.72],[-.43*sw,.72]],gaze:1}
}
function pxRest(st,t){
 return {...pxPose(st),h:.38,lean:-1.24,head:-.10,feet:[[.72,0],[.95,0]],hands:[[.18,.75],[.42,.72]],face:'sleep',prop:'mat'}
}
function pxLoop(kind,st,t,act){
 const base=pxPose(st),s=Math.sin(t*2*Math.PI),slow=Math.sin(t*1.6),breath=Math.sin(t*2.0),q={...base,head:.09*breath,h:base.h+.022*breath,breath};
 switch(kind){
 case 'idle-baby':return {...q,h:.40+.025*breath,head:.10*slow,hands:[[.12+.13*s,.65],[.35-.13*s,.70]],feet:[[.52,.08*Math.max(0,s)],[.78,.08*Math.max(0,-s)]],face:Math.sin(t*.6)>.86?'smile':'calm',gaze:Math.sin(t*.8)};
 case 'idle-child':return {...q,head:.08*slow,hands:[[.06,.9],[.14+.10*s,.85]],gaze:Math.sin(t*.7)};
 case 'idle-worried':return {...q,lean:.13,head:.12,hands:[[.24,.68],[.38,.66]],face:'worried'};
 case 'idle-elder':return {...q,lean:.14,head:-.04,gaze:Math.sin(t*.5)};
 case 'cry':return {...q,h:st===0?.36:q.h-.035,lean:.10,head:.16+.08*s,hands:[[.35+.22*s,.35],[.55-.15*s,.32]],face:'cry',gaze:1};
 case 'smile':case 'laugh':return {...q,head:-.13+.05*s,hands:[[.23,.76],[.38,.64]],face:kind==='laugh'?'laugh':'smile',gaze:1};
 case 'observe':case 'listen':return {...q,head:.14*Math.sin(t*1.5),gaze:act.target?1:Math.sin(t*.9),lean:kind==='listen'?.08:0,face:'focus'};
 case 'walk':case 'race':return pxWalk(st,t,kind==='race');
 case 'reach':case 'touch':case 'show':return {...q,lean:.19,head:.09,hands:[[.30,.72],[.88+.05*s,.12+.09*s]],gaze:1,face:kind==='show'?'smile':'focus',prop:kind==='show'?'ball':null};
 case 'wave':case 'hello':return {...q,head:-.06,hands:[[.04,.91],[.62+.18*s,-.56+.07*s]],face:'smile',gaze:1};
 case 'stretch':return {...q,h:st===0?.53:.91,lean:-.09,head:-.12,hands:[[-.45,-.75],[.48,-.75]],face:'smile'};
 case 'clap':return {...q,hands:[[.38+.22*Math.abs(s),.42],[.72-.12*Math.abs(s),.42]],face:'smile'};
 case 'talk':{const speaking=act.speaking!==false;return {...q,head:.07*slow,hands:[[.15,.82],[speaking?.53+.18*s:.16,speaking?.28+.12*slow:.86]],face:speaking?(Math.sin(t*7)>-.15?'talk':'smile'):'focus',gaze:1}}
 case 'care':case 'feed':return {...q,h:st===0?.40:.66,lean:.22,head:.13,hands:[[.45,.62],[.74,.42+.09*s]],face:'smile',gaze:1,prop:kind==='feed'?'cup':null};
 case 'read':return {...q,h:st===0?.4:.70,lean:.14,head:.19,hands:[[.22,.60],[.77,.58]],face:'focus',gaze:1,prop:'book',open:((t%5)>4.55?2+(t%5>4.78?1:0):1)};
 case 'train':return {...q,h:.79+.08*Math.cos(t*3),lean:.08,head:-.05,hands:[[.32,-.15+.80*(1+s)/2],[.65,-.15+.80*(1-s)/2]],face:'focus',prop:st>=2?'weights':null};
 case 'craft':return {...q,h:.67,lean:.32,head:.18,hands:[[.43,.75],[.62,.35+.36*s]],face:'focus',prop:'tool'};
 case 'play':return {...q,h:st===0?.4+.09*Math.abs(s):.74+.12*Math.abs(s),lean:.12*slow,head:-.08,hands:[[.36,.48],[.72,.35+.22*s]],feet:[[-.28,.12*Math.max(0,s)],[.35,.12*Math.max(0,-s)]],face:'laugh',prop:'ball'};
 case 'rest':return pxRest(st,t);
 case 'pickup':case 'pet':return {...q,h:.40,lean:.55,head:.20,hands:[[.45,.72],[.78,.68+.12*s]],face:'focus',prop:kind==='pickup'?'ball':null};
 case 'bird':return {...q,h:.43,lean:.40,head:.18,hands:[[.42,.70],[.70,.62]],face:'smile',prop:'bird'};
 case 'turn':return {...q,head:.10,face:'worried',turn:1,gaze:1};
 case 'gift':return {...q,hands:[[.38,.6],[.8,.42]],face:'smile',prop:'ball'};
 default:return q
 }
}
function pxActionProgress(act,now){
 if(!act||!Number.isFinite(act.end)||act.end<=act.start)return 0;
 if(!animationEnabled())return act.kind==='fall'?.48:.62;
 return pxClamp((now-act.start)/(act.end-act.start))
}
function pxActionPose(act,st,now,seed){
 const kind=act?.kind||'idle-adult',base=pxPose(st),animated=animationEnabled();
 const t=animated?(act?.start>0?Math.max(0,(now-act.start)/1000):(now/1000+seed%29)):1.15;
 const p=pxActionProgress(act,now),ambient=!act||act.phase==='ambient',duration=Math.max(.1,((act?.end||now+1000)-(act?.start||now))/1000);
 if(ambient)return pxLoop(kind,st,t,act||{});
 if(act.phase==='completion'){
  // A completed action settles rather than restarting its entire performance.
  const q=pxLoop(kind==='rest'?'rest':'smile',st,t,act);
  return pxBlend(q,base,pxRange(p,.55,1))
 }
 if(kind==='fall'){
  const fall={...base,h:.32,lean:1.32,head:.08,feet:[[-.68,0],[-.92,0]],hands:[[.63,.68],[.88,.56]],face:'cry'};
  const trip={...base,h:.65,lean:.72,head:-.15,feet:[[-.4,0],[.65,.2]],hands:[[.75,-.12],[.86,.12]],face:'worried'};
  const sit={...base,h:.32,lean:.13,head:.17,feet:[[.7,0],[.95,0]],hands:[[.25,.75],[.64,.67]],face:'worried'};
  const end=/injured|ill|exhausted|incapacitated/i.test(S.body||'')?pxRest(st,t):base;
  return pxKeyframes([[0,base],[.14,pxWalk(st,t)],[.25,trip],[.38,fall],[.53,{...fall,head:.15}],[.69,sit],[.82,{...sit,h:.60,lean:.38}],[.96,end],[1,end]],p)
 }
 if(kind==='read'){
  const bend={...base,h:.44,lean:.57,head:.17,hands:[[.52,.68],[.80,.58]],face:'focus',prop:'book-ground'};
  const closed={...pxLoop('read',st,t,act),open:0};
  const reading=pxLoop('read',st,t,act);
  if(ambient)return reading;
  const intro=Math.min(.29,2.0/duration),outro=Math.min(.27,1.8/duration);
  return pxKeyframes([[0,{...base,prop:'book-ground'}],[intro*.35,bend],[intro*.58,{...bend,prop:'book',open:0}],[intro*.8,closed],[intro,reading],[1-outro,reading],[1-outro*.70,closed],[1-outro*.38,{...bend,prop:'book',open:0}],[1-outro*.18,bend],[1,{...base,prop:'book-ground'}]],p)
 }

 const loop=pxLoop(kind,st,t,act),intro=Math.min(.24,1.0/duration),outro=Math.min(.24,1.15/duration);
 const ready=pxBlend(base,loop,.55);
 return pxKeyframes([[0,base],[intro*.55,ready],[intro,loop],[1-outro,loop],[1,base]],p)
}
// Two-bone inverse kinematics. Clamp to actual limb reach, never stretch a sprite.
function pxIK(a,b,l1,l2,bend){
 const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||.001,r=pxClamp(d,Math.abs(l1-l2)+.05,l1+l2-.05);
 const ux=dx/d,uy=dx===0&&dy===0?1:dy/d,along=(l1*l1-l2*l2+r*r)/(2*r),height=Math.sqrt(Math.max(0,l1*l1-along*along));
 return {a,b:pxPoint(a.x+ux*r,a.y+uy*r),j:pxPoint(a.x+ux*along-uy*height*bend,a.y+uy*along+ux*height*bend)}
}
function pxRig(id,x,ground,dir,pose,overrides=null){
 const L=lookOf(id),a=Math.max(0,ageOf(id)||0),st=pxStage(a),[tor,u,l,au,al]=PX_DIMS[st],leg=u+l,arm=au+al,pal=pxPalette(id,L,st);
 const hip=pxPoint(x,ground-4-leg*pose.h),shoulder=pxPoint(hip.x+dir*Math.sin(pose.lean)*tor,hip.y-Math.cos(pose.lean)*tor-(pose.breath||0)*.55);
 const head=pxPoint(shoulder.x+dir*Math.sin(pose.lean)*1.5,shoulder.y-1.5);
 const legs=pose.feet.map(([fx,fy],i)=>pxIK(pxPoint(hip.x+dir*(i?2:-2),hip.y),pxPoint(x+dir*(fx*leg+(i?2:-2)),ground-4-fy*leg),u,l,-dir));
 const arms=pose.hands.map(([hx,hy],i)=>{const a=pxPoint(shoulder.x+dir*(i?3:-3),shoulder.y+2);
  return pxIK(a,overrides?.[i]||pxPoint(a.x+dir*hx*arm,a.y+hy*arm),au,al,dir)});
 return {id,L,st,pal,x,ground,dir,pose,hip,shoulder,head,legs,arms}
}
function pxSegment(g,name,r,a,b){pxBlit(g,name+r.st,r.pal,a,Math.atan2(a.x-b.x,b.y-a.y),r.dir<0)}
function pxLimb(g,r,i,arm){
 const j=(arm?r.arms:r.legs)[i];pxSegment(g,arm?'upperarm':'thigh',r,j.a,j.j);pxSegment(g,arm?'forearm':'shin',r,j.j,j.b);
 if(!arm)pxBlit(g,'shoe'+r.st,r.pal,j.b,0,r.dir<0)
}
function pxHand(g,r,i){const j=r.arms[i];pxBlit(g,'hand'+r.st,r.pal,j.b,Math.atan2(j.j.x-j.b.x,j.b.y-j.j.y),r.dir<0)}
function pxShadow(g,r){
 if(r.carried)return;
 const x=Math.round(r.x),y=Math.round(r.ground);
 box(g,'#51443b26',x-10,y-1,20,3);box(g,'#51443b17',x-13,y,26,1)
}
function pxDrawRig(g,r,now,part='all'){
 const {st,pal,dir,pose,L}=r,flip=dir<0,headAngle=dir*(pose.lean+pose.head);
 if(part==='all'||part==='base'){
  if(pose.prop==='book-ground')pxBlit(g,'book0',pxPropPalette,pxPoint(r.x+dir*15,r.ground-5),0,flip);
  if(pose.prop==='mat'){const x=Math.round(r.x);box(g,'#846e59',x-28,r.ground-4,52,6);box(g,'#b8a484',x-27,r.ground-4,50,4);box(g,'#e5d5b8',Math.round(r.head.x)-10,r.ground-8,16,5)}
  if(L.p?.sex==='F'&&st>0)pxBlit(g,'long'+st,pal,r.head,headAngle+(animationEnabled()?.12*Math.sin(now/750+L.s):0),flip);
  pxLimb(g,r,0,false);pxLimb(g,r,0,true);pxHand(g,r,0);
  pxSegment(g,'torso',r,r.shoulder,r.hip);
  pxLimb(g,r,1,false);
  pxBlit(g,'face'+st,pal,r.head,headAngle,flip);
  const blink=animationEnabled()&&pose.face!=='cry'&&pose.face!=='sleep'&&((now+L.s%4700)%4700<125);
  const expression=blink?'blink':pose.face||'calm',gaze=pxClamp(Math.round(pose.gaze||0)+1,0,2);
  pxBlit(g,'expr_'+expression+'_'+gaze,pal,r.head,headAngle,flip);
  pxBlit(g,'hair'+st+'_'+(L.s%2),pal,r.head,headAngle,flip)
 }
 if(part==='all'||part==='near'){
  pxLimb(g,r,1,true);
  const a=r.arms[0].b,b=r.arms[1].b,mid=pxPoint((a.x+b.x)/2,(a.y+b.y)/2);
  if(pose.prop==='book')pxBlit(g,'book'+pxClamp(Math.round(pose.open),0,3),pxPropPalette,mid,dir*.10,flip);
  else if(pose.prop==='weights'){pxBlit(g,'weight',pxPropPalette,a,0,flip);pxBlit(g,'weight',pxPropPalette,b,0,flip)}
  else if(pose.prop&&pose.prop!=='mat'&&pose.prop!=='book-ground')pxBlit(g,pose.prop,pxPropPalette,b,pose.prop==='tool'?dir*.25:0,flip);
  pxHand(g,r,1);if(pose.prop==='book'||pose.prop==='weights')pxHand(g,r,0)
 }
}
let pxStageState={key:'',slots:new Map(),poses:new Map(),roots:new Map(),last:0};
function pxSlots(room,who,now,active){
 const key=[S.me,S.environment?.homeId,room].join('|');
 if(pxStageState.key!==key)pxStageState={key,slots:new Map(),poses:new Map(),roots:new Map(),last:now};
 const m=pxStageState.slots,dt=pxClamp((now-pxStageState.last)/1000,0,.15),old=[...m.keys()];
 for(const id of old)if(!who.includes(id)){m.delete(id);pxStageState.poses.delete(id);pxStageState.roots.delete(id)}
 // Stable identity ordering is reproducible on reload, independent of the selected event target.
 const order=who.slice().sort((a,b)=>a===S.me?-1:b===S.me?1:a.localeCompare(b));
 const slots=order.length===1?[80]:order.length===2?[48,112]:order.length===3?[28,80,132]:[20,60,100,140];
 const pair=active?.target&&who.includes(active.target)&&who.length>=3&&!active.group?.length;
 const left=pair&&order.indexOf(active.actor)<order.indexOf(active.target)?active.actor:active?.target;
 const extras=pair?order.filter(id=>id!==active.actor&&id!==active.target):[];
 order.forEach((id,i)=>{let dest=slots[i],ground=PX_GROUND;
  if(pair){if(id===active.actor||id===active.target)dest=id===left?48:112;else{dest=extras.length===1?(order.indexOf(id)<order.indexOf(left)?16:144):extras.indexOf(id)===0?16:144;ground=64}}
  const old=m.get(id),blend=animationEnabled()?1-Math.exp(-dt*8):1;
  if(!old)m.set(id,{x:dest,ground,dir:id===S.me?1:-1});
  else{old.x=pxMix(old.x,dest,blend);old.ground=pxMix(old.ground??PX_GROUND,ground,blend)}
 });
 pxStageState.last=now;return m
}
function pxPlanFor(id,active,now){
 let act=sceneActorPlan(id,active)||{kind:ageOf(id)<3?'idle-baby':'idle-adult',actor:id,phase:'ambient',start:0};
 if(active?.phase==='ongoing'&&id===active.target){
  const kind=['talk','hello','wave'].includes(active.kind)?'talk':active.kind==='play'?'play':active.kind==='care'?'care':active.kind==='train'?'train':active.kind==='read'?'listen':'observe';
  act={...active,actor:id,target:active.actor,participant:true,kind}
 }
 if(active&&['talk','listen'].includes(active.kind)&&(id===active.actor||id===active.target||active.group?.includes(id))){
  const elapsed=animationEnabled()?Math.max(0,now-active.start):1500,speakers=[active.actor,active.target,...(active.group||[])].filter(Boolean);
  const speaker=active.kind==='listen'?(elapsed%4800<3500?active.target:active.actor):speakers[Math.floor(elapsed/2200)%speakers.length];
  act={...act,kind:'talk',speaking:id===speaker}
 }
 return act
}
function pxBlendTransition(id,act,pose,now){
 const m=pxStageState.poses,key=[act.kind,act.phase,act.start&&act.phase!=='ambient'?act.start:0,act.target,act.speaking].join('|'),old=m.get(id);
 // Talking turn changes are already articulated; don't restart a transition every sentence.
 const stableKey=key.split('|').slice(0,4).join('|');
 if(!old){m.set(id,{key:stableKey,pose,from:pose,since:now});return pose}
 if(old.key!==stableKey){old.key=stableKey;old.from=old.pose;old.since=now}
 const result=animationEnabled()?pxBlend(old.from,pose,pxRange(now,old.since,old.since+380)):pose;old.pose=result;return result
}
function pxLift(active,slots,now,rigs){
 const baby=active.actor,parent=active.target;if(!parent||!slots.has(parent)||ageOf(baby)>=3)return false;
 const p=pxActionProgress(active,now),b0=slots.get(baby).x,m0=slots.get(parent).x,side=m0>=b0?1:-1,dir=-side;
 const mNear=b0+side*31,approach=pxRange(p,0,.20)*(1-pxRange(p,.91,1)),mx=pxMix(m0,mNear,approach);
 const bend=pxRange(p,.20,.34)*(1-pxRange(p,.39,.53))+pxRange(p,.77,.86)*(1-pxRange(p,.89,.95));
 const hold=pxRange(p,.35,.53)*(1-pxRange(p,.77,.89)),bx=pxMix(b0,mx-side*(19+12*bend),hold);
 const bst=pxStage(ageOf(baby)),mst=pxStage(ageOf(parent));
 const babyPose={...pxPose(bst),h:.40,head:.08,hands:[[.24,.66],[.52,.54]],face:p<.35?'cry':'smile',gaze:1};
 const b=pxRig(baby,bx,PX_GROUND-13*hold,side,babyPose);b.carried=hold>.08;
 const neutral=pxPose(mst),walking=p<.20||p>.91;
 const mp=walking?pxBlend(neutral,pxWalk(mst,Math.max(0,(now-active.start)/1000)),p<.20?Math.sin(pxClamp(p/.20)*Math.PI):Math.sin(pxClamp((p-.91)/.09)*Math.PI)):
  {...neutral,h:pxMix(.96,.28,bend),lean:.86*bend+.06*hold,head:-.78*bend,face:'smile',gaze:1,hands:[[.45,.66],[.70,.60]]};
 const contact=pxRange(p,.27,.35)*(1-pxRange(p,.89,.94)),temp=pxRig(parent,mx,PX_GROUND,dir,mp);
 const targets=temp.arms.map((arm,i)=>pxPoint(pxMix(arm.b.x,b.hip.x+side*(i?5:6),contact),pxMix(arm.b.y,b.hip.y-(i?4:1),contact)));
 const m=pxRig(parent,mx,PX_GROUND,dir,mp,targets);
 rigs.set(baby,b);rigs.set(parent,m);
 pxStageState.poses.set(baby,{key:'lift',pose:babyPose,from:babyPose,since:now});
 pxStageState.poses.set(parent,{key:'lift',pose:mp,from:mp,since:now});
 return contact>.05
}

function pxPairResponse(active,slots,now,rigs){
 if(!active?.target||!rigs.has(active.target)||!rigs.has(active.actor)||active.kind==='lift')return;
 const hero=rigs.get(active.actor),partner=rigs.get(active.target),side=partner.x>=hero.x?1:-1;
 const p=pxActionProgress(active,now),elapsed=animationEnabled()?Math.max(0,(now-active.start)/1000):1.15,remaining=Math.max(0,(active.end-now)/1000);
 if(active.kind==='fall'){
  const near=pxRange(p,.24,.45)*(1-pxRange(p,.82,1)),x=pxMix(partner.x,hero.x+side*34,near);
  const base=pxPose(partner.st),concern={...base,h:.58,lean:.28,head:.12,hands:[[.25,.82],[.72,.52]],face:'worried',gaze:1};
  const pose=p<.24?{...base,face:'focus'}:p<.45?pxBlend(pxWalk(partner.st,elapsed),concern,pxRange(p,.32,.45)):p<.82?concern:pxBlend(concern,base,pxRange(p,.82,1));
  rigs.set(partner.id,pxRig(partner.id,x,partner.ground,-side,pose));return
 }
 if(!['care','feed','reach','gift','show','play'].includes(active.kind))return;
 const duration=Math.max(.1,(active.end-active.start)/1000),intro=Math.min(1.3,duration*.27),outro=Math.min(1.2,duration*.23);
 const near=animationEnabled()?pxRange(elapsed,0,intro)*(1-pxRange(outro-remaining,0,outro)):1;
 const distance=hero.st===0?29:35,x=pxMix(partner.x,hero.x+side*distance,near);
 const base=pxPose(partner.st),close=hero.st===0?{...base,h:.42,lean:.40,head:-.19,hands:[[.30,.72],[.77,.55]],face:'smile',gaze:1}:partner.pose;
 let pose=pxBlend(partner.pose,close,near);
 if(animationEnabled()&&near>.02&&near<.9)pose=pxBlend(pxWalk(partner.st,elapsed),pose,near);
 if(hero.st===0&&['care','feed'].includes(active.kind)){
  const hpose={...hero.pose,lean:.12,hands:[[.32,.65],[.85,.30]],face:'smile',gaze:1,prop:null};
  rigs.set(hero.id,pxRig(hero.id,hero.x,hero.ground,side,pxBlend(hero.pose,hpose,near)))
 }
 if(active.kind==='feed'&&hero.st===0){
  pose={...pose,prop:near>.55?'cup':null};
  const b=rigs.get(hero.id),temp=pxRig(partner.id,x,partner.ground,-side,pose);
  const reach=pxRange(near,.55,1)*(.82+.18*Math.sin(elapsed*1.6));
  const hands=[temp.arms[0].b,pxPoint(pxMix(temp.arms[1].b.x,b.head.x+side*7,reach),pxMix(temp.arms[1].b.y,b.head.y-5,reach))];
  rigs.set(partner.id,pxRig(partner.id,x,partner.ground,-side,pose,hands))
 }else rigs.set(partner.id,pxRig(partner.id,x,partner.ground,-side,pose))
}

function pxRoomBackground(room,now){
 const r=envRoom(room),meta=ROOM_META[room],outdoor=meta?.type==='outdoor',hour=new Date(now).getHours(),night=hour<6||hour>=21;
 const objects=(r?.objects||[]).filter(o=>envState().discoveredObjects.includes(o.id)&&!o.pickedBy&&o.kind!=='animal');
 const key=[S.environment?.homeId,room,objects.map(o=>o.id).join(','),hour,weather()].join('|');
 if(pxRoomCache.has(key))return pxRoomCache.get(key);
 const c=document.createElement('canvas');c.width=PX_W;c.height=PX_H;const g=c.getContext('2d');
 if(outdoor){
  box(g,night?'#384b62':'#b5d7d8',0,0,160,42);box(g,night?'#5e7770':'#b4c79a',0,29,160,19);
  for(let i=0;i<12;i++)box(g,night?'#5b7168':'#a1b78e',i*15,25+(i%3)*4,18,15);
  box(g,meta.floor,0,42,160,54);box(g,pxTint(meta.floor,'#e8d8ae',.38),0,69,160,27);
  for(let i=0;i<55;i++){const x=(i*37+13)%160,y=43+(i*17)%51;box(g,i%2?'#a8b989':'#6c9462',x,y,2,1)}
  box(g,night?'#e0e2d7':'#f6dc9c',132,8,11,11)
 }else{
  const wall=pxTint(meta?.wall||'#8b7054','#f2dfbd',.66),floor=meta?.floor||'#cdbb9d';
  box(g,wall,0,0,160,53);box(g,pxTint(wall,'#8d765e',.12),0,0,160,3);
  for(let x=0;x<160;x+=16){box(g,pxTint(wall,'#8c745a',.16),x,4,1,43);box(g,pxTint(wall,'#fff1d4',.22),x+1,4,1,43)}
  box(g,'#8d7359',0,47,160,5);box(g,'#b6a080',0,47,160,1);
  box(g,floor,0,52,160,44);
  for(let y=54;y<96;y+=8){box(g,pxTint(floor,'#8b7054',.28),0,y,160,1);for(let x=(y%16?0:12);x<160;x+=24)box(g,pxTint(floor,'#8b7054',.20),x,y,1,8)}
  box(g,'#6f5947',11,8,39,29);box(g,'#b89b78',13,10,35,25);box(g,night?'#49647b':'#a9cfd5',15,12,31,21);
  box(g,night?'#d6d6c4':'#f5e5b7',35,14,6,6);
  box(g,night?'#607d83':'#a4bda4',15,27,31,6);
  for(let j=0;j<4;j++){box(g,night?'#4d6a69':'#779e84',17+j*8,24+(j%2)*3,5,9);box(g,night?'#4d6a69':'#779e84',18+j*8,22+(j%2)*3,3,2)}
  box(g,'#9a8165',29,12,2,21);box(g,'#9a8165',15,22,31,2);box(g,'#c7ac88',9,36,43,3);
  box(g,'#725c49',118,6,29,44);box(g,'#a68b6a',120,8,25,42);box(g,'#94795e',123,11,19,35);box(g,'#bca17e',124,12,17,15);box(g,'#bca17e',124,30,17,15);box(g,'#d7b36e',137,28,3,3);
 }
 // Existing discovered objects only. Decorative lighting/curtains are not new game objects.
 objects.slice(0,4).forEach((o,i)=>{
  const x=[8,64,101,45][i],y=outdoor?35:39;
  if(o.kind==='bed'||o.kind==='sofa'){
   box(g,'#6d5549',x,y,38,16);box(g,'#9a7961',x+1,y+1,36,12);box(g,'#d8c6a8',x+3,y+2,12,7);box(g,o.kind==='bed'?'#9e6d65':'#879c88',x+15,y+3,20,10);box(g,'#e1c9aa',x+15,y+3,20,1);box(g,'#6d5549',x+2,y+15,3,5);box(g,'#6d5549',x+32,y+15,3,5)
  }else if(o.kind==='tree'){
   box(g,'#76563f',x+12,20,5,36);box(g,'#66865b',x,14,30,23);box(g,'#8da878',x+3,11,23,20);box(g,'#a9bc8a',x+5,13,14,6);box(g,'#587a52',x+13,29,16,9)
  }else if(['table','desk','workbench','bench'].includes(o.kind)){
   box(g,'#705641',x,y+3,35,5);box(g,'#bd9c74',x,y,35,4);box(g,'#84694f',x+3,y+8,4,14);box(g,'#84694f',x+28,y+8,4,14)
  }else if(['shelf','wardrobe','cupboard','hearth','fireplace'].includes(o.kind)){
   box(g,'#6e584a',x,y-20,28,35);box(g,'#a98a6b',x+2,y-18,24,31);for(let j=0;j<3;j++){box(g,'#765c48',x+3,y-13+j*10,22,2);box(g,['#a87566','#819a85','#d2b67f'][j],x+5+j*3,y-17+j*10,7,4)}
  }else{envDrawPixelObject(g,o.kind,x,y)}
 });
 if(night)box(g,'#23354c32',0,0,160,96);
 if(pxRoomCache.size>=16)pxRoomCache.delete(pxRoomCache.keys().next().value);pxRoomCache.set(key,c);return c
}
function pxEnvironment(g,room,now){
 const outdoor=ROOM_META[room]?.type==='outdoor',t=animationEnabled()?now/1000:0,night=new Date(now).getHours()<6||new Date(now).getHours()>=21;
 if(!outdoor){
  // Curtain edges sway by one or two pixels over a slow eight-second cycle.
  const sway=Math.round(Math.sin(t*.65)*1.5);
  for(let y=9;y<35;y++){const dx=Math.round(Math.sin(y*.15+t*.65)*1.2);box(g,'#a7a08a',12+dx, y,5,1);box(g,'#d7cbb1',13+dx,y,2,1);box(g,'#a7a08a',44+sway-dx,y,5,1);box(g,'#d7cbb1',45+sway-dx,y,2,1)}
  if(!night&&weather()==='Clear'){g.fillStyle='#fff0bd19';g.beginPath();g.moveTo(19,36);g.lineTo(43,36);g.lineTo(87+sway,78);g.lineTo(49+sway,78);g.closePath();g.fill();for(let i=0;i<4;i++)box(g,'#fff2c68a',23+(i*13+Math.floor(t*.8))%38,39+(i*9)%26,1,1)}
 }else{
  for(let i=0;i<8;i++){const x=7+i*20,y=46+(i%3)*4,dx=Math.round(Math.sin(t*.8+i)*2);box(g,'#547e52',x,y,1,5);box(g,'#9bbd7c',x+dx-2,y-2,4,2)}
  const trees=(envRoom(room)?.objects||[]).filter(o=>envState().discoveredObjects.includes(o.id)&&!o.pickedBy&&o.kind!=='animal').slice(0,4);
  trees.forEach((o,i)=>{if(o.kind!=='tree')return;const x=[8,64,101,45][i],dx=Math.round(Math.sin(t*.7+i)*2);
   for(let j=0;j<5;j++){box(g,'#9bb786',x+4+j*4+dx,13+(j%2)*4,3,2);box(g,'#64885c',x+7+j*4-dx,28+(j%3),3,2)}
  });
  const wx=weather();if(wx==='Rain'||wx==='Snow')for(let i=0;i<18;i++){const x=(i*37+Math.floor(t*(wx==='Rain'?8:2)))%160,y=(i*17+Math.floor(t*(wx==='Rain'?18:4)))%68;box(g,wx==='Rain'?'#a1bcc9':'#f0efe4',x,y,1,wx==='Rain'?3:2)}
 }
}
let pxPetState=null;
function pxPet(g,room,now,active,rigs){
 const pet=envAnimalInRoom(room);if(!pet)return;
 const t=animationEnabled()?(now/1000+seedOf(pet.id)%17)%24:8;
 let walk=t<5||t>=14&&t<19,dir=t<12?1:-1;
 let x=t<5?pxMix(22,63,t/5):t<14?63:t<19?pxMix(63,22,(t-14)/5):22,y=94;
 if(active?.kind==='pet'&&rigs.has(active.actor)){
  const r=rigs.get(active.actor);x=pxClamp(r.arms[1].b.x+r.dir*7,14,146);y=r.ground+4;walk=false;dir=-r.dir
 }
 if(!pxPetState||pxPetState.id!==pet.id||pxPetState.room!==room)pxPetState={id:pet.id,room,x,y,now};
 const dt=pxClamp((now-pxPetState.now)/1000,0,.15),blend=animationEnabled()?1-Math.exp(-dt*3):1;
 walk=walk||Math.abs(x-pxPetState.x)>2;pxPetState.x=pxMix(pxPetState.x,x,blend);pxPetState.y=pxMix(pxPetState.y,y,blend);pxPetState.now=now;
 const frame=walk?Math.floor(t*6)%4:4+Math.floor(t*.8)%3;
 pxBlit(g,(String(pet.species).toLowerCase().includes('cat')?'cat':'dog')+frame,pxPropPalette,pxPoint(pxPetState.x,pxPetState.y),0,dir<0)
}
function pxRenderScene(c,room,who,now=Date.now()){
 if(c.width!==PX_W||c.height!==PX_H){c.width=PX_W;c.height=PX_H}
 const g=c.getContext('2d');g.imageSmoothingEnabled=false;
 g.drawImage(pxRoomBackground(room,now),0,0);pxEnvironment(g,room,now);
 const active=sceneAction();who=who.filter(id=>id===S.me||scenePresent(id,room));
 // A known on-screen resident beginning a real room-to-room journey may take
 // the first 1.4 seconds to walk out. They are never an interaction target.
 const departing=new Map();
 if(animationEnabled()&&pxStageState.key===[S.me,S.environment?.homeId,room].join('|')){
  for(const id of pxStageState.slots.keys()){
   if(who.includes(id)||who.length>=4||id===S.me)continue;
   const a=S.people?.[id]?.ambientArrival,state=ambientNPCState(id,now);
   if(a&&a.from===room&&state.location===room&&state.movingTo&&now>=a.start&&now<Math.min(a.end,a.start+1400)){
    departing.set(id,a);who.push(id)
   }
  }
 }
 const slots=pxSlots(room,who,now,active),rigs=new Map();
 for(const id of who){
  if(!S.people?.[id]||!slots.has(id))continue;
  const slot=slots.get(id),act=pxPlanFor(id,active,now),st=pxStage(ageOf(id)),partner=slots.get(act.target),baseX=slot.x;
  let dir=partner?(partner.x>=baseX?1:-1):slot.dir;
  let pose=pxActionPose(act,st,now,seedOf(id));
  if(pose.turn>.5)dir=-dir;
  // A departure can be animated only while the NPC is still physically in this room.
  const state=id===S.me?null:ambientNPCState(id,now),future=state&&ambientNPCState(id,now+1800);
  let x=baseX,ground=slot.ground??PX_GROUND;
  if(pose.prop==='mat'){x=pxClamp(x,28,132);if(x<40)dir=-1;else if(x>120)dir=1}
  if(animationEnabled()&&state?.location===room&&future?.location!==room&&!state.movingTo){
   const edge=baseX<80?14:146,remaining=[1500,1000,500,0].find(ms=>ambientNPCState(id,now+ms).location===room)??0;
   const exit=pxRange(1800-remaining,0,1800);x=pxMix(baseX,edge,exit);ground=pxMix(ground,64,exit);dir=edge>=baseX?1:-1;pose=pxWalk(st,now/1000)
  }
  if(departing.has(id)){
   const a=departing.get(id),exit=pxRange(now,a.start,Math.min(a.end,a.start+1400)),edge=baseX<80?12:148;
   x=pxMix(baseX,edge,exit);ground=pxMix(ground,64,exit);dir=edge>=baseX?1:-1;pose=pxWalk(st,(now-a.start)/1000)
  }
  if(act.kind==='race'&&animationEnabled())x+=Math.sin((now-act.start)/420)*4;
  if(id===S.me&&S.task?.type==='move'&&active?.phase==='ongoing'&&animationEnabled()){
   const from=envRoom(room),to=envRoom(S.task.route?.[S.task.routeIndex]),progress=pxActionProgress(active,now);
   dir=to&&from?(to.x<from.x?-1:to.x>from.x?1:slot.dir):slot.dir;
   x=pxClamp(baseX+dir*12*progress,16,144)
  }
  pose=pxBlendTransition(id,act,pose,now);slot.dir=dir;
  rigs.set(id,pxRig(id,x,ground,dir,pose))
 }
 let carry=false;if(active?.kind==='lift')carry=pxLift(active,slots,now,rigs);else pxPairResponse(active,slots,now,rigs);
 const rootKey=active?[active.phase,active.kind,active.start,active.target].join('|'):'ambient';
 for(const [id,r] of rigs){
  const old=pxStageState.roots.get(id);
  if(old&&old.key!==rootKey){old.key=rootKey;old.from=old.x;old.since=now}
  if(old&&animationEnabled()&&active?.kind!=='lift'&&now-old.since<380){
   const x=pxMix(old.from,r.x,pxRange(now,old.since,old.since+380));
   rigs.set(id,pxRig(id,x,r.ground,r.dir,r.pose));old.x=x
  }else if(old)old.x=r.x;
  else pxStageState.roots.set(id,{key:rootKey,x:r.x,from:r.x,since:now-400})
 }
 for(const r of rigs.values())pxShadow(g,r);
 const ordered=[...rigs.values()].sort((a,b)=>a.ground-b.ground||a.x-b.x);
 if(carry&&rigs.has(active.target)&&rigs.has(active.actor)){
  for(const r of ordered)if(r.id!==active.target&&r.id!==active.actor)pxDrawRig(g,r,now);
  pxDrawRig(g,rigs.get(active.target),now,'base');pxDrawRig(g,rigs.get(active.actor),now);pxDrawRig(g,rigs.get(active.target),now,'near')
 }else for(const r of ordered)pxDrawRig(g,r,now);
 pxPet(g,room,now,active,rigs);
 c.dataset.action=active?.kind||'idle';c.dataset.phase=active?.phase||'ambient';c.dataset.target=active?.target||'';
 c.dataset.renderer='pixel-sprites';c.dataset.actors=who.join(',');
 return rigs
}
function pxFitScene(c){
 const host=c.parentElement;if(!host)return;
 const available=host.clientWidth||PX_W,dpr=window.devicePixelRatio||1,scale=Math.max(1,Math.floor(available*dpr/PX_W));
 const width=Math.min(available,PX_W*scale/dpr);
 if(c.style.width!==width+'px'){c.style.width=width+'px';c.style.height=PX_H*width/PX_W+'px';c.style.marginLeft=Math.max(0,Math.floor((available-width)*dpr/2)/dpr)+'px'}
}
let pxObserved=null,pxResizeObserver=typeof ResizeObserver==='function'?new ResizeObserver(()=>{if(pxObserved)pxFitScene(pxObserved)}):null;
const pxOldDraw=draw_;
draw_=(c,place,who,tick,feedback=null)=>{
 if(c.closest?.('#scene')&&envRoom(place)){
  if(pxObserved!==c){pxResizeObserver?.disconnect();pxObserved=c;pxResizeObserver?.observe(c.parentElement);pxFitScene(c)}
  pxRenderScene(c,place,who);return
 }
 // Keep the separate legacy major-event sheets and Mind Games functional.
 return pxOldDraw(c,place,who,tick,feedback)
};
window.addEventListener('resize',()=>{if(pxObserved)pxFitScene(pxObserved)});
render();paint();
