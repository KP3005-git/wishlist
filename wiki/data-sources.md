# Wishlist data sources

Penny maintains **Wishlist Data**, a private Google Sheet. The [bundle](../data/wishlist.json) holds the sheet configuration and the fallback rows. The [README](../README.md#sheet-schema) lists the four headers and field conventions.

- [Sheet loader](../src/sheet.js) renders the last complete device snapshot or bundled data immediately. It refreshes only when all four CSV exports validate. The private sheet currently requires fallback.
- [Catalog](../src/model.js) compares the latest store checks, keeps size labels distinct, groups alternatives by priority and applies local bought overrides. Blank prices are unverified. Unknown stock is eligible when confirmed in-stock prices are missing.
- [Build](../scripts/build.mjs) versions the [service worker](../scripts/sw-template.js) and includes bundled product photos for offline use. Live prices and bought choices stay on the device.

See [index](index.md) for project rules and [log](log.md) for history.
