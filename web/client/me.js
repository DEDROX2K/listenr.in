// Behaviour for the me screen, ported from docs/LISTENR-profile.html
import { mySessions } from '../lib/data';
import { currentMember, signIn, signOut } from '../lib/wix';

export default async function init() {
  const { toast, reduceMotion } = window.Listenr;

  /* ---------- Settings, kept on this device ---------- */
  const DEFAULTS = { callType: 'voice', lang: 'en', remind: true, checkins: true, quiet: false, anon: true, lock: false };
  let settings = { ...DEFAULTS };
  try { settings = { ...DEFAULTS, ...JSON.parse(localStorage.getItem('listenr-settings') || '{}') }; } catch {}
  const save = () => { try { localStorage.setItem('listenr-settings', JSON.stringify(settings)); } catch {} };

  const SAID = {
    remind: ['Reminders on', 'Reminders off'], checkins: ['Check-ins on', 'Check-ins off'],
    quiet: ['Quiet hours on', 'Quiet hours off'], anon: ['You’re anonymous to listeners', 'Listeners will see your name'],
    lock: ['App lock on', 'App lock off'],
  };
  document.querySelectorAll('.switch').forEach(s => {
    const k = s.dataset.key;
    s.setAttribute('aria-checked', settings[k]);
    s.addEventListener('click', () => {
      settings[k] = !settings[k];
      s.setAttribute('aria-checked', settings[k]);
      save();
      toast(SAID[k][settings[k] ? 0 : 1], settings[k] ? 'check-circle' : 'minus-circle');
      if (k === 'anon') paintAnon();
    });
  });

  function placeThumb(c, instant) {
    const on = c.querySelector(`[data-v="${settings[c.dataset.key]}"]`);
    c.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === on));
    const t = c.querySelector('.thumb');
    if (instant) t.style.transition = 'none';
    t.style.width = on.offsetWidth + 'px';
    t.style.transform = `translateX(${on.offsetLeft}px)`;
    if (instant) { t.offsetWidth; t.style.transition = ''; }
  }
  document.querySelectorAll('.choice').forEach(c => {
    placeThumb(c, true);
    c.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b || settings[c.dataset.key] === b.dataset.v) return;
      settings[c.dataset.key] = b.dataset.v;
      save();
      placeThumb(c);
    });
  });
  document.fonts?.ready.then(() => document.querySelectorAll('.choice').forEach(c => placeThumb(c, true)));

  function paintAnon() {
    document.querySelector('#anonLine span').textContent = settings.anon ? 'Anonymous to listeners' : 'Listeners see your name';
    document.querySelector('#anonLine i').className = `ph ph-${settings.anon ? 'mask-happy' : 'user'}`;
  }
  paintAnon();

  // Saved listeners come from the Listeners screen
  let saved = [];
  try { saved = JSON.parse(localStorage.getItem('listenr-favs') || '[]'); } catch {}
  document.getElementById('savedN').textContent = saved.length;
  document.getElementById('savedVal').textContent = saved.length ? `${saved.length}` : 'None yet';

  // Crisis helplines open in place
  const crisis = document.getElementById('crisis');
  const panel = document.getElementById('crisisPanel');
  document.getElementById('crisisBtn').addEventListener('click', e => {
    const open = !crisis.classList.contains('open');
    crisis.classList.toggle('open', open);
    e.currentTarget.setAttribute('aria-expanded', open);
    panel.style.height = open ? panel.scrollHeight + 'px' : '0px';
  });

  document.querySelectorAll('[data-toast]').forEach(b => b.addEventListener('click', () => {
    const [msg, icon] = b.dataset.toast.split('|');
    toast(msg, icon);
  }));
  document.getElementById('edit').addEventListener('click', () => toast('Name, pronouns and photo are edited here', 'pencil-simple'));
  let armT;
  document.getElementById('logout').addEventListener('click', e => {
    const b = e.currentTarget, span = b.querySelector('span');
    if (!b.dataset.armed) {
      b.dataset.armed = 1; span.textContent = 'Tap again to log out';
      clearTimeout(armT); armT = setTimeout(() => { delete b.dataset.armed; span.textContent = 'Log out'; }, 3000);
      return;
    }
    signOut();
  });

  const appbar = document.getElementById('appbar');
  new IntersectionObserver(([e]) => appbar.classList.toggle('scrolled', !e.isIntersecting), { rootMargin: '-120px 0px 0px 0px' })
    .observe(document.getElementById('band'));
  document.getElementById('bell').addEventListener('click', () => toast('No new notifications', 'bell'));

  const member = await currentMember();
  const name = member?.contact?.firstName || member?.profile?.nickname || (member ? 'You' : 'Guest');
  document.querySelector('.me h1').textContent = name;
  document.querySelector('.me .avatar').textContent = name[0].toUpperCase();
  const sessions = await mySessions();
  document.getElementById('doneN').textContent = sessions.filter(s => s.status === 'done').length;
  document.getElementById('nextFact').textContent = sessions.some(s => s.status === 'upcoming') ? 'Session coming up' : 'Nothing booked';
  if (!member) {
    const out = document.getElementById('logout');
    const fresh = out.cloneNode(true); // drops the log-out handler
    fresh.querySelector('span').textContent = 'Sign in';
    fresh.addEventListener('click', () => signIn('/me'));
    out.replaceWith(fresh);
  }

}
