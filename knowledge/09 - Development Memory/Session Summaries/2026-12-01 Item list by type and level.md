---
type: session
date: 2026-12-01
---
# 2026-12-01 Item list by type and level

## What changed
- New page `/encyclopedie/objets`: every item of the game data, filtered by game item type and by a level range, 100 per page (by level, then name), each linked to its item sheet. The filter is a plain GET form, so it lives in the URL, works without JavaScript and can be shared.
- « Tous les types » leaves out the game type « Objet invisible » (timers, GM tools); choosing that type in the list still shows them.
- Icons are only requested for the icons copied locally by `scripts/fetch-assets.ts` (the same `hasIcon` guard as the item sheet), so a page does not fire 100 failed image requests.
- Linked from the encyclopaedia home and listed in `app/sitemap.ts`.

## Why
Roadmap item « Encyclopaedia filters (items by type and level) » was planned and needs no in-game test. Until now an item could only be found by name in the search; a player looking for « rings around level 50 » had no way in.

## Files affected
- `src/encyclopedia-shared.ts`: `ITEMS_PER_PAGE`, `parseItemFilter`, `itemFilterQuery`.
- `src/encyclopedia.ts`: `loadItemList`.
- `app/encyclopedie/objets/page.tsx` (new), `app/encyclopedie/page.tsx`, `app/sitemap.ts`.
- `tests/ecosystem.test.ts`, `e2e/ecosystem.spec.ts`.

## Tests performed and results
- `npm run typecheck`: clean.
- `npm test`: 158/158 passed (2 new: filter parsing and round trip; real-data filter by type, level and page, hidden type left out of « all »).
- `npx next build`: OK.
- E2E on `next start` port 3100, full suite: 81 passed, 1 skipped by design, 0 failed (desktop and mobile). New test: home link, type and level filter, URL, next page, no horizontal overflow, item sheet.
- Browser pane: the page renders on desktop and at phone width.

## Remaining issues
- Types are listed alphabetically in one select (229 types); the game's super types have no names in the data, so they are not grouped.
- No name filter on this page: the encyclopaedia search covers names.
- `npx next build` rewrites `.next`, which the production server on port 3101 also serves from; it still answered 200 after the build.

## Next recommended actions
1. Debt L3: build the class graph from one `loadGraphData` result.
2. Monster list by level and race on the same pattern.
3. Item type filter on the equipment page reusing `parseItemFilter`.
