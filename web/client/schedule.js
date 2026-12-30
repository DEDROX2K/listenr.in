// Pick my time: choose the slot first, then see who is free then
import { LISTENERS, SESSION_MINUTES } from '../lib/data';
import back from './back';
import { addProfiles, cardHTML, initCards, inWords } from './cards';

const PX = 62;        // pixels per hour along the dial
const CURVE = 0.0005; // how much the dial bends
const BASE = 122;

export default function init() {
  back();
  addProfiles(LISTENERS);
  const $ = id => document.getElementById(id);
  const LEN = SESSION_MINUTES / 60;
  const hourOf = d => d.getHours() + d.getMinutes() / 60;
  const clock = h => { const m = Math.round(h * 60); return { t: `${Math.floor(m / 60) % 12 || 12}:${String(m % 60).padStart(2, '0')}`, ap: m % 1440 < 720 ? 'am' : 'pm' }; };

  // The next two weeks
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const days = Array.from({ length: 14 }, (_, i) => new Date(today.getFullYear(), today.getMonth(), today.getDate() + i));
  const slotsOn = (l, d) => l.slots.filter(s => s.start.toDateString() === d.toDateString() && s.start > Date.now());
  const startsOn = d => [...new Set(LISTENERS.flatMap(l => slotsOn(l, d).map(s => hourOf(s.start))))].sort((a, b) => a - b);

  let day = days.find(d => startsOn(d).length) || days[0];
  let starts = startsOn(day);
  let time = starts[0] ?? 10;
  let pos = time; // where the dial is; equals time except while dragging
  let showAll = false;

  /* ---------- Days ---------- */
  const week = $('week');
  week.innerHTML = days.map((d, i) => `<button data-i="${i}" aria-pressed="${d === day}"${startsOn(d).length ? '' : ' disabled'} aria-label="${d.toDateString()}">${d.toLocaleDateString('en-IN', { weekday: 'short' })}<b>${d.getDate()}</b></button>`).join('');
  week.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    day = days[+b.dataset.i];
    week.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
    starts = startsOn(day);
    drawList();
    choose(nearest(time));
  });

  /* ---------- Dial ---------- */
  const dial = $('dial');
  const labels = Array.from({ length: 25 }, (_, h) => {
    const el = document.createElement('div');
    el.className = 'lbl';
    el.innerHTML = `${h % 12 || 12}<small>${h % 24 < 12 ? 'am' : 'pm'}</small>`;
    $('hours').appendChild(el);
    return el;
  });
  const y = (x, cx) => BASE + CURVE * (x - cx) ** 2;
  function path(a, b, cx, w) {
    a = Math.max(a, -20); b = Math.min(b, w + 20);
    if (b <= a) return '';
    let d = `M${a} ${y(a, cx)}`;
    for (let x = a + 6; x < b; x += 6) d += `L${x} ${y(x, cx)}`;
    return d + `L${b} ${y(b, cx)}`;
  }
  function render() {
    const w = dial.clientWidth, cx = w / 2;
    if (!w) return; // hidden behind the list view
    const xOf = h => cx + (h - pos) * PX;
    $('pBase').setAttribute('d', path(-20, w + 20, cx, w));
    $('pFree').innerHTML = starts.map(s => `<path d="${path(xOf(s), xOf(s + 0.5), cx, w)}"/>`).join('');
    $('pSel').setAttribute('d', starts.includes(time) ? path(cx, xOf(pos + LEN), cx, w) : '');
    $('dot').setAttribute('cx', cx); $('dot').setAttribute('cy', BASE);
    labels.forEach((el, h) => {
      const x = xOf(h);
      el.style.transform = `translate(${x}px, ${y(x, cx) - 66}px)`;
      el.style.opacity = Math.max(0, 1 - Math.abs(x - cx) / (w * 0.7));
      el.classList.toggle('on', Math.abs(h - pos) < 0.5);
    });
  }
  const nearest = h => starts.length ? starts.reduce((a, b) => Math.abs(b - h) < Math.abs(a - h) ? b : a) : h;

  let dragFrom = null, moved = false;
  dial.addEventListener('pointerdown', e => { dragFrom = { x: e.clientX, pos }; moved = false; dial.setPointerCapture(e.pointerId); });
  dial.addEventListener('pointermove', e => {
    if (!dragFrom) return;
    const dx = e.clientX - dragFrom.x;
    if (Math.abs(dx) > 4) moved = true;
    pos = Math.min(24, Math.max(0, dragFrom.pos - dx / PX));
    render();
  });
  const release = e => {
    if (!dragFrom) return;
    dragFrom = null;
    // A tap jumps to the hour under the finger
    const box = dial.getBoundingClientRect();
    choose(nearest(moved ? pos : pos + (e.clientX - box.left - box.width / 2) / PX));
  };
  dial.addEventListener('pointerup', release);
  dial.addEventListener('pointercancel', release);
  dial.addEventListener('keydown', e => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!step || !starts.length) return;
    e.preventDefault();
    choose(starts[Math.min(starts.length - 1, Math.max(0, starts.indexOf(time) + step))]);
  });

  /* ---------- List view ---------- */
  const list = $('slots');
  function drawList() {
    list.innerHTML = starts.map(s => `<button data-t="${s}">${clock(s).t} ${clock(s).ap}</button>`).join('');
  }
  list.addEventListener('click', e => { const b = e.target.closest('button'); if (b) choose(+b.dataset.t); });
  function setView(asList) {
    dial.hidden = asList; list.hidden = !asList;
    $('asList').setAttribute('aria-pressed', asList);
    $('asDial').setAttribute('aria-pressed', !asList);
    render();
  }
  $('asList').addEventListener('click', () => setView(true));
  $('asDial').addEventListener('click', () => setView(false));

  /* ---------- Who is free ---------- */
  function paintPeople() {
    const free = LISTENERS.map(l => [l, slotsOn(l, day).find(s => hourOf(s.start) === time)]).filter(([, s]) => s);
    $('freeH').textContent = `Available listeners (${free.length})`;
    const people = $('people');
    people.innerHTML = free.length
      ? free.map(([l, s]) => cardHTML(l, `Starts in <b>${inWords(s.start)}</b>`, s)).join('')
      : '<p class="none">No one has free times in the next two weeks. Please check back soon.</p>';
    people.classList.toggle('only', free.length === 1);
    $('all').hidden = free.length < 2;
  }
  $('all').addEventListener('click', () => {
    showAll = !showAll;
    $('people').classList.toggle('all', showAll);
    $('all').textContent = showAll ? 'Show less' : 'See all';
    $('all').setAttribute('aria-pressed', showAll);
  });

  function choose(t) {
    time = pos = t;
    const a = clock(t), b = clock(t + LEN);
    const text = starts.length ? `${a.t} ${a.ap} – ${b.t} ${b.ap}` : 'No free times';
    $('pill').textContent = text;
    dial.setAttribute('aria-valuenow', t);
    dial.setAttribute('aria-valuetext', text);
    list.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', +x.dataset.t === t));
    render();
    paintPeople();
  }

  initCards(LISTENERS);
  drawList();
  choose(time);
  new ResizeObserver(render).observe(dial);
  document.fonts?.ready.then(render);
}
