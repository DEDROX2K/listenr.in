# Listenr backend ideas

Draft for discussion, 30 December 2026. Nothing here is built.

## The short version

Keep Wix for money, calendar bookings and emails. Add a small service of our own for what Wix cannot do: who is online right now, listener profiles, matching, ratings and safety.

**Why:** "Pick my time" fits Wix well. "Talk now" does not: Wix sells fixed future slots and does not know whether a listener is free this minute.

| Job | Where it lives |
|---|---|
| Sign in, payments, receipts, emails | Wix |
| Scheduled slots and bookings | Wix |
| Online or busy, "Talk now" requests | Our service |
| Photo, voice intro, languages, topics, hours, care score | Our service |
| The call itself | A video provider (Meet or Zoom first, in-app later) |

A hosted Postgres with sign-in checks and live updates (Supabase is one option) plus Next.js API routes is enough to start. Keys that can write to Wix stay on the server only.

## User side

### Talk now (urgent)

1. User taps **Talk now**. We show listeners who are online and not busy, filtered by topic and language.
2. User picks one. We **hold** that listener for 5 minutes so nobody else can take them.
3. User pays.
4. Listener gets a ring and has 60 seconds to accept.
5. Accepted: both get the call link. Declined or no answer: offer the next listener, and refund or keep the credit.

Holding before paying avoids two people paying for the same listener. Ringing after paying avoids listeners being rung by people who never pay.

### Pick my time (slot first)

1. Show the next 14 days and every start time any listener has.
2. User picks a time, then a listener free at that time.
3. Book and pay through Wix.
4. Remind by email and WhatsApp the day before and 10 minutes before.

Today the site asks Wix for times one listener at a time. With many listeners this gets slow, so the service should fetch once, store the result for a minute or two, and answer "who is free at 10:00" in one request.

## Listenr side

| Screen | What it does |
|---|---|
| Today | Upcoming calls, join button, online switch |
| Incoming request | Topic and first name, accept or decline, countdown |
| Availability | Weekly hours and days off, written to Wix |
| After the call | Private note, "this person may be at risk" flag |
| Earnings | Calls, amounts, payout status |
| Profile | Photo, voice intro, languages, topics |

"Online" must expire by itself: the app sends a signal every 30 seconds, and a listener who misses three is shown offline. Otherwise a closed phone looks available.

A web app can miss a ring when the phone is locked. Send a WhatsApp or SMS as a second alert, and measure missed rings before deciding on a native app.

## Data we would store

| Table | Main fields |
|---|---|
| listeners | Wix staff ID, photo, voice intro, languages, topics, verified, active |
| presence | listener, online or busy, last seen |
| requests | user, listener, state, held until, payment reference |
| sessions | user, listener, start, end, type (now or scheduled), Wix booking ID, call link |
| ratings | session, score, comment |
| safety_flags | session, raised by, what happened, who followed up |
| payouts | listener, period, amount, status |

A request moves through: `held → paid → ringing → accepted → in call → done`, or ends as `expired`, `declined`, `missed` or `refunded`.

## Trust and safety

- Every screen with a call shows 112 and Tele-MANAS 14416.
- A listener can flag risk during a call and must see what to do next on the same screen.
- Calls are not recorded. If that changes, ask both people first.
- Neither side sees the other's phone number or email.
- Health-related talk is sensitive personal data. Have a lawyer check the Digital Personal Data Protection Act duties and the minimum age.
- "Care score" needs a written rule (for example: average of the last 100 ratings, shown after 10). "Listening hours" should be counted from real sessions.

## Build order

1. Paid Wix plan, rupees, one real booking end to end.
2. Listener profiles in our service, so the cards stop using sample details.
3. Listenr side: Today, Availability, Profile.
4. Talk now: online switch, hold, ring, accept.
5. Ratings, safety flags, earnings.

## Questions for you

- Is "Talk now" the same price as a scheduled call?
- How fast must someone be talking for it to count as "now"? The screens assume 30 minutes.
- What happens if no listener is online at night?
- Are listeners paid per call or per hour online?
- Can a user stay anonymous to the listener?
