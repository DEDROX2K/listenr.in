// Everything that talks to Wix. Browser only: it uses the public OAuth client ID and the visitor's own tokens.
import { createClient, OAuthStrategy } from '@wix/sdk';
import { services, staffMembers, availabilityTimeSlots, extendedBookings, bookings } from '@wix/bookings';
import { redirects } from '@wix/redirects';
import { members } from '@wix/members';

const TOKENS = 'listenr-wix-tokens';
const OAUTH = 'listenr-oauth';
const STAFF_TYPE = '1cd44cf8-756f-41c3-bd90-3e2ffcaf1155'; // Wix's fixed resource type ID for staff
export const timeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

const stored = () => { try { return JSON.parse(localStorage.getItem(TOKENS)) || undefined; } catch { return undefined; } };
const save = tokens => localStorage.setItem(TOKENS, JSON.stringify(tokens));

let ready;
function client() {
  ready ||= (async () => {
    const clientId = process.env.NEXT_PUBLIC_WIX_CLIENT_ID;
    if (!clientId) throw new Error('NEXT_PUBLIC_WIX_CLIENT_ID is not set');
    const wix = createClient({
      modules: { services, staffMembers, availabilityTimeSlots, extendedBookings, bookings, redirects, members },
      auth: OAuthStrategy({ clientId, tokens: stored() }),
    });
    // Renew once and keep it. Otherwise every request renews an expired token for itself
    const kept = stored();
    if (!kept || kept.accessToken.expiresAt * 1000 < Date.now() + 60000) {
      const tokens = await wix.auth.generateVisitorTokens(kept);
      wix.auth.setTokens(tokens);
      save(tokens);
    }
    return wix;
  })();
  return ready;
}

export async function isSignedIn() { return (await client()).auth.loggedIn(); }

export async function signIn(returnTo = '/app') {
  const wix = await client();
  const data = wix.auth.generateOAuthData(`${location.origin}/auth/callback`, `${location.origin}${returnTo}`);
  localStorage.setItem(OAUTH, JSON.stringify(data));
  const { authUrl } = await wix.auth.getAuthUrl(data);
  location.assign(authUrl);
}

export async function completeSignIn() {
  const wix = await client();
  const data = JSON.parse(localStorage.getItem(OAUTH) || 'null');
  const { code, state, error, errorDescription } = wix.auth.parseFromUrl();
  if (error || !data) throw new Error(errorDescription || error || 'Sign in was not started here');
  const tokens = await wix.auth.getMemberTokens(code, state, data);
  wix.auth.setTokens(tokens);
  save(tokens);
  localStorage.removeItem(OAUTH);
  location.replace(data.originalUri || '/app');
}

export async function signOut() {
  const wix = await client();
  const { logoutUrl } = await wix.auth.logout(`${location.origin}/`);
  localStorage.removeItem(TOKENS);
  location.assign(logoutUrl);
}

export async function currentMember() {
  const wix = await client();
  if (!wix.auth.loggedIn()) return null;
  const { member } = await wix.members.getCurrentMember({ fieldsets: ['FULL'] });
  return member;
}

export async function fetchService() {
  const wix = await client();
  const { items } = await wix.services.queryServices().find();
  // One session type is supported: the first visible appointment
  const service = items.find(s => s.type === 'APPOINTMENT' && !s.hidden);
  if (!service) throw new Error('No appointment service found in Wix');
  return service;
}

export async function fetchStaff() {
  const wix = await client();
  return (await wix.staffMembers.queryStaffMembers().find()).items;
}

const local = d => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 19);

export async function fetchSlots(serviceId, resourceId, days = 60) {
  const wix = await client();
  const from = new Date();
  const { timeSlots = [] } = await wix.availabilityTimeSlots.listAvailabilityTimeSlots({
    serviceId,
    fromLocalDate: local(from),
    toLocalDate: local(new Date(from.getTime() + days * 864e5)),
    timeZone: timeZone(),
    bookable: true,
    resourceTypes: [{ resourceTypeId: STAFF_TYPE, resourceIds: [resourceId] }],
    includeResourceTypeIds: [STAFF_TYPE],
    cursorPaging: { limit: 1000 },
  });
  return timeSlots;
}

// Hands over to Wix's own checkout page, which takes the details and the payment
export async function checkout({ serviceId, scheduleId, start, end, resource }) {
  const wix = await client();
  const timezone = timeZone();
  const { redirectSession } = await wix.redirects.createRedirectSession({
    bookingsCheckout: {
      slotAvailability: {
        slot: { serviceId, scheduleId, startDate: start.toISOString(), endDate: end.toISOString(), timezone, resource, location: { locationType: 'OWNER_BUSINESS' } },
        bookable: true,
      },
      timezone,
    },
    callbacks: { postFlowUrl: `${location.origin}/sessions`, thankYouPageUrl: `${location.origin}/booked` },
  });
  location.assign(redirectSession.fullUrl);
}

export async function fetchMyBookings() {
  const wix = await client();
  if (!wix.auth.loggedIn()) return [];
  const { extendedBookings: list = [] } = await wix.extendedBookings.queryExtendedBookings(
    { sort: [{ fieldName: 'startDate', order: 'DESC' }], cursorPaging: { limit: 100 } },
    { withBookingAllowedActions: true, withBookingConferencingDetails: true },
  );
  return list;
}

export async function cancelBooking(id, revision) {
  const wix = await client();
  await wix.bookings.cancelBooking(id, { revision });
}

export async function updateProfile(id, { firstName, lastName, nickname }) {
  const wix = await client();
  await wix.members.updateMember(id, { contact: { firstName, lastName }, profile: { nickname } });
}
