---
type: session
date: 2026-12-01
---
# 2026-12-01 Quest drawer during this quest

## What changed
- Next action 1 of [[2026-12-01 Quest drawer dungeon bosses]]: the quest drawer now lists the quests that need this one only « in progress » (`Qa=`, with no « done » reference to it) under « Pendant cette quête, vous pourrez aussi faire » (« Elles demandent que cette quête soit en cours, pas terminée. »), apart from « Ensuite, vous pourrez faire », which now keeps only quests opened by finishing it. Example: « Une enquête alambiquée - Investigation » (747) opens its five side investigations (751 to 755) only while it runs.
- `src/graph.ts`: new `Graph.duringOnly(id)` (dependents that name `id` only as « in progress »). `dependents`, `unlockedBy` and the focus view are unchanged.
- Measured on `game-3.7.14.18` (script, not kept): 132 such links from 29 quests (Nowel events, « On recherche » wanted quests of « Les indésirables » and « Les marcheurs blancs », the « enquête alambiquée » investigations).
- No stored data changed. No ADR: a display of existing game data.

## Files affected
- `src/graph.ts`, `components/quests/QuestDrawer.tsx`, `tests/graph.test.ts`, `tests/data.test.ts`.
- `docs/PROJECT_OVERVIEW.md`, [[Session Summaries]], this note.

## Tests performed and results
- `npm run typecheck`: clean. `npm test`: 201/201 passed (unit: `Qa=1` and `Qa=1&PL>10` are « during », `Qa=1|Qf=1` is not; real data: 751 is « during » 747 and no « during » quest has a positive edge from it).
- `npx next build`: OK. Full E2E on port 3100 after the last change: 104 passed, 1 skipped by design, 0 failed. Browser pane, quest 747: « Ensuite » shows « Une enquête alambiquée - Identification », the new section the five investigations; every resource of the page answered below 400 (console 404s came from the tab's earlier pages). Server stopped; 3101 left running.
- `node scripts/check-knowledge.ts`: OK.

## Next recommended actions
1. Check the filter badge and « en cours » colours in the light theme.
2. The 430 objective monsters with no zone and no dungeon: find what the game data says about them (quest-only, event, summoned, archmonster).
