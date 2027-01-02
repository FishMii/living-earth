/* Living Earth Environment Art Library V1.0.
   A sunlit fantasy household and garden, with night/season/weather variations.
   Warm cream, moss, teal, terracotta, golden ochre and deep plum ink.
   Layer order: sky, distant hills, architecture, furnishings, floor/ground,
   static character references, foreground detail. No external assets.
   All scene geometry is stable by room type and home ID; motion is CSS only. */
window.LEEnvironmentArt=(()=>{
'use strict';
const I='#49313a',cream='#fff1d5',wood='#a66a47',darkWood='#77503f',gold='#efb83e',green='#58a845',teal='#4b8c83';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const hash=s=>[...String(s)].reduce((n,c)=>(Math.imul(n,31)+c.charCodeAt(0))>>>0,7);
const p=(d,f='none',s=I,w=3,extra='')=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
const r=(x,y,w,h,f,s=I,rx=0,sw=3)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" stroke="${s}" stroke-width="${sw}"/>`;
const e=(x,y,rx,ry,f,s='none',w=3)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
const g=(s,t='',cls='')=>`<g${t?` transform="${t}"`:''}${cls?` class="${cls}"`:''}>${s}</g>`;
const line=(d,s=darkWood,w=2)=>p(d,'none',s,w);
const star=(x,y,a=6,f=cream)=>p(`M${x} ${y-a}q1 ${a-1} ${a} ${a}q-${a-1} 1 -${a} ${a}q-1 -${a-1} -${a} -${a}q${a-1} -1 ${a} -${a}Z`,f,'none');
const palettes={
 Winter:{grass:'#e6e9d7',hill:'#a6c5bb',far:'#c1d6d0',leaf:'#7ca49b',light:'#d9e9df',flowers:'#f4d18b'},
 Spring:{grass:'#a8d56e',hill:'#7cb86b',far:'#b5d8a2',leaf:'#4f9f54',light:'#b1d873',flowers:'#ef8798'},
 Summer:{grass:'#8ec35b',hill:'#67a65c',far:'#a6cf8b',leaf:'#408a4d',light:'#9fc85d',flowers:'#f5cb59'},
 Autumn:{grass:'#d9b66b',hill:'#c19b56',far:'#d8c59a',leaf:'#cf854b',light:'#f0bd6b',flowers:'#c56e63'}
};
const outdoor=new Set(['garden','yard','village','forest','field','road','market','coast','mountain','castle','town','waterfall']);
const roomNames={bedroom:'Bedroom',guestroom:'Guest room',livingroom:'Living room',kitchen:'Kitchen',bathroom:'Washroom',hallway:'Hallway',workroom:'Workshop',study:'Study',pantry:'Pantry',storeroom:'Storeroom',garden:'Garden',yard:'Yard',village:'Village',forest:'Forest',field:'Field',road:'Road',market:'Market',school:'School',coast:'Coast',mountain:'Mountain',castle:'Castle',town:'Town',waterfall:'Waterfall',home:'Home'};
function sky(c){
 const n=c.night,wet=['Rain','Snow','Cloudy'].includes(c.weather),d=c.dusk;
 const color=n?'#294b66':wet?'#a9cbd0':d?'#f3b987':'#a9dbe9';
 let s=r(0,0,1000,600,color,'none');
 s+=p('M0 180Q180 220 390 170T760 182T1000 166V350H0Z',n?'#42657a':d?'#f9d7a3':'#d3e9dc','none');
 if(n){s+=e(820,92,37,37,'#fff0b8')+e(837,80,34,34,color);for(let j=0;j<15;j++)s+=star(35+(j*137)%920,18+(j*61)%140,j%3===0?6:3)}
 else if(!wet){s+=e(820,94,57,57,'#fff1bc','none')+e(820,94,37,37,'#ffda7e','#d7a456',2)}
 const cloud=(x,y,k)=>g(p('M0 31Q-4 12 22 12Q27-7 51 3Q71-10 88 11Q115 6 124 26Q132 43 99 44H20Q0 44 0 31Z',n?'#8daab6':'#fff8e8','none')+p('M8 35Q40 43 112 35','none',n?'#66899e':'#dce8df',3),`translate(${x} ${y}) scale(${k})`);
 const clouds=(y,cl)=>g([-1000,0].map(dx=>cloud(dx+70,y,1.25)+cloud(dx+460,y+36,.8)).join(''),'',cl);
 s+=clouds(80,'le-cloud')+clouds(17,'le-cloud-slow');
 return s
}
function hills(c,P){
 return p('M0 250Q130 135 280 237Q430 98 570 220Q740 110 1000 220V420H0Z',c.night?'#527d7c':P.far,'none')+
 p('M0 330Q160 180 340 290Q510 184 670 292Q840 160 1000 270V600H0Z',c.night?'#406e66':P.hill,'none')+
 p('M0 390Q250 300 500 380T1000 350V600H0Z',c.night?'#477a64':P.grass,'none')
}
function tree(x,y,k,P){
 let s=p('M-12 0Q-4-65-10-105L8-105Q2-65 17 0Z',wood)+line('M2-10Q-3-50 0-79','#d69b66',3);
 s+=g(p('M-65-91Q-88-128-50-151Q-45-193-6-180Q28-206 51-163Q91-161 81-118Q99-91 65-72Q25-55 0-70Q-40-51-65-91Z',P.leaf)+p('M-58-133Q-38-174-5-161Q22-181 44-151Q7-158-10-131Q-32-111-58-133Z',P.light,'none')+line('M-31-112q13 9 23-2M28-96q14 4 22-9',P.light,4),'','le-leaves');
 return g(s,`translate(${x} ${y}) scale(${k})`)
}
function flowers(x,y,P,k=1){
 return g(g(line('M0 0q-4-20-14-28M0 0q5-20 18-25M0 0v-40','#487e49',3)+e(-15,-28,8,6,P.flowers,I,2)+e(18,-25,7,6,P.flowers,I,2)+e(0,-40,8,7,cream,I,2)+e(0,-40,3,3,gold),'','le-leaves'),`translate(${x} ${y}) scale(${k})`)
}
function cottage(x,y,k,c,roof='#b85e53'){
 let s=e(0,4,120,17,'#49313a22')+r(-95,-113,190,112,'#f4d49c',I,5)+p('M-119-105L-12-206Q0-216 12-206L119-105Z',roof)+p('M-119-105L-12-206L-2-191L-98-105Z','#e28b68','none')+line('M-72-149L73-149M-98-123H98','#8f5147',3);
 s+=r(28,-180,22,51,wood,I,3)+r(24,-184,30,9,darkWood,I,3)+p('M-22 0V-60Q0-89 22-60V0Z',darkWood)+line('M-15-55V-7','#c28d5c',3)+e(12,-30,3,3,gold);
 for(const a of [-65,65])s+=r(a-16,-81,32,38,wood,I,4)+r(a-12,-77,24,30,c.night?'#ffda83':'#8bc3d6',I,3,2)+line(`M${a} -77v30M${a-12} -62h24`,darkWood,2);
 return g(s,`translate(${x} ${y}) scale(${k})`)
}
function weatherLayer(c){
 if(!['Rain','Snow'].includes(c.weather))return '';
 const snow=c.weather==='Snow';let s='';
 for(let j=0;j<28;j++){const x=(j*137+33)%1000,y=(j*83+17)%600;
  for(const dy of [-600,0])s+=snow?e(x,y+dy,3+j%3,3+j%3,'#fff9e9'):line(`M${x} ${y+dy}l-7 23`,'#e0f3f5',2.4)}
 return g(s,'',snow?'le-weather le-snow':'le-weather')
}
function landscape(c,P){
 let s=sky(c)+hills(c,P);
 const room=c.room;
 if(['mountain','waterfall'].includes(room)){
  s+=p('M0 320L210 75L355 280L540 48L775 300L930 105L1000 260V390H0Z','#7fa4a8')+p('M140 158L210 75L279 174L236 153L211 181L181 149Z','#f5f0dd')+p('M463 143L540 48L623 147L574 131L543 160L514 125Z','#f5f0dd');
 }
 if(['garden','yard','village','town','road','market','castle'].includes(room)){
  s+=cottage(175,360,.78,c,c.roof)+cottage(805,340,.64,c,'#5b8f8c');
  if(['village','town','market','castle'].includes(room))s+=cottage(510,325,.56,c,'#9a75b3');
 }
 if(room==='castle')s+=r(385,145,230,180,'#e4caa4',I,6)+r(360,110,65,220,'#ead6b5',I,6)+r(575,110,65,220,'#ead6b5',I,6)+p('M345 112L392 48L440 112ZM560 112L608 48L655 112Z','#7956b8')+p('M470 325V251Q500 215 530 251V325Z',darkWood);
 if(room==='forest'){for(let j=0;j<6;j++)s+=tree(60+j*180,365+(j%2)*35,.95+(j%3)*.14,P)}
 else{s+=tree(100,460,1.25,P)+tree(890,440,1.35,P)}
 if(['coast','waterfall'].includes(room)){
  s+=p('M0 410Q260 355 540 412T1000 390V600H0Z','#72b8cb')+p('M0 435Q260 380 540 437T1000 415','none','#e8f5e7',6);
  for(let j=0;j<5;j++)s+=p(`M0 ${460+j*28}Q260 ${440+j*28} 540 ${460+j*28}T1000 ${455+j*28}`,'none','#d9f3e9',3,'stroke-dasharray="38 58" class="le-water"');
  if(room==='waterfall')s+=p('M530 185Q570 270 565 440L645 440Q620 270 645 185Z','#b5e4e7')+p('M550 200Q590 300 585 430M620 200Q598 300 620 430','none','#fff8e8',5,'stroke-dasharray="38 58" class="le-water"');
 }else{
  s+=p('M465 342Q500 396 430 440Q350 496 278 600H728Q605 516 554 453Q514 407 526 342Z','#e8c78b','none')+line('M467 370Q490 414 445 450Q377 507 324 574','#f5e0b2',4);
  if(room==='field')for(let j=0;j<8;j++)s+=g(line('M0 0v-36M0-16l-11-10M0-22l12-10','#b58b43',4)+e(0,-38,5,10,gold,I,2),`translate(${60+j*40} ${440+j%2*25})`,'le-leaves');
  if(room==='market')s+=g(r(-80,-85,160,85,wood,I,4)+p('M-95-85L-75-132H75L95-85Z','#e98b74')+p('M-58-132L-75-85H-40L-30-132ZM0-132L-10-85H25L25-132ZM58-132L50-85H85L75-132Z',cream,'none')+r(-70,-75,140,15,'#f2d1a2')+e(-30,-78,17,10,gold)+e(25,-78,17,10,'#d86f60'), 'translate(500 410)');
  if(['garden','yard'].includes(room))s+=g(r(-78,-38,156,17,wood,I,5)+r(-75,-10,150,15,wood,I,5)+r(-68,5,12,36,darkWood,I,3)+r(56,5,12,36,darkWood,I,3),'translate(760 455)');
 }
 for(let j=0;j<7;j++)s+=flowers(j<4?22+j*57:780+(j-4)*82,570-(j%2)*22,P,.8+j%3*.12);
 if(c.night)for(let j=0;j<5;j++)s+=g(star(0,0,5,'#f9e7a1'),`translate(${100+j*170} ${350+j%2*50})`,'le-spark');
 return s+weatherLayer(c)
}
function windowArt(c,P){
 const n=c.night,skyColor=n?'#355d76':c.dusk?'#efb887':'#a8dbe8';
 let s=r(70,56,284,230,darkWood,I,14)+r(84,70,256,202,skyColor,I,8);
 s+=`<svg x="84" y="70" width="256" height="202" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" overflow="hidden">${sky(c)+hills(c,P)+weatherLayer(c)}</svg>`;
 s+=line('M212 70V272M84 171H340',darkWood,9)+line('M216 74V268M89 175H335','#d7a475',2)+r(58,270,308,16,wood,I,4);
 const curtain=(flip)=>g(p('M62 55Q104 49 130 56Q108 124 128 170Q113 202 94 272H56Q73 192 62 55Z',c.roof)+p('M71 63Q91 100 86 170Q84 218 69 266','none','#f1ba95',5)+p('M59 169Q93 179 126 168L123 182Q90 193 59 181Z',gold,I,2),'','le-leaves');
 s+=curtain(false)+g(curtain(true),'translate(424 0) scale(-1 1)')+line('M48 48H376',darkWood,7)+e(47,48,7,7,gold,I,2)+e(377,48,7,7,gold,I,2);
 return s
}
function hearth(x,y,k){
 let s=e(0,12,104,12,'#49313a22')+r(-90,-156,180,164,'#bfa18a',I,12)+r(-100,-164,200,20,wood,I,5)+p('M-54 8V-64Q0-133 54-64V8Z','#493b43')+p('M-46 4L-12-11L40 5L12 16Z',darkWood)+g(p('M-34 2Q-52-25-24-51Q-28-20-9-26Q-17-61 9-85Q5-51 29-31Q54-7 29 7Z','#e8894e','none')+p('M-14 6Q-26-15-5-39Q-4-15 7-18Q19-37 24-10Q28 3 13 8Z','#ffda77','none'),'','le-flame')+r(-102,8,204,14,'#d6bca2',I,4);
 for(let j=0;j<3;j++)s+=line(`M-86 ${-135+j*33}h26M60 ${-135+j*33}h26`,'#967c70',2);
 return g(s,`translate(${x} ${y}) scale(${k})`)
}
function bed(x,y,k,accent){
 let s=e(0,19,145,20,'#49313a22')+r(-135,-133,270,146,wood,I,16)+r(-124,-118,248,119,'#d9a979',I,10)+r(-121,-85,242,90,cream,I,12)+r(-110,-77,92,35,'#fff9e9','#b59b82',12,2)+p('M-17-83H111Q126-83 126-63V9H-17Z',accent)+p('M-17-83H111V-67H-17Z','#f4d79e',I,2)+line('M5-52V-2M37-52V-2M69-52V-2M101-52V-2','#ffffff65',3)+r(-137,0,274,18,darkWood,I,5)+r(-129,16,15,20,wood,I,3)+r(114,16,15,20,wood,I,3);
 return g(s,`translate(${x} ${y}) scale(${k})`)
}
function shelf(x,y,k,books=true){
 let s=r(-82,-172,164,172,wood,I,8)+r(-70,-158,140,143,darkWood,I,4);
 for(let row=0;row<3;row++){
  if(books)for(let j=0;j<5;j++){const col=['#6a9c88','#d78369','#e9c46d','#8e75ad','#79a7bc'][j];s+=r(-61+j*24,-153+row*48+(j%2)*7,18,34-(j%2)*7,col,I,2,2)+line(`M${-57+j*24} ${-145+row*48}h10`,cream,2)}
  else for(let j=0;j<3;j++)s+=e(-47+j*47,-131+row*48,17,19,['#e0b67b','#7db5b4','#d88b73'][j],I,2)+r(-59+j*47,-151+row*48,24,7,wood,I,3,2);
  s+=r(-74,-113+row*48,148,7,'#c78f60',I,2,2)
 }
 return g(s,`translate(${x} ${y}) scale(${k})`)
}
function table(x,y,k,kind){
 let s=e(0,18,120,13,'#49313a22')+r(-87,-67,15,87,darkWood,I,4)+r(72,-67,15,87,darkWood,I,4)+r(-105,-83,210,24,wood,I,7)+p('M-105-83L-85-101H85L105-83Z','#d4a071')+line('M-70-92H68','#f1c18a',2);
 if(kind==='study')s+=p('M-53-101L-12-109L22-101L60-108V-88L22-81L-12-88L-53-81Z',cream)+line('M22-101V-81M-40-94l22-5M31-94l19-4','#b49a73',2)+r(65,-119,14,19,'#7956b8',I,3);
 else if(kind==='workroom')s+=p('M-68-108H15V-92H-68Z','#d9b17d')+p('M36-116L58-95L51-88L28-108Z',darkWood)+r(22,-123,28,12,'#8fa8a9',I,3);
 else s+=e(0,-100,39,11,'#f2d8a4',I,2)+e(-12,-108,15,12,'#d88b4d',I,2)+e(10,-109,16,13,'#e5b75d',I,2)+r(65,-126,20,29,teal,I,5);
 return g(s,`translate(${x} ${y}) scale(${k})`)
}
function plant(x,y,k,P){
 return g(p('M-20-27H20L15 0H-15Z','#c87e5b')+r(-24,-32,48,10,'#e3a177',I,4)+g(line('M0-32V-94M0-53L-22-77M0-62L23-86','#477e4c',4)+e(-22,-77,12,23,P.leaf,I,2)+e(23,-86,12,23,P.light,I,2)+e(0,-99,10,22,P.leaf,I,2),'','le-leaves'),`translate(${x} ${y}) scale(${k})`)
}
function interior(c,P){
 const night=c.night,wall=night?'#b5a6a0':'#f5dfb6',floor=night?'#997b72':'#d6a575';
 let s=r(0,0,1000,600,wall,'none')+p('M0 0H1000V28H0Z','#b9845e',I,3)+p('M0 375H1000V600H0Z',floor,'none')+r(0,363,1000,16,wood,I,0);
 for(let j=0;j<9;j++)s+=line(`M${j*135-35} 600L${j*80+170} 380`,'#b58460',2);
 for(let j=0;j<3;j++)s+=line(`M0 ${422+j*70}H1000`,'#b58460',2);
 s+=windowArt(c,P)+p('M382 0V362M974 0V362','none','#d4af86',7);
 // Architectural trim and a tiny landscape painting, purely decorative.
 s+=line('M12 36H988M12 351H988','#e4bd8c',2);
 s+=g(r(-47,-34,94,68,wood,I,5)+r(-39,-26,78,52,'#a9dbe9',I,3,2)+
  e(20,-12,8,8,'#ffdf83')+p('M-38 8Q-16-18 3 5Q21-14 38 7V25H-38Z','#82b66e','none')+
  p('M-38 16Q-9 3 14 16T38 14V25H-38Z','#b6d17d','none')+
  line('M-11-34L0-47L11-34',darkWood,2),'translate(820 105)');

 s+=e(520,510,280,66,'#ad755c22')+e(520,505,270,57,'#d78d78',I,3)+e(520,505,247,43,'#eebba0','#a76358',2)+p('M360 505L520 475L680 505L520 535Z','#f6d7a9','#c17c67',2);
 for(let j=0;j<7;j++){const x=310+j*70;s+=p(`M${x} 505l9-5 9 5-9 5Z`,'#d58c74','none')}

 const room=c.room;
 if(['bedroom','guestroom'].includes(room)){
  s+=bed(735,389,1.05,c.roof)+r(450,262,106,129,wood,I,8)+r(462,274,82,105,'#c28c61',I,5)+line('M503 277V376',darkWood,3)+e(491,330,3,3,gold)+e(515,330,3,3,gold);
  s+=plant(406,407,.8,P);
 }else if(['livingroom','home'].includes(room)){
  s+=hearth(786,378,1.1)+shelf(485,367,.9)+g(r(-100,-93,200,93,teal,I,16)+r(-109,-49,218,48,'#79b4a2',I,12)+r(-111,-57,31,66,teal,I,12)+r(80,-57,31,66,teal,I,12)+r(-88,4,15,20,darkWood,I,3)+r(73,4,15,20,darkWood,I,3)+r(-60,-77,48,39,'#e5bc73',I,7),'translate(215 395)');
 }else if(room==='kitchen'){s+=hearth(780,385,1.12)+shelf(475,365,.85,false)+table(545,454,1,'kitchen')}
 else if(['study','school'].includes(room)){s+=shelf(808,375,1.25)+table(490,424,1.05,'study')+plant(928,412,.8,P)}
 else if(room==='workroom'){s+=shelf(820,375,1.05,false)+table(560,440,1.25,'workroom')}
 else if(room==='bathroom'){
  s+=g(e(0,0,132,47,'#8bb9b7',I,4)+p('M-132 0Q-118 70 0 70Q118 70 132 0Z','#d6e7db')+e(0,-2,113,34,'#82becb',I,3)+p('M-86-6Q-40-23 16-5T91-6','none','#e9f6eb',3,'stroke-dasharray="38 58" class="le-water"'),'translate(735 360)')+r(468,290,106,92,wood,I,7)+e(521,291,58,16,'#dbe9dd',I,3);
 }else if(['pantry','storeroom'].includes(room)){s+=shelf(525,370,1.15,false)+shelf(795,370,1.15,false)+g(r(-75,-55,150,70,wood,I,10)+p('M-75-55Q0-101 75-55Z','#c9955f')+r(-10,-58,20,28,gold,I,3),'translate(715 435)')}
 else {s+=r(680,110,200,265,wood,I,14)+r(699,130,162,230,'#c58c5d',I,10)+line('M730 140V350M820 140V350',darkWood,3)+e(834,260,7,7,gold,I,2)+plant(570,400,1,P)}
 // Warm lantern, visible window light and a small living plant. No animated actors.
 s+=g(line('M0-72V-30',darkWood,4)+p('M-22-30H22L30 23H-30Z',darkWood)+p('M-15-23H15L20 16H-20Z','#ffdc8a',I,2)+e(0,0,58,58,'#ffdc8a24','none',0),'translate(620 93)','le-glow');
 if(!night)s+=p('M84 277H340L630 600H185Z','#fff2b72b','none',0,'class="le-glow"');
 if(night)s+=r(0,0,1000,600,'#263f631c','none');
 return s
}
function scene(c,actors=[],motif=''){
 const P=palettes[c.season]||palettes.Spring;
 const ctx={...c,roof:['#b85e53','#4b8c83','#7956b8'][hash(c.home||'home')%3]};
 let s=outdoor.has(ctx.room)?landscape(ctx,P):interior(ctx,P);
 // Actors are supplied by the shared Character Foundation, never generated randomly.
 // Their full-body SVG has a fixed 200x340 viewBox and feet at y=326.
 for(const a of actors){
  if(!a.body)continue;
  const inner=a.body.replace(/^<svg\b[^>]*>/,'').replace(/<\/svg>\s*$/,'');
  const k=a.scale||1,ground=a.ground||515,x=a.x||500;
  s+=g(inner,`translate(${x-100*k} ${ground-326*k}) scale(${k})`);
 }
 if(motif==='song'||motif==='answer'){
  const x=motif==='answer'?490:620;
  s+=g(line('M0 0v-34l26-8v32','#7956b8',4)+e(-7,2,9,6,'#7956b8')+e(19,-8,9,6,'#7956b8')+star(46,-30,8,gold),`translate(${x} 175)`);
 }else if(motif==='quiet')s+=star(500,330,10,gold)+star(530,305,5,cream);
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 600" width="1000" height="600" class="le-env-art" role="img" aria-label="${esc(roomNames[ctx.room]||ctx.room)}" stroke-linejoin="round" stroke-linecap="round">${s}</svg>`
}
const uri=svg=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
return Object.freeze({version:'1.0.0',scene,uri,roomNames});
})();
