const PLACES=[[3.1,101.6],[35,135.8],[49.3,-123.1],[53.3,-6.3],[5.4,100.3],[59.9,10.8],[45.5,-73.6],[30,31.2],[38,23.7],[-12,-77],[25,121.6],[-42.9,147.3]];
const prefs={auto:true,speed:'Normal'},earthPage=byId('earth');
earthPage.innerHTML=`<div id="globe3d"></div>
<div class="earth-top"><div class="bar"><b>Living Earth</b><button class="icon" id="e-search-btn" aria-label="Search"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg></button><button class="icon" id="e-set" aria-label="Earth Display settings">⚙</button></div><div class="chips" id="e-stats"></div></div>
<div class="earth-bottom"><div class="date" id="e-date"></div><details><summary>Recent Activity</summary><div id="e-recent"></div></details></div>`;
const rows=list=>list.map(row).join('')||'<p>No residents found.</p>';
function brief(r){
  openSheet(r.name,`<div class="card person">${UI.avatar(r.name)}<div><b>${r.name}</b><small>${r.groups.map(g=>UI.dot(GROUPS[g])+g).join(' ')||UI.dot()+'No group'}</small></div></div><div class="card"><b>Added</b><p>${fmt(r.added)}</p><b>Location</b><p>${r.place}</p></div>`);
}
let focusOn=()=>{};
function renderEarthInfo(){
  byId('e-stats').innerHTML=`<span>Population ${emptyWorld?0:RESIDENTS.length}</span><span>Groups ${emptyWorld?0:Object.keys(GROUPS).length}</span>`;
  byId('e-date').textContent=new Date().toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'long',year:'numeric'});
  byId('e-recent').innerHTML=emptyWorld?'<p>No activity yet.</p>':[...RESIDENTS].sort((a,b)=>b.added.localeCompare(a.added)).slice(0,3).map(r=>`<p>${r.name} joined · ${fmt(r.added)}</p>`).join('');
}
byId('e-search-btn').onclick=()=>{
  const s=openSheet('Find a resident',UI.search('Name or ID')+'<div id="found"></div>'),input=s.querySelector('input'),out=s.querySelector('#found');
  const draw=()=>{const q=input.value.trim().toLowerCase();out.innerHTML=rows((emptyWorld?[]:RESIDENTS).filter(r=>(r.name+' '+r.id).toLowerCase().includes(q)))};
  input.oninput=draw;draw();
  out.onclick=e=>{const b=e.target.closest('[data-id]');if(!b)return;const r=RESIDENTS.find(x=>x.id===b.dataset.id);s.querySelector('.close').click();focusOn(r)};
};
byId('e-set').onclick=()=>{
  const s=openSheet('Earth Display',`<label class="setting">Automatic rotation<input type="checkbox" id="p-auto"${prefs.auto?' checked':''}></label><label class="setting">Rotation speed<select id="p-speed">${['Slow','Normal','Fast'].map(x=>`<option${x===prefs.speed?' selected':''}>${x}</option>`).join('')}</select></label><p>Clouds, city lights and quality come later.</p>`);
  s.querySelector('#p-auto').onchange=e=>prefs.auto=e.target.checked;
  s.querySelector('#p-speed').onchange=e=>prefs.speed=e.target.value;
};
renderEarthInfo();byId('toggle').addEventListener('click',renderEarthInfo);
try{
const h=(x,y,z)=>{const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s)},mix=(a,b,t)=>a+(b-a)*t;
function noise(x,y,z){const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),f=v=>v*v*(3-2*v),u=f(x-i),v=f(y-j),w=f(z-k);
const q=c=>mix(mix(h(i,j,k+c),h(i+1,j,k+c),u),mix(h(i,j+1,k+c),h(i+1,j+1,k+c),u),v);return mix(q(0),q(1),w)}
const W=1024,H=512,cv=document.createElement('canvas');cv.width=W;cv.height=H;
const g=cv.getContext('2d'),img=g.createImageData(W,H);
for(let y=0;y<H;y++)for(let x=0;x<W;x++){
 const la=Math.PI*y/(H-1),lo=2*Math.PI*x/W,px=Math.sin(la)*Math.cos(lo),py=Math.cos(la),pz=Math.sin(la)*Math.sin(lo);
 let e=0,a=.5,f=2;for(let o=0;o<5;o++){e+=a*noise(px*f+7,py*f+3,pz*f+5);a/=2;f*=2}
 const c=Math.abs(py)>.9+(e-.5)*.15?[236,243,247]:e<.46?[40,100,160]:e<.5?[91,159,196]:e<.52?[214,189,140]:e<.6?[86,140,88]:e<.66?[60,112,72]:[138,116,90];
 img.data.set([...c,255],(y*W+x)*4);
}
g.putImageData(img,0,0);
const box=byId('globe3d'),scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(40,1,.1,100),R=new THREE.WebGLRenderer({antialias:true,alpha:true});
R.setPixelRatio(Math.min(devicePixelRatio,2));box.append(R.domElement);
const tilt=new THREE.Group();tilt.rotation.x=.35;scene.add(tilt);
const globe=new THREE.Mesh(new THREE.SphereGeometry(1,64,48),new THREE.MeshPhongMaterial({map:new THREE.CanvasTexture(cv),shininess:10}));tilt.add(globe);
tilt.add(new THREE.Mesh(new THREE.SphereGeometry(1.06,48,32),new THREE.MeshBasicMaterial({color:0x5B9FC4,transparent:true,opacity:.2,side:THREE.BackSide})));
const sun=new THREE.DirectionalLight(0xffffff,.8);sun.position.set(-2,2,3);scene.add(sun,new THREE.AmbientLight(0xffffff,.45));
const rad=Math.PI/180,markers=RESIDENTS.map((r,i)=>{
  const m=document.createElement('canvas');m.width=m.height=96;const c=m.getContext('2d');
  c.shadowColor='#0008';c.shadowBlur=8;c.fillStyle='#fff';c.beginPath();c.arc(48,48,40,0,7);c.fill();c.shadowBlur=0;
  c.fillStyle=GROUPS[primary(r)]||'#9A9D99';c.beginPath();c.arc(48,48,33,0,7);c.fill();
  c.fillStyle='#fff';c.font='600 40px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(r.name[0],48,50);
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(m)}));
  const [la,lo]=PLACES[i].map(v=>v*rad);s.position.set(Math.cos(la)*Math.cos(lo),Math.sin(la),-Math.cos(la)*Math.sin(lo)).multiplyScalar(1.06);
  s.scale.set(.14,.14,1);s.userData={r,la,lo};globe.add(s);return s;
});
const select=m=>markers.forEach(x=>x.scale.setScalar(x===m?.19:.14));
let down=null,idle=0,last=0,w=0,h2=0;
focusOn=r=>{const m=markers.find(x=>x.userData.r===r);globe.rotation.y=-(m.userData.lo+Math.PI/2);tilt.rotation.x=m.userData.la;select(m);idle=performance.now()+3000;brief(r)};
const el=R.domElement;
el.onpointerdown=e=>{down={x:e.clientX,y:e.clientY,px:e.clientX,py:e.clientY,moved:false};el.setPointerCapture(e.pointerId)};
el.onpointermove=e=>{if(!down)return;if(Math.hypot(e.clientX-down.x,e.clientY-down.y)>8)down.moved=true;
  globe.rotation.y+=(e.clientX-down.px)*.006;tilt.rotation.x=Math.max(-1.2,Math.min(1.2,tilt.rotation.x+(e.clientY-down.py)*.006));down.px=e.clientX;down.py=e.clientY};
