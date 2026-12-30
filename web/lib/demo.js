// Payment is switched off while the Wix practice copy can't take bookings. Set to false to use Wix checkout again.
// Demo bookings are kept in this browser only: nothing is booked in Wix and nothing is charged.
export const SKIP_PAYMENT = true;
const KEY = 'listenr-demo-bookings';

const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
const write = list => localStorage.setItem(KEY, JSON.stringify(list));

export function addDemo({ who, start, end }) {
  const now = Date.now();
  write([...read(), { id: `demo-${now}`, who, start: start.toISOString(), end: end.toISOString(), created: now, cancelled: false }]);
}
export const cancelDemo = id => write(read().map(b => (b.id === id ? { ...b, cancelled: true } : b)));
export const hasDemo = () => SKIP_PAYMENT && read().length > 0;
export const demoBookings = () => (SKIP_PAYMENT ? read() : []);
