import { message, sessions, show } from './common';

const FEELS = [['smiley-sad', 'Heavier'], ['smiley-meh', 'The same'], ['smiley', 'Lighter'], ['smiley-wink', 'Much lighter']];
const KEY = 'listenr-feels';
// What the screen says back, by how the person feels
const REPLIES = [
  'That’s all right. Some talks stir things up. If it feels like too much, call Tele-MANAS on <a href="tel:14416">14416</a>, or <a href="tel:112">112</a> in an emergency.',
  'That’s all right too. Sometimes it takes a while to settle.',
  'We’re glad. Keep a little of that with you today.',
  'That’s lovely to hear. Be gentle with yourself today.',
];

export default async function init() {
  const all = await sessions();
  if (!all) return;
  const id = new URLSearchParams(location.search).get('id');
  const s = all.find(x => x.id === id) || all.filter(x => x.status === 'done').sort((a, b) => b.at - a.at)[0];
  if (!s) return message('phone', 'Nothing to look back on yet.', 'Book a session', '/book');

  let feels = {};
  try { feels = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
  document.getElementById('who').innerHTML = s.who.split(' ')[0];
  const wrap = document.getElementById('feel');
  wrap.innerHTML = FEELS.map(([icon, label], i) => `<button data-i="${i}" aria-pressed="${feels[s.id] === i}"><i class="ph ph-${icon}"></i>${label}</button>`).join('');
  const reply = i => {
    const el = document.getElementById('reply');
    el.innerHTML = REPLIES[i] || '';
    el.hidden = !REPLIES[i];
  };
  reply(feels[s.id]);
  wrap.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    feels[s.id] = +b.dataset.i;
    reply(feels[s.id]);
    localStorage.setItem(KEY, JSON.stringify(feels));
    wrap.querySelectorAll('button').forEach(o => o.setAttribute('aria-pressed', o === b));
  });
  // Nowhere to keep reviews yet, so say so and keep what was typed
  document.getElementById('review').addEventListener('submit', e => { e.preventDefault(); window.Listenr.toast('Reviews aren’t set up yet', 'info'); });
  show();
}
