// Behaviour for the listeners screen, ported from docs/LISTENR-listeners.html
import { LISTENERS, initials } from '../lib/data';

export default function init() {
  const { lenis, toast, reduceMotion, afterAnim } = window.Listenr;
  const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const first = n => n.split(' ')[0];
  const now = new Date();

  /* ---------- Data (made up for the prototype) ---------- */
  const L = LISTENERS;

  let favs = new Set();
  try { favs = new Set(JSON.parse(localStorage.getItem('listenr-favs') || '[]')); } catch {}
  const saveFavs = () => { try { localStorage.setItem('listenr-favs', JSON.stringify([...favs])); } catch {} };

  const fmtT = d => `${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')} ${d.getHours() < 12 ? 'am' : 'pm'}`;
  function freeLabel(d) {
    if (!d) return 'No times yet';
    const day = new Date(d); day.setHours(0, 0, 0, 0);
    const today = new Date(now); today.setHours(0, 0, 0, 0);
    const diff = Math.round((day - today) / 864e5);
    return `${diff === 0 ? 'Today' : diff === 1 ? 'Tomorrow' : DAYS[d.getDay()]} ${fmtT(d)}`;
  }
  const isToday = d => d?.toDateString() === now.toDateString();
  const bookHref = (l, at) => `/book?listener=${l.id}${at ? `&at=${encodeURIComponent(at.toISOString())}` : ''}`;

  /* ---------- Filters, sort, list ---------- */
  const filters = { today: false, online: false, fav: false, topic: null, q: '' };
  const SORTS = [
    ['Soonest free', (a, b) => (a.free?.getTime() ?? Infinity) - (b.free?.getTime() ?? Infinity)],
    ['Name', (a, b) => a.name.localeCompare(b.name)],
  ];
  let sortI = 0;

  function matches(l) {
    if (filters.today && !isToday(l.free)) return false;
    if (filters.fav && !favs.has(l.id)) return false;
    if (filters.topic && !l.topics.includes(filters.topic)) return false;
    const q = filters.q.trim().toLowerCase();
    if (q && ![l.name, l.tagline, ...l.langs, ...l.topics].some(s => s.toLowerCase().includes(q))) return false;
    return true;
  }

  function favBtn(l, cls = '') {
    return `<button class="fav ${cls}" data-fav="${l.id}" aria-pressed="${favs.has(l.id)}" aria-label="Save ${l.name}"><i class="ph ph-heart"></i><i class="ph-fill ph-heart"></i></button>`;
  }
  function rowHTML(l) {
    return `<li class="lrow">
      <button class="lmain" data-open="${l.id}">
        <span class="av-wrap"><span class="avatar">${initials(l.name)}</span></span>
        <span>
          <span class="lname">${l.name}</span>
          <span class="ltag" style="display:block">${l.tagline}</span>
          <span class="lmeta"><span class="free ${isToday(l.free) ? 'today' : ''}"><i class="ph ph-clock"></i>${freeLabel(l.free)}</span><span>${l.langs[0] ? `<i class="ph ph-globe-simple"></i>${l.langs[0]}` : ''}</span>
        </span>
      </button>
      ${favBtn(l)}
    </li>`;
  }

  const list = document.getElementById('list');
  function paintList(animate) {
    const shown = L.filter(matches).sort(SORTS[sortI][1]);
    const build = () => {
      list.innerHTML = shown.length ? shown.map(rowHTML).join('')
        : `<li class="empty"><i class="ph ph-magnifying-glass"></i><p>No one matches that yet.</p><button class="pill" id="reset"><i class="ph ph-arrow-counter-clockwise"></i>Clear filters</button></li>`;
      document.getElementById('count').textContent = `${shown.length} listener${shown.length === 1 ? '' : 's'}`;
    };
    if (!animate || reduceMotion) { build(); return; }
    const out = list.animate({ opacity: [1, 0], filter: ['blur(0)', 'blur(4px)'] }, { duration: 180, easing: 'cubic-bezier(.45, 0, .2, 1)', fill: 'forwards' });
    afterAnim(out, 180, () => {
      build(); out.cancel();
      list.animate({ opacity: [0, 1], transform: ['translateY(10px)', 'none'], filter: ['blur(4px)', 'blur(0)'] }, { duration: 800, easing: 'cubic-bezier(.16, 1, .3, 1)' });
    });
  }

  function paintFavs() {
    const el = document.getElementById('favs');
    const saved = L.filter(l => favs.has(l.id));
    el.innerHTML = saved.length ? `<p class="label">Saved</p><div class="favs-row">${saved.map(l =>
      `<button data-open="${l.id}"><span class="avatar">${initials(l.name)}</span>${first(l.name)}</button>`).join('')}</div>` : '';
  }

  function toggleFav(id, btn) {
    const l = L.find(x => x.id === id);
    const on = !favs.has(id);
    on ? favs.add(id) : favs.delete(id);
    saveFavs();
    document.querySelectorAll(`[data-fav="${id}"]`).forEach(b => b.setAttribute('aria-pressed', on));
    btn.classList.remove('pop'); btn.offsetWidth; btn.classList.add('pop');
    toast(on ? `${first(l.name)} saved` : `Removed ${first(l.name)}`, 'heart');
    paintFavs();
    if (filters.fav) paintList(true);
  }

  // Chips
  document.getElementById('chips').addEventListener('click', e => {
    const c = e.target.closest('.pill');
    if (!c) return;
    if (c.dataset.f) {
      filters[c.dataset.f] = !filters[c.dataset.f];
      c.setAttribute('aria-pressed', filters[c.dataset.f]);
    } else {
      const t = c.dataset.t;
      filters.topic = filters.topic === t ? null : t;
      document.querySelectorAll('[data-t]').forEach(x => x.setAttribute('aria-pressed', x.dataset.t === filters.topic));
    }
    paintList(true);
  });
  // Search
  const q = document.getElementById('q');
  const box = document.getElementById('searchBox');
  let qTimer;
  q.addEventListener('input', () => {
    box.classList.toggle('has', !!q.value);
    clearTimeout(qTimer);
    qTimer = setTimeout(() => { filters.q = q.value; paintList(true); }, 160);
  });
  document.getElementById('clearQ').addEventListener('click', e => { e.preventDefault(); q.value = ''; box.classList.remove('has'); filters.q = ''; paintList(true); });
  // Sort
  document.getElementById('sort').addEventListener('click', () => {
    sortI = (sortI + 1) % SORTS.length;
    document.getElementById('sortLabel').textContent = SORTS[sortI][0];
    paintList(true);
  });

  /* ---------- Profile sheet ---------- */
  const sheet = document.getElementById('sheet');
  const scrim = document.getElementById('scrim');
  const body = document.getElementById('sheetBody');
  function profileHTML(l) {
    const slots = l.slots.slice(0, 3).map(s => s.start);
    return `
      <div class="p-head">
        <span class="av-wrap"><span class="avatar">${initials(l.name)}</span></span>
        <div><h2 id="pName">${l.name}</h2><p>${l.tagline}</p></div>
      </div>
      ${l.bio ? `<div class="p-sec"><h3>About</h3><p>${l.bio}</p></div>` : ''}
      <div class="p-sec"><h3>Next free</h3><div class="slots">${slots.map(s => `<a class="pill" href="${bookHref(l, s)}"><i class="ph ph-clock"></i>${freeLabel(s)}</a>`).join('')}</div></div>
      <div class="p-actions">
        <a class="pill primary" href="${bookHref(l)}"><i class="ph ph-chat-circle-dots"></i>Book ${first(l.name)}</a>
        ${favBtn(l)}
      </div>`;
  }
  let openId = null;
  function openSheet(id) {
    const l = L.find(x => x.id === id);
    if (!l) return;
    openId = id;
    body.innerHTML = profileHTML(l);
    body.scrollTop = 0;
    sheet.style.transform = '';
    sheet.classList.add('open');
    scrim.classList.add('open');
    lenis?.stop();
  }
  function closeSheet() {
    sheet.style.transform = '';
    sheet.classList.remove('open');
    scrim.classList.remove('open');
    lenis?.start();
    openId = null;
  }
  scrim.addEventListener('click', closeSheet);
  document.getElementById('close').addEventListener('click', closeSheet);
  addEventListener('keydown', e => { if (e.key === 'Escape' && openId) closeSheet(); });
  const grab = document.getElementById('grab');
  let dragY = null, dragStart = 0;
  grab.addEventListener('pointerdown', e => { dragY = 0; dragStart = e.clientY; sheet.classList.add('dragging'); grab.setPointerCapture(e.pointerId); });
  grab.addEventListener('pointermove', e => { if (dragY == null) return; dragY = Math.max(0, e.clientY - dragStart); sheet.style.transform = `translate(-50%, ${dragY}px)`; });
  const endDrag = () => { if (dragY == null) return; sheet.classList.remove('dragging'); if (dragY > 110) closeSheet(); else sheet.style.transform = ''; dragY = null; };
  grab.addEventListener('pointerup', endDrag);
  grab.addEventListener('pointercancel', endDrag);

  // One click handler for opening profiles, favourites and reset
  document.addEventListener('click', e => {
    const fav = e.target.closest('[data-fav]');
    if (fav) { toggleFav(fav.dataset.fav, fav); return; }
    const open = e.target.closest('[data-open]');
    if (open) { openSheet(open.dataset.open); return; }
    if (e.target.closest('#reset')) {
      Object.assign(filters, { today: false, online: false, fav: false, topic: null, q: '' });
      q.value = ''; box.classList.remove('has');
      document.querySelectorAll('#chips .pill').forEach(c => c.setAttribute('aria-pressed', 'false'));
      paintList(true);
    }
  });

  /* ---------- Boot ---------- */
  const appbar = document.getElementById('appbar');
  new IntersectionObserver(([e]) => appbar.classList.toggle('scrolled', !e.isIntersecting), { rootMargin: '-120px 0px 0px 0px' })
    .observe(document.getElementById('band'));
  document.getElementById('bell').addEventListener('click', () => toast('No new notifications', 'bell'));
  document.getElementById('summary').textContent = `${L.length} listeners`;
  document.querySelectorAll('[data-t]').forEach(c => { c.hidden = !L.some(l => l.topics.includes(c.dataset.t)); });
  paintFavs();
  // A topic chosen on Home arrives as ?topic=
  const topic = new URLSearchParams(location.search).get("topic");
  if (topic && document.querySelector(`[data-t="${topic}"]`)) {
    filters.topic = topic;
    document.querySelectorAll("[data-t]").forEach(x => x.setAttribute("aria-pressed", x.dataset.t === topic));
  }
  paintList(false);
  const deep = new URLSearchParams(location.search).get('open');
  if (deep) setTimeout(() => openSheet(deep), 500);

}
