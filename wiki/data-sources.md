# Wishlist data sources

Penny maintains **Wishlist Data**, a Google Sheet anyone with the link can view. The `SHEET` constant in [src/sheet.js](../src/sheet.js) holds the sheet configuration, and the [bundle](../data/wishlist.json) holds the fallback rows. The [README](../README.md#sheet-schema) lists the four headers and field conventions.

- [Sheet loader](../src/sheet.js) renders the last complete device snapshot or bundled data immediately. It refreshes only when all four CSV exports validate. Otherwise the saved view stays visible.
- [Catalog](../src/model.js) compares the latest store checks, keeps size labels distinct, groups alternatives by priority and applies local bought overrides. Blank prices are unverified. Unknown stock is eligible when confirmed in-stock prices are missing.
- The catalog filters IDs in `wishlist:removed` before calculating group prices and showing item promotions. Removing a group saves its current members individually. [Undo](../docs/screenshots/remove-undo-390.png) reverses the last removal for six seconds. The [Removed list](../docs/screenshots/removed-list-390.png) restores individual items with their bought preferences.
- [Build](../scripts/build.mjs) versions the [service worker](../scripts/sw-template.js) and includes bundled product photos for offline use. Live prices, bought choices and removals stay on the device.

See [index](index.md) for project rules and [log](log.md) for history.
