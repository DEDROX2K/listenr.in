// Shown after Wix checkout: the booking made in the last half hour
import { SESSION_MINUTES, initials, mySessions, timeRange } from '../lib/data';
import { isSample, sessions } from './common';

const utc = d => d.toISOString().replace(/[-:]|\.\d{3}/g, '');

function download(session) {
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Listenr//EN', 'BEGIN:VEVENT', `UID:${session.id}@listenr.in`, `DTSTAMP:${utc(new Date())}`,
    `DTSTART:${utc(session.at)}`, `DTEND:${utc(session.end)}`, 'SUMMARY:Listenr session', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
  a.download = 'listenr-session.ics';
  a.click();
  URL.revokeObjectURL(a.href);
}

export default async function init() {
  const list = isSample() ? await sessions() : await mySessions().catch(e => { console.error(e); return []; });
  const session = list
    .filter(s => s.status === 'upcoming' && Date.now() - s.created < 30 * 60000)
    .sort((a, b) => b.created - a.created)[0];
  // Without it, the page still confirms and points to the email
  if (!session) return;

  const $ = id => document.getElementById(id);
  const days = Math.round((new Date(session.at).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0)) / 864e5);
  if (session.id.startsWith('demo-')) { const step = document.querySelector('.steps li'); step.querySelector('small').textContent = 'Nothing was booked or charged, and no email is sent.'; const t = step.querySelector('b, strong'); if (t) t.textContent = 'This was a demo'; }
  $('av').textContent = initials(session.who);
  $('who').innerHTML = session.who; // already escaped in lib/data
  $('date').textContent = session.at.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' });
  $('away').textContent = days === 0 ? 'Today' : days === 1 ? 'Tomorrow' : `In ${days} days`;
  $('time').textContent = timeRange(session.at, session.end);
  $('length').textContent = `${Math.round((session.end - session.at) / 60000) || SESSION_MINUTES} min`;
  $('ticket').hidden = false;
  $('cal').hidden = false;
  $('cal').addEventListener('click', () => download(session));
}
