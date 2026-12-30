# Wishlist wiki — index

Persistent project context for Wishlist, maintained by agents under the rules in [AGENTS.md](../AGENTS.md). Start here, then open the topic page you need.

## Overview

- Kaelen's wishlist app: a vanilla PWA with the home-screen name Wishlist. It shows price checking across stores, deals, coupons, and where to get each item, with product photos, priority order, and bought / not bought status.
- Data comes from the private Google Sheet **Wishlist Data** (tabs Items, Offers, Deals, Coupons), maintained by Penny. The app falls back to the bundled `data/wishlist.json` when the sheet export is unavailable.
- Private repo, not published to GitHub Pages. Do not enable Pages, deploy, or change sharing until Kaelen explicitly says to go live.
- Local checks: npm test, npm run dev (Node.js 22 or newer).

## Wiki pages

- [data-sources.md](data-sources.md) — sheet tabs, saved snapshots, offline assets and local bought overrides.
- [log.md](log.md) — append-only chronological log of wiki changes.

## Key repo docs

- [README.md](../README.md) — project overview and setup
- [How to change the UI](../README.md#how-to-change-the-ui) — theme, views, labels and section order.
- [AGENTS.md](../AGENTS.md) — agent rules and wiki schema.
