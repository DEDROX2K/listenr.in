// Behaviour for the home screen, ported from docs/LISTENR.html
import { LISTENERS, initials, mySessions, canJoin, joinCall, timeRange } from '../lib/data';
import { currentMember } from '../lib/wix';

export default async function init() {
  const { lenis, toast, reduceMotion } = window.Listenr;
  const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const now = new Date();

  // Greeting by time of day
  const hr = now.getHours();
  const [greet, icon] = hr < 5 ? ['Still up', 'moon-stars'] : hr < 12 ? ['Good morning', 'sun'] : hr < 17 ? ['Good afternoon', 'sun-dim'] : ['Good evening', 'sun-horizon'];
  document.getElementById('greet').textContent = greet;
  currentMember().then(m => {
    const name = m?.contact?.firstName || m?.profile?.nickname;
    if (name) document.getElementById('greet').textContent = `${greet}, ${name}`;
  }).catch(console.error);
  document.getElementById('greetIcon').className = `ph ph-${icon}`;

  // App bar firms up once it leaves the hero
  const appbar = document.getElementById('appbar');
  new IntersectionObserver(([e]) => appbar.classList.toggle('scrolled', !e.isIntersecting), { rootMargin: '-80px 0px 0px 0px' })
    .observe(document.querySelector('.hero'));
  document.getElementById('bell').addEventListener('click', () => toast('No new notifications', 'bell'));

  // Hero copy lifts and fades as you scroll away
  const heroCopy = document.getElementById('heroCopy');
  const heroH = () => document.querySelector('.hero').offsetHeight;
  function heroProgress() {
    const p = Math.min(Math.max(window.scrollY / (heroH() * 0.7), 0), 1);
    heroCopy.style.setProperty('--p', (p * p * (3 - 2 * p)).toFixed(4));
  }
  if (!reduceMotion) {
    if (lenis) lenis.on('scroll', heroProgress); else addEventListener('scroll', heroProgress, { passive: true });
  }

  // Up next: the soonest session, with a live countdown and a Join button that opens 10 minutes early
  const call = (await mySessions().catch(e => { console.error(e); return []; }))
    .filter(s => s.status === 'upcoming').sort((a, b) => a.at - b.at)[0];
  const card = document.getElementById('nWhen').closest('.card');
  if (call) {
    card.hidden = false;
    const join = card.querySelector('a[href^="LISTENR-call"]');
    card.querySelector('.avatar').textContent = initials(call.who);
    const nameEl = document.getElementById('nWhen').previousElementSibling;
    if (nameEl) nameEl.textContent = call.who;
    document.getElementById('nWhen').textContent = `${DAYS[call.at.getDay()]} ${call.at.getDate()} ${MONTHS[call.at.getMonth()]} · ${timeRange(call.at, call.end)}`;
    const paint = () => {
      const m = Math.max(0, Math.round((call.at - Date.now()) / 60000));
      const d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60), mm = m % 60;
      document.getElementById('nCount').textContent = m ? 'in ' + (d ? `${d}d ${h}h` : h ? `${h}h ${mm}m` : `${mm} min`) : 'now';
      if (join) join.setAttribute('aria-disabled', !canJoin(call));
    };
    if (join) {
      join.setAttribute('href', '#');
      join.addEventListener('click', e => { e.preventDefault(); joinCall(call, toast); });
    }
    paint(); setInterval(paint, 15000);
  }
  document.querySelectorAll('[data-msg]').forEach(b => b.addEventListener('click', () => toast(b.dataset.msg, b.dataset.icon)));

  // Free today, or the next free times if nobody is free today
  const PEOPLE = LISTENERS.filter(l => l.free).sort((a, b) => a.free - b.free).slice(0, 6);
  if (!PEOPLE.some(l => l.free.toDateString() === now.toDateString())) document.getElementById('freeH').textContent = 'Free next';
  const fmt = d => `${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')} ${d.getHours() < 12 ? 'am' : 'pm'}`;
  // Saved listeners are shared with the Listeners screen
  let favs = new Set();
  try { favs = new Set(JSON.parse(localStorage.getItem('listenr-favs') || '[]')); } catch {}
  document.getElementById('strip').replaceChildren(...PEOPLE.map(({ name, id, free: slot }) => {
    const el = document.createElement('div');
    el.className = 'person';
    el.innerHTML = `
      <a href="/listeners?open=${id}" aria-label="${name}">
        <span class="avatar">${initials(name)}</span>
        
        <span class="p-name">${name.split(' ')[0]}</span>
        <span class="p-slot">${fmt(slot)}</span>
      </a>
      <button class="fav" aria-pressed="${favs.has(id)}" aria-label="Save ${name}"><i class="ph ph-heart"></i><i class="ph-fill ph-heart"></i></button>`;
    const fav = el.querySelector('.fav');
    fav.addEventListener('click', () => {
      const on = fav.getAttribute('aria-pressed') !== 'true';
      fav.setAttribute('aria-pressed', on);
      on ? favs.add(id) : favs.delete(id);
      try { localStorage.setItem('listenr-favs', JSON.stringify([...favs])); } catch {}
      fav.classList.remove('pop'); fav.offsetWidth; fav.classList.add('pop');
      toast(on ? `${name.split(' ')[0]} saved to favourites` : `Removed ${name.split(' ')[0]}`, 'heart');
    });
    return el;
  }));

  // Reviews
  const quotes = [...document.querySelectorAll('.quote')];
  const dots = [...document.querySelectorAll('.dots button')];
  let qi = 0, qTimer;
  function showQuote(i) {
    qi = i;
    quotes.forEach((q, n) => q.classList.toggle('is-active', n === i));
    dots.forEach((d, n) => d.setAttribute('aria-current', n === i));
  }
  function autoplay() { clearInterval(qTimer); qTimer = setInterval(() => showQuote((qi + 1) % quotes.length), 6500); }
  dots.forEach((d, n) => d.addEventListener('click', () => { showQuote(n); autoplay(); }));
  autoplay();

  // Topics
  const chips = document.querySelectorAll('.chip');
  const note = document.getElementById('chipNote');
  let noteTimer;
  chips.forEach(c => c.addEventListener('click', () => {
    if (c.getAttribute('aria-pressed') === 'true') return;
    chips.forEach(o => o.setAttribute('aria-pressed', o === c));
    clearTimeout(noteTimer);
    note.classList.add('out');
    noteTimer = setTimeout(() => { note.textContent = c.dataset.note; note.classList.remove('out'); }, 420);
  }));

  // FAQ: animate height instead of snapping
  document.querySelectorAll('.faq details').forEach(d => {
    const summary = d.querySelector('summary');
    let anim = null;
    if (d.open) d.classList.add('is-open');
    summary.addEventListener('click', e => {
      e.preventDefault();
      if (reduceMotion) { d.open = !d.open; d.classList.toggle('is-open', d.open); return; }
      const start = d.offsetHeight;
      const closing = d.classList.contains('is-open');
      if (anim) anim.cancel();
      if (!closing) d.open = true;
      d.classList.toggle('is-open', !closing);
      const end = closing ? summary.offsetHeight + 1 : d.scrollHeight;
      anim = d.animate({ height: [start + 'px', end + 'px'] }, { duration: closing ? 700 : 900, easing: 'cubic-bezier(.16, 1, .3, 1)' });
      anim.onfinish = () => { if (closing) d.open = false; anim = null; };
    });
  });

  // Breathing orb: 4s in, 4s out, easing back to rest when stopped
  const orb = document.getElementById('orb');
  const label = document.getElementById('orbLabel');
  const btn = document.getElementById('breatheBtn');
  let bTimer = null;
  function setLabel(text) {
    label.classList.add('out');
    setTimeout(() => { label.textContent = text; label.classList.remove('out'); }, 350);
  }
  btn.addEventListener('click', () => {
    if (bTimer) {
      clearInterval(bTimer); bTimer = null;
      orb.classList.remove('inhale'); setLabel('Ready');
      btn.innerHTML = '<i class="ph ph-play"></i><span>Start breathing</span>';
      return;
    }
    let inhale = true;
    orb.classList.add('inhale'); setLabel('Breathe in');
    btn.innerHTML = '<i class="ph ph-stop"></i><span>Stop</span>';
    bTimer = setInterval(() => {
      inhale = !inhale;
      orb.classList.toggle('inhale', inhale);
      setLabel(inhale ? 'Breathe in' : 'Breathe out');
    }, 4000);
  });

}
