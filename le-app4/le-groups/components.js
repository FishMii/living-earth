const UI={
  avatar:name=>`<span class="avatar" aria-hidden="true">${name[0]}</span>`,
  dot:color=>`<span class="dot"${color?` style="background:${color}"`:''}></span>`,
  stat:(value,label)=>`<div class="stat"><b>${value}</b><span>${label}</span></div>`,
  search:label=>`<label class="search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input type="search" placeholder="${label}" aria-label="${label}"></label>`,
  person:(name,group,color)=>`<div class="card person">${UI.avatar(name)}<div><b>${name}</b><small>${UI.dot(color)}${group||'No group'}</small></div></div>`,
  empty:(title,text)=>`<div class="card empty"><span class="avatar">○</span><b>${title}</b><p>${text}</p></div>`
};
