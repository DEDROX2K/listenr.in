// Turns Wix data into the shapes the screens use. Call load() before a screen reads LISTENERS.
import { fetchService, fetchStaff, fetchSlots, fetchMyBookings } from './wix';
import { demoBookings } from './demo';

export let LISTENERS = [];
export let SESSION_MINUTES = 45;
export let PRICE_LABEL = '';

const COLORS = [['#f7a35c', '#d4542a'], ['#e9b48a', '#a85a3a'], ['#f4b98c', '#c9643a'], ['#d9a27a', '#8f4a2e']];
const EARLY_MS = 10 * 60000; // Join opens this long before the start

export const initials = name => name.split(' ').filter(w => /^\p{L}/u.test(w)).map(w => w[0]).join('');
// Names and descriptions come from the Wix dashboard, so escape them before they go into markup
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
export const unesc = s => String(s ?? '').replace(/&#(\d+);/g, (_, n) => String.fromCharCode(n));

// Kept for a minute, so moving between screens doesn't ask Wix again
const KEEP = 'listenr-listeners';
const KEEP_MS = 60000;
let cache;

export function load() {
  if (!cache || Date.now() - cache.at > KEEP_MS) {
    cache = { at: Date.now(), promise: remembered() || fresh() };
    cache.promise.catch(() => { cache = null; });
  }
  return cache.promise;
}

// The same list after a full page load
function remembered() {
  try {
    const k = JSON.parse(sessionStorage.getItem(KEEP));
    if (!k || Date.now() - k.at > KEEP_MS) return null;
    SESSION_MINUTES = k.minutes;
    PRICE_LABEL = k.price;
    LISTENERS = k.list.map(l => {
      const slots = l.slots.map(s => ({ ...s, start: new Date(s.start), end: new Date(s.end) }));
      return { ...l, slots, free: slots[0]?.start || null };
    });
    return Promise.resolve(LISTENERS);
  } catch { return null; }
}

async function fresh() {
  const [service, staff] = await Promise.all([fetchService(), fetchStaff()]);
  SESSION_MINUTES = service.schedule.availabilityConstraints.sessionDurations[0];
  const price = service.payment?.fixed?.price;
  PRICE_LABEL = price ? new Intl.NumberFormat('en-IN', { style: 'currency', currency: price.currency, maximumFractionDigits: 0 }).format(price.value) : '';
  const offering = staff.filter(s => service.staffMemberIds.includes(s.resourceId));
  LISTENERS = await Promise.all(offering.map(async (s, i) => {
    const slots = (await fetchSlots(service._id, s.resourceId)).map(t => ({
      start: new Date(t.localStartDate), end: new Date(t.localEndDate), scheduleId: t.scheduleId,
    }));
    return {
      id: s.resourceId, name: esc(s.name), rawName: s.name, bio: esc(s.description), serviceId: service._id,
      tagline: '', langs: [], topics: [], traits: [], colors: COLORS[i % COLORS.length],
      slots, free: slots[0]?.start || null,
    };
  }));
  sessionStorage.setItem(KEEP, JSON.stringify({ at: Date.now(), minutes: SESSION_MINUTES, price: PRICE_LABEL, list: LISTENERS }));
  return LISTENERS;
}

export async function mySessions() {
  const list = await fetchMyBookings();
  const demo = demoBookings().map(b => {
    const at = new Date(b.start);
    const end = new Date(b.end);
    return { id: b.id, at, end, who: esc(b.who), created: new Date(b.created), canCancel: !b.cancelled,
      status: b.cancelled ? 'cancelled' : end.getTime() < Date.now() ? 'done' : 'upcoming' };
  });
  return demo.concat(list
    .filter(({ booking }) => booking.status !== 'CREATED') // started checkout but never finished
    .map(({ booking, allowedActions, conferencingDetails }) => {
      const at = new Date(booking.startDate);
      const end = new Date(booking.endDate);
      return {
        id: booking._id, revision: booking.revision, at, end, created: new Date(booking._createdDate),
        who: esc(booking.bookedEntity?.slot?.resource?.name || booking.bookedEntity?.title || 'Listener'),
        status: ['CANCELED', 'DECLINED'].includes(booking.status) ? 'cancelled' : end.getTime() < Date.now() ? 'done' : 'upcoming',
        joinUrl: (conferencingDetails || booking.conferencingDetails)?.guestUrl,
        canCancel: !!allowedActions?.cancel,
      };
    }));
}

export const canJoin = (session, now = Date.now()) => now >= session.at.getTime() - EARLY_MS && now < session.end.getTime();

export function joinCall(session, toast) {
  if (!canJoin(session)) toast('Join opens 10 minutes before your session', 'clock');
  else if (session.joinUrl) window.open(session.joinUrl, '_blank', 'noopener');
  else toast('No call link on this booking yet', 'phone');
}

const clock = d => `${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')}`;
export const timeRange = (start, end) => `${clock(start)} – ${clock(end)} ${end.getHours() < 12 ? 'am' : 'pm'}`;
