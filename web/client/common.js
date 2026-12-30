// Shared by the screens that show the visitor's own sessions
import { mySessions } from '../lib/data';
import { isSignedIn, signIn } from '../lib/wix';
import back from './back';
import { hasDemo } from '../lib/demo';

// ?sample=1 fills a screen with made-up sessions, for design review
export const isSample = () => new URLSearchParams(location.search).has('sample');

function samples() {
  const at = (days, h) => { const d = new Date(); d.setDate(d.getDate() + days); d.setHours(h, 0, 0, 0); return d; };
  const make = (id, days, h, status, who) => ({ id, at: at(days, h), end: new Date(at(days, h).getTime() + 45 * 60000), status, who, created: new Date() });
  return [make('s1', 2, 8, 'upcoming', 'Annanya Nair'), make('s2', -3, 19, 'done', 'Rohan Iyer'), make('s3', -10, 18, 'cancelled', 'Annanya Nair')];
}

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function message(icon, text, label, href) {
  const el = document.getElementById('state');
  el.innerHTML = `<div class="empty"><i class="ph ph-${icon}"></i><p>${text}</p>${label ? `<a class="btn quiet" href="${href || '#'}">${label}</a>` : ''}</div>`;
  return el;
}

export function askSignIn() {
  const el = message('user-circle', 'Sign in to see this.', 'Sign in');
  el.querySelector('a').addEventListener('click', e => { e.preventDefault(); signIn(location.pathname + location.search); });
}

// Returns the sessions, or null after asking the visitor to sign in
export async function sessions() {
  back();
  if (isSample()) return samples();
  if (!(await isSignedIn()) && !hasDemo()) { askSignIn(); return null; }
  return mySessions();
}

export const day = d => d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
export const show = () => { document.getElementById('ready').hidden = false; };
