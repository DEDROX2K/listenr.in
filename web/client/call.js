import { canJoin, initials, joinCall, timeRange } from '../lib/data';
import { day, message, sessions, show } from './common';

export default async function init() {
  const all = await sessions();
  if (!all) return;
  const id = new URLSearchParams(location.search).get('id');
  const upcoming = all.filter(s => s.status === 'upcoming').sort((a, b) => a.at - b.at);
  const s = upcoming.find(x => x.id === id) || upcoming[0];
  if (!s) return message('calendar-blank', 'No call coming up.', 'Book a session', '/book');

  const $ = i => document.getElementById(i);
  $('sub').textContent = 'Take a moment for yourself.';
  $('av').textContent = initials(s.who);
  $('who').innerHTML = s.who;
  $('when').textContent = `${day(s.at)} · ${timeRange(s.at, s.end)}`;
  $('after').href = `/after?id=${encodeURIComponent(s.id)}${location.search.includes('sample') ? '&sample=1' : ''}`;
  const paint = () => {
    const sec = Math.max(0, Math.round((s.at - Date.now()) / 1000));
    const d = Math.floor(sec / 86400), h = Math.floor(sec % 86400 / 3600), m = Math.floor(sec % 3600 / 60);
    $('count').textContent = !sec ? 'It’s time' : d ? `Starts in ${d}d ${h}h` : h ? `Starts in ${h}h ${m}m` : `Starts in ${m}:${String(sec % 60).padStart(2, '0')}`;
    const open = canJoin(s);
    $('join').setAttribute('aria-disabled', !open);
    $('join').style.opacity = open ? 1 : .5;
    $('join').querySelector('span').textContent = open ? 'Join' : 'Join opens 10 minutes before';
  };
  paint();
  setInterval(paint, 1000);
  $('join').addEventListener('click', () => joinCall(s, window.Listenr.toast));

  // Four seconds in, four seconds out
  let timer;
  $('breathe').addEventListener('click', () => {
    if (timer) {
      clearInterval(timer); timer = null;
      $('orb').classList.remove('in');
      $('orbText').textContent = 'Ready';
      $('breathe').textContent = 'Breathe with me';
      return;
    }
    let inhale = false;
    const step = () => { inhale = !inhale; $('orb').classList.toggle('in', inhale); $('orbText').textContent = inhale ? 'Breathe in' : 'Breathe out'; };
    step();
    timer = setInterval(step, 4000);
    $('breathe').textContent = 'Stop';
  });
  show();
}
