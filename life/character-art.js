/* Living Earth Character Foundation v1.0 — Human pilot.
 * Style lock: Colorful Whimsical Fantasy Cartoon Illustration.
 * No game-state writes. Identity derives from permanent person ID + inherited look.
 * Scene animation is deliberately not migrated in this release.
 */
const LECharacterArt=(()=>{
'use strict';
const VERSION='1.0.0',INK='#49313a',CREAM='#fff1d5',GOLD='#efb83e';
const HAIRS=['swept','cropped','curl','bob','pony','braid'];
const FACES=['oval','round','square','heart'],EYES=['almond','round','soft'],BROWS=['arch','straight','soft'];
const STAGES=['infant','child','teen','adult','middle','elder'];
const EXPRESSIONS=['neutral','smile','happy','surprised','thinking','worried','angry','sad'];
const OUTFITS={
 adventurer:['#2879d4','#fff1d5','#efb83e'],scholar:['#7956b8','#f6e7ca','#e8b94d'],
 merchant:['#438f73','#f4dfb6','#c9863c'],soldier:['#456f9c','#b7c7d5','#e3b34a'],
 noble:['#b84d58','#f7e4c1','#efc44d'],priest:['#e8ddc0','#7cbacb','#d9a52e'],
 artisan:['#a5663e','#f4dfb6','#d6a352'],farmer:['#629943','#e8d8ae','#cf9c4b'],
 lord:['#3b68ad','#e8d5a8','#efb83e'],villager:['#4b8c83','#f4e5c8','#d8a34b'],
 child:['#5b9ecb','#fff1d5','#e9b54a'],infant:['#76b8cb','#fff1d5','#e7bc6c']
};
const hash=s=>{let h=2166136261;for(const c of String(s)){h=Math.imul(h^c.charCodeAt(0),16777619)}h=Math.imul(h^(h>>>16),0x85ebca6b);h=Math.imul(h^(h>>>13),0xc2b2ae35);return (h^(h>>>16))>>>0};
const choose=(a,n)=>a[n%a.length],hex=(s,f)=>/^#[0-9a-f]{6}$/i.test(s||'')?s:f;
const tint=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
const dark=(c,t=.28)=>tint(c,INK,t),light=(c,t=.28)=>tint(c,'#fff3d4',t);
const stage=a=>a<3?0:a<12?1:a<18?2:a<45?3:a<65?4:5;
const path=(d,f='none',s=INK,w=1.8,extra='')=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const ellipse=(x,y,rx,ry,f,s='none',w=1.5,extra='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${s}" stroke-width="${w}" ${extra}/>`;
const group=(s,t='')=>`<g${t?` transform="${t}"`:''}>${s}</g>`;
const svg=(s,w,h)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" stroke-linejoin="round" stroke-linecap="round">${s}</svg>`;
const uri=s=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);
function roleFor(job){
 const j=String(job||'').toLowerCase();
 return /lord|ruler/.test(j)?'lord':/noble/.test(j)?'noble':/priest|healer/.test(j)?'priest':/guard|soldier/.test(j)?'soldier':/teacher|scholar/.test(j)?'scholar':/merchant|trad/.test(j)?'merchant':/farm/.test(j)?'farmer':/baker|carpent|craft|smith/.test(j)?'artisan':/adventur/.test(j)?'adventurer':'villager';
}
function identity(id,look={},person={}){
 const n=k=>hash('LE-human-v1|'+id+'|'+k);
 return Object.freeze({
  id:String(id),version:VERSION,visualRace:'Human',sex:person.sex==='F'?'F':'M',
  face:choose(FACES,n('face')),eyeShape:choose(EYES,n('eyeShape')),brow:choose(BROWS,n('brow')),
  nose:n('nose')%3,mouth:n('mouth')%3,hairShape:choose(HAIRS,n('hairShape')),
  hair:hex(look.hair,'#8b4e29'),eye:hex(look.eye,'#2c62a8'),skin:hex(look.skin,'#e8b48a'),
  build:n('build')%3,freckles:n('marks')%5===0,part:n('part')%2,role:roleFor(person.job),
  beard:person.sex!=='F'&&n('beard')%3!==0,accessory:n('accessory')%3
 });
}
const BASE=Object.freeze({...identity('LE-human-foundation-reference',{hair:'#9d532c',eye:'#286db0',skin:'#f4c69b'},{sex:'M'}),face:'oval',eyeShape:'almond',brow:'arch',hairShape:'swept',nose:0,mouth:0,build:1,part:0,freckles:false,role:'adventurer',beard:true});
function colors(I,a,role){
 const st=stage(a),hair=st===5?tint(I.hair,'#e2e0df',.83):st===4?tint(I.hair,'#c4b8b1',.20):I.hair;
 const outfit=OUTFITS[role]||OUTFITS[st===0?'infant':st===1?'child':I.role]||OUTFITS.villager;
 return {st,hair,hs:dark(hair,.38),hh:light(hair,.37),skin:I.skin,ss:dark(I.skin,.20),sh:light(I.skin,.44),eye:I.eye,primary:outfit[0],secondary:outfit[1],accent:outfit[2],ps:dark(outfit[0],.34),ph:light(outfit[0],.28)};
}
function hairBack(I,C){
 const {hair,hs,hh,st}=C;
 if(st===0)return '';
 if(I.hairShape==='bob'||I.hairShape==='braid'||I.hairShape==='pony'){
  let s=path(I.hairShape==='bob'?'M20 44Q10 67 18 99L13 112Q33 121 52 109L77 111Q98 119 109 103L102 63Q105 31 78 19L38 18Z':'M20 44Q10 67 20 88L34 99Q60 108 91 95L102 63Q105 31 78 19L38 18Z',hs);
  if(I.hairShape==='pony')s+=path('M92 40Q122 35 124 59Q127 84 111 104Q113 87 102 80Q90 70 92 40Z',hair)+path('M104 49Q119 59 111 79', 'none',hh,3)+path('M92 43L101 50', 'none',GOLD,4);
  if(I.hairShape==='braid')s+=path('M98 63Q114 66 109 79Q120 87 108 96Q115 107 101 117L96 124L90 115Q86 103 94 96Q87 84 96 77Z',hair)+path('M98 77L109 82M96 94L108 99M94 111L104 115','none',hs,2)+path('M94 116L104 118','none',GOLD,3);
  return s;
 }
 return path('M17 51Q11 28 32 17Q63 3 90 21Q112 33 104 65L96 85L20 85Z',hs);
}
function faceShape(I,C){
 const f=I.face,st=C.st;
 const w=st===0?4:st===1?2:st===2?1:0;
 if(f==='round')return `M${22-w} 47Q17 29 38 24Q60 14 82 24Q105 31 ${98+w} 49L${99+w} 73Q96 100 60 107Q24 103 ${21-w} 76Z`;
 if(f==='square')return 'M22 45Q19 29 40 23Q66 17 86 26Q103 36 98 51L98 78Q94 98 75 105L45 105Q25 97 22 79Z';
 if(f==='heart')return 'M19 48Q17 28 39 22Q60 16 83 24Q106 32 101 50L96 77Q87 98 60 108Q35 99 24 77Z';
 return `M${23-w} 44Q20 27 41 22Q62 15 84 25Q101 34 ${97+w} 49L${98+w} 72Q95 95 73 105Q60 110 46 104Q24 95 ${22-w} 72Z`;
}
function hairFront(I,C){
 const {hair,hs,hh,st}=C;
 if(st===0){
  return path('M34 37Q38 19 57 20Q52 12 60 7Q66 15 69 20Q85 20 88 34Q74 28 68 35Q58 25 47 34Z',hair)+path('M43 28Q53 21 61 24','none',hh,2.8);
 }
 let main,shadow,hi;
 switch(I.hairShape){
 case 'cropped':
  main='M18 61Q10 47 17 31Q20 18 34 16L36 10L48 13L59 6L69 13L84 10L91 19Q108 23 108 45L100 66L94 42Q78 46 69 32Q49 44 33 37L25 62Z';
  shadow='M19 42Q27 25 48 24Q69 17 94 31L100 44Q81 41 69 32Q49 44 33 37L25 62Z';hi='M25 30Q43 17 61 20M68 19Q83 17 94 28';break;
 case 'curl':
  main='M20 63Q5 56 13 42Q5 28 20 23Q18 9 35 12Q43 0 57 10Q70 0 81 11Q100 7 101 24Q118 28 108 44Q115 57 100 65L94 45Q82 48 77 35Q67 49 54 36Q45 48 35 39L26 62Z';
  shadow='M19 38Q30 30 39 36Q49 25 59 33Q70 23 80 34Q93 26 103 40L100 65L94 45Q82 48 77 35Q67 49 54 36Q45 48 35 39L26 62Z';hi='M18 28Q25 20 34 24M40 18Q50 10 58 18M69 16Q78 10 85 20M94 27Q103 24 105 35';break;
 case 'bob':
  main='M18 80Q5 54 16 32Q20 13 43 11Q67 1 89 17Q110 29 106 54L103 91L91 84L95 51Q70 47 58 29Q47 45 30 49L31 87L20 93Z';
  shadow='M20 43Q36 21 57 25Q69 42 96 43L103 91L91 84L95 51Q70 47 58 29Q47 45 30 49L31 87L20 93Z';hi='M23 34Q35 16 53 17M62 17Q89 20 98 39';break;
 case 'pony':case 'braid':
  main='M17 62Q10 44 18 27Q31 8 56 11Q80 2 99 23Q110 37 101 62L95 45Q76 45 62 28Q49 46 30 47L26 64Z';
  shadow='M19 42Q37 21 62 25Q77 41 99 38L101 62L95 45Q76 45 62 28Q49 46 30 47L26 64Z';hi='M26 29Q42 15 57 18M65 17Q88 18 98 31';break;
 default:
  main='M17 63L9 49L18 45L8 36Q22 36 27 25L14 21Q35 20 43 9L39 4Q59 6 69 17L83 7L82 19Q99 18 109 35L102 37L112 51L101 65L94 47Q81 41 76 29Q63 43 47 46L53 34Q39 47 27 48L24 64Z';
  shadow='M17 45Q38 33 54 22L47 35Q68 28 77 24Q88 39 103 43L101 65L94 47Q81 41 76 29Q63 43 47 46L53 34Q39 47 27 48L24 64Z';hi='M24 34Q42 26 53 14M42 28Q60 23 66 19M80 23Q94 26 100 36';break;
 }
 let s=path(main,hair)+path(shadow,hs,'none')+path(hi,'none',hh,3.1)+path(hi,'none',light(hh,.30),.85);
 if(st>=4)s+=path('M23 49L26 59M96 47L98 58','none',tint(hair,'#e6e1df',.63),3.2);
 if(I.accessory===1&&['bob','pony','braid'].includes(I.hairShape)&&st>=1)s+=path('M29 34L39 28','none',GOLD,3)+ellipse(39,28,2.2,2.2,'#f7d987',INK,.7);
 return I.part?group(s,'translate(120 0) scale(-1 1)'):s;
}
function eyes(I,C,exp,view){
 const st=C.st,inf=st===0,ry=inf?7:st===1?8.8:(I.eyeShape==='round'?9.2:I.eyeShape==='soft'?6.4:7.7)+(st===2?.6:st>=4?-.35:0);
 const xs=view==='threeQuarter'?[46,83]:[40,80],out=[];
 for(let i=0;i<2;i++){
  const x=xs[i],y=65,sg=i?1:-1,wide=view==='threeQuarter'&&i===0?.78:1;
  let brow=I.brow==='straight'?`M${x-9} 52L${x+9} 52`:I.brow==='soft'?`M${x-9} 53Q${x} 49 ${x+9} 53`:`M${x-9} 53Q${x} 47 ${x+9} 51`;
  if(exp==='angry')brow=`M${x-9} ${i?55:48}L${x+9} ${i?48:55}`;
  if(exp==='sad'||exp==='worried')brow=`M${x-9} ${i?48:54}Q${x} 50 ${x+9} ${i?54:48}`;
  if(exp==='surprised')brow=`M${x-9} 48Q${x} 42 ${x+9} 48`;
  if(exp==='smile')brow=`M${x-9} 53Q${x} 48 ${x+9} 52`;
  if(exp==='thinking'&&i===1)brow=`M${x-9} 49Q${x} 43 ${x+9} 49`;
  let e=path(brow,'none',dark(C.hair,.43),2.4);
  if(exp==='happy'||exp==='smile'&&st===0)e+=path(`M${x-9} 67Q${x} 55 ${x+9} 67`,'none',INK,2.7);
  else{
   const r=exp==='surprised'?ry+2:exp==='angry'||exp==='sad'?ry*.72:exp==='smile'?ry*.83:exp==='thinking'&&i===0?ry*.8:ry;
   const eyepath=`M${x-10} ${y+1}Q${x-9} ${y-r} ${x} ${y-r}Q${x+9} ${y-r} ${x+10} ${y+1}Q${x+8} ${y+r} ${x} ${y+r}Q${x-9} ${y+r} ${x-10} ${y+1}Z`;
   const dx=exp==='thinking'?2.8:view==='threeQuarter'?1.8:0;
   e+=path(eyepath,'#fffdf1',INK,1.5)+ellipse(x+dx,y+.5,5.7,r*.88,C.eye,INK,.8)+ellipse(x+dx,y+1,3.0,r*.62,dark(C.eye,.75))+ellipse(x+dx-1.8,y-r*.40,2.0,2.4,'#fffdf6')+ellipse(x+dx+2,y+2.8,.9,1.1,light(C.eye,.55));
   e+=path(`M${x-10} ${y+1}Q${x-9} ${y-r} ${x} ${y-r}Q${x+9} ${y-r} ${x+10} ${y+1}`,'none',INK,2.3);
   if(exp==='sad')e+=path(`M${x+sg*7} 74Q${x+sg*11} 80 ${x+sg*8} 83Q${x+sg*3} 82 ${x+sg*7} 74Z`,'#91cde4','#4f9bbf',.7);
  }
  out.push(group(e,`translate(${x} 0) scale(${wide} 1) translate(${-x} 0)`));
 }
 return out.join('');
}
function mouth(I,C,exp,view){
 const x=view==='threeQuarter'?66:60,y=88,shape=I.mouth,dx=shape===1?1:0;
 if(exp==='happy')return path(`M${x-10} ${y-3}Q${x} ${y+1} ${x+10} ${y-3}Q${x+8} ${y+12} ${x} ${y+11}Q${x-8} ${y+10} ${x-10} ${y-3}Z`,'#8b3f48',INK,1.3)+path(`M${x-7} ${y-1}Q${x} ${y+1} ${x+7} ${y-1}L${x+5} ${y+3}L${x-5} ${y+3}Z`,'#fff5df','none')+ellipse(x,y+8,4,2.1,'#e58a85');
 if(exp==='surprised')return ellipse(x,y+2,5.5,6.4,'#a95150',INK,1.4)+ellipse(x,y+5,3,1.7,'#ef9a8d');
 if(exp==='angry'||exp==='sad'||exp==='worried')return path(`M${x-7} ${y+4}Q${x} ${y-3} ${x+7} ${y+3}`,'none','#8f4847',2);
 if(exp==='thinking')return path(`M${x-4} ${y+2}Q${x+2} ${y+4} ${x+7} ${y-1}`,'none','#8f4847',2);
 return path(`M${x-7+dx} ${y}Q${x} ${y+(exp==='smile'?9:shape===2?4:2)} ${x+7} ${y-1}`,'none','#954c49',exp==='smile'?2.4:1.8);
}
function ageDetail(I,C,view){
 if(C.st<4)return '';
 let s=path('M30 77L36 79M90 77L84 79M35 48Q42 45 48 47M73 47Q81 45 87 48','none',C.ss,1.15);
 if(C.st===5)s+=path('M31 83Q34 90 39 91M89 83Q86 90 81 91M51 98Q60 100 69 98','none',C.ss,1.2);
 if(I.beard&&C.st>=4)s+=path(C.st===5?'M29 80Q37 87 48 91L52 96Q60 99 68 96L73 91Q83 87 91 80Q88 106 76 112L60 119L44 111Q32 104 29 80Z':'M34 88Q42 97 53 98L60 100L67 98Q79 97 86 88Q83 104 60 110Q37 104 34 88Z',C.st===5?C.hair:dark(C.hair,.08),INK,1.2)+path('M45 102Q50 108 58 111M70 102L65 111','none',C.hh,1.7);
 return s;
}
function head(I,a,exp='neutral',view='front'){
 const C=colors(I,a),st=C.st;
 if(!EXPRESSIONS.includes(exp))exp='neutral';
 if(view==='back'){
  return hairBack(I,C)+path(I.hairShape==='swept'&&st>0?'M17 61L9 49L18 45L8 36Q22 36 27 25L14 21Q35 20 43 9L39 4Q59 6 69 17L83 7L82 19Q99 18 109 35L102 37L112 51L101 65L95 92Q79 107 60 103Q37 106 23 91Z':'M21 45Q15 17 42 11Q68 0 92 19Q110 36 101 65L95 92Q79 107 60 103Q37 106 23 91Z',C.hair)+path('M23 53Q40 71 57 62Q76 78 99 53L95 92Q79 107 60 103Q37 106 23 91Z',C.hs,'none')+path('M33 27Q46 14 61 17M64 17Q85 19 94 34M40 34Q35 53 43 65M73 34Q86 49 79 65','none',C.hh,3)+ (st===0?path('M40 20Q56 8 69 17','none',C.hh,2):'');
 }
 if(view==='side'){
  let s=hairBack(I,C)+path('M32 40Q34 22 63 22Q89 22 94 48L96 59L105 69L96 75Q97 91 83 99L69 106Q48 104 38 86Z',C.skin)+path('M35 77Q48 94 70 99Q87 99 95 83Q92 103 70 106Q48 104 38 86Z',C.ss,'none')+ellipse(48,68,9,12,C.skin,INK,1.6)+path('M45 63Q54 62 51 73','none',C.ss,1.5);
  const brow=exp==='angry'?'M80 49L93 54':exp==='worried'||exp==='sad'?'M80 54Q87 47 93 48':exp==='surprised'?'M80 47Q87 42 93 47':'M80 52Q87 48 93 52';
  s+=path(brow,'none',dark(C.hair,.43),2);
  if(exp==='happy')s+=path('M79 65Q86 57 93 65','none',INK,2.4);
  else {const r=exp==='surprised'?8:exp==='angry'||exp==='sad'||exp==='smile'?4.8:6.2;s+=path(`M78 64Q86 ${64-r*1.5} 93 64Q87 ${64+r*1.5} 78 64Z`,'#fff9e9',INK,1.4)+ellipse(exp==='thinking'?89:87,64,3.8,r*.83,C.eye,INK,1)+ellipse(88,62,1.4,1.5,'#fff')}
  if(exp==='happy'||exp==='surprised')s+=ellipse(94,85,exp==='happy'?4.7:3.1,4.1,'#a95150',INK,1);
  else s+=path(exp==='angry'||exp==='worried'||exp==='sad'?'M90 88Q94 82 98 86':exp==='smile'?'M89 84Q95 90 98 82':'M90 85Q95 87 98 83','none','#954c49',1.8);
  if(exp==='sad')s+=ellipse(88,74,1.8,3,'#91cde4','#4f9bbf',.6);
  const hairD=st===0?'M36 42Q42 18 65 20Q63 12 72 10Q76 20 84 23L88 39Q70 30 55 43L50 57Z':I.hairShape==='curl'?'M23 73Q11 61 20 49Q9 37 23 28Q20 12 38 14Q50 0 62 12Q80 4 88 17Q105 22 98 40L88 48Q78 34 68 42Q59 31 49 44L49 59L39 57L35 80Z':'M23 78Q13 64 17 44L9 37L23 31L15 21Q34 23 40 11L36 5Q54 7 64 17L78 10L79 19Q100 20 101 39L91 50Q80 39 77 30Q65 43 51 47L48 59L38 58L34 81Z';
  const sideHair=I.hairShape==='bob'?'M24 86Q12 58 21 33Q32 11 57 11Q82 8 98 29L96 48Q81 39 74 29Q65 43 49 48L45 63L39 60L37 92Z':I.hairShape==='cropped'?'M24 76Q12 55 21 34Q27 18 42 16L49 9L61 13L76 10L86 20Q100 24 100 41L92 49L84 39Q68 44 57 34L48 56L39 59L34 78Z':I.hairShape==='pony'||I.hairShape==='braid'?'M24 76Q13 54 21 31Q33 11 58 11Q83 7 98 29L96 48Q81 39 74 29Q65 43 49 48L45 63L39 60L34 78Z':hairD;
  s+=path(st===0?hairD:sideHair,C.hair)+path('M25 34Q43 17 59 20M65 21Q83 21 93 34','none',C.hh,3);
  if(C.st>=4)s+=path('M85 77L91 79M77 92L83 96','none',C.ss,1.2);
  return s;
 }
 const q=view==='threeQuarter',d=q?'M28 43Q25 25 48 20Q73 15 91 30Q105 45 101 60L104 72Q100 94 82 104Q69 110 53 105Q31 97 27 75Z':faceShape(I,C);
 let s=hairBack(I,C)+ellipse(q?26:21,70,8,11,C.skin,INK,1.6)+(q?'':ellipse(99,70,8,11,C.skin,INK,1.6))+path(q?'M22 66Q30 62 30 73':'M17 66Q25 62 25 73M103 66Q95 62 95 73','none',C.ss,1.4);
 s+=path(d,C.skin)+path(q?'M29 77Q42 99 66 101Q88 99 101 78Q97 98 82 104Q69 110 53 105Q35 98 29 77Z':'M24 77Q37 98 60 100Q82 98 97 77Q91 99 73 105Q60 110 46 104Q30 97 24 77Z',C.ss,'none')+path('M32 43Q42 30 58 31Q46 34 39 44Z',C.sh,'none');
 s+=ellipse(q?37:31,79,8,4.1,tint(C.skin,'#e87870',.50),'none',1, 'opacity=".72"')+ellipse(90,79,8,4.1,tint(C.skin,'#e87870',.50),'none',1,'opacity=".72"');
 s+=eyes(I,C,exp,view);
 const nx=q?66:60;
 s+=path(I.nose===1?`M${nx-2} 73Q${nx+3} 75 ${nx+3} 78L${nx-2} 79`:I.nose===2?`M${nx} 72L${nx+3} 77L${nx-1} 78`:`M${nx-2} 76Q${nx} 72 ${nx+3} 77`,'none',C.ss,1.5);
 if(I.freckles)for(const [x,y] of [[31,76],[35,78],[39,76],[81,76],[85,78],[89,76]])s+=ellipse(x,y,1,.85,dark(C.skin,.28));
 s+=ageDetail(I,C,view)+mouth(I,C,exp,view)+hairFront(I,C);
 return s;
}
function brooch(x,y,c=GOLD){return path(`M${x} ${y-8}L${x+3} ${y-3}L${x+8} ${y}L${x+3} ${y+3}L${x} ${y+8}L${x-3} ${y+3}L${x-8} ${y}L${x-3} ${y-3}Z`,c,INK,1.1)+path(`M${x} ${y-5}L${x} ${y}L${x+5} ${y}M${x} ${y}L${x-4} ${y+3}`,'none',light(c,.6),1.1)}
function torso(I,C,role,view){
 const back=view==='back',side=view==='side',cloak=['adventurer','noble','lord','priest','scholar'].includes(role);
 const p=C.primary,s=C.secondary,ac=C.accent,ps=C.ps,ph=C.ph;
 let b='';
 if(cloak&&back)b+=path('M36 8Q60 0 84 8L107 96Q89 106 60 101Q30 108 13 96Z',ps)+path('M36 13L21 93Q44 98 60 94Q82 100 99 93L84 13Z',p,'none')+path('M22 91Q45 97 60 93Q82 99 98 91','none',ac,3);
 if(back){
  b+=path('M35 10Q60 3 85 10L91 59L86 83L34 83L29 59Z',p)+path('M35 14Q60 30 85 14L80 34Q60 44 40 34Z',ps)+path('M39 29Q60 40 81 29','none',ac,2.5);
  if(role==='artisan'||role==='farmer')b+=path('M39 13L45 11L76 58L71 62ZM75 11L81 13L49 62L44 58Z',s,INK,1.2);
  if(cloak)b+=path('M37 26Q60 38 83 26L102 96Q80 102 60 98Q37 104 18 96Z',p)+path('M25 92Q60 101 95 92','none',ac,3)+brooch(60,58,ac);
  return b;
 }
 b+=path('M37 8Q60 0 83 8L91 54L86 82Q60 89 34 82L29 54Z',p)+path('M77 15L90 54L86 82Q70 88 60 85L64 49Z',ps,'none')+path('M38 17L47 14L45 51L37 55Z',ph,'none');
 if(role==='artisan'||role==='farmer')b+=path('M44 12L49 10L52 27L68 27L71 10L76 12L78 73L42 73Z',s)+path('M48 44L72 44L72 61Q60 66 48 61Z',dark(s,.13),INK,1.2);
 else if(role==='soldier')b+=path('M38 14L60 7L82 14L78 47L60 57L42 47Z',s)+path('M45 17L60 12L75 17L71 42L60 48L49 42Z',light(s,.27),INK,1.1)+path('M60 12L60 48','none',dark(s,.22),1.4);
 else b+=path('M45 9L60 22L75 9L70 40L60 49L50 40Z',s)+path('M60 22L60 48','none',dark(s,.18),1.3);
 if(cloak)b+=path('M35 9Q43 0 53 5L60 16L67 5Q77 0 85 9L78 27L60 19L42 27Z',p)+path('M37 10L43 23L60 16L77 23L83 10','none',ac,2.4)+brooch(60,19,ac);
 if(role==='farmer')b+=path('M39 9L45 8L50 30L45 33ZM75 8L81 9L75 33L70 30Z',dark(s,.13),INK,1.1);
 if(role==='merchant')b+=path('M35 12L40 9L83 65L78 70Z','#9d6740')+path('M77 53L94 55L96 76Q84 82 73 75Z','#b98a4c')+path('M76 56L92 58L89 66L77 64Z','#e4b875');
 b+=path('M38 66L43 72M82 66L77 72','none',C.ps,1.8)+path('M33 54Q60 58 87 54L87 63Q60 67 33 63Z','#78503c')+path('M54 54L66 54L66 64L54 64Z',ac)+path('M57 57L63 57L63 61L57 61Z','#78503c','none')+path('M38 76Q60 81 82 76','none',ac,2.2);
 if(role==='priest')b+=path('M38 65L82 65L92 99Q60 108 28 99Z',s)+path('M54 65L66 65L68 101L52 101Z',p)+path('M30 97Q60 105 90 97','none',ac,2.5)+brooch(60,81,ac);
 if(role==='noble'||role==='lord')b+=path('M36 64L57 66L54 94L29 89Z',p)+path('M63 66L84 64L91 89L66 94Z',p)+path('M31 88L54 92M66 92L89 88','none',ac,2.6);
 if(role==='soldier')b+=path('M25 13Q35 5 46 15L43 31L24 27Z',s)+path('M74 15Q85 5 95 13L96 27L77 31Z',s)+path('M28 16L42 19M78 19L92 16','none',light(s,.5),2);
 if(role==='artisan')b+=path('M73 61L87 60L89 77L73 80Z','#986542')+path('M80 62L84 50','none','#77513c',3.5)+path('M78 49L87 51','none','#9ba8ae',4);
 if(role==='farmer')b+=path('M44 64L76 64L80 88Q60 94 40 88Z',s)+path('M43 84Q60 89 77 84','none',dark(s,.2),1.7);
 if(role==='scholar')b+=path('M75 64L88 61L91 79L78 82Z','#81534c')+path('M78 66L87 64L89 77L80 79Z','#e7d9b4','none');
 return b;
}
function body(I,a,exp='neutral',view='front',role){
 const st=stage(a),r=st===0?'infant':st===1?'child':role||I.role,C=colors(I,a,r),side=view==='side',back=view==='back';
 if(st===0){
  const s=path('M49 99Q65 93 80 102Q91 121 84 145Q70 160 50 147Q39 127 49 99Z',C.primary)+path('M49 106Q60 115 80 107L83 116Q65 126 45 118Z',C.secondary)+path('M48 124Q63 133 84 125M49 139Q66 146 81 137','none',C.ps,2)+path('M52 123Q58 129 65 129L60 135Q54 133 51 129Z',C.ph,'none')+ellipse(46,116,7,9,C.skin,INK,1.5)+ellipse(84,116,7,9,C.skin,INK,1.5)+head(I,a,exp,view);
  return svg(group(ellipse(60,153,34,5,'#51394b24')+s,'translate(40 170)'),200,340);
 }
 const hs=[0,1.02,.99,.97,.97,.96][st],headH=108*hs;
 const total=[0,214,263,305,305,291][st],top=326-total;
 const torsoH=[0,76,92,104,104,100][st],legH=total-headH-torsoH+7;
 const bw=I.build===0?.94:I.build===2?1.09:1,bodyW=side?.66:view==='threeQuarter'?.88*bw:bw;
 const torsoY=top+headH-4,legY=torsoY+torsoH*.79,foot=326;
 let s=ellipse(100,329,36*bw,5,'#51394b24');
 const pants=dark(C.primary,.67),boot='#85533c';
 // Separate far/near legs with cuffs, toe and leather highlight.
 for(const [x,sg] of (side?[[90,1],[109,1]]:view==='threeQuarter'?[[85,1],[113,1]]:[[80,-1],[120,1]])){
  const y=legY,h=foot-y;
  s+=path(`M${x-13} ${y}L${x+13} ${y}Q${x+15} ${y+h*.32} ${x+10} ${y+h*.54}L${x+11} ${foot-20}L${x-11} ${foot-20}Q${x-8} ${y+h*.54} ${x-13} ${y+h*.32}Z`,pants)+path(`M${x-9} ${y+7}L${x-5} ${foot-24}L${x} ${foot-24}L${x-2} ${y+7}Z`,light(pants,.13),'none')+
  path(`M${x-11} ${foot-27}L${x+11} ${foot-27}L${x+11} ${foot-12}Q${x+18} ${foot-8} ${x+17} ${foot-2}Q${x+1} ${foot+3} ${x-15} ${foot-2}Q${x-17} ${foot-8} ${x-11} ${foot-12}Z`,boot)+path(`M${x-9} ${foot-25}L${x+9} ${foot-25}L${x+9} ${foot-20}L${x-9} ${foot-20}Z`,C.accent,INK,1.1)+path(`M${x-8} ${foot-7}Q${x} ${foot-10} ${x+9} ${foot-6}`,'none','#bf8861',2);
 }
 // Arms begin inside the shoulder and end at a rounded, thumb-defined hand.
 const arm=(sg,far=false)=>{
  const x=100+sg*(29*bodyW),y=torsoY+10,len=torsoH*.65,ex=x+sg*11,ey=y+len*.51,hx=ex-sg*4,hy=y+len;
  const sleeve=far?C.ps:C.primary;
  return path(`M${x-sg*8} ${y}Q${x+sg*10} ${y-4} ${x+sg*13} ${y+9}L${ex+sg*9} ${ey}L${hx+sg*7} ${hy-7}L${hx-sg*7} ${hy-7}L${ex-sg*7} ${ey}L${x-sg*8} ${y+15}Z`,sleeve)+path(`M${ex-sg*6} ${ey+2}L${ex+sg*7} ${ey+1}L${hx+sg*7} ${hy-7}L${hx-sg*7} ${hy-7}Z`,C.secondary)+path(`M${hx-sg*8} ${hy-9}L${hx+sg*8} ${hy-9}L${hx+sg*7} ${hy-3}L${hx-sg*7} ${hy-3}Z`,C.accent,INK,1.1)+path(`M${hx-sg*6} ${hy-3}L${hx+sg*6} ${hy-3}Q${hx+sg*10} ${hy+9} ${hx+sg*2} ${hy+12}Q${hx-sg*8} ${hy+12} ${hx-sg*7} ${hy+4}L${hx-sg*10} ${hy+1}Q${hx-sg*10} ${hy-3} ${hx-sg*6} ${hy-3}Z`,C.skin,INK,1.4);
 };
 if(['adventurer','noble','lord','priest','scholar'].includes(r)){
  const bottom=torsoY+torsoH*(r==='lord'||r==='priest'?1.40:1.22);
  const l=100-25*bodyW,h=100+25*bodyW,outer=57*bodyW,inner=22*bodyW;
  if(back)s+=path(`M${l} ${torsoY+3}Q100 ${torsoY-8} ${h} ${torsoY+3}L${100+outer} ${bottom}Q100 ${bottom+12} ${100-outer} ${bottom}Z`,C.ps)+path(`M${l} ${torsoY+10}L${100-outer+6} ${bottom-4}Q100 ${bottom+7} ${100+outer-6} ${bottom-4}L${h} ${torsoY+10}Z`,C.primary,'none')+path(`M${100-outer+6} ${bottom-4}Q100 ${bottom+7} ${100+outer-6} ${bottom-4}`,'none',C.accent,2.6);
  else for(const sg of [-1,1]){
   const x=100+sg*25*bodyW,edge=100+sg*outer,mid=100+sg*inner;
   s+=path(`M${x} ${torsoY+3}Q${x+sg*12} ${torsoY+17} ${x+sg*13} ${torsoY+35}L${edge} ${bottom}Q${edge-sg*15} ${bottom+5} ${mid} ${bottom-2}L${x-sg*10} ${torsoY+28}Z`,C.primary)+path(`M${x+sg*5} ${torsoY+21}L${edge-sg*7} ${bottom-5}L${mid} ${bottom-2}L${x-sg*10} ${torsoY+28}Z`,C.ps,'none')+path(`M${edge-sg*2} ${bottom-4}Q${edge-sg*15} ${bottom+1} ${mid} ${bottom-6}`,'none',C.accent,2.4);
  }
 }
 s+=arm(-1,true);
 s+=path(`M${100-12*hs} ${top+headH-12}L${100+12*hs} ${top+headH-12}L${100+11*hs} ${torsoY+14}Q100 ${torsoY+20} ${100-11*hs} ${torsoY+14}Z`,C.skin);
 s+=group(torso(I,C,r,view),`translate(${100-60*bodyW} ${torsoY}) scale(${bodyW} ${torsoH/100})`);
 s+=arm(1);
 s+=group(head(I,a,exp,view),`translate(${100-60*hs} ${top}) scale(${hs})`);
 return svg(s,200,340);
}
function portraitSVG(I,a,exp='neutral'){
 const C=colors(I,a),st=C.st,role=st===0?'infant':st===1?'child':I.role;
 const bg=`<defs><linearGradient id="le-bg" x1="0%" y1="0%" x2="0%" y2="100%"><stop stop-color="#b9e1ec"/><stop offset="1" stop-color="#f4e9c9"/></linearGradient></defs><rect width="160" height="160" rx="16" fill="url(#le-bg)"/>`+
 path('M0 109Q27 91 54 105T112 101T160 105V160H0Z','#9fc6a2','none')+ellipse(130,25,18,18,'#fff3d7','none',1,'opacity=".7"');
 let shoulders=path('M65 105L95 105L94 130Q80 136 66 130Z',C.skin)+group(torso(I,C,role,'front'),'translate(5 107) scale(1.25 .83)');
 if(st===0)shoulders=path('M34 160Q30 115 80 109Q130 115 126 160Z',C.primary)+path('M40 124Q80 140 120 124L123 133Q80 151 37 133Z',C.secondary);
 const hs=[1.13,1.12,1.10,1.08,1.08,1.07][st];
 return svg(bg+shoulders+group(head(I,a,exp,'front'),`translate(${80-60*hs} ${st===0?0:4}) scale(${hs})`),160,160);
}
const cache=new Map();
function portrait(id,look,person,a,exp='neutral'){
 const I=identity(id,look,person),key=JSON.stringify([I,stage(a),exp]);
 if(cache.has(key))return cache.get(key);
 const value=uri(portraitSVG(I,a,exp));
 if(cache.size>=384)cache.delete(cache.keys().next().value);
 cache.set(key,value);return value;
}
return Object.freeze({version:VERSION,identity,base:BASE,stage,stages:STAGES,expressions:EXPRESSIONS,outfits:OUTFITS,head,body,portraitSVG,portrait,uri,colors});
})();
