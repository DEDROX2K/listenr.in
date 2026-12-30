# Handover: finish polish, cleanup and testing

You are picking up the Listenr web app (`web/`), a booking site for listening sessions. Most people will use it on a phone. Wix (a test project) handles listeners, free times, sign-in and bookings.

Your job is the work below, which needs no new accounts, payments or product decisions. Work through it on your own and report at the end.

## Before you start

1. Read `web/AGENTS.md`. This Next.js version differs from what you know, so read the guides in `web/node_modules/next/dist/docs/` before writing code.
2. Read `PROGRESS.md` for the history. `BACKEND.md` is ideas only. Do not build from it.
3. Run `git status` and `git pull`. The tree should be clean. If it is not, ask before touching those changes.
4. Create a branch `finish-solo` and commit in small steps. **Do not push, merge or deploy.** Pushing `main` updates the public test site.

## Rules

- **Design:** plain shadcn/ui on Base UI, Tailwind v4, Lucide icons only. Violet (`primary`) is for actions and selection, green (`success`) for "free". Lora for headings, Geist for the rest. Thin faint scrollbars, hidden on sideways strips. No gradients, glows or emoji.
- **Shared parts first:** change `web/components/app` or `web/components/ui` so every screen follows. Keep `/design` showing every Listenr part.
- **Keep these decisions:** bottom bar is Home, Bookings, Pick a time, Listeners (no "Me" tab). One booking screen, `/schedule` (`/book` redirects to it). Listener cards show no voice bars, hours or scores until they are real. The green dot means free right now and nothing else.
- **Payment stays off:** `SKIP_PAYMENT` in `web/lib/demo.js` stays `true`. Do not change anything in Wix, and do not touch the live website.
- **Do not invent** prices, listener details, business details, legal wording or claims.
- `docs/` is the old design prototype. Leave it alone.
- `web/.env.local` holds the Wix client ID. Never print it or commit it.
- Stop only programs you started. If port 3100 is busy, use another port.

## Tasks, in order

### 1. Remove the old HTML app

The React screens replaced it, but the files are still there.

- Move `web/client/book-slot.js` to `web/lib/` and fix its import in `components/app/listener-card.jsx`.
- Delete the rest of `web/client/`, plus `web/screens/`, `web/styles/`, `web/components/Screen.js` and `web/components/ScreenScript.js`.
- Remove the `lenis` package if nothing else imports it.
- `esc` and `unesc` in `web/lib/data.js` exist because the old code wrote HTML strings. Remove both only if no remaining code needs them, and check that names with `&` or `'` still display correctly.
- Delete images in `web/public/` that nothing references. Check the manifest, service worker and metadata first.

Done when: the build passes, every route still loads, and search finds no import of a deleted file.

### 2. Name search on Listeners

It was lost when the new cards came in.

- A search field on `/listeners` that narrows by name as you type, working together with the topic, language and saved filters.
- Keep the first listener card high on a phone screen: do not add more than one row above it.
- Show a clear empty state with a way to reset.

### 3. Reach the account from every screen

`/me` can only be reached from Home.

- Add an account button to the shared `Header` in `components/app/ui.jsx`, beside the notifications button.
- Leave it off `/me` itself and off the bare screens (`/welcome`, `/signin`, `/payment-failed`).

### 4. Bigger touch targets

At least 44px tall on a phone for: booking time buttons, the dial and list switch, "See all", legal page tabs, the calendar arrows and days, "Delete account" and the small links under Home. It may look the same with a larger tap area. Measure them at 375px wide afterwards.

### 5. Automated tests

There are none. Add them as dev dependencies with an `npm test` script.

- Unit tests for date and time helpers in `web/lib/use.js`, demo bookings in `web/lib/demo.js`, and the rule that a demo-booked time is not offered again.
- Browser tests (Playwright) at 375px for: every route loads with no console errors and no sideways scroll; filter and search listeners; book a time (confirm sheet, `/booked`, shows in Bookings); cancel it (moves to Past); calendar picks a date; `/book?listener=…&at=…` opens `/schedule` with both chosen; saving a listener.
- Free times come from Wix and change daily. Tests must not depend on a particular date or name. Stub the Wix data where you can.
- `?sample=1` shows made-up data on several screens.

### 6. Check quality

- Run a lint for undefined names: `npx --yes eslint@8 --no-eslintrc --parser-options=ecmaVersion:2022,sourceType:module,ecmaFeatures:{jsx:true} --env browser,es2022,node --rule no-undef:error "components/**/*.jsx"`
- Keyboard and screen reader pass: every control has a name, focus is visible, sheets close with Escape.
- Check loading, empty and error states on each screen, including Wix being unreachable.
- Check the production build (`npm run build`, then `npm start`), not only the dev server.
- Add a short step to `PROGRESS.md` in its plain style, and update `README.md` with how to run the tests.

## Leave these, and list them in your report

They need the owner:

- Sign-in from a fresh browser, saving a profile and logging out (needs a test sign-in).
- Trying the app on a real phone.
- The contact form, reviews, account deletion, listener applications and voice intros do nothing yet.
- The front page says calls are never recorded and you can stay anonymous. No call service is connected, so nothing supports this. Do not reword it; flag it.
- The ₹399 price, languages and topics are made up (`web/lib/profiles.js`).

## Your final report

Say what you finished, what you tested and how, what failed or you skipped and why, and the items for the owner. Include the branch name and its commits.
