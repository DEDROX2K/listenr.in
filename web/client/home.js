// Home: talk now, and the next session if there is one
import { initials, mySessions, timeRange } from '../lib/data';
import { currentMember } from '../lib/wix';
import { esc, isSample, sessions } from './common';
import { inWords, minutesUntil } from './cards';

export default async function init() {
  // First visit on this phone: the short introduction
  if (!localStorage.getItem('listenr-welcomed')) return location.replace('/welcome');
  const $ = id => document.getElementById(id);

  // Greeting by time of day, with the first name once we know it
  const hr = new Date().getHours();
  const greet = hr < 5 ? 'Still up' : hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
  $('greet').textContent = greet;
  const hello = name => { $('greet').innerHTML = `${greet}, <b>${esc(name)}</b>`; };
  if (isSample()) hello('Emma');
  else currentMember().then(m => {
    const name = m?.contact?.firstName || m?.profile?.nickname;
    if (name) hello(name);
  }).catch(console.error);

  const list = await (isSample() ? sessions() : mySessions()).catch(e => { console.error(e); return []; });
  const next = list.filter(s => s.status === 'upcoming').sort((a, b) => a.at - b.at)[0];
  if (!next) { $('nothing').hidden = false; return; }

  $('sAv').textContent = initials(next.who);
  $('sName').innerHTML = next.who; // escaped in lib/data
  $('sWhen').textContent = `${next.at.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })} · ${timeRange(next.at, next.end)}`;
  $('sJoin').href = `/call?id=${encodeURIComponent(next.id)}`;
  const paint = () => { $('sIn').textContent = minutesUntil(next.at) ? `In ${inWords(next.at)}` : 'Now'; };
  paint();
  setInterval(paint, 15000);
  $('session').hidden = false;
}
