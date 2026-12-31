# Wishlist wiki — log

Append-only. Newest entries go at the bottom. Format: `## [YYYY-MM-DD] <operation> | <title>`.

## [2026-12-30] ingest | Repo and wiki created

- Created the private repo with the README, `AGENTS.md` rules, and `wiki/index.md` and `wiki/log.md`, following Karpathy's LLM Wiki pattern, copied from My Kitchen.
- Copied the Matt Pocock skills and the glassmorphism skill into `.agents/skills/` and `.cursor/skills/` from My Kitchen, keeping the `pr` rule (phone-width screenshots, agents never merge).

## [2026-12-30] ingest | Wishlist PWA and data sources for issue #1

- Documented the private sheet, complete-snapshot fallback, local purchase overrides and offline bundle in [data sources](data-sources.md) and the [README](../README.md).
- Added local test, build and phone checks with [390px screenshots](../docs/screenshots/).

## [2026-12-30] ingest | UI structure for issue #1

- Documented the [theme, view modules and UI configuration](../README.md#how-to-change-the-ui) and included the new modules in the offline build.

## [2026-12-30] ingest | Going live on GitHub Pages

- Kaelen approved making the repo public, publishing with GitHub Pages, and sharing Wishlist Data as anyone with the link, viewer. Added the Pages deploy workflow on push to main and manual dispatch.

## [2026-12-30] ingest | Monochrome redesign for issue #3

- Recorded the frosted glass exception and [photo-first design](design.md), including automatic night mode and offline Courier Prime.
- Updated the [phone checks](../scripts/phone-check.py) and [390px screenshots](../docs/screenshots/) for day and night.

## [2026-12-30] ingest | Remove wishlist items on this device

- Added [local removal and restore](data-sources.md) for items, groups and candidates with six-second Undo. Extended the phone checks for persistence and removed detail URLs.

## [2026-12-30] ingest | Product names on group cards

- Group cards now show the visible products' names instead of the generic group name. See [card view](../src/views/card.js) and [tests](../test/group-titles.test.js).
