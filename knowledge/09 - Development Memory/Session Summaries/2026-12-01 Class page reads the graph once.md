---
type: session
date: 2026-12-01
---
# 2026-12-01 Class page reads the graph once

## What changed
- Debt L3 fixed: `loadClassExtras` (`src/load.ts`) built the quest graph with `loadGraph` and then called `loadGraphData` again for the region slugs, reading the same tables twice. It now builds the `Graph` from the single `loadGraphData` result.
- New real-data test: the Crâ class page lists 4 class quests, « C'est pour ta pomme » (quest 1971) among them, each with a link into its region page.

## Why
Picked by the agent's priority order (a small debt item whose fix was already described) after run 16. The open idea « import the titles and emotes tables » needs a full re-import and stays for a later run.

## Files affected
- `src/load.ts`, `tests/data.test.ts`, `knowledge/04 - TECHNICAL DEBT.md`, `docs/PROJECT_OVERVIEW.md`.

## Tests performed and results
- `npm run typecheck`: clean.
- `npm test`: 161/161 passed (1 new).
- `npx next build`: OK.
- E2E on `next start` port 3100, full suite: 81 passed, 1 skipped by design, 0 failed. `curl` of `/personnage/sorts/cra` shows the four quest links (`astrub#quest:1971`, `astrub#quest:1960`, `quetes-de-temple#quest:762`, `tours-de-la-fratrie#quest:1938`).
- The production server on port 3101 still answered 200 afterwards.

## Remaining issues
- No timing was measured: the change removes one full read of the graph tables per class page build, nothing more is claimed.

## Next recommended actions
1. Import `titlesdata` and `emoticonsdata` from the same dofus-sqlite release and show « Titre : <name> » instead of « ? ».
2. Monster list by level and race on the `/encyclopedie/objets` pattern.
3. Debt L8: make real-data tests fail in CI when the database is missing.
