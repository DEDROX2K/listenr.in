import { timeRange } from '../lib/data';
import { day, message, sessions, show } from './common';

export default async function init() {
  const all = await sessions();
  if (!all) return;
  const paid = all.filter(s => s.status !== 'cancelled').sort((a, b) => b.at - a.at);
  if (!paid.length) return message('receipt', 'No sessions yet.', 'Book a session', '/book');
  document.getElementById('list').innerHTML = paid.map(s =>
    `<li><a href="/sessions?open=${encodeURIComponent(s.id)}"><i class="ph ph-receipt"></i><span><b>${s.who}</b><small>${day(s.at)} · ${timeRange(s.at, s.end)}</small></span><i class="ph ph-caret-right"></i></a></li>`).join('');
  show();
}
