// Pixel action feedback uses the existing scene renderer and character appearance.
// Sound is synthesized locally; no downloads, permissions, or external assets.
const AV_KEY='le-av-settings-v1';
let av={effects:true,music:false,volume:.45,animation:!matchMedia('(prefers-reduced-motion: reduce)').matches};
try{const saved=JSON.parse(localStorage.getItem(AV_KEY)||'null');if(saved)av={...av,...saved}}catch(e){}
av.volume=Number.isFinite(+av.volume)?Math.max(0,Math.min(1,+av.volume)):.45;
function animationEnabled(){return !!av.animation}
const MOTION_GROUPS={
 cry:['Cry for attention','Cry'],
 smile:['Smile','Babble back'],
 observe:['Watch the room','Look around','Stare','Watch the others','Look around the cart','Wander and think'],
 reach:['Reach for something','Reach out','Show what you found'],
 listen:['Listen to a voice','Listen quietly','Ask about the war he saw'],
 play:['Play','Play together','Invent a fairer game'],
 read:['Practise words','Follow an interest','Study','Read a book','Study hard','Knowledge','Ask questions'],
 train:['Train your body','Practise a skill','Try to walk','Race him','Ask to learn','Strength'],
 craft:['Help at home','Try a trade','Village work','Help all season','Help the family','Help repair it'],
 talk:['Spend time with friends','Visit friends','Time with family','Manage family matters','Teach the young','Advise neighbours','Tell family stories','Sit with old friends','Chat with family','Chat with classmates','Organise the children','Serve the community','Gather helpers','Share your experience','Tell its story','Help sell goods'],
 walk:['Explore nearby','Explore further','Travel and explore','Walk the land','Outing with family','Take a walk','Fetch an adult','Walk away'],
 rest:['Rest in the sun','Rest','Reflect on your life','Fall asleep beside her','Stay home','Keep it close','Let them find their way','Ignore him','Turn away'],
 care:['Cuddle with family','Care for it','A new child','A new life'],
 gift:['Give a gift','Send a gift'],
 wedding:['A wedding'],
 death:['End of life']
};
const MOTIONS=Object.fromEntries(Object.entries(MOTION_GROUPS).flatMap(([k,v])=>v.map(s=>[s,k])));
function motionFor(label){return MOTIONS[label]||'observe'}
const INK='#443b42',GOLD='#ffe19a',PAPER='#f7edd0';
function drawActionActor(g,id,L,a,s,x,t,act,i){
 const k=act.kind,hero=id===act.actor,other=id===act.target,step=t%8,up=step<4?1:0,move=hero&&(k==='walk'||k==='train'||k==='play');
 const offset=move?(step<4?step:8-step)-2:0,head=hero&&k==='observe'?(step<4?-1:1):0;
 const y=52-s-(hero&&['cry','play','train','smile'].includes(k)?up:0),h=Math.max(4,Math.round(s*.45)),body=Math.max(4,s-h),xx=x+offset;
 const skin=L.skin,cloth=L.cloth,hair=a>=65?'#c9ccd1':L.hair;
 box(g,'#00000033',x-1,51,11,2);
 // Age-appropriate body: infants remain low, older people use shorter, slower gestures.
 const foot=a<3?1:2,arm=Math.max(2,Math.round(s*.25)),swing=a>=65?step%2:up;
 box(g,cloth,xx+1,y+h,7,body-foot);
 if(a>=3){box(g,INK,xx+1,y+s-foot,3,foot+(move?swing:0));box(g,INK,xx+5,y+s-foot,3,foot+(move?1-swing:0))}
 else box(g,cloth,xx,y+s-2,9,2);
 box(g,skin,xx+1+head,y,7,h);box(g,hair,xx+head,y-1,9,Math.min(3,h-1));
 const eyeY=y+Math.max(2,Math.floor(h*.5)),mouthY=y+h-1;
 if(hero&&k==='cry'){box(g,INK,xx+2,eyeY,2,1);box(g,INK,xx+5,eyeY,2,1);box(g,'#a8584a',xx+4,mouthY,2,2);box(g,'#8cd7f5',xx+2,eyeY+1+step%3,1,2);box(g,'#8cd7f5',xx+6,eyeY+1+(step+1)%3,1,2)}
 else{box(g,L.eye,xx+2+head,eyeY,1,1);box(g,L.eye,xx+6+head,eyeY,1,1);if(hero&&['smile','wedding','reward','game'].includes(k)){box(g,'#a8584a',xx+3,mouthY,3,1);box(g,'#a8584a',xx+2,mouthY-1,1,1);box(g,'#a8584a',xx+6,mouthY-1,1,1)}else box(g,'#a8584a',xx+4+head,mouthY,2,1)}
 const shoulder=y+h+1;
 let lift=0;if(hero&&['reach','gift','train','craft','play','talk','care','wedding'].includes(k))lift=arm-1+(swing?1:0);if(other&&['talk','gift','care','wedding'].includes(k))lift=arm-1;
 box(g,skin,xx-1,shoulder-lift,2,arm);box(g,skin,xx+8,shoulder-(hero&&k==='train'?arm-lift:lift),2,arm);
 if(hero&&k==='read'){box(g,PAPER,xx-1,shoulder+1,11,4);box(g,'#ac7652',xx+4,shoulder+1,1,4);box(g,step<4?'#fff8e6':'#d4b98b',xx+5,shoulder+1,4,3)}
 if(hero&&k==='craft'){box(g,'#8b6247',xx+9,shoulder-lift-2,1,5);box(g,'#8d9aa0',xx+7,shoulder-lift-3,5,2)}
 if(hero&&k==='train'&&a>=12){box(g,'#a8b1b4',xx-3,shoulder-lift-2,5,2);box(g,'#a8b1b4',xx+7,shoulder-2,5,2)}
 if(hero&&k==='play'){box(g,'#e2a355',xx+11,47-(step<4?step:8-step),3,3)}
 if(hero&&k==='gift'){box(g,'#d47a68',xx+9,shoulder-lift,5,4);box(g,GOLD,xx+11,shoulder-lift,1,4)}
 if(hero&&k==='rest'){box(g,'#8b6247',xx-2,49,13,2)}
}
function drawActionProps(g,act,who,t){
 const k=act.kind,step=t%8,actor=who.indexOf(act.actor),x=who.length===1?48:28+Math.max(0,actor)*22;
 if(k==='talk'||k==='listen'){for(let i=0;i<3;i++)box(g,i===step%3?GOLD:PAPER,x-4+i*3,17+(i===1?0:1),2,2)}
 if(k==='observe'){box(g,PAPER,x+(step<4?-12:9),21,3,1);box(g,PAPER,x+(step<4?-11:10),20,1,3)}
 if(k==='wedding'||k==='care'||k==='smile'){const y=16-step%4;box(g,'#d47a68',x-3,y,2,2);box(g,'#d47a68',x+1,y,2,2);box(g,'#d47a68',x-3,y+2,6,2);box(g,'#d47a68',x-1,y+4,2,1)}
 if(k==='wedding'){box(g,'#6d8060',18,10,2,22);box(g,'#6d8060',64,10,2,22);box(g,'#6d8060',20,8,44,2);for(let j=0;j<8;j++){box(g,j%2?'#f6d2cb':GOLD,20+j*6,7,3,3)}for(let i=0;i<12;i++)box(g,[GOLD,'#f6d2cb','#a4ceaa'][i%3],12+i*6,(i*7+step*2)%29,1,2)}
 if(k==='reward'||k==='game'||act.phase==='reward'){for(let i=0;i<5;i++){const px=x-14+i*7,py=12+(i%2)*5-step%4;box(g,GOLD,px,py,1,5);box(g,GOLD,px-2,py+2,5,1)}}
 if(k==='death')box(g,'#22324466',0,0,96,56);
 if(k==='rest'){box(g,PAPER,x+9,16-step%4,4,1);box(g,PAPER,x+11,17-step%4,1,2)}
}
let audio=null,master=null,musicBus=null,effectBus=null,challengeBus=null,voices=new Set(),effectVoices=new Set(),musicTimer=null,musicStep=0,unlocked=false,lastSound=0,challengeUntil=0;
function ensureAudio(){
 try{if(!audio){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;audio=new AC();master=audio.createGain();musicBus=audio.createGain();effectBus=audio.createGain();challengeBus=audio.createGain();
  for(const b of [musicBus,effectBus,challengeBus])b.connect(master);master.connect(audio.destination);applyAudio()}
  if(audio.state==='suspended')audio.resume().then(()=>{unlocked=true;updateMusic()}).catch(()=>{});else unlocked=audio.state==='running';
  return true
 }catch(e){return false}
}
function applyAudio(){if(!audio)return;const t=audio.currentTime;master.gain.setTargetAtTime(av.volume,t,.025);effectBus.gain.setTargetAtTime(av.effects?1:0,t,.02);musicBus.gain.setTargetAtTime(av.music&&!document.hidden&&!live?.key?.startsWith('sound-')?0.16:0,t,.04);challengeBus.gain.setTargetAtTime(.65,t,.02)}
function tone(f,delay,len,amp,type,bus,end=f){
 if(!audio||audio.state!=='running'||!bus)return;
 const o=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime+delay;
 o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,end),t+len);
 v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(Math.max(.0002,amp),t+.018);v.gain.exponentialRampToValueAtTime(.0001,t+len);
 o.connect(v).connect(bus);voices.add(o);if(bus===effectBus)effectVoices.add(o);o.onended=()=>{voices.delete(o);effectVoices.delete(o);o.disconnect();v.disconnect()};o.start(t);o.stop(t+len+.01)
}
const SFX={
 cry:[[330,0,.19,.12,'sine',220],[390,.2,.23,.1,'sine',250]],
 smile:[[523,0,.13,.1,'sine'],[659,.12,.16,.1,'sine']],
 observe:[[392,0,.12,.07,'triangle'],[494,.13,.13,.06,'triangle']],
 reach:[[330,0,.12,.08,'triangle',440]],
 listen:[[440,0,.22,.07,'sine'],[494,.24,.17,.06,'sine']],
 play:[[523,0,.1,.09,'triangle'],[392,.12,.1,.08,'triangle'],[659,.24,.15,.09,'triangle']],
 read:[[720,0,.055,.045,'triangle',240],[620,.12,.055,.04,'triangle',220]],
 train:[[100,0,.1,.12,'triangle',50],[115,.2,.12,.1,'triangle',55]],
 craft:[[180,0,.08,.1,'triangle',75],[210,.15,.08,.08,'triangle',90]],
 talk:[[310,0,.13,.07,'sine',410],[370,.16,.16,.07,'sine',300]],
 walk:[[95,0,.09,.08,'triangle',45],[110,.18,.09,.08,'triangle',50]],
 rest:[[294,0,.35,.06,'sine'],[392,.16,.45,.04,'sine']],
 care:[[392,0,.22,.08,'sine'],[523,.2,.3,.08,'sine']],
 gift:[[523,0,.12,.08,'triangle'],[784,.12,.22,.08,'sine']],
 wedding:[[392,0,.35,.07,'sine'],[523,.13,.35,.07,'sine'],[659,.26,.45,.07,'sine'],[784,.39,.55,.06,'sine']],
 death:[[330,0,.35,.07,'sine'],[262,.3,.55,.06,'sine']],
 reward:[[523,0,.13,.09,'sine'],[659,.12,.14,.09,'sine'],[784,.24,.28,.09,'sine']],
 game:[[440,0,.12,.08,'triangle'],[587,.12,.16,.08,'triangle']],
 gameResult:[[392,0,.12,.08,'triangle'],[523,.13,.12,.08,'triangle'],[659,.26,.25,.08,'triangle']],
 gameFailed:[[330,0,.15,.06,'sine'],[262,.16,.23,.05,'sine']]
};
function playEffect(k,place){
 if(!av.effects||document.hidden||Date.now()<challengeUntil||live?.key?.startsWith('sound-')||Date.now()-lastSound<240)return;
 const now=Date.now();lastSound=now;
 const play=()=>{if(!av.effects||document.hidden||Date.now()-now>650||lastSound!==now)return;for(const o of effectVoices)try{o.stop()}catch(e){};for(const [f,d,l,a,t,end] of SFX[k]||SFX.observe)tone(f,d,l,a,t,effectBus,end||f);if(['forest','field','road'].includes(place)&&['walk','observe','train','play'].includes(k))tone(1150,.28,.17,.018,'sine',effectBus,850)};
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
 if(!ensureAudio())return false;challengeUntil=Date.now()+1250;applyAudio();updateMusic();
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
  playEffect(sound,place);
  const heading=phase==='reward'?'Action result':phase==='game-result'?'Mind Games':label;
  const text=phase==='reward'?(record?.attrs?Object.entries(record.attrs).map(([k,v])=>`${k} +${v}`).concat(record.xp?[`${record.skill} +${record.xp} XP`]:[],record.mood?[`Mood: ${record.mood}`]:[],record.aff?[`Affinity +${record.aff}`]:[],record.trust?[`Trust +${record.trust}`]:[]).join(' · ')||label:label):phase==='game-result'?`${record.grade} · +${record.points}`:label;
  const n=document.createElement('aside');n.className='action-feedback';n.setAttribute('role','status');
  const title=document.createElement('strong');title.textContent=heading;n.append(title);
  if(animationEnabled()&&who.length){const c=document.createElement('canvas');c.width=96;c.height=56;c.className='action-preview';n.append(c);let t=0;const act={kind,actor,target:other,phase};const draw=()=>{if(!animationEnabled()||document.hidden)return;draw_(c,place,who,t++,act)};draw();feedbackFrame=setInterval(draw,125)}
  const msg=document.createElement('small');msg.textContent=text;n.append(msg);document.body.append(n);feedbackNode=n;
  feedbackTimer=setTimeout(clearFeedback,phase==='wedding'||phase==='birth'?3800:2600)
 }catch(e){console.warn('Optional action feedback:',e)}
}
function saveAV(){try{localStorage.setItem(AV_KEY,JSON.stringify(av))}catch(e){}applyAudio();updateMusic();if(!av.animation){clearFeedback();paint()}}
const avPeople=people;people=()=>{avPeople();const profile=$('profile'),anchor=profile.querySelector('#language')?.closest('label')||profile.querySelector('#reset');if(!anchor)return;
 anchor.insertAdjacentHTML('afterend',`<div class="card av-settings"><label>Sound Effects <input type="checkbox" data-av="effects"${av.effects?' checked':''}></label><label>Background Music <input type="checkbox" data-av="music"${av.music?' checked':''}></label><label>Volume <input type="range" min="0" max="100" value="${Math.round(av.volume*100)}" data-av="volume" aria-label="Volume"><output>${Math.round(av.volume*100)}%</output></label><label>Animation <input type="checkbox" data-av="animation"${av.animation?' checked':''}></label><small>Sound Match uses gameplay audio even when sound effects are off. Tap to enable audio.</small></div>`);
 const panel=profile.querySelector('.av-settings');panel.oninput=e=>{const k=e.target.dataset.av;if(!k)return;av[k]=k==='volume'?+e.target.value/100:e.target.checked;if(k==='volume')panel.querySelector('output').textContent=e.target.value+'%';if(av.effects||av.music)ensureAudio();saveAV()}
};
render();
