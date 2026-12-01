---
type: session
date: 2026-12-01
---
# 2026-12-01 Real-data tests fail when required

Twenty-sixth run of the atlas-dev agent, continuous mode ([[ADR-0012 atlas-dev runs continuously and decides alone]]). Branch `agent/continuous`. Pushed, not merged. Task: debt L8 in [[04 - TECHNICAL DEBT]], idea 2 of [[2026-12-01 Text typed before hydration]].

## What changed
- `tests/game-data.ts` (new): `dataSkip(db)` is the `skip` option of every real-data test. Without `data/` it skips as before; with `CI` or `REQUIRE_GAME_DATA` set (and not `0` or `false`), a missing database throws, so the test file fails with « No game database in data/ ».
- Used by the six files with real-data tests: `data`, `ecosystem`, `guides`, `professions`, `spells`, `stats`. Two of them had their own skip message; all now share one.
- `tests/game-data.test.ts` (new) covers the three cases. README notes the variables.

## Decisions
- Kept the skip for a plain `npm test`: a fresh clone has no `data/` and must still run the unit tests. The failure is opt-in through the standard `CI` variable that CI services set.
- No CI workflow runs the tests today (only the changelog workflow exists); none was added, since it would need game data in CI, which is out of scope.

## Files affected
- `tests/game-data.ts`, `tests/game-data.test.ts` (new); `tests/data.test.ts`, `tests/ecosystem.test.ts`, `tests/guides.test.ts`, `tests/professions.test.ts`, `tests/spells.test.ts`, `tests/stats.test.ts`.
- `README.md`, `docs/PROJECT_OVERVIEW.md`, `knowledge/04 - TECHNICAL DEBT.md`.

## Tests performed and results
- `npm run typecheck`: clean. `npm test`: 170/170 passed (with `data/`).
- From a folder without `data/`: `node --test tests/spells.test.ts` skipped its real-data test; with `REQUIRE_GAME_DATA=1` it failed with the expected message.
- `npx next build`: OK. Full E2E on `next start` port 3100: 88 passed, 1 skipped by design, 0 failed.

## Next recommended actions
1. Name documents in « Consulter » lines (action 620) and add L7 indexes, in one re-import.
2. A player pass over the main pages in the browser pane.
