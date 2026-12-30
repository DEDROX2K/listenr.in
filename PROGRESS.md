# Listenr: new website progress

_Last updated: 30 December 2026_

## 1. The goal
A brand new look for Listenr. Wix keeps doing the work behind the scenes: bookings, payments and emails.

## 2. Where we are
- The new website is online for testing: https://listenr-in.vercel.app
- People can see listeners, see free times and sign in.
- Booking does not finish yet. Wix needs a paid plan first.
- The live website has not been changed.

## 3. The three pieces
| Piece | What it does |
|---|---|
| New website | What people see and tap |
| Wix | Keeps listeners, times, bookings, payments and emails |
| GitHub and Vercel | GitHub stores the website's files. Vercel puts them online |

## 4. What we did, step by step

### Step 1: Designed the screens
- Home, listeners, booking, my sessions, profile, sign in and payment problem.
- Saved the project on GitHub.

### Step 2: Built a working preview
- Turned the designs into a real website, first with made-up information.

### Step 3: Made a practice copy in Wix
- Named it "Listenr Test".
- Added two pretend listeners and one session of 45 minutes.
- This keeps the live website safe.

### Step 4: Connected the website to the practice copy
- Listeners and free times now come from Wix.
- Sign in works.
- "Confirm" opens Wix's own booking form.
- Removed things Wix cannot save: session notes, mood check-ins and "Reschedule".
- Hid listener topics and languages, because Wix listeners do not have them.

### Step 5: Put it online
- Saved the new website on GitHub.
- Put it online with Vercel, on the free plan.
- Told Wix to allow the new web address.

### Step 6: Tried to book
- The owner's account cannot book. We used a customer account instead.
- Wix refused a paid session and a free session.
- Reason: the practice copy needs a paid Wix plan to take online bookings.

### Step 7: Added the screens needed before launch
- Terms and privacy, contact, booking confirmed, page not found, error and offline.
- Built, checked and put on the test site.

### Step 8: Built the rest of the planned screens
- Before and after the call, notifications, first visit, edit profile, receipts, help, delete account, join as a listener.
- A page called "screens" lists every screen for design review.
- Removed settings from "Me" that the website cannot do: reminders, check-ins, quiet hours, staying anonymous and app lock.
- Not working yet: reviews, delete account and listener applications.

### Step 9: First design pass, phone first
- Home: less empty space, clearer steps, fewer buttons that did nothing.
- Each listener now has a full page instead of a pull-up panel.
- Booking: shows names, length and price, with a smaller calendar.
- After a call: replies to how you feel, with help numbers if you feel heavier.
- Put on the test site.

### Step 10: Added a phone view button
- On computers, a button at the top left shows any page in a phone frame.
- It is for design review, and should be removed before launch.

### Step 11: Demo booking and computer layouts
- Payment is skipped for now. Booking makes a demo session, saved only in your browser.
- To switch real checkout back on, change one line in `web/lib/demo.js`.
- On computers, the inner pages now have wide layouts and a menu at the top.
- Pushed to the test site on 30 December 2026.

### Step 12: Pitch page, app and design components
- The front page now explains Listenr to visitors. The app starts at `/app`.
- After signing in you land in the app. `app.listenr.in` will open it once that address is set up.
- The app home is shorter, because the explaining moved to the front page.
- Made-up customer stories were removed. Add real ones when you have them.
- `/design` shows every design piece.
- Pushed to the test site on 30 December 2026.

### Step 13: app screens rebuilt in React with shadcn
- Every app screen is now built from shadcn/ui, a free set of ready-made parts, in our colours.
- Buttons and fields are bigger, for thumbs. The design page shows each part.
- The front pitch page is unchanged. The old screen files are kept for now.
- Listener cards and the "Pick a time" page are in React too. Their hours, scores, languages, topics and ₹399 price are made up (switch off in `web/lib/profiles.js`).
- Pushed to the test site on 30 December 2026.

### Step 14: your wireframes
- Home now has "Talk now" and your next session. "Free soon" and the breathing exercise left Home.
- The bottom bar is Home, Bookings, Pick a time, Listeners. "Me" is at the top of Home.
- "Pick a time" shows listeners side by side, with "See all".
- Ideas for the backend are in `BACKEND.md`.
- Pushed to the test site on 30 December 2026.

### Step 15: faster loading and a clean design
- Pages were slow because each one asked Wix for everything again. The answers are now kept for a minute, and links no longer reload the whole page.
- The old look (colours, fonts, sky pictures) is removed. Everything is plain shadcn, including the front page.
- `/design` shows every part, Listenr’s own first. Change a part there and each screen that uses it changes.
- Pushed to the test site on 30 December 2026.

### Step 16: colours and tidier screens
- Violet for buttons, green for "free", Lora headings and thin scrollbars.
- One booking screen. Cards no longer show made-up hours and scores or voice bars.
- A booked demo time is no longer offered again.
- A list of what to finish next is in `HANDOVER.md`.
- Pushed to the test site on 30 December 2026.

## 5. What works and what is not tested

| Works | Not tested yet |
|---|---|
| Seeing listeners and free times | Finishing a booking |
| Signing up and signing in | Paying |
| Opening the booking form | A booking showing in "My Sessions" |
| | Joining a call |
| | Cancelling a booking |
| | Logging out on the online version |

## 6. What comes next
1. Get a paid Wix plan for the practice copy.
2. Connect Google Meet or Zoom for calls.
3. Test one full booking, from payment to call link.
4. Compare the practice copy with the live setup.

## 7. Still to decide
- **Business details:** name, address, support email, WhatsApp number, refund rule and minimum age.
- **Contact form:** where messages should go. It does not send yet.
- **Legal wording:** a lawyer to check it.
- **Paid Wix plan:** buy it for the practice copy or not.
- **Money:** Wix is set to British pounds. It needs to be rupees.
- **Price:** the practice session is free for now. It was 499. Confirm the real price and length.
- **Calls:** Google Meet or Zoom.
- **Stories and reviews:** which ones are real enough to show.
- **Vercel plan:** the free plan is meant for non-business use. Check this before real customers pay.

## 8. Later
- Calls inside the app, so people never have to leave it.
- What listeners see and use (not planned yet).
