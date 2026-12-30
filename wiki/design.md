# Wishlist design

Kaelen requested the monochrome design on Dec 30, 2026. The [repo rules](../AGENTS.md) record the exception to the frosted glass rule.

- The [list](../src/views/card.js) and [detail](../src/views/detail.js) put product photos above item information. Expanded groups use the same large photos for each candidate. The header shows the newest check date and saved-data status.
- [Theme tokens](../src/styles.css) set black ink on white by day and white ink on black at night. Product photos keep their original colors. The [offline build](../scripts/build.mjs) includes both Courier Prime weights and their [license](../assets/fonts/OFL.txt).
- [Theme selection](../src/theme.js) sets the root attribute and browser color before the stylesheet loads. System dark mode always selects night. Local time also selects night from 19:00 inclusive until 07:00 exclusive. The page rechecks every three minutes, on system preference changes and on return to the foreground.
- [Phone checks](../scripts/phone-check.py) use a fixed clock, a controlled color scheme and the bundled data. See the [day](../docs/screenshots/home-390.png) and [night](../docs/screenshots/home-night-390.png) layouts and [setup instructions](../README.md#local-setup).

See [data sources](data-sources.md) for offline behavior and [the index](index.md) for project context.
