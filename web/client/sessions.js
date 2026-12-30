// Behaviour for the sessions screen, ported from docs/LISTENR-bookings.html
import { PRICE_LABEL, initials, mySessions, canJoin, timeRange } from '../lib/data';
import { isSignedIn, signIn, cancelBooking } from '../lib/wix';
import { cancelDemo, hasDemo } from '../lib/demo';

export default async function init() {
  const { lenis, toast, reduceMotion } = window.Listenr;
  const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const DAYS_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const first = n => n.split(' ')[0];

  /* ---------- Data (made up, relative to today) ---------- */
  const now = new Date();
  const at = (days, h, m = 0) => { const d = new Date(now); d.setDate(d.getDate() + days); d.setHours(h, m, 0, 0); return d; };
    const FEELS = [['smiley-sad', 'Heavier'], ['smiley-meh', 'The same'], ['smiley', 'Lighter'], ['smiley-wink', 'Much lighter']];
  const signedIn = (await isSignedIn()) || hasDemo();
  let calls = await mySessions();
  if (new URLSearchParams(location.search).has('booked')) toast('You’re booked', 'check-circle');

  const fmtT = d => `${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')}`;
  const ap = d => d.getHours() < 12 ? 'am' : 'pm';
  const range = c => timeRange(c.at, c.end);
  function untilText(d) {
    const m = Math.max(0, Math.round((d - Date.now()) / 60000));
    const dd = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60), mm = m % 60;
    return dd ? `in ${dd}d ${h}h` : h ? `in ${h}h ${mm}m` : `in ${mm} min`;
  }
      const upcoming = () => calls.filter(c => c.status === 'upcoming').sort((a, b) => a.at - b.at);
  const past = () => calls.filter(c => c.status !== 'upcoming').sort((a, b) => b.at - a.at);

  /* ---------- Header ---------- */
  function paintHeader() {
    const up = upcoming(), done = calls.filter(c => c.status === 'done');
    document.getElementById('nUp').textContent = up.length;
    document.getElementById('nPast').textContent = past().length;
    document.getElementById('summary').innerHTML = up.length
      ? `<i class="ph ph-clock"></i>Next call ${untilText(up[0].at)} with ${first(up[0].who)}`
      : `<i class="ph ph-check-circle"></i>${done.length} calls done. Nothing booked right now.`;
  }

  /* ---------- Lists ---------- */
  const lists = document.getElementById('lists');
  let view = new URLSearchParams(location.search).get('view') === 'past' ? 'past' : 'upcoming';

  function rowHTML(c) {
    const trail = c.status === 'upcoming'
      ? (c.fresh ? '<span class="tag sea"><i class="ph ph-sparkle"></i>Just booked</span>'
        : c === upcoming()[0] ? `<span class="tag pink"><span class="live"></span>${untilText(c.at)}</span>` : '<i class="ph ph-caret-right"></i>')
      : c.status === 'cancelled' ? '<span class="tag grey">Cancelled</span>'
      : '<i class="ph ph-caret-right"></i>';
    return `
      <button class="row" data-id="${c.id}">
        <span class="d"><b>${c.at.getDate()}</b><small>${DAYS[c.at.getDay()]}</small></span>
        <span class="avatar">${initials(c.who)}</span>
        <span class="info"><span class="name">${c.who}</span><span class="meta"><i class="ph ph-phone"></i>${range(c)}</span></span>
        <span class="trail">${trail}</span>
      </button>`;
  }

  function groupBy(items, keyFn) {
    const out = [];
    items.forEach(c => { const k = keyFn(c); const g = out.find(x => x.k === k); g ? g.items.push(c) : out.push({ k, items: [c] }); });
    return out;
  }

  // Run a state change when an exit animation ends, with a timer backstop:
  // throttled or hidden pages can pause animations and never fire onfinish
  function afterAnim(anim, ms, fn) {
    let done = false;
    const run = () => { if (!done) { done = true; fn(); } };
    anim.onfinish = run;
    setTimeout(run, ms + 60);
  }

  /* ---------- Calendar ---------- */
  const calDays = document.getElementById('calDays');
  const calLabel = document.getElementById('calLabel');
  let month = new Date(now.getFullYear(), now.getMonth(), 1);
  const sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  function paintCal() {
    const y = month.getFullYear(), m = month.getMonth();
    const lead = new Date(y, m, 1).getDay(), count = new Date(y, m + 1, 0).getDate();
    let html = '';
    for (let i = 0; i < lead; i++) html += '<span class="day out"></span>';
    for (let d = 1; d <= count; d++) {
      const date = new Date(y, m, d);
      const on = calls.filter(c => sameDay(c.at, date));
      const live = on.find(c => c.status !== 'cancelled');
      const cls = ['day', sameDay(date, now) && 'today', on.length && 'has',
        live ? (live.status === 'upcoming' ? 'up' : 'pastcall') : on.length && 'gone'].filter(Boolean).join(' ');
      const label = on.length ? `${d} ${MONTHS[m]}: call with ${(live || on[0]).who}` : `${d} ${MONTHS[m]}`;
      html += on.length
        ? `<button class="${cls}" data-id="${(live || on[0]).id}" aria-label="${label}"><span>${d}</span></button>`
        : `<span class="${cls}"><span>${d}</span></span>`;
    }
    calDays.innerHTML = html;
    const nextLabel = `${MONTHS[m]} ${y}`;
    const cur = calLabel.lastElementChild;
    if (!cur || cur.textContent !== nextLabel) {
      const s = document.createElement('span'); s.textContent = nextLabel;
      if (cur && !reduceMotion) {
        calLabel.appendChild(s);
        afterAnim(cur.animate({ opacity: [1, 0], transform: ['none', 'translateY(-60%)'], filter: ['blur(0)', 'blur(4px)'] }, { duration: 500, easing: 'cubic-bezier(.16, 1, .3, 1)', fill: 'forwards' }), 500, () => cur.remove());
        s.animate({ opacity: [0, 1], transform: ['translateY(60%)', 'none'], filter: ['blur(4px)', 'blur(0)'] }, { duration: 800, easing: 'cubic-bezier(.16, 1, .3, 1)' });
      } else calLabel.replaceChildren(s);
    }
    // Only browse months that have calls in them
    const months = calls.map(c => c.at.getFullYear() * 12 + c.at.getMonth()).concat(now.getFullYear() * 12 + now.getMonth());
    document.getElementById('calPrev').disabled = y * 12 + m <= Math.min(...months);
    document.getElementById('calNext').disabled = y * 12 + m >= Math.max(...months);
  }
  function shiftMonth(dir) {
    const to = new Date(month.getFullYear(), month.getMonth() + dir, 1);
    if (reduceMotion) { month = to; paintCal(); return; }
    const out = calDays.animate({ opacity: [1, 0], transform: ['none', `translateX(${-20 * dir}px)`], filter: ['blur(0)', 'blur(6px)'] },
      { duration: 240, easing: 'cubic-bezier(.45, 0, .2, 1)', fill: 'forwards' });
    afterAnim(out, 240, () => {
      month = to; paintCal(); out.cancel();
      calDays.animate({ opacity: [0, 1], transform: [`translateX(${20 * dir}px)`, 'none'], filter: ['blur(6px)', 'blur(0)'] },
        { duration: 800, easing: 'cubic-bezier(.16, 1, .3, 1)' });
    });
  }
  document.getElementById('calPrev').addEventListener('click', () => shiftMonth(-1));
  document.getElementById('calNext').addEventListener('click', () => shiftMonth(1));
  calDays.addEventListener('click', e => { const b = e.target.closest('[data-id]'); if (b) openSheet(b.dataset.id); });

  function render() {
    paintHeader();
    paintCal();
    let html = '';
    if (!signedIn) {
      html = '<div class="empty"><i class="ph ph-user-circle"></i><p>Sign in to see your sessions.</p><button class="pill" data-act="signin"><i class="ph ph-sign-in"></i>Sign in</button></div>';
    } else if (view === 'upcoming') {
      const up = upcoming();
      if (!up.length) {
        html = `<div class="empty"><i class="ph ph-tray"></i><p>Nothing booked yet.</p><a class="pill" href="/book"><i class="ph ph-chat-circle-dots"></i>Start a conversation</a></div>`;
      } else {
        const weekEnd = new Date(now); weekEnd.setDate(now.getDate() + (7 - now.getDay())); weekEnd.setHours(0, 0, 0, 0);
        groupBy(up, c => c.at < weekEnd ? 'This week' : c.at < new Date(weekEnd.getTime() + 7 * 864e5) ? 'Next week' : 'Later').forEach(g => {
          html += `<p class="group-label">${g.k}</p><ul class="rows">${g.items.map((c, i) => `<li class="reveal in${c.fresh ? " fresh" : ""}">${rowHTML(c)}${c === up[0] ? `
            <div class="next-actions">
              <button class="pill join" data-act="join" data-id="${c.id}"><i class="ph ph-phone"></i>${canJoin(c) ? 'Join' : 'Get ready'}</button>
            </div>` : ''}</li>`).join('')}</ul>`;
        });
      }
    } else if (!past().length) {
      html = `<div class="empty"><i class="ph ph-clock-counter-clockwise"></i><p>No past calls yet.<br>They’ll show here after your first chat.</p></div>`;
    } else {
      const done = calls.filter(c => c.status === 'done');
      html = `<div class="stats"><span class="stat"><i class="ph ph-check-circle"></i>${done.length} calls</span><span class="stat"><i class="ph ph-clock"></i>${Math.floor(done.length * 45 / 60)} h ${done.length * 45 % 60} min talked</span><span class="stat"><i class="ph ph-smiley"></i>${done.filter(c => c.feel >= 2).length} felt lighter</span></div>`;
      groupBy(past(), c => `${MONTHS[c.at.getMonth()]} ${c.at.getFullYear()}`).forEach(g => {
        html += `<p class="group-label">${g.k}</p><ul class="rows past">${g.items.map(c => `<li class="${c.status}">${rowHTML(c)}</li>`).join('')}</ul>`;
      });
    }
    lists.innerHTML = html;
  }

  // Swap lists with a soft slide
  let busy = false;
  function setView(v) {
    if (v === view || busy) return;
    const dir = v === 'past' ? 1 : -1;
    view = v;
    seg.dataset.view = v;
    seg.querySelectorAll('button').forEach(b => b.setAttribute('aria-selected', b.dataset.view === v));
    history.replaceState(null, '', v === 'past' ? '?view=past' : location.pathname);
    if (reduceMotion) { render(); return; }
    busy = true;
    const out = lists.animate({ opacity: [1, 0], transform: ['none', `translateX(${-20 * dir}px)`], filter: ['blur(0)', 'blur(6px)'] },
      { duration: 260, easing: 'cubic-bezier(.45, 0, .2, 1)', fill: 'forwards' });
    afterAnim(out, 260, () => {
      render();
      out.cancel();
      lists.animate({ opacity: [0, 1], transform: [`translateX(${20 * dir}px)`, 'none'], filter: ['blur(6px)', 'blur(0)'] },
        { duration: 900, easing: 'cubic-bezier(.16, 1, .3, 1)' });
      busy = false;
    });
  }
  const seg = document.getElementById('seg');
  seg.dataset.view = view;
  seg.querySelectorAll('button').forEach(b => {
    b.setAttribute('aria-selected', b.dataset.view === view);
    b.addEventListener('click', () => setView(b.dataset.view));
  });

  lists.addEventListener('click', e => {
    const act = e.target.closest('[data-act]');
    if (act) {
      if (act.dataset.act === 'signin') signIn('/sessions');
      if (act.dataset.act === 'join') { location.assign(`/call?id=${encodeURIComponent(act.dataset.id)}`); }
      return;
    }
    const row = e.target.closest('.row');
    if (row) openSheet(row.dataset.id);
  });

  /* ---------- Detail sheet ---------- */
  const sheet = document.getElementById('sheet');
  const scrim = document.getElementById('scrim');
  const body = document.getElementById('sheetBody');
  let current = null;

  function sheetHTML(c) {
    const status = c.status === 'upcoming' ? `<span class="tag pink"><span class="live"></span>Starts ${untilText(c.at)}</span>`
      : c.status === 'cancelled' ? '<span class="tag grey"><i class="ph ph-x-circle"></i>Cancelled</span>'
      : '<span class="tag pink"><i class="ph ph-check-circle"></i>Completed</span>';
    const minutes = Math.round((c.end - c.at) / 60000);
    let html = `
      <div class="who">
        <span class="avatar">${initials(c.who)}</span>
        <div><h2 id="sName">${c.who}</h2><p>Listener</p></div>
      </div>
      <div class="status">${status}</div>
      <ul class="facts">
        <li><i class="ph ph-calendar-blank"></i><span>${DAYS_LONG[c.at.getDay()]}, ${c.at.getDate()} ${MONTHS[c.at.getMonth()].slice(0, 3)}</span><span>${c.at.getFullYear()}</span></li>
        <li><i class="ph ph-clock"></i><span>${range(c)}</span><span>${minutes} min</span></li>
        <li><i class="ph ph-phone"></i><span>Online call</span><span></span></li>
        <li><i class="ph ph-receipt"></i><span>Session</span><span>${PRICE_LABEL}</span></li>
      </ul>`;
    if (c.status === 'upcoming') {
      html += `
        <div class="sheet-actions">
          <button class="pill primary" data-s="join"><i class="ph ph-phone"></i>${canJoin(c) ? 'Join' : 'Get ready'}</button>
          ${c.canCancel ? '<button class="pill danger" data-s="cancel"><i class="ph ph-calendar-x"></i><span>Cancel</span></button>' : ''}
        </div>`;
    } else {
      html += `
        <div class="sheet-actions">
          <a class="pill primary" href="/book"><i class="ph ph-arrow-counter-clockwise"></i>Book again</a>
          ${c.status === 'done' ? `<a class="pill" href="/after?id=${encodeURIComponent(c.id)}"><i class="ph ph-smiley"></i>How did it feel?</a>` : ''}
        </div>`;
    }
    return html;
  }

  function openSheet(id) {
    current = calls.find(c => c.id === id);
    if (!current) return;
    body.innerHTML = sheetHTML(current);
    body.scrollTop = 0;
    sheet.style.transform = '';
    sheet.classList.add('open');
    scrim.classList.add('open');
    lenis?.stop();
  }
  function closeSheet() {
    saveNote();
    sheet.style.transform = '';
    sheet.classList.remove('open');
    scrim.classList.remove('open');
    lenis?.start();
    current = null;
  }
  function saveNote() {
    const t = document.getElementById('note');
    if (!current || !t) return;
    const key = current.status === 'upcoming' ? 'note' : 'reflection';
    if ((current[key] || '') !== t.value) { current[key] = t.value; toast('Saved', 'check-circle'); }
  }
  scrim.addEventListener('click', closeSheet);
  document.getElementById('close').addEventListener('click', closeSheet);
  addEventListener('keydown', e => { if (e.key === 'Escape' && current) closeSheet(); });

  let armTimer;
  body.addEventListener('click', e => {
    const feel = e.target.closest('[data-feel]');
    if (feel) {
      current.feel = +feel.dataset.feel;
      body.querySelectorAll('[data-feel]').forEach(b => b.setAttribute('aria-pressed', b === feel));
      render();
      return;
    }
    const s = e.target.closest('[data-s]');
    if (!s) return;
    if (s.dataset.s === 'join') location.assign(`/call?id=${encodeURIComponent(current.id)}`);
    if (s.dataset.s === 'cal') toast('Added to your calendar', 'calendar-check');
    if (s.dataset.s === 'receipt') toast('Receipt saved', 'download-simple');
    if (s.dataset.s === 'report') toast('Our team will reach out within a day', 'flag');
    if (s.dataset.s === 'cancel') {
      // Two taps to cancel: the first arms the button, the second confirms
      if (!s.classList.contains('arm')) {
        s.classList.add('arm');
        s.querySelector('span').textContent = 'Tap again to cancel';
        clearTimeout(armTimer);
        armTimer = setTimeout(() => { s.classList.remove('arm'); s.querySelector('span').textContent = 'Cancel'; }, 3000);
        return;
      }
      const c = current;
      closeSheet();
      const li = lists.querySelector(`.row[data-id="${c.id}"]`)?.closest('li');
      const finish = async () => {
        try {
          if (c.id.startsWith('demo-')) cancelDemo(c.id);
        else await cancelBooking(c.id, c.revision);
          c.status = 'cancelled';
          toast('Session cancelled', 'calendar-x');
        } catch (error) {
          console.error(error);
          toast('Couldn’t cancel. Please contact us.', 'warning-circle');
        }
        calls = await mySessions();
        render();
      };
      if (li && !reduceMotion) {
        afterAnim(li.animate({ height: [li.offsetHeight + 'px', '0px'], opacity: [1, 0] }, { duration: 700, easing: 'cubic-bezier(.16, 1, .3, 1)', fill: 'forwards' }), 700, finish);
      } else finish();
    }
  });

  // Drag the handle down to dismiss
  const grab = document.getElementById('grab');
  let dragY = null, dragStart = 0;
  grab.addEventListener('pointerdown', e => { dragY = 0; dragStart = e.clientY; sheet.classList.add('dragging'); grab.setPointerCapture(e.pointerId); });
  grab.addEventListener('pointermove', e => {
    if (dragY == null) return;
    dragY = Math.max(0, e.clientY - dragStart);
    sheet.style.transform = `translate(-50%, ${dragY}px)`;
  });
  const endDrag = () => {
    if (dragY == null) return;
    sheet.classList.remove('dragging');
    if (dragY > 110) closeSheet(); else sheet.style.transform = '';
    dragY = null;
  };
  grab.addEventListener('pointerup', endDrag);
  grab.addEventListener('pointercancel', endDrag);

  /* ---------- Boot ---------- */
  const appbar = document.getElementById('appbar');
  new IntersectionObserver(([e]) => appbar.classList.toggle('scrolled', !e.isIntersecting), { rootMargin: '-120px 0px 0px 0px' })
    .observe(document.getElementById('band'));
  document.getElementById('bell').addEventListener('click', () => location.assign('/notifications'));
  // Arriving from a fresh booking: show its month, then glide down to it
  const fresh = calls.find(c => c.fresh);
  if (fresh) month = new Date(fresh.at.getFullYear(), fresh.at.getMonth(), 1);
  render();
  if (fresh) {
    history.replaceState(null, '', location.pathname);
    setTimeout(() => {
      const row = lists.querySelector(`.row[data-id="${fresh.id}"]`);
      if (row) (lenis ? lenis.scrollTo(row, { offset: -140, duration: 1.6 }) : row.scrollIntoView({ block: 'center' }));
      toast(`Booked with ${first(fresh.who)}`, 'check-circle');
    }, 900);
  }
  setInterval(() => { paintHeader(); }, 30000);
  const open = new URLSearchParams(location.search).get('open');
  if (open) setTimeout(() => openSheet(open === 'next' ? upcoming()[0]?.id : open), 500);

  // Keep the Join button and countdown current while the page is open
  setInterval(render, 30000);

}
