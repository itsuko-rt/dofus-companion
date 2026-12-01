---
type: session
date: 2026-12-01
---
# 2026-12-01 Item sources built once per database

Third run of the atlas-dev agent ([[ADR-0011 Autonomous agent pushes to its own branches]]). Branch `agent/2026-12-01-item-sources-cache`, from `agent/2026-12-01-level-fields-typing`. Pushed, not merged.

## What changed
- **Debt L1, `src/professions.ts`:** `itemSources(db, path)` now keeps its two lookup tables in memory, one set per game database file:
  - which profession gathers an item;
  - which profession crafts it.
  
  Before, both `GROUP BY` scans reran on every call. This follows the existing per-path caches (`recipes` in `src/atelier.ts`, the encyclopedia index). Monster drops are still read per item.
- **Callers pass the database path:**
  - item search;
  - quest objective targets (`questTargets`);
  - Almanax;
  - profession pages;
  - workshop.
- New test `tests/item-sources.test.ts`: gathered, crafted (lowest level) and other sources on a small in-memory database, and that the maps are built once per path.
- [[04 - TECHNICAL DEBT]]: L1 marked fixed, with the measurements.

## Why
A debt item with its fix already described (agent task order step 2). The owner asked for before and after numbers.

## Measurements (real game database 3.7.14.18, in process, median of 20 warm calls; two runs each)
| What | Before | After |
|---|---|---|
| `itemSources()` call | about 5.6 ms (first call, both scans) | 0.1–0.2 ms after the first |
| `searchItems` « anneau » | 35.8 / 35.7 ms | 31.3 / 31.2 ms |
| `searchItems`, 120 rows | 59.6 / 60.0 ms | 57.9 / 56.2 ms |
| `loadJob` bûcheron | 11.1 / 11.9 ms | 10.2 / 7.7 ms |

- `/api/items/search?q=anneau` on `next start` (after only): about 35 ms warm.
- **The gain is small.** The « 270–320 ms » item search in the PR #2 review was not reproduced on this machine and database. Most of the remaining search time is elsewhere, not measured further. L2 (N+1 queries) is a candidate.

## Files affected
- `src/professions.ts`, `src/load.ts`, `src/atelier.ts`.
- New: `tests/item-sources.test.ts`, this note.
- `docs/PROJECT_OVERVIEW.md` (branches and tests rows), [[03 - DEVELOPMENT STATUS]], [[04 - TECHNICAL DEBT]], [[Session Summaries]].

## Tests performed and results
- `npm run typecheck`: clean.
- `npm test`: 142/142 passed.
- `npx next build`: no errors. E2E against `next start` on port 3100: 66 passed, 1 skipped by design, 0 failed.

## Remaining issues
- If a game database is re-imported in place under the same file name while the server runs, the cached sources stay stale until a restart. The recipe cache and the encyclopedia index already behave this way.

## Next recommended actions
1. Find where the rest of item search time goes before working on L2.
2. Debt L3: build the class graph from one `loadGraphData` result.
3. Debt M7: static routes should not bake in a 503.
