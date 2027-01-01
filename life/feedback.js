// Pixel action feedback uses the existing scene renderer and character appearance.
// Sound is synthesized locally; no downloads, permissions, or external assets.
const AV_KEY='le-av-settings-v1';
let av={effects:true,music:false,volume:.70,effectsVolume:1,musicVolume:.7,animation:!matchMedia('(prefers-reduced-motion: reduce)').matches};
try{const saved=JSON.parse(localStorage.getItem(AV_KEY)||'null');if(saved)av={...av,...saved}}catch(e){}
av.volume=Number.isFinite(+av.volume)?Math.max(0,Math.min(1,+av.volume)):.70;av.effectsVolume=Number.isFinite(+av.effectsVolume)?Math.max(0,Math.min(1,+av.effectsVolume)):1;av.musicVolume=Number.isFinite(+av.musicVolume)?Math.max(0,Math.min(1,+av.musicVolume)):.7;
function animationEnabled(){return !!av.animation&&!matchMedia('(prefers-reduced-motion: reduce)').matches}
const MOTION_GROUPS={
 cry:['Cry for attention','Cry'],
 stretch:['Stretch'],clap:['Clap'],laugh:['Laugh'],wave:['Wave'],hello:['Say Hello'],pickup:['Pick Up'],touch:['Touch'],pet:['Pet'],
 smile:['Smile','Babble back','Smile at family'],
 observe:['Observe family','Watch the room','Look around','Look Around','Observe plants','Stare','Watch the others','Look around the cart','Wander and think'],
 reach:['Reach for something','Reach out','Show what you found'],
 listen:['Listen to a voice','Listen quietly','Ask about the war he saw'],
 play:['Play with family','Play','Play together','Invent a fairer game'],
 read:['Practise words','Follow an interest','Study','Read a book','Study hard','Knowledge','Ask questions'],
 train:['Train your body','Practise a skill','Try to walk','Race him','Ask to learn','Strength'],
 craft:['Prepare a meal','Help at home','Try a trade','Village work','Help all season','Help the family','Help repair it'],
 talk:['Call for mother','Call for father','Talk with family','Ask for help','Spend time with friends','Visit friends','Time with family','Manage family matters','Teach the young','Advise neighbours','Tell family stories','Sit with old friends','Chat with family','Chat with classmates','Organise the children','Serve the community','Gather helpers','Share your experience','Tell its story','Help sell goods'],
 walk:['Explore nearby','Explore further','Travel and explore','Walk the land','Outing with family','Take a walk','Fetch an adult','Walk away'],
 rest:['Wait quietly','Wash','Rest in the sun','Rest','Reflect on your life','Fall asleep beside her','Stay home','Keep it close','Let them find their way','Ignore him','Turn away'],
 care:['Eat a meal','Cuddle with family','Care for it','A new child','A new life','Reach for mother','Reach for father','Reach for family'],
 gift:['Give a gift','Send a gift'],
 wedding:['A wedding'],
 death:['End of life']
};
const MOTIONS=Object.fromEntries(Object.entries(MOTION_GROUPS).flatMap(([k,v])=>v.map(s=>[s,k])));
function motionFor(label){return MOTIONS[label]||'observe'}
const INK='#443b42',GOLD='#ffe19a',PAPER='#f7edd0';
function drawActionActor(g,id,L,a,s,x,t,act,i){
 const k=act.kind,hero=id===act.actor,other=id===act.target;
 // Independent rhythms avoid all actors moving in lockstep. The pose stays recognizable.
 const beat=t%12,slow=a>=65?Math.floor(t/2):t,walk=slow%24;
 const stride=hero&&k==='walk',exercise=hero&&k==='train',play=hero&&k==='play',crouch=hero&&(k==='pickup'||k==='pet');
 const move=stride||exercise||play,offset=stride?Math.round(3*Math.sin(walk*Math.PI/12)):play?Math.round(2*Math.sin(beat*Math.PI/6)):0;
 const idleBaby=hero&&k==='idle-baby',idleChild=hero&&k==='idle-child',idleAdult=hero&&k==='idle-adult',idleElder=hero&&k==='idle-elder',idleWorried=hero&&k==='idle-worried';
 const head=hero&&(k==='observe'||idleBaby||idleChild||idleAdult||idleElder)?(t%48<12?-1:t%48<34?0:1):hero&&k==='listen'&&act.target?1:0;
 const rest=hero&&k==='rest',infant=a<3,xx=x+offset;
 const skin=L.skin,cloth=L.cloth,hair=a>=65?'#c9ccd1':a>=45?'#8d857f':L.hair;
 if(rest){
  // Reclining on a low mat, with the head supported; no standing/rest conflict.
  box(g,'#00000033',xx-3,51,17,2);box(g,'#8b6247',xx-3,48,17,3);box(g,PAPER,xx-3,45,6,3);
  box(g,hair,xx-3,41,6,5);box(g,skin,xx-2,42,5,4);box(g,INK,xx,44,2,1);
  box(g,cloth,xx+3,44,infant?6:10,4);box(g,skin,xx+3,44,4,1);
  if(!infant)box(g,INK,xx+11,46,3,2);if(t%20<8)box(g,cloth,xx+5,43,3,1);
  return
 }
 const bob=hero&&k==='cry'&&beat<3?1:exercise&&beat<5?1:play&&beat<3?1:
  idleBaby&&t%28<5?1:idleChild&&t%34<4?1:idleAdult&&t%40<18?(t%40<9?1:0):idleElder&&t%56<8?1:0;
 const y=52-s-bob+(crouch?3:0),h=Math.max(4,Math.round(s*.45)),body=Math.max(4,s-h),foot=infant?1:2,arm=Math.max(2,Math.round(s*.25));
 box(g,'#00000033',xx-1,51,11,2);
 if(L.p?.sex==='F'&&!infant)box(g,hair,xx-1+head,y+1,11,h+1);
 box(g,cloth,xx+1,y+h,7,body-foot);
 if(!infant){const swing=move?Math.floor(slow/3)%2:0;box(g,INK,xx+1,y+s-foot-swing,3,foot+swing);box(g,INK,xx+5,y+s-foot-(move?1-swing:0),3,foot+(move?1-swing:0))}
 else box(g,cloth,xx,y+s-2,9,2);
 box(g,skin,xx+1+head,y,7,h);box(g,hair,xx+head,y-1,9,Math.min(3,h-1));
 const eyeY=y+Math.max(2,Math.floor(h*.5)),mouthY=y+h-1,blink=(t+i*7)%41===40;
 if(hero&&k==='cry'){box(g,INK,xx+2,eyeY,2,1);box(g,INK,xx+5,eyeY,2,1);box(g,'#a8584a',xx+4,mouthY,2,2);box(g,'#8cd7f5',xx+2,eyeY+1+t%3,1,2);box(g,'#8cd7f5',xx+6,eyeY+1+(t+1)%3,1,2)}
 else{
  box(g,blink?INK:L.eye,xx+2+head,eyeY,blink?2:1,1);box(g,blink?INK:L.eye,xx+6+head,eyeY,1,1);
  if(hero&&(['smile','laugh','wedding','reward','game'].includes(k)||(idleBaby&&t%64<5)||(idleChild&&t%70<5))){box(g,'#a8584a',xx+3,mouthY,3,1);box(g,'#a8584a',xx+2,mouthY-1,1,1);box(g,'#a8584a',xx+6,mouthY-1,1,1)}
  else box(g,'#a8584a',xx+4+head,mouthY,2,hero&&k==='talk'&&beat<4||other&&k==='listen'&&beat<4?2:1)
 }
 const shoulder=y+h+1,gesture=hero&&['reach','gift','train','craft','play','talk','care','wedding','stretch','clap','wave','hello','pickup','touch','pet'].includes(k)||other&&['talk','listen','gift','care','wedding'].includes(k);
 const lift=gesture?(beat<5?arm-1:Math.max(0,arm-2)):0;
 if(idleBaby){
  const flutter=t%18<9?1:0;box(g,skin,xx-1,shoulder-flutter,2,arm);box(g,skin,xx+8,shoulder-(1-flutter),2,arm);
  box(g,cloth,xx+1,y+s-2,2,2);box(g,cloth,xx+6,y+s-2-(t%24<5?1:0),2,2);
 }else if(idleChild){
  box(g,skin,xx-1,shoulder-(beat<4?1:0),2,arm);box(g,skin,xx+8,shoulder-(beat>5?1:0),2,arm);
  if(t%36<6)box(g,'#d5a34f',xx+10,shoulder+2,3,3);
 }else if(idleAdult){
  box(g,skin,xx-1,shoulder,2,arm);box(g,skin,xx+8,shoulder-(t%30<5?1:0),2,arm);
  box(g,cloth,xx+3,y+h+3+(t%40<18?1:0),3,2);
 }else if(idleElder){
  box(g,skin,xx-1,shoulder+1,2,arm);box(g,skin,xx+8,shoulder,2,arm);
  box(g,'#8b765d',xx+9,shoulder+arm-1,2,6);
 }else if(idleWorried){
  box(g,skin,xx+1,shoulder+1,2,arm);box(g,skin,xx+6,shoulder+1,2,arm);
 }else if(hero&&k==='stretch'){
  box(g,skin,xx+1,shoulder-6,2,7);box(g,skin,xx+7,shoulder-6,2,7);box(g,skin,xx,shoulder-7,3,2);box(g,skin,xx+7,shoulder-7,3,2);
 }else if(hero&&k==='clap'){
  box(g,skin,xx+1,shoulder-1,3,arm);box(g,skin,xx+6,shoulder-1,3,arm);box(g,skin,xx+3,shoulder-1,3,2);box(g,skin,xx+5,shoulder-1,3,2);
 }else if(hero&&(k==='wave'||k==='hello')){
  box(g,skin,xx-1,shoulder-1,2,arm);box(g,skin,xx+8,shoulder-arm-3,2,arm+3);box(g,skin,xx+8+(beat%4<2?1:0),shoulder-arm-5,3,2);
  box(g,skin,xx+4,shoulder-1,2,arm);
 }else if(hero&&k==='pickup'){
  box(g,skin,xx-1,shoulder+2,2,arm);box(g,skin,xx+8,shoulder+2,2,arm);box(g,skin,xx+7,shoulder+arm,4,2);
 }else if(hero&&k==='pet'){
  box(g,skin,xx-1,shoulder+1,2,arm);box(g,skin,xx+8,shoulder+1,2,arm);box(g,skin,xx+8,shoulder+arm,4,2);
 }else{
  box(g,skin,xx-1,shoulder-lift,2,arm);box(g,skin,xx+8,shoulder-(exercise?arm-lift:lift),2,arm);
 }
 if(hero&&(k==='reach'||k==='touch')){const extend=beat<7?3:1;box(g,skin,xx+8,shoulder-1,extend+2,2);box(g,'#d5a34f',xx+14,shoulder-1,3,3)}
 if(hero&&k==='read'){box(g,PAPER,xx-1,shoulder+1,11,4);box(g,'#ac7652',xx+4,shoulder+1,1,4);box(g,t%27<3?'#d4b98b':'#fff8e6',xx+5,shoulder+1,4,3);if(t%27<3)box(g,PAPER,xx+4,shoulder-1,2,3)}
 if(hero&&k==='craft'){box(g,'#8b6247',xx+9,shoulder-lift-2,1,5);box(g,'#8d9aa0',xx+7,shoulder-lift-3,5,2)}
 if(exercise&&a>=12){box(g,'#a8b1b4',xx-3,shoulder-lift-2,5,2);box(g,'#a8b1b4',xx+7,shoulder-(arm-lift)-2,5,2)}
 if(play)box(g,'#e2a355',xx+11,47-Math.round(3*Math.sin(beat*Math.PI/12)),3,3);
 if(hero&&k==='gift'){box(g,'#d47a68',xx+9,shoulder-lift,5,4);box(g,GOLD,xx+11,shoulder-lift,1,4)}
}
function drawActionProps(g,act,who,t){
 const k=act.kind,step=t%8,actor=who.indexOf(act.actor),x=act.positions?.[act.actor]!==undefined?act.positions[act.actor]+4:who.length===1?48:28+Math.max(0,actor)*22;
 if(k==='wave'||k==='hello'){box(g,GOLD,x+10,17-step%3,2,2);box(g,GOLD,x+14,20-step%3,2,2)}
 if(k==='clap'){box(g,GOLD,x-5,23,2,2);box(g,GOLD,x+7,23,2,2)}
 if(k==='laugh'){box(g,GOLD,x+10,17-step%3,2,2);box(g,PAPER,x+13,20-step%3,2,2)}
 if(k==='stretch'){box(g,GOLD,x-4,16,2,4);box(g,GOLD,x+9,16,2,4)}
 if(k==='pickup'||k==='touch'){box(g,'#d5a34f',x+13,45,4,4);box(g,GOLD,x+14,44,2,1)}
 if(k==='pet'){box(g,'#a87958',x+12,45,5,4);box(g,'#e0c49c',x+15,44,3,2)}
 if(k==='talk'||k==='listen'){const partner=who.indexOf(act.target),speaker=partner>=0&&(k==='listen'||t%24>=12)?(act.positions?.[act.target]!==undefined?act.positions[act.target]+4:28+partner*22):x;for(let i=0;i<3;i++)box(g,i===step%3?GOLD:PAPER,speaker-4+i*3,17+(i===1?0:1),2,2)}
 if(k==='observe'){box(g,PAPER,x+(step<4?-12:9),21,3,1);box(g,PAPER,x+(step<4?-11:10),20,1,3)}
 if(k==='wedding'||k==='care'||k==='smile'){const y=16-step%4;box(g,'#d47a68',x-3,y,2,2);box(g,'#d47a68',x+1,y,2,2);box(g,'#d47a68',x-3,y+2,6,2);box(g,'#d47a68',x-1,y+4,2,1)}
 if(k==='wedding'){box(g,'#6d8060',18,10,2,22);box(g,'#6d8060',64,10,2,22);box(g,'#6d8060',20,8,44,2);for(let j=0;j<8;j++){box(g,j%2?'#f6d2cb':GOLD,20+j*6,7,3,3)}for(let i=0;i<12;i++)box(g,[GOLD,'#f6d2cb','#a4ceaa'][i%3],12+i*6,(i*7+step*2)%29,1,2)}
 if(k==='reward'||k==='game'||act.phase==='reward'){for(let i=0;i<5;i++){const px=x-14+i*7,py=12+(i%2)*5-step%4;box(g,GOLD,px,py,1,5);box(g,GOLD,px-2,py+2,5,1)}}
 if(k==='death')box(g,'#22324466',0,0,96,56);
 if(k==='rest'){box(g,PAPER,x+9,16-step%4,4,1);box(g,PAPER,x+11,17-step%4,1,2)}
}
let audio=null,master=null,limiter=null,musicBus=null,effectBus=null,challengeBus=null,voices=new Set(),effectVoices=new Set(),musicTimer=null,musicStep=0,unlocked=false,lastSound=0,challengeUntil=0;
function ensureAudio(){
 try{if(!audio){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;audio=new AC();master=audio.createGain();musicBus=audio.createGain();effectBus=audio.createGain();challengeBus=audio.createGain();
  limiter=audio.createDynamicsCompressor();limiter.threshold.value=-12;limiter.knee.value=12;limiter.ratio.value=6;limiter.attack.value=.003;limiter.release.value=.15;
  for(const b of [musicBus,effectBus,challengeBus])b.connect(limiter);limiter.connect(master);master.connect(audio.destination);applyAudio()}
  if(audio.state==='suspended'||audio.state==='interrupted')audio.resume().then(()=>{unlocked=true;updateMusic()}).catch(()=>{});else unlocked=audio.state==='running';
  return true
 }catch(e){return false}
}
function applyAudio(){if(!audio)return;const t=audio.currentTime;master.gain.setTargetAtTime(av.volume,t,.025);effectBus.gain.cancelScheduledValues(t);if(av.effects)effectBus.gain.setTargetAtTime(3.4*av.effectsVolume,t,.02);else{effectBus.gain.value=0;effectBus.gain.setValueAtTime(0,t)};musicBus.gain.setTargetAtTime(av.music&&!document.hidden&&!live?.key?.startsWith('sound-')?(effectVoices.size?.20:.62)*av.musicVolume:0,t,.04);challengeBus.gain.setTargetAtTime(.9,t,.02)}
function tone(f,delay,len,amp,type,bus,end=f){
 if(!audio||audio.state!=='running'||!bus)return;
 const o=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime+delay;
 o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,end),t+len);
 v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(Math.max(.0002,amp),t+.018);v.gain.exponentialRampToValueAtTime(.0001,t+len);
 o.connect(v).connect(bus);voices.add(o);if(bus===effectBus)effectVoices.add(o);o.onended=()=>{voices.delete(o);effectVoices.delete(o);o.disconnect();v.disconnect();if(bus===effectBus&&!effectVoices.size)applyAudio()};o.start(t);o.stop(t+len+.01)
}
const SFX={
 stretch:[[330,0,.16,.11,'sine',440],[440,.18,.18,.11,'sine',550]],
 clap:[[620,0,.07,.13,'triangle',390],[620,.12,.07,.13,'triangle',390]],
 laugh:[[490,0,.11,.1,'sine',620],[590,.14,.12,.1,'sine',720],[500,.28,.15,.09,'sine',650]],
 wave:[[523,0,.12,.10,'sine'],[659,.14,.16,.10,'sine']],
 hello:[[440,0,.12,.10,'sine'],[554,.14,.16,.10,'sine']],
 pickup:[[240,0,.10,.10,'triangle',420],[440,.14,.12,.09,'triangle']],
 touch:[[520,0,.08,.08,'triangle'],[680,.10,.10,.07,'sine']],
 pet:[[392,0,.18,.10,'sine'],[523,.20,.24,.10,'sine']],

 cry:[[330,0,.19,.12,'sine',220],[390,.2,.23,.1,'sine',250]],
 smile:[[523,0,.13,.1,'sine'],[659,.12,.16,.1,'sine']],
 observe:[[392,0,.12,.07,'triangle'],[494,.13,.13,.06,'triangle']],
 reach:[[330,0,.12,.08,'triangle',440]],
 listen:[[440,0,.22,.07,'sine'],[494,.24,.17,.06,'sine']],
 play:[[523,0,.1,.09,'triangle'],[392,.12,.1,.08,'triangle'],[659,.24,.15,.09,'triangle']],
 read:[[1050,0,.085,.09,'triangle',420],[840,.14,.09,.08,'triangle',360]],
 train:[[245,0,.13,.13,'triangle',125],[280,.23,.15,.12,'triangle',140]],
 craft:[[420,0,.09,.12,'triangle',180],[510,.17,.09,.10,'triangle',210]],
 talk:[[310,0,.13,.07,'sine',410],[370,.16,.16,.07,'sine',300]],
 walk:[[240,0,.10,.10,'triangle',120],[275,.19,.10,.09,'triangle',140]],
 rest:[[392,0,.35,.085,'sine'],[523,.24,.45,.07,'sine']],
 care:[[392,0,.22,.08,'sine'],[523,.2,.3,.08,'sine']],
 gift:[[523,0,.12,.08,'triangle'],[784,.12,.22,.08,'sine']],
 wedding:[[392,0,.24,.12,'sine'],[523,.22,.26,.12,'sine'],[659,.46,.30,.12,'sine'],[784,.74,.55,.13,'sine']],
 death:[[330,0,.35,.07,'sine'],[262,.3,.55,.06,'sine']],
 reward:[[523,0,.14,.12,'sine'],[659,.14,.15,.12,'sine'],[880,.29,.32,.13,'sine']],
 game:[[440,0,.12,.08,'triangle'],[587,.12,.16,.08,'triangle']],
 gameResult:[[392,0,.12,.08,'triangle'],[523,.13,.12,.08,'triangle'],[659,.26,.25,.08,'triangle']],
 gameFailed:[[330,0,.15,.06,'sine'],[262,.16,.23,.05,'sine']]
};
let lastPriority=0;
function playEffect(k,place){
 const priority=['wedding','death','reward','gameResult','gameFailed','care'].includes(k)?2:1;
 if(!av.effects||document.hidden||Date.now()<challengeUntil||live?.key?.startsWith('sound-')||(Date.now()-lastSound<240&&priority<=lastPriority)||(effectVoices.size&&lastPriority>priority))return;
 const now=Date.now();lastSound=now;lastPriority=priority;
 const play=()=>{if(!av.effects||document.hidden||Date.now()-now>650||lastSound!==now)return;for(const o of effectVoices)try{o.stop()}catch(e){};for(const [f,d,l,a,t,end] of SFX[k]||SFX.observe)tone(f,d,l,a,t,effectBus,end||f);if(['forest','field','road'].includes(place)&&['walk','observe','train','play'].includes(k))tone(1150,.28,.17,.018,'sine',effectBus,850);applyAudio()};
 if(audio?.state==='running')play();else if(audio)audio.resume().then(play).catch(()=>{})
}
const melody=[262,330,392,330,294,349,440,349,262,330,392,523,294,349,392,330];
function updateMusic(){
 applyAudio();const on=av.music&&unlocked&&!document.hidden&&!live?.key?.startsWith('sound-');
 if(!on){if(musicTimer)clearInterval(musicTimer);musicTimer=null;return}
 if(musicTimer)return;
 musicTimer=setInterval(()=>{if(!av.music||document.hidden||live?.key?.startsWith('sound-')){updateMusic();return}
 const i=musicStep++%melody.length; tone(melody[i],0,.75,.11,'sine',musicBus);if(i%4===0)tone(melody[i]/2,0,1.2,.09,'sine',musicBus)},850)
}
function playChallengeTones(f){
 if(Date.now()<challengeUntil)return false;
 if(!ensureAudio())return false;for(const o of effectVoices)try{o.stop()}catch(e){};challengeUntil=Date.now()+1250;applyAudio();updateMusic();
 // This is required gameplay audio, not optional feedback. Master volume still applies.
 const play=()=>{tone(f[0],0,.4,.24,'sine',challengeBus);tone(f[1],.6,.4,.24,'sine',challengeBus)};
 if(audio.state==='running')play();else audio.resume().then(play).catch(()=>{});
 return true
}
function unlockAudio(){if(av.effects||av.music||live?.key?.startsWith('sound-')){ensureAudio();updateMusic()}}
document.addEventListener('pointerdown',unlockAudio,{capture:true,passive:true});
document.addEventListener('click',unlockAudio,{capture:true,passive:true});
document.addEventListener('keydown',unlockAudio,{capture:true});
document.addEventListener('visibilitychange',()=>{updateMusic();if(document.hidden){for(const o of voices)try{o.stop()}catch(e){};audio?.suspend().catch(()=>{})}else if(unlocked&&audio){audio.resume().then(updateMusic).catch(()=>{})}});
let feedbackTimer=null,feedbackFrame=null,feedbackNode=null;
function clearFeedback(){clearTimeout(feedbackTimer);clearInterval(feedbackFrame);feedbackTimer=feedbackFrame=null;feedbackNode?.remove();feedbackNode=null}
function actionFeedback(label,target,phase,record){
 try{
  const kind=phase==='reward'?(MOTIONS[label]||'reward'):phase.startsWith('game')?'game':phase==='wedding'?'wedding':phase==='birth'?'care':phase==='death'?'death':motionFor(label);
  const sound=phase==='reward'?'reward':phase==='game-result'?(record?.grade==='Failed'?'gameFailed':'gameResult'):kind;
  updateMusic();clearFeedback();
  const actor=S.me,other=R(target),who=[actor,...(other&&other!==actor&&P(other)?[other]:[])].filter(i=>P(i));
  const place=phase==='wedding'?'village':phase==='death'?'field':phase.startsWith('game')?'home':record?.place||PLACE[label]||current()[0];
  const earned=phase!=='reward'||record?.xp||Object.keys(record?.attrs||{}).length||record?.mood||record?.aff||record?.points;
  if(earned)playEffect(sound,place);
  if(phase==='start'||phase==='event'){if(typeof refreshCurrentScene==='function')refreshCurrentScene();paint();return}
  const heading=phase==='reward'?'Action result':phase==='game-result'?'Mind Games':label;
  const text=phase==='reward'?(record?.attrs?Object.entries(record.attrs).map(([k,v])=>`${k} +${v}`).concat(record.xp?[`${record.skill} +${record.xp} XP`]:[],record.mood?[`Mood: ${record.mood}`]:[],record.aff?[`Affinity +${record.aff}`]:[],record.trust?[`Trust +${record.trust}`]:[]).join(' · ')||'No growth earned.':label):phase==='game-result'?`${record.grade} · +${record.points}`:label;
  const n=document.createElement('aside');n.className='action-feedback';n.setAttribute('role','status');
  const title=document.createElement('strong');title.textContent=heading;n.append(title);
  if(animationEnabled()&&who.length&&['wedding','birth','death','game-start','game-result'].includes(phase)&&!S.task){const c=document.createElement('canvas');c.width=96;c.height=56;c.className='action-preview';n.append(c);let t=0;const act={kind,actor,target:other,phase};const draw=()=>{if(!animationEnabled()||document.hidden)return;draw_(c,place,who,t++,act)};draw();feedbackFrame=setInterval(draw,125)}
  const msg=document.createElement('small');msg.textContent=text;n.append(msg);document.body.append(n);feedbackNode=n;
  feedbackTimer=setTimeout(clearFeedback,phase==='wedding'||phase==='birth'?3800:2600)
 }catch(e){console.warn('Optional action feedback:',e)}
}
function saveAV(){try{localStorage.setItem(AV_KEY,JSON.stringify(av))}catch(e){}applyAudio();updateMusic();if(!av.effects){for(const o of effectVoices)try{o.stop()}catch(e){}}if(!av.animation){clearFeedback();paint()}}
const avPeople=people;people=()=>{avPeople();const profile=$('profile'),anchor=profile.querySelector('#language')?.closest('label')||profile.querySelector('#reset');if(!anchor)return;
 anchor.insertAdjacentHTML('afterend',`<div class="card av-settings"><label>Sound Effects <input type="checkbox" data-av="effects"${av.effects?' checked':''}></label><label>Background Music <input type="checkbox" data-av="music"${av.music?' checked':''}></label><label>Master Volume <input type="range" min="0" max="100" value="${Math.round(av.volume*100)}" data-av="volume" aria-label="Master Volume"><output data-out="volume">${Math.round(av.volume*100)}%</output></label><label>Sound Effects Volume <input type="range" min="0" max="100" value="${Math.round(av.effectsVolume*100)}" data-av="effectsVolume" aria-label="Sound Effects Volume"><output data-out="effectsVolume">${Math.round(av.effectsVolume*100)}%</output></label><label>Music Volume <input type="range" min="0" max="100" value="${Math.round(av.musicVolume*100)}" data-av="musicVolume" aria-label="Music Volume"><output data-out="musicVolume">${Math.round(av.musicVolume*100)}%</output></label><label>Animation <input type="checkbox" data-av="animation"${av.animation?' checked':''}></label><small>Sound Match uses gameplay audio even when sound effects are off. Tap to enable audio.</small></div>`);
 const panel=profile.querySelector('.av-settings');panel.oninput=e=>{const k=e.target.dataset.av;if(!k)return;av[k]=['volume','effectsVolume','musicVolume'].includes(k)?+e.target.value/100:e.target.checked;const out=panel.querySelector(`[data-out="${k}"]`);if(out)out.textContent=e.target.value+'%';if(av.effects||av.music)ensureAudio();saveAV()}
};
render();
