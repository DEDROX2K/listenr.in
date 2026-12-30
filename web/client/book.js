// Behaviour for the book screen, ported from docs/LISTENR-book.html
import { LISTENERS as PEOPLE, SESSION_MINUTES, PRICE_LABEL, initials } from '../lib/data';
import { checkout, isSignedIn, signIn } from '../lib/wix';
import { SKIP_PAYMENT, addDemo } from '../lib/demo';

export default function init() {
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  addEventListener('keydown', e => { if (e.key === 'Tab') document.documentElement.classList.add('kbd'); });
  addEventListener('pointerdown', () => document.documentElement.classList.remove('kbd'));
  if (!reduceMotion && window.Lenis) {
    const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, smoothWheel: true });
    requestAnimationFrame(function raf(t) { lenis.raf(t); requestAnimationFrame(raf); });
  }

  /* ---------- Sample data ---------- */
  const LISTENERS = PEOPLE.map(l => [l.name, l.topics.join(' · ') || 'Listener', l.colors]);
  const SESSION = SESSION_MINUTES / 60;
  // The dial spans whatever hours Wix has free
  const hourOf = d => d.getHours() + d.getMinutes() / 60;
  const allHours = PEOPLE.flatMap(l => l.slots.map(s => hourOf(s.start)));
  const H_MIN = allHours.length ? Math.floor(Math.min(...allHours)) : 6;
  const H_MAX = allHours.length ? Math.min(24, Math.ceil(Math.max(...allHours) + SESSION)) : 22;

  const today = new Date(); today.setHours(0, 0, 0, 0);
  const keyOf = d => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
  // Free windows [from, to] in hours for listener li on a date, or null. ".starts" holds the real Wix start times.
  function windowsFor(li, d) {
    const starts = PEOPLE[li].slots.filter(s => s.start.toDateString() === d.toDateString()).map(s => hourOf(s.start));
    if (!starts.length) return null;
    const w = [];
    starts.forEach(t => {
      const last = w[w.length - 1];
      if (last && t <= last[1]) last[1] = t + SESSION; else w.push([t, t + SESSION]);
    });
    w.starts = starts;
    return w;
  }
  const startsFor = win => win?.starts || [];
  function firstFreeDate(li, from) {
    const d = new Date(from);
    for (let i = 0; i < 120; i++, d.setDate(d.getDate() + 1)) if (windowsFor(li, d)) return new Date(d);
    return null;
  }

  /* ---------- Formatting ---------- */
  function hm(h) {
    const hh = Math.floor(h + 1e-6), mm = Math.round((h - hh) * 60);
    return { t: `${hh % 12 || 12}:${String(mm).padStart(2, '0')}`, ap: hh < 12 || hh === 24 ? 'am' : 'pm' };
  }
  const rangeHTML = h => { const a = hm(h), b = hm(h + SESSION); return `<b>${a.t}</b>&nbsp;${a.ap} – <b>${b.t}</b>&nbsp;${b.ap}`; };
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const dateHTML = d => `${DAYS[d.getDay()]}, <b>${d.getDate()}</b> ${MONTHS[d.getMonth()].slice(0, 3)}`;
  const shortDate = d => `${DAYS[d.getDay()].slice(0, 3)} ${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)}`;

  // Run a cleanup when an animation ends, with a timer backstop:
  // throttled or hidden pages can pause animations and never fire onfinish
  function afterAnim(anim, ms, fn) {
    let done = false;
    const run = () => { if (!done) { done = true; fn(); } };
    anim.onfinish = run;
    setTimeout(run, ms + 60);
  }

  /* ---------- Roll: swap a value with a soft vertical blur and width glide ---------- */
  function roll(el, html, dir = 1) {
    const cur = el.lastElementChild;
    if (cur && cur.dataset.v === html) return;
    const next = document.createElement('span');
    next.innerHTML = html; next.dataset.v = html;
    if (!cur || reduceMotion) { el.replaceChildren(next); return; }
    const w0 = el.offsetWidth;
    el.appendChild(next);
    cur.style.position = 'absolute';
    const w1 = next.offsetWidth;
    cur.style.position = '';
    const opts = { duration: 900, easing: 'cubic-bezier(.16, 1, .3, 1)', fill: 'both' };
    const w = el.animate({ width: [w0 + 'px', w1 + 'px'] }, opts);
    afterAnim(w, 900, () => w.cancel());
    afterAnim(cur.animate({ opacity: [1, 0], transform: ['none', `translateY(${-60 * dir}%)`], filter: ['blur(0)', 'blur(4px)'] }, { ...opts, duration: 600 }),
      600, () => cur.remove());
    const n = next.animate({ opacity: [0, 1], transform: [`translateY(${60 * dir}%)`, 'none'], filter: ['blur(4px)', 'blur(0)'] }, { ...opts, delay: 80 });
    afterAnim(n, 980, () => n.cancel());
  }

  /* ---------- State ---------- */
  const sel = { li: 0, date: null, time: null };
  let view = new Date(today.getFullYear(), today.getMonth(), 1);

  /* ---------- Listeners ---------- */
  const avWrap = document.getElementById('avatars');
  LISTENERS.forEach(([name, , [a, b]], i) => {
    const btn = document.createElement('button');
    btn.className = 'av';
    btn.innerHTML = `<span class="face">${initials(name)}</span><span class="nm">${name.split(' ')[0]}</span>`;
    btn.setAttribute('aria-label', name);
    btn.setAttribute('aria-pressed', 'false');
    btn.addEventListener('click', () => chooseListener(i));
    avWrap.appendChild(btn);
  });

  function chooseListener(i, first) {
    sel.li = i;
    [...avWrap.children].forEach((b, n) => b.setAttribute('aria-pressed', n === i));    const [name, tag, [a, b]] = LISTENERS[i];
    roll(document.getElementById('selName'), name);
    document.getElementById('about').href = `/listener?id=${PEOPLE[i].id}`;
    roll(document.getElementById('selTag'), tag);
    const next = firstFreeDate(i, today);
    roll(document.getElementById('selNext'), next ? shortDate(next) : '—');

    // Keep the chosen date if this listener is free then, otherwise move to their next free day
    if (!sel.date || !windowsFor(i, sel.date)) {
      const inView = firstFreeDate(i, new Date(Math.max(view, today.getTime())));
      sel.date = inView || next;
    }
    if (sel.date && (sel.date.getMonth() !== view.getMonth() || sel.date.getFullYear() !== view.getFullYear())) {
      changeMonth(new Date(sel.date.getFullYear(), sel.date.getMonth(), 1));
    } else {
      paintDays();
    }
    chooseTime(sel.time, true);

    document.getElementById('dAv').textContent = initials(name);
    if (!first) resetCta();
  }

  /* ---------- Calendar ---------- */
  const daysEl = document.getElementById('days');
  const puck = document.getElementById('puck');
  const calEmpty = document.getElementById('calEmpty');

  function buildDays() {
    const y = view.getFullYear(), m = view.getMonth();
    const lead = new Date(y, m, 1).getDay(), count = new Date(y, m + 1, 0).getDate();
    daysEl.replaceChildren();
    for (let i = 0; i < lead; i++) daysEl.appendChild(document.createElement('span'));
    for (let d = 1; d <= count; d++) {
      const b = document.createElement('button');
      const date = new Date(y, m, d);
      b.className = 'day';
      b.textContent = d;
      b.dataset.key = keyOf(date);
      b._date = date;
      if (+date === +today) b.classList.add('today');
      b.addEventListener('click', () => { if (b.classList.contains('avail')) chooseDate(date); });
      daysEl.appendChild(b);
    }
    roll(document.getElementById('monthLabel'), `${MONTHS[m]} ${y}`, buildDays.dir || 1);
  }
  function paintDays() {
    let any = false;
    daysEl.querySelectorAll('.day').forEach(b => {
      const free = !!windowsFor(sel.li, b._date);
      any ||= free;
      b.classList.toggle('avail', free);
      b.disabled = !free;
      b.classList.toggle('sel', !!sel.date && b.dataset.key === keyOf(sel.date));
      b.setAttribute('aria-label', `${shortDate(b._date)}${free ? ', free' : ', not free'}`);
    });
    calEmpty.textContent = any ? '' : `${LISTENERS[sel.li][0].split(' ')[0]} has no free days this month`;
    placePuck();
  }
  function placePuck() {
    const cell = sel.date && daysEl.querySelector(`[data-key="${keyOf(sel.date)}"]`);
    if (!cell) { puck.classList.add('hidden'); return; }
    const wasHidden = puck.classList.contains('hidden');
    if (wasHidden) puck.classList.add('instant');
    puck.style.transform = `translate(${cell.offsetLeft + cell.offsetWidth / 2 - 18}px, ${cell.offsetTop + cell.offsetHeight / 2 - 18}px)${wasHidden ? ' scale(.6)' : ''}`;
    if (wasHidden) {
      puck.offsetWidth;
      puck.classList.remove('instant', 'hidden');
      puck.style.transform = puck.style.transform.replace(' scale(.6)', '');
    }
  }
  let monthBusy = false;
  function changeMonth(to) {
    if (monthBusy) return;
    const dir = to > view ? 1 : -1;
    monthBusy = true;
    puck.classList.add('hidden');
    const out = reduceMotion ? null : daysEl.animate(
      { opacity: [1, 0], transform: ['none', `translateX(${-24 * dir}px)`], filter: ['blur(0)', 'blur(6px)'] },
      { duration: 320, easing: 'cubic-bezier(.45, 0, .2, 1)', fill: 'forwards' });
    const swap = () => {
      view = to; buildDays.dir = dir; buildDays(); paintDays();
      out?.cancel();
      if (!reduceMotion) daysEl.animate(
        { opacity: [0, 1], transform: [`translateX(${24 * dir}px)`, 'none'], filter: ['blur(6px)', 'blur(0)'] },
        { duration: 900, easing: 'cubic-bezier(.16, 1, .3, 1)' });
      monthBusy = false;
    };
    out ? afterAnim(out, 320, swap) : swap();
  }
  document.getElementById('prevM').addEventListener('click', () => {
    const to = new Date(view.getFullYear(), view.getMonth() - 1, 1);
    if (to >= new Date(today.getFullYear(), today.getMonth(), 1)) changeMonth(to);
  });
  document.getElementById('nextM').addEventListener('click', () => changeMonth(new Date(view.getFullYear(), view.getMonth() + 1, 1)));

  function chooseDate(date) {
    sel.date = date;
    paintDays();
    chooseTime(sel.time, true);
    resetCta();
  }

  /* ---------- Time ---------- */
  const arc = document.getElementById('arc');
  const labelsEl = document.getElementById('arcLabels');
  const pill = document.getElementById('timePill');
  const listEl = document.getElementById('list');
  const S = 68;          // px per hour along the dial
  const K = 0.00042;     // how much the dial curves
  let W = 0, CX = 0, BASE = 128;
  let pos = 9, target = 9, vel = 0, dragging = false, settled = false;
  let starts = [];

  const labels = [];
  for (let h = H_MIN; h <= H_MAX; h++) {
    const el = document.createElement('div');
    el.className = 'lbl';
    el.innerHTML = `${h % 12 || 12}<small>${h < 12 ? 'am' : 'pm'}</small>`;
    labelsEl.appendChild(el);
    labels.push([h, el]);
  }

  const curveY = x => BASE + K * (x - CX) * (x - CX);
  const xOf = h => CX + (h - pos) * S;
  function pathBetween(x0, x1) {
    x0 = Math.max(x0, -40); x1 = Math.min(x1, W + 40);
    if (x1 <= x0) return '';
    let d = `M${x0.toFixed(1)} ${curveY(x0).toFixed(1)}`;
    for (let x = x0 + 6; x < x1; x += 6) d += `L${x.toFixed(1)} ${curveY(x).toFixed(1)}`;
    return d + `L${x1.toFixed(1)} ${curveY(x1).toFixed(1)}`;
  }

  function measure() {
    W = arc.clientWidth; CX = W / 2;
    const well = document.getElementById('arcWell');
    well.setAttribute('x', CX - 32); well.setAttribute('y', BASE - 92); well.setAttribute('width', 64); well.setAttribute('height', 118);
    document.getElementById('arcDot').setAttribute('cx', CX);
    document.getElementById('arcDot').setAttribute('cy', BASE);
    document.getElementById('arcBase').setAttribute('d', pathBetween(-40, W + 40));
  }

  const availG = document.getElementById('arcAvail');
  const selPath = document.getElementById('arcSel');
  function windows() { return sel.date ? windowsFor(sel.li, sel.date) || [] : []; }
  function drawAvail() {
    availG.replaceChildren(...windows().map(([a, b]) => {
      const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      p.dataset.a = a; p.dataset.b = b;
      return p;
    }));
    const win = windows();
    labels.forEach(([h, el]) => el.classList.toggle('on', win.some(([a, b]) => h >= a && h <= b)));
  }

  let lastPill = '';
  function render() {
    availG.childNodes.forEach(p => p.setAttribute('d', pathBetween(xOf(+p.dataset.a), xOf(+p.dataset.b))));
    const valid = starts.some(s => Math.abs(s - pos) < 0.13);
    selPath.setAttribute('d', starts.length ? pathBetween(CX, xOf(pos + SESSION)) : '');
    selPath.style.opacity = valid ? 1 : 0.35;
    labels.forEach(([h, el]) => {
      const x = xOf(h), dx = Math.abs(x - CX);
      const o = Math.max(0, 1 - dx / (W * 0.72));
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${(curveY(x) - 66).toFixed(1)}px, 0) scale(${(0.82 + 0.18 * o).toFixed(3)})`;
      el.style.opacity = o.toFixed(3);
    });
    const q = Math.round(pos * 4) / 4;
    const html = starts.length ? rangeHTML(q) : 'No date chosen';
    if (html !== lastPill) { pill.innerHTML = `<span>${html}</span>`; lastPill = html; }
    pill.classList.toggle('muted', !valid);
  }

  function nearest(h) {
    if (!starts.length) return h;
    return starts.reduce((best, s) => Math.abs(s - h) < Math.abs(best - h) ? s : best, starts[0]);
  }
  function snapTo(t) { target = t; settled = false; commit(t); }

  // Spring-free glide: exponential approach feels like butter and never overshoots
  let lastT = performance.now();
  function tick(now) {
    const dt = Math.min(48, now - lastT); lastT = now;
    if (!dragging && !settled) {
      const k = reduceMotion ? 1 : 1 - Math.exp(-dt / 150);
      pos += (target - pos) * k;
      if (Math.abs(target - pos) < 0.0008) { pos = target; settled = true; }
      render();
    }
    requestAnimationFrame(tick);
  }

  let startX = 0, lastX = 0, lastMoveT = 0, moved = false;
  arc.addEventListener('pointerdown', e => {
    dragging = true; moved = false; vel = 0;
    startX = lastX = e.clientX; lastMoveT = performance.now();
    arc.classList.add('dragging');
    arc.setPointerCapture(e.pointerId);
    hint.style.opacity = 0;
  });
  arc.addEventListener('pointermove', e => {
    if (!dragging) return;
    const now = performance.now(), dx = e.clientX - lastX;
    if (Math.abs(e.clientX - startX) > 4) moved = true;
    let step = -dx / S;
    if (pos < H_MIN || pos > H_MAX - SESSION) step *= 0.35; // soft edges
    pos += step;
    vel = 0.75 * (step / Math.max(1, now - lastMoveT)) + 0.25 * vel;
    lastX = e.clientX; lastMoveT = now;
    render();
  });
  const release = e => {
    if (!dragging) return;
    dragging = false;
    arc.classList.remove('dragging');
    if (!moved) { // a tap: jump to the hour under the finger
      const x = e.clientX - arc.getBoundingClientRect().left;
      snapTo(nearest(Math.round(pos + (x - CX) / S)));
    } else {
      const fling = performance.now() - lastMoveT > 80 ? 0 : vel * 260; // carry momentum into the snap
      snapTo(nearest(pos + fling));
    }
    resetCta();
  };
  arc.addEventListener('pointerup', release);
  arc.addEventListener('pointercancel', release);
  let wheelTimer;
  arc.addEventListener('wheel', e => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault();
    target = pos = pos + e.deltaX / S * 0.6;
    settled = false;
    clearTimeout(wheelTimer);
    wheelTimer = setTimeout(() => snapTo(nearest(pos)), 140);
  }, { passive: false });
  arc.addEventListener('keydown', e => {
    if (!['ArrowLeft', 'ArrowRight'].includes(e.key) || !starts.length) return;
    e.preventDefault();
    const i = starts.indexOf(sel.time) + (e.key === 'ArrowRight' ? 1 : -1);
    snapTo(starts[Math.max(0, Math.min(starts.length - 1, i))]);
  });
  const hint = document.getElementById('hint');

  function chooseTime(t, keepIfValid) {
    starts = startsFor(windows());
    drawAvail();
    buildList();
    if (!starts.length) { sel.time = null; settled = false; commit(null); return; }
    const next = keepIfValid && starts.includes(t) ? t : (t == null ? starts[0] : nearest(t));
    snapTo(next);
  }

  // Push the chosen values to the call summary and list
  function commit(t) {
    sel.time = t;
    arc.setAttribute('aria-valuenow', t ?? '');
    arc.setAttribute('aria-valuetext', t == null ? 'No time' : `${hm(t).t} ${hm(t).ap}`);
    listEl.querySelectorAll('.slot').forEach(b => b.setAttribute('aria-pressed', +b.dataset.t === t));
    updateDock();
  }

  /* ---------- List view ---------- */
  function buildList() {
    const half = starts.filter(s => Number.isInteger(s * 2));
    if (!half.length) {
      listEl.innerHTML = `<p class="list-empty">Pick a highlighted date to see times</p>`;
      return;
    }
    listEl.replaceChildren(...half.map(s => {
      const b = document.createElement('button');
      b.className = 'slot';
      b.dataset.t = s;
      b.innerHTML = `${hm(s).t} <small>${hm(s).ap}</small>`;
      b.setAttribute('aria-pressed', s === sel.time);
      b.addEventListener('click', () => { snapTo(s); resetCta(); });
      return b;
    }));
  }
  const seg = document.getElementById('seg');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
    const mode = b.dataset.mode;
    seg.dataset.mode = mode;
    seg.querySelectorAll('button').forEach(o => o.setAttribute('aria-pressed', o === b));
    arc.classList.toggle('off', mode !== 'arc');
    listEl.classList.toggle('off', mode !== 'list');
    if (mode === 'arc') { measure(); render(); }
  }));

  /* ---------- Call summary ---------- */
  // "Day after tomorrow morning", "This evening", "Next Monday afternoon"…
  function relPhrase(date, h) {
    const days = Math.round((new Date(date).setHours(0, 0, 0, 0) - today) / 864e5);
    const part = h < 12 ? 'morning' : h < 17 ? 'afternoon' : h < 21 ? 'evening' : 'night';
    if (days === 0) return part === 'night' ? 'Tonight' : `This ${part}`;
    const day = days === 1 ? 'Tomorrow' : days === 2 ? 'Day after tomorrow'
      : days < 7 ? `This ${DAYS[date.getDay()]}` : days < 14 ? `Next ${DAYS[date.getDay()]}` : `In ${Math.round(days / 7)} weeks`;
    return `${day} ${part}`;
  }
  let prevDate = null;
  function updateDock() {
    roll(document.getElementById('dName'), LISTENERS[sel.li][0]);
    roll(document.getElementById('dRel'), sel.date && sel.time != null ? relPhrase(sel.date, sel.time) : 'Pick a day and time');
    const dir = prevDate && sel.date && sel.date < prevDate ? -1 : 1;
    roll(document.getElementById('dDate'), sel.date ? `${sel.date.getDate()} ${MONTHS[sel.date.getMonth()].slice(0, 3)}` : 'Pick a date', dir);
    prevDate = sel.date;
    roll(document.getElementById('dTime'), sel.time == null ? '—' : `<b>${hm(sel.time).t}–${hm(sel.time + SESSION).t}</b> ${hm(sel.time + SESSION).ap}`);
  }
  const cta = document.getElementById('cta');
  function resetCta() {
    if (!cta.classList.contains('done')) return;
    cta.classList.remove('done');
    roll(document.getElementById('ctaText'), 'Confirm', -1);
  }
  cta.addEventListener('click', async () => {
    if (sel.time == null || cta.classList.contains('done')) return;
    const listener = PEOPLE[sel.li];
    const slot = listener.slots.find(s => s.start.toDateString() === sel.date.toDateString() && Math.abs(hourOf(s.start) - sel.time) < 0.01);
    if (!slot) return;
    cta.classList.add('done');
    roll(document.getElementById('ctaText'), 'One moment…');
    if (SKIP_PAYMENT) {
      addDemo({ who: listener.rawName, start: slot.start, end: slot.end });
      location.assign('/booked');
      return;
    }
    try {
      // Sign in first, so the booking shows up under My Sessions; the choice is kept
      if (!(await isSignedIn())) {
        await signIn(`/book?listener=${listener.id}&at=${encodeURIComponent(slot.start.toISOString())}`);
        return;
      }
      await checkout({ serviceId: listener.serviceId, scheduleId: slot.scheduleId, start: slot.start, end: slot.end, resource: { _id: listener.id, name: listener.rawName } });
    } catch (error) {
      console.error(error);
      location.href = '/payment-failed';
    }
  });

  /* ---------- Boot ---------- */
  document.getElementById('terms').textContent = `${SESSION_MINUTES} minutes, online${PRICE_LABEL ? ` · ${PRICE_LABEL}` : ''}. Take your time.`;
  buildDays();
  measure();
  // Open with the listener chosen on the Listeners screen, if any
  const wanted = new URLSearchParams(location.search).get("listener");
  const wantedI = PEOPLE.findIndex(l => l.id === wanted);
  chooseListener(Math.max(0, wantedI), true);
  const at = new Date(new URLSearchParams(location.search).get('at') || NaN);
  if (!isNaN(at) && windowsFor(sel.li, at)) {
    sel.date = new Date(at.getFullYear(), at.getMonth(), at.getDate());
    view = new Date(at.getFullYear(), at.getMonth(), 1);
    buildDays(); paintDays(); chooseTime(hourOf(at), true);
  }
  pos = target;
  render();
  requestAnimationFrame(tick);
  new ResizeObserver(() => { measure(); render(); placePuck(); }).observe(arc);
  // Fonts change label widths; re-place once they land
  document.fonts?.ready.then(() => { measure(); render(); placePuck(); });

}
