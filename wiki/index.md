# Wishlist wiki — index

Persistent project context for Wishlist, maintained by agents under the rules in [AGENTS.md](../AGENTS.md). Start here, then open the topic page you need.

## Overview

- Kaelen's wishlist app: a vanilla PWA with the home-screen name Wishlist. It shows price checking across stores, deals, coupons, and where to get each item, with product photos, priority order, and bought / not bought status.
- Data comes from the Google Sheet **Wishlist Data** (anyone with the link can view) (tabs Items, Offers, Deals, Coupons), maintained by Penny. The app falls back to the bundled `data/wishlist.json` when the sheet export is unavailable.
- Public repo, published to GitHub Pages at https://kp3005-git.github.io/wishlist/. Kaelen approved going live on Dec 30, 2026. Changing deployment or sharing settings requires Kaelen’s explicit approval.
- Local checks: npm test, npm run dev (Node.js 22 or newer).

## Wiki pages

- [design.md](design.md) — photo layout, monochrome theme, local night hours and phone checks.
- [data-sources.md](data-sources.md) — sheet tabs, saved snapshots, offline assets and device-local purchases and removals.
- [log.md](log.md) — append-only chronological log of wiki changes.

## Key repo docs

- [README.md](../README.md) — project overview and setup
- [How to change the UI](../README.md#how-to-change-the-ui) — theme, views, labels and section order.
- [AGENTS.md](../AGENTS.md) — agent rules and wiki schema.
