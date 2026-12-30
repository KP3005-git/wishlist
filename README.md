# Wishlist

Kaelen's wishlist PWA: price checking across stores, deals, coupons, and where to get each item. Home-screen name: **Wishlist**.

This repo is **private** and is **not** published. Do not enable GitHub Pages, deploy, or change sharing until Kaelen explicitly says to go live.

## Data

Items, store offers, deals, and coupons live in the private Google Sheet **Wishlist Data**, which Penny (the shopping bot) maintains. The app bundles `data/wishlist.json` as its offline fallback. See [wiki/index.md](wiki/index.md).

## Local checks

```sh
npm test
npm run build
npm run dev
```

Node.js 22 or newer.

## Rules

See [AGENTS.md](AGENTS.md). Agents never merge; Kaelen merges.
