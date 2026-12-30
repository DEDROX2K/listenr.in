// Talk now: who can hear you soonest, narrowed by topic and language
import { LISTENERS } from '../lib/data';
import back from './back';
import { isSample } from './common';
import { NOW_MINUTES, addProfiles, cardHTML, initCards, inWords, minutesUntil } from './cards';

export default function init() {
  back();
  const params = new URLSearchParams(location.search);
  // Older links opened a sheet here
  if (params.get('open')) return location.replace(`/listener?id=${encodeURIComponent(params.get('open'))}`);

  // ?sample=1 makes the first two listeners free in a few minutes, for design review
  if (isSample()) LISTENERS.slice(0, 2).forEach((l, i) => {
    const start = new Date(Math.ceil(Date.now() / 300000) * 300000 + i * 300000);
    l.slots.unshift({ start, end: new Date(start.getTime() + 45 * 60000) });
    l.free = start;
  });

  addProfiles(LISTENERS);
  const picked = new Set([params.get('topic')].filter(Boolean));
  let lang = '';
  const unique = key => [...new Set(LISTENERS.flatMap(l => l[key]))];

  const topics = document.getElementById('topics');
  topics.innerHTML = unique('topics').map(t => `<button class="pill" aria-pressed="${picked.has(t)}" data-topic="${t}">${t}</button>`).join('');
  const select = document.getElementById('lang');
  unique('langs').sort().forEach(x => select.add(new Option(x, x)));
  select.closest('.lang').hidden = select.options.length < 2;

  const soon = l => l.free && minutesUntil(l.free) <= NOW_MINUTES;
  const card = l => cardHTML(l,
    soon(l) ? 'Available' : l.free ? `Next free in <b>${inWords(l.free)}</b>` : 'No times yet',
    l.slots[0], soon(l));

  function paint() {
    const shown = LISTENERS
      .filter(l => (!picked.size || l.topics.some(t => picked.has(t))) && (!lang || l.langs.includes(lang)))
      .sort((a, b) => (a.free?.getTime() ?? Infinity) - (b.free?.getTime() ?? Infinity));
    const now = shown.filter(soon), later = shown.filter(l => !soon(l));
    document.getElementById('summary').textContent = now.length ? 'These listeners can hear you right now.' : 'Here is who can hear you soonest.';
    document.getElementById('list').innerHTML = !shown.length
      ? '<p class="none">No one matches that. Try fewer topics.</p>'
      : now.map(card).join('')
        + (later.length ? `<h2 class="group">${now.length ? 'Free later' : 'No one is free this minute'}</h2>` : '')
        + later.map(card).join('');
  }

  topics.addEventListener('click', e => {
    const b = e.target.closest('[data-topic]');
    if (!b) return;
    const t = b.dataset.topic;
    picked.has(t) ? picked.delete(t) : picked.add(t);
    b.setAttribute('aria-pressed', picked.has(t));
    paint();
  });
  select.addEventListener('change', () => { lang = select.value; paint(); });

  initCards(LISTENERS);
  paint();
  setInterval(paint, 60000);
}