el.onpointerup=e=>{if(down&&!down.moved&&!emptyWorld){
  const b=el.getBoundingClientRect();scene.updateMatrixWorld();let best=null,d=26;
  markers.forEach(m=>{const p=m.getWorldPosition(new THREE.Vector3());if(p.z<.3)return;p.project(cam);
    const n=Math.hypot((p.x+1)/2*b.width+b.left-e.clientX,(1-p.y)/2*b.height+b.top-e.clientY);if(n<d){d=n;best=m}});
  select(best);if(best)brief(best.userData.r)}
  down=null;idle=performance.now()};
el.onpointercancel=()=>{down=null;idle=performance.now()};
(function loop(t){requestAnimationFrame(loop);const dt=Math.min(.1,Math.max(0,t-last)/1000);last=t;
  if(!earthPage.classList.contains('on'))return;
  if(box.clientWidth!==w||box.clientHeight!==h2){w=box.clientWidth;h2=box.clientHeight;R.setSize(w,h2);cam.aspect=w/h2;cam.position.z=Math.max(4,1.6/(Math.tan(20*rad)*cam.aspect));cam.updateProjectionMatrix()}
  markers.forEach(m=>m.visible=!emptyWorld);
  if(prefs.auto&&!down&&!stack.length&&t-idle>3000)globe.rotation.y+=dt*{Slow:.05,Normal:.12,Fast:.3}[prefs.speed];
  R.render(scene,cam)})(0);
}catch(e){byId('globe3d').textContent='3D Earth could not load.'}
