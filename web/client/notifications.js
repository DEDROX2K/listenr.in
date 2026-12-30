// Built from the visitor's bookings: there is no separate message store
import { timeRange } from '../lib/data';
import { day, message, sessions, show } from './common';

export default async function init() {
  const all = await sessions();
  if (!all) return;
  if (!all.length) return message('bell', 'Nothing yet.', 'Book a session', '/book');
  const KINDS = {
    upcoming: ['calendar-check', s => `Session with ${s.who}`, s => `/call?id=${encodeURIComponent(s.id)}`],
    done: ['smiley', s => `How did your call with ${s.who} feel?`, s => `/after?id=${encodeURIComponent(s.id)}`],
    cancelled: ['calendar-x', s => `Session with ${s.who} was cancelled`, () => '/sessions?view=past'],
  };
  const sample = location.search.includes('sample') ? '&sample=1' : '';
  document.getElementById('list').innerHTML = [...all].sort((a, b) => b.at - a.at).slice(0, 20).map(s => {
    const [icon, title, href] = KINDS[s.status];
    return `<li><a href="${href(s)}${sample}"><i class="ph ph-${icon}"></i><span><b>${title(s)}</b><small>${day(s.at)} · ${timeRange(s.at, s.end)}</small></span><i class="ph ph-caret-right"></i></a></li>`;
  }).join('');
  show();
}
