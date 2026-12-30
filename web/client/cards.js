// The listener card and the confirm sheet, shared by Talk now and Pick a time
import { PRICE_LABEL, SESSION_MINUTES, initials, timeRange } from '../lib/data';
import { SKIP_PAYMENT } from '../lib/demo';
import { bookSlot } from './book-slot';
import { sampleProfile } from '../lib/profiles';

export const NOW_MINUTES = 30; // a slot starting within this counts as "available now"
export const minutesUntil = d => Math.max(0, Math.round((d - Date.now()) / 60000));
export function inWords(d) {
  const m = minutesUntil(d);
  return m < 60 ? `${m} min` : m < 1440 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${Math.floor(m / 1440)}d ${Math.floor((m % 1440) / 60)}h`;
}
const priceOf = l => PRICE_LABEL || l.price || '';

// The same bar heights every time for one listener
const wave = id => Array.from({ length: 34 }, (_, i) => {
  const c = id.charCodeAt(i % id.length) || 7;
  return `<i style="--h:${(0.25 + ((c * (i + 3)) % 70) / 100).toFixed(2)}"></i>`;
}).join('');

export const addProfiles = list => list.forEach((l, i) => Object.assign(l, sampleProfile(i)));

// status is the line beside the button; slot is what "Book now" books (null turns the button off)
export function cardHTML(l, status, slot, now = false) {
  const stats = [
    l.hours && [l.hours, 'Listening hours'],
    l.care && [l.care, 'Care score'],
    priceOf(l) && [priceOf(l), 'Per session'],
  ].filter(Boolean);
  return `<article class="lcard">
    <div class="lc-head">
      <span class="avatar lc-av">${initials(l.rawName)}</span>
      <div class="lc-name"><span><b>${l.name}</b><small>${l.langs.join(' · ') || 'Listener'}</small></span><a class="lc-profile" href="/listener?id=${l.id}">View profile</a></div>
    </div>
    <div class="lc-voice"><button class="lc-play" data-voice aria-label="Play ${l.name}’s voice intro"><i class="ph-fill ph-play"></i></button><span class="lc-wave" aria-hidden="true">${wave(l.id)}</span></div>
    ${stats.length ? `<ul class="lc-stats">${stats.map(([b, s]) => `<li><b>${b}</b><small>${s}</small></li>`).join('')}</ul>` : ''}
    <div class="lc-foot">
      <span class="lc-when${now ? ' now' : ''}">${status}</span>
      <button class="btn lc-book" data-book="${l.id}"${slot ? ` data-at="${slot.start.toISOString()}"` : ' disabled'}>Book now</button>
    </div>
  </article>`;
}

// Wires every card on the page to one confirm sheet
export function initCards(listeners) {
  const { toast, lenis } = window.Listenr;
  const scrim = document.createElement('div');
  scrim.className = 'scrim';
  const sheet = document.createElement('div');
  sheet.className = 'sheet confirm';
  sheet.setAttribute('role', 'dialog');
  sheet.setAttribute('aria-modal', 'true');
  sheet.setAttribute('aria-labelledby', 'cfName');
  sheet.inert = true;
  document.body.append(scrim, sheet);
  let pick = null;

  const close = () => { sheet.classList.remove('open'); scrim.classList.remove('open'); sheet.inert = true; lenis?.start(); };
  scrim.addEventListener('click', close);
  addEventListener('keydown', e => { if (e.key === 'Escape') close(); });

  sheet.addEventListener('click', async e => {
    if (e.target.closest('.close')) return close();
    const ok = e.target.closest('#cfOk');
    if (!ok || !pick) return;
    ok.disabled = true;
    ok.textContent = 'One moment…';
    await bookSlot(pick.l, pick.slot);
  });

  document.addEventListener('click', e => {
    if (e.target.closest('[data-voice]')) return toast('Voice intros aren’t recorded yet', 'microphone');
    const b = e.target.closest('[data-book]');
    if (!b) return;
    const l = listeners.find(x => x.id === b.dataset.book);
    const slot = l?.slots.find(s => s.start.toISOString() === b.dataset.at);
    if (!slot) return toast('That time has gone. Pick another.', 'clock');
    pick = { l, slot };
    const day = slot.start.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' });
    sheet.innerHTML = `<div class="sheet-body">
      <button class="close" aria-label="Close"><i class="ph ph-x"></i></button>
      <span class="avatar lc-av">${initials(l.rawName)}</span>
      <h2 class="h2" id="cfName">Talk with ${l.name}</h2>
      <ul class="ticks">
        <li><i class="ph ph-calendar-blank"></i>${day}</li>
        <li><i class="ph ph-clock"></i>${timeRange(slot.start, slot.end)} · ${SESSION_MINUTES} min · online</li>
        <li><i class="ph ph-receipt"></i>${SKIP_PAYMENT ? 'Demo booking: nothing is charged' : priceOf(l)}</li>
      </ul>
      <button class="btn" id="cfOk">Confirm booking</button>
    </div>`;
    sheet.inert = false;
    sheet.classList.add('open');
    scrim.classList.add('open');
    lenis?.stop();
    sheet.querySelector('#cfOk').focus();
  });
}
