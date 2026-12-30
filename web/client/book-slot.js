// Books one slot with one listener. Shared by the calendar screen and the confirm sheet.
import { checkout, isSignedIn, signIn } from '../lib/wix';
import { SKIP_PAYMENT, addDemo } from '../lib/demo';

export async function bookSlot(listener, slot) {
  if (SKIP_PAYMENT) {
    addDemo({ who: listener.rawName, start: slot.start, end: slot.end });
    location.assign('/booked');
    return;
  }
  try {
    // Sign in first, so the booking shows up under My Sessions; the choice is kept
    if (!(await isSignedIn())) {
      await signIn(`/book?listener=${listener.id}&at=${encodeURIComponent(slot.start.toISOString())}`);
      return;
    }
    await checkout({ serviceId: listener.serviceId, scheduleId: slot.scheduleId, start: slot.start, end: slot.end, resource: { _id: listener.id, name: listener.rawName } });
  } catch (error) {
    console.error(error);
    location.href = '/payment-failed';
  }
}
