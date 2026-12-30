# Wishlist

Wishlist is a phone-first PWA for comparing store prices, checking deals and coupons, and marking purchases on a device. Open a group to compare alternatives, then tap a product for its store history. Tap Bought beside a product to toggle its status. Hide bought filters the list on this device.

Tap **Remove ×** on a card or detail page to hide an item on this device. A group’s button removes all its candidates. Expand the group to remove just one. Tap **Undo** within six seconds or open **Removed (n) →** at the bottom of the wishlist to restore individual items. Removed IDs live in localStorage under `wishlist:removed`.

## Local setup

Use Node.js 22 or newer. The app and its build have no npm dependencies.

```sh
npm test
npm run build
npm start
```

Open http://127.0.0.1:4173/wishlist/. The server serves the built site from `dist/`. Use `npm run dev` to rebuild and start it in one command. After changes, rebuild and close older app tabs to activate the new service worker.

With the server running, use a second terminal for the phone checks.

```sh
python3 -m pip install playwright
python3 -m playwright install chromium
python3 scripts/phone-check.py
```

Pass `--chrome /usr/bin/google-chrome` to use local Chrome. For a different port, set `PORT` on the server and pass the same number with `--port`. The check blocks Google Sheets requests, uses the bundle, writes eleven [390px screenshots](docs/screenshots/), and verifies day and night colors, product photos, layout, removal, undo, restore and offline reloads at 390px and 320px.

## How to change the UI

- Edit the `:root` tokens in [src/styles.css](src/styles.css) for ink, paper, spacing and type. The night override swaps ink and paper. Product photos retain their colors on white.
- [src/theme.js](src/theme.js) runs before the stylesheet. It selects night mode when the system prefers dark or local time is at least 7 PM or before 7 AM. It updates the root `data-theme` and browser theme color every three minutes, on system changes and when the page returns to view.
- Courier Prime regular and bold are self-hosted as WOFF2 under the [SIL Open Font License](assets/fonts/OFL.txt).
- Edit [src/ui-config.js](src/ui-config.js) for labels and empty states. Reorder `tabs` for navigation and `detailSections` for item details. The build also uses this config for the initial page and installed app name.
- Change markup in [src/views/](src/views/). `card.js` renders the list and groups, `detail.js` renders store offers and price history, and `deals.js` and `coupons.js` share the layout in `promotions.js`. Reusable controls and formatters live in `shared.js`. [src/app.js](src/app.js) handles navigation and events.

Run `npm run build` after edits. Add new view files to the shell in [scripts/build.mjs](scripts/build.mjs) so the service worker caches them.

## Data flow

Penny maintains the **Wishlist Data** Google Sheet, shared as view-only for anyone with the link. The app reads its ID and tab IDs from the single `SHEET` constant in [src/sheet.js](src/sheet.js). The loader immediately shows the last complete snapshot saved on the device, falling back to the bundled rows. It then requests all four CSV exports in parallel with a shared timeout and credentials omitted. A complete, validated response replaces the local snapshot. A sheet login page, network error or invalid tab keeps the saved view visible. The bundle remains the first view when the sheet is unreachable. The app only reads the sheet.

The build checks the bundle, scans offline files for common credential patterns and versions the service worker by content. It precaches the shell, snapshot, theme script, fonts, license, icons and bundled photos for offline launches. HTTPS photos from live rows require network access. The bought control stores a per-item override in `wishlist:bought` on this device.

## Sheet schema

Use these exact row-one headers. The CSV parser supports quoted text, embedded commas, newlines and doubled quotes.

- **Items** — `id, name, group, priority, status, photo_url, notes`
- **Offers** — `item_id, store, price, in_stock, url, shipping, pickup, checked_at, source`
- **Deals** — `item_id, store, title, deal_price, ends, url, checked_at`
- **Coupons** — `store, item_id, code, description, conditions, expires, verified_at, url`

## Reading the rows

- **Items** use stable IDs. Lower priorities come first. A shared nonempty group creates one expandable card. Status is `not bought` or `bought`. Use a repo-relative photo path or an HTTPS image.
- **Offers** form an append-only log. The latest timestamp wins for each item and exact store name, with later rows breaking ties. Keep sizes in store names. The lowest available price excludes explicit out-of-stock entries. Blank stock shows as unknown. Its price is eligible when there are no confirmed in-stock prices. Blank prices stay unverified. Prices accept decimals, dollar signs and thousands separators.
- **Deals and coupons** use local inclusive calendar dates (`YYYY-MM-DD`) or ISO timestamps. Blank end dates stay active. A blank coupon item ID applies to all items sold by that store. The last update comes from the newest offer or deal check.

## Project context

See the [data sources](wiki/data-sources.md), [wiki](wiki/index.md) and [agent rules](AGENTS.md). The repo is public and published at https://kp3005-git.github.io/wishlist/. Pushes to main deploy through [.github/workflows/deploy-pages.yml](.github/workflows/deploy-pages.yml). Changing publishing or sharing settings requires Kaelen’s explicit direction.
