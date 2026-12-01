---
type: session
date: 2026-12-01
---
# 2026-12-01 Static routes fail the build without data

Eleventh run of the atlas-dev agent, continuous mode ([[ADR-0012 atlas-dev runs continuously and decides alone]]). Branch `agent/continuous`. Pushed, not merged.

## What changed
- **Debt M7 fixed:** the five game-data routes built once as static files (`/api/graph`, `/api/zones`, `/api/almanax`, `/api/achievements/objectives`, `/api/compagnon/titres`) answer « no data » through one helper, `staticDataMissing()` in `src/load.ts`. During `next build` (Next sets `NEXT_PHASE=phase-production-build` before its static workers) it throws, so a build without `data/` fails with « run `npm run import` before `next build` » instead of shipping a permanent 503 file. At run time (dev server) it still answers 503, now always with the same French message.
- Dynamic routes keep their own 503, as the PR 2 review asked (`docs/PR2_TECHNICAL_REVIEW.md`, M7).
- Vault fix: the ADR index now says « Next number: ADR-0014 ».

## Why
M7 was the last « small fix » debt item with a described fix. A build made before `npm run import` silently produced a site whose graph, zones and Almanax were broken until the next build.

## Files affected
- Changed: `src/load.ts`, the five `route.ts` files above.
- Added: `tests/static-data.test.ts`.
- Docs: `docs/PROJECT_OVERVIEW.md`, [[04 - TECHNICAL DEBT]], [[03 - DEVELOPMENT STATUS]], [[Architecture Decision Records]], [[Session Summaries]].

## Tests performed and results
- `npm run typecheck`: clean.
- `npm test`: 149/149 passed (new: build phase throws, other phases answer 503).
- `npx next build` with data: no errors; the five routes are still static (○).
- E2E on `next start` port 3100, full suite after the last change: 75 passed, 1 skipped by design.
- Not checked: a real `next build` without `data/` (moving the data would break the production server on port 3101 that runs from this checkout). The throw is covered by the unit test, and `NEXT_PHASE` is set in `node_modules/next/dist/build/index.js` before the static workers start.

## Remaining issues
- A partly imported database (no creatures tables) also fails the build now for `/api/zones` and `/api/almanax`; `npm run import` runs the creatures import, so the message stays right.

## Next recommended actions
1. Debt L3: `loadClassExtras` loads the graph data twice (build the graph from one `loadGraphData` result).
2. E2E test for the achievement reward link.
3. Show the archmonster and wanted-poster counts on the character page.
