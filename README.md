# Listenr

- `web/`: the Next.js front end. It reads listeners, free times and bookings from Wix (`web/lib/wix.js`). Copy `web/.env.template` to `web/.env.local` and add the client ID.
- `docs/`: the original static HTML/CSS design prototype, kept as the design reference. GitHub Pages serves it.

Stories and reviews are made up, and Wix is a test project with pretend listeners.

## Run it

    cd web
    npm install
    npm run dev
