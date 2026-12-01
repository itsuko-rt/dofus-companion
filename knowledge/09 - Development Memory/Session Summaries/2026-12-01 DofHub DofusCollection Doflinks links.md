---
type: session
date: 2026-12-01
---
# 2026-12-01 DofHub DofusCollection Doflinks links

Twenty-third run of the atlas-dev agent, continuous mode ([[ADR-0012 atlas-dev runs continuously and decides alone]]). Branch `agent/continuous`. Pushed, not merged. The run first committed run 22's unfinished work ([[2026-12-01 Monster race link]]).

## What changed
The owner named three community sites. Per [[ADR-0003 Link community sites, never copy them]] and their terms, Atlas only links to them; nothing is fetched, copied or imported.
- `src/community-links.ts`: the three URLs in one place.
- DofHub (prices, dungeon profitability, drops, professions; its terms §4 and §6 forbid scraping or reusing its data): a « Butin, prix et rentabilité sur DofHub » link on every dungeon sheet, and a line on `/metiers` saying Atlas does not compute prices or craft profitability.
- DofusCollection (builds from your own items): a button next to Fashionista, Dofus Builds and Dofus Creator on `/builds`.
- Doflinks (a French directory of fan sites): a line under the two map tools on `/carte`.
- `/a-propos`: a section « D’autres sites de la communauté » with the three sites and the maps page.
- [[Community Sources]]: three rows, labelled COMMUNITY, with how each is used and why.
- E2E: one test checks each link's address, new tab and `rel="noopener noreferrer"` on the five pages.

## Decisions
- Links point to each site's home page (DofHub's English home, the address the owner gave): DofHub answers automated fetches with HTTP 403, so its deep pages were not checked and are not linked. No deep link that might break.
- Not placed on the level page (`LevelView` is a client component full of game data; a kamas link there would read as a route suggestion, which is rejected in-site).

## Files affected
- `src/community-links.ts`, `app/encyclopedie/donjon/[id]/page.tsx`, `app/metiers/page.tsx`, `app/carte/page.tsx`, `app/a-propos/page.tsx`, `components/builds/BuildsView.tsx`, `e2e/ecosystem.spec.ts`, `knowledge/06 - Research and Sources/Community Sources.md`, `docs/PROJECT_OVERVIEW.md`.

## Tests performed and results
- `npm run typecheck`: clean. `npm test`: 168/168 passed (no new unit logic: links).
- `npx next build`: OK.
- Full E2E on `next start` port 3100: 86 passed, 1 skipped, 0 failed (new test « community links »).
- Browser pane: dungeon sheet viewed on port 3100, link shown, no console error.

## Next recommended actions
1. Name documents in « Consulter » lines (action 620) and check action 621 (re-import).
2. L7: indexes on `monster.name` and `item.name` at import.
3. L9: make the drop-odds E2E wait for the page to be interactive.
