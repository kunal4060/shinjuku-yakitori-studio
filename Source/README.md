# Shinjuku Yakitori & Gung The Palace

The guest website lives at `/`. The menu editor lives at `/admin`. Both work on phones and desktops. The standalone preview is a separate snapshot and has no connection to the shared database.

## Preview the guest site

Extract the whole delivery ZIP and open the top-level index.html. Keep the Preview and Source folders beside it. The supplied preview works without a server. The menu reader and video are available offline. External links, including WhatsApp, require internet access.

Read [SOURCES.md](SOURCES.md) for the menu, media, booking hours and notes for an existing database. The screenshots show the guest interface.

## Run the complete site locally

Use Node.js 24 LTS and npm. Open a terminal inside this full-site folder and run these commands in order.

```sh
npm ci
npm run build
node scripts/local-setup.mjs
npm run dev
```

Open [the guest site](http://localhost:5173/) or [the menu editor](http://localhost:5173/admin). Save the random local owner password printed on the first run of the setup script. Use it to sign in at `/admin`. Keep the dev server on loopback. Subsequent starts need only `npm run dev`. If you already have a local `.dev.vars`, setup preserves it. If it lacks the password settings, back up that development file privately, move it out of the project and rerun the setup script.

To test the built Worker locally after setup, use `npm start` instead of `npm run dev`. The prestart script generates a local Wrangler configuration to load the same development credentials.

The first setup creates a local D1 database. Local records and uploaded photos stay under .wrangler/state. The development database is separate from hosted data.

## Edit the menu

1. Choose **Add dish**, or tap the pencil next to a dish. Set its name, category, price in rupees, diet, description and availability. Photos are optional.
2. Star any dish to show it in **Today’s picks**. Unstar it when the special ends. Use **Sold out** to keep a dish visible without accepting orders, or **Hidden** to remove it from the guest menu.
3. Choose **Preview** and check the menu. A working draft stays in the current browser tab. Use **Undo** or **Discard** before publishing if needed.
4. Use the verification checkbox only after checking every dish and price from the sample menu. Choose **Publish menu** and then **Publish changes**. Open guest pages refresh on focus and once per minute. Edits from an outdated tab cannot replace a newer version.

Only upload restaurant photos suitable for display. Photo files upload when you save a dish to the draft. Removing a listing does not erase its stored photo. Guest order quantities are stored on the device. Booking and order details are passed to WhatsApp only when the guest opens the link. A request still requires the guest to send it and the restaurant to confirm it.

## Production requirements

The full site uses React, TypeScript and Vinext on Cloudflare Workers. Keep the existing D1 binding `DB`, R2 binding `BUCKET`, `MENU_OWNER_EMAIL`, `ADMIN_PASSWORD_HASH` and `SESSION_SECRET`. Admin login uses a password and a signed cookie. For a separate new installation, see `scripts/local-setup.mjs` for the PBKDF2-SHA256 hash format. Provision separate, private production credentials through the Worker secret settings, enforce HTTPS and apply the included SQL migration only to a fresh database. Never upload `.dev.vars` or local data.

Before launch, confirm prices, dietary labels, allergens, opening hours, media permissions and booking details with the restaurant. Set the intended canonical host in app/layout.tsx. The still illustrations and drinks picture are illustrative. Deploy the built Worker with the restaurant’s own bindings and secrets. Keep local credentials, development state and source archives private.

## Useful commands

- `node --import tsx --test tests/restaurant.test.mjs` runs the restaurant tests.
- `npx tsc --noEmit` checks the types.
- `node scripts/guest-preview.mjs` rebuilds the guest snapshot under outputs/guest-preview from the seed data.
- `npm run build` produces the Worker build.

## Files

The seed menu is in lib/seed.ts. The order, WhatsApp and Pune scheduling logic is in lib/kitchen.ts. The guest layout and contact details are in app/DiningRoom.tsx. The film, Korean kitchen, gathering requests and guest guide are in app/Experience.tsx. The printed reader is in app/PrintedMenu.tsx. Structured restaurant information is in app/page.tsx. The menu editor is in app/admin. Publication, permissions and uploads are handled by app/api, app/permissions.ts and lib/publish.ts. The fonts and illustrations are local assets under public. Typefaces include Cormorant Garamond, DM Sans and Noto Serif CJK JP, with licenses in public/fonts.

## Micro-interactions credit

The earlier micro-interactions branch introduced motion details inspired by the four design reels Kunal shared and by components from The Lab by dqnamo (dqnamo.com/lab) — receipt printing, tactile buttons, hold-to-confirm, scramble text and related ideas, adapted for this restaurant site with its own code, names, colours and WhatsApp flow.
