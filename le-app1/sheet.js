const stack=[];
function lock(){
  const any=stack.length>0;
  document.querySelector('main').inert=any;document.querySelector('nav').inert=any;
  stack.forEach((l,i)=>l.inert=i<stack.length-1);
}
function openSheet(title,html){
  const layer=document.createElement('div');
  layer.style.cssText='position:fixed;inset:0;z-index:'+(10+stack.length);
  layer.innerHTML=`<div class="backdrop"></div><div class="sheet" role="dialog" aria-modal="true" aria-label="${title}"><header><div class="handle"></div><div><h2>${title}</h2><button class="close" aria-label="Close">×</button></div></header><div class="body">${html}</div></div>`;
  document.body.append(layer);stack.push(layer);lock();
  const sheet=layer.querySelector('.sheet'),head=layer.querySelector('header');
  const close=()=>{if(stack.at(-1)!==layer)return;stack.pop();lock();layer.classList.remove('open');sheet.style.height='';layer.style.pointerEvents='none';setTimeout(()=>layer.remove(),350)};
  layer.querySelector('.close').onclick=close;
  layer.querySelector('.backdrop').onclick=close;
  let y=null,h=0;
  head.onpointerdown=e=>{if(e.target.closest('button'))return;y=e.clientY;h=sheet.offsetHeight;sheet.classList.add('drag');head.setPointerCapture(e.pointerId)};
  head.onpointermove=e=>{if(y!==null)sheet.style.height=Math.min(innerHeight*.92,Math.max(0,h+y-e.clientY))+'px'};
  head.onpointerup=head.onpointercancel=e=>{
    if(y===null)return;
    const moved=y-e.clientY;y=null;sheet.classList.remove('drag');
    if(e.type==='pointercancel'||Math.abs(moved)<40){sheet.style.height=h+'px';return}
    if(moved>0)sheet.style.height='92%';
    else if(h>innerHeight*.75&&-moved<innerHeight*.4)sheet.style.height='55%';
    else close();
  };
  sheet.offsetHeight;layer.classList.add('open');
  return layer;
}
