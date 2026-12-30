import { LISTENERS, PRICE_LABEL, SESSION_MINUTES, initials } from '../lib/data';
import back from './back';
import { day, message, show } from './common';

const time = d => d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });

export default function init() {
  back();
  const id = new URLSearchParams(location.search).get('id');
  const l = LISTENERS.find(x => x.id === id);
  const $ = i => document.getElementById(i);
  if (!l) {
    $('name').textContent = 'Listener';
    return message('user', 'We couldn’t find that listener.', 'See all listeners', '/listeners');
  }
  const first = l.name.split(' ')[0];
  const href = at => `/book?listener=${l.id}${at ? `&at=${encodeURIComponent(at.toISOString())}` : ''}`;
  document.title = `Listenr · ${l.rawName}`;
  $('av').textContent = initials(l.rawName);
  $('name').innerHTML = l.name; // names and bios are escaped in lib/data
  $('next').textContent = l.free ? `Next free ${day(l.free)}, ${time(l.free)}` : 'No free times yet';
  $('length').textContent = `${SESSION_MINUTES} min`;
  if (PRICE_LABEL) $('price').textContent = PRICE_LABEL;
  else $('priceItem').remove();
  if (l.bio) $('about').innerHTML = l.bio;
  else $('aboutSec').remove();

  // The next few days with room, a handful of start times each
  const days = new Map();
  l.slots.forEach(s => {
    const k = s.start.toDateString();
    if (!days.has(k) && days.size < 4) days.set(k, []);
    days.get(k)?.push(s.start);
  });
  $('days').innerHTML = [...days.values()].map(times => `<section class="day-row"><h2>${day(times[0])}</h2><div>${times.slice(0, 6).map(t => `<a href="${href(t)}">${time(t)}</a>`).join('')}</div></section>`).join('')
    || '<p>Nothing free in the next two months.</p>';
  $('book').href = href();
  $('book').textContent = `Book with ${first}`;
  show();
}
