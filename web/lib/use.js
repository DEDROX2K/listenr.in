'use client';
// Small hooks and formatting shared by the React screens
import { useCallback, useEffect, useState } from 'react';
import { load, mySessions, unesc } from './data';
import { isSignedIn } from './wix';
import { demoBookings, hasDemo } from './demo';
import { sampleProfile } from './profiles';

export const NOW_MINUTES = 30; // a slot starting within this counts as available now
export const minutesUntil = d => Math.max(0, Math.round((d - Date.now()) / 60000));
export function inWords(d) {
  const m = minutesUntil(d);
  return m < 60 ? `${m} min` : m < 1440 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${Math.floor(m / 1440)}d ${Math.floor((m % 1440) / 60)}h`;
}
export const day = d => d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
export const time = d => d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });

// The address's ?query, once we're in the browser (null before that)
export function useQuery() {
  const [q, setQ] = useState(null);
  useEffect(() => setQ(new URLSearchParams(location.search)), []);
  return q;
}

export function useListeners() {
  const [state, setState] = useState({ list: null, error: false });
  useEffect(() => {
    load().then(found => {
      // Profile details are made up until there is somewhere to keep them (lib/profiles)
      // A demo booking isn't known to Wix, so take its time off here
      const taken = demoBookings().filter(b => !b.cancelled);
      const list = found.map((l, i) => {
        const slots = l.slots.filter(s => !taken.some(b => b.who === l.rawName && s.start < new Date(b.end) && s.end > new Date(b.start)));
        return { ...l, slots, free: slots[0]?.start || null, bio: unesc(l.bio), ...sampleProfile(i) };
      });
      // ?sample=1 makes the first two listeners free in a few minutes, for design review
      if (new URLSearchParams(location.search).has('sample')) list.slice(0, 2).forEach((l, i) => {
        const start = new Date(Math.ceil(Date.now() / 300000) * 300000 + i * 300000);
        l.slots = [{ start, end: new Date(start.getTime() + 45 * 60000) }, ...l.slots];
        l.free = start;
      });
      setState({ list, error: false });
    })
      .catch(e => { console.error(e); setState({ list: null, error: true }); });
  }, []);
  return state;
}

// ?sample=1 fills a screen with made-up sessions, for design review
function samples() {
  const at = (days, h) => { const d = new Date(); d.setDate(d.getDate() + days); d.setHours(h, 0, 0, 0); return d; };
  const make = (id, days, h, status, who) => ({ id, at: at(days, h), end: new Date(at(days, h).getTime() + 45 * 60000), status, who, created: new Date(), canCancel: status === 'upcoming' });
  return [make('s1', 2, 8, 'upcoming', 'Annanya Nair'), make('s2', -3, 19, 'done', 'Rohan Iyer'), make('s3', -10, 18, 'cancelled', 'Annanya Nair')];
}

export function useSessions() {
  const [state, setState] = useState({ status: 'loading', list: [], sample: false });
  const reload = useCallback(async () => {
    try {
      if (new URLSearchParams(location.search).has('sample')) return setState({ status: 'ready', list: samples(), sample: true });
      if (!(await isSignedIn()) && !hasDemo()) return setState({ status: 'signin', list: [], sample: false });
      setState({ status: 'ready', list: (await mySessions()).map(s => ({ ...s, who: unesc(s.who) })), sample: false });
    } catch (e) {
      console.error(e);
      setState({ status: 'error', list: [], sample: false });
    }
  }, []);
  useEffect(() => { reload(); }, [reload]);
  return { ...state, reload };
}
