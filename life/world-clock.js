/* Living Earth - World Clock V1.0.
   Presentation extension loaded after existing game scripts.
   Existing tick(), Date, seasonName(), age(), S and localization remain authoritative.
   No game state writes, timers, map changes or navigation changes. */
(() => {
  'use strict';
  if (typeof clock !== 'function' || typeof seasonName !== 'function' ||
      typeof age !== 'function' || typeof S === 'undefined') return;

  const byId = id => document.getElementById(id);
  const originalClock = clock;
  const seasons = {
    Winter: '<path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M8 4l4 4 4-4M8 20l4-4 4 4" fill="none" stroke="#608b91" stroke-width="1.7" stroke-linecap="round"/>',
    Spring: '<path d="M12 21V10M12 15C3 15 3 5 3 5c9 0 9 10 9 10M12 11c0-8 9-8 9-8s0 8-9 8" fill="#a5bd80" stroke="#527c4d" stroke-width="1.3"/>',
    Summer: '<circle cx="12" cy="12" r="5" fill="#edc66a" stroke="#a87e35"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2" stroke="#a87e35" stroke-width="1.6" stroke-linecap="round"/>',
    Autumn: '<path d="M3 4c15-2 20 6 14 13C9 23 3 13 3 4Z" fill="#d9a15d" stroke="#9a6b3d"/><path d="M5 6l15 15" stroke="#9a6b3d" stroke-width="1.4"/>'
  };
  const template = `<div class="le-clock-main">
    <div class="le-clock-art" aria-hidden="true"></div>
    <div class="le-clock-copy">
      <div class="le-clock-kicker"></div>
      <div class="le-clock-date"></div>
      <time class="le-clock-time"></time>
      <div class="le-clock-season"><span class="le-season-art" aria-hidden="true"></span><span class="le-season-text"></span></div>
    </div>
  </div>
  <svg class="le-clock-rule" viewBox="0 0 300 8" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 4H140 M160 4H300" stroke="#d9c99d" fill="none"/>
    <path d="M150 0l4 4-4 4-4-4z" fill="#b99b5d"/>
    <circle cx="143" cy="4" r="1" fill="#b99b5d"/><circle cx="157" cy="4" r="1" fill="#b99b5d"/>
  </svg>`;
  const playerTemplate = `<svg class="le-player-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#577653" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/></svg><span class="le-player-name"></span><span aria-hidden="true">·</span><span class="le-player-detail"></span>`;
  function emblem(night) {
    const sky = night ? '#375c50' : '#b8d2b3';
    const body = night
      ? '<path d="M55 20a20 20 0 1 0 17 30A23 23 0 0 1 55 20Z" fill="#f7dea1"/><path d="M27 27l2 5 5 2-5 2-2 5-2-5-5-2 5-2zM72 21l1 3 3 1-3 1-1 3-1-3-3-1 3-1zM65 43l1 3 3 1-3 1-1 3-1-3-3-1 3-1z" fill="#f8e8b7"/>'
      : '<circle cx="51" cy="38" r="13" fill="#f5ce76" stroke="#ad8545"/><path d="M51 16v6m0 32v6M29 38h6m32 0h6M35 22l5 5m22 22 5 5M35 54l5-5m22-22 5-5" stroke="#bd9149" stroke-width="2" stroke-linecap="round"/>';
    return `<svg class="le-clock-emblem" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <circle cx="50" cy="50" r="46" fill="#ede9d4" stroke="#bca66b"/>
      <circle cx="50" cy="50" r="39" fill="${sky}" stroke="#d5bd7f" stroke-width="1.5"/>
      ${body}
      <path d="M16 63Q29 48 44 65T84 62L84 70Q50 100 16 70Z" fill="#77937a"/>
      <path d="M21 73Q38 58 54 74T79 72Q50 98 21 73" fill="#c1ceb0"/>
      <path d="M9 67Q8 83 30 91M91 67Q92 83 70 91" stroke="#a88f51" fill="none" stroke-width="1.4"/>
      <g fill="#879d72">
        <ellipse cx="13" cy="76" rx="3" ry="6" transform="rotate(-35 13 76)"/>
        <ellipse cx="20" cy="84" rx="3" ry="6" transform="rotate(-55 20 84)"/>
        <ellipse cx="87" cy="76" rx="3" ry="6" transform="rotate(35 87 76)"/>
        <ellipse cx="80" cy="84" rx="3" ry="6" transform="rotate(55 80 84)"/>
      </g>
    </svg>`;
  }
  function put(el, value) {
    value = String(value);
    if (el.textContent !== value) el.textContent = value;
  }
  function renderClock() {
    const page = byId('earth'), root = byId('clock');
    if (!page || !root || root.parentNode !== page) return originalClock();
    // Move the existing clock node, never recreate or move map/scene nodes.
    if (page.firstElementChild !== root) page.prepend(root);
    if (!root.querySelector('.le-clock-time')) {
      root.classList.remove('card');
      root.classList.add('le-world-clock');
      root.setAttribute('data-no-translate','');
      root.innerHTML = template;
    }
    let player = byId('le-clock-player');
    if (!player) {
      player = document.createElement('div');
      player.id = 'le-clock-player';
      player.setAttribute('data-no-translate','');
      player.innerHTML = playerTemplate;
    }
    if (root.nextElementSibling !== player) root.after(player);

    const d = new Date();
    const zh = document.documentElement.lang === 'zh-CN';
    const locale = zh ? 'zh-CN' : 'en-GB';
    const season = seasonName(d.getMonth());
    // Visual-only phase matches the existing scene illustration.
    const night = d.getHours() < 6 || d.getHours() >= 20;
    const art = root.querySelector('.le-clock-art');
    const phase = night ? 'night' : 'day';
    if (art.dataset.phase !== phase) {
      art.dataset.phase = phase;
      art.innerHTML = emblem(night);
    }
    const seasonArt = root.querySelector('.le-season-art');
    if (seasonArt.dataset.season !== season) {
      seasonArt.dataset.season = season;
      seasonArt.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${seasons[season] || ''}</svg>`;
    }
    const tr = s => typeof translate === 'function' ? translate(s) : s;
    const date = d.toLocaleDateString(locale,{year:'numeric',month:'long',day:'numeric'});
    const weekday = d.toLocaleDateString(locale,{weekday:'long'});
    const time = [d.getHours(),d.getMinutes(),d.getSeconds()].map(n=>String(n).padStart(2,'0')).join(':');
    put(root.querySelector('.le-clock-kicker'),zh?'✧ LIVING EARTH · 世界时钟':'✧ LIVING EARTH · WORLD CLOCK');
    put(root.querySelector('.le-clock-date'),date+' · '+weekday);
    const timeEl = root.querySelector('.le-clock-time');
    put(timeEl,time);
    timeEl.dateTime = d.toISOString();
    put(root.querySelector('.le-season-text'),tr(season));
    put(player.querySelector('.le-player-name'),S.name);
    put(player.querySelector('.le-player-detail'),[tr('Human'),tr(S.sex),zh?`${age()}岁`:`Age ${age()}`].join(' · '));
  }
  // The existing tick and render functions resolve this global display hook.
  clock = renderClock;
  clock();
  // A backgrounded browser may throttle timers; redraw from real time on return.
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)clock()});
  window.addEventListener('pageshow',()=>clock());
})();
