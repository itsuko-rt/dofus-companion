---
type: session
date: 2026-12-01
---
# 2026-12-01 Next step on the Dofus cards

## What changed
- `/progression/dofus` (`components/progression/DofusView.tsx`): under a source (quest or achievement) that is « Verrouillée » on a Dofus not yet obtained, a line says « À faire dès maintenant (N étapes avant) : <quête> » and opens that quest's sheet on its region map. The count is left out when one step remains.
- Same walk as the home « Prochain Dofus » and the locked quest drawer: `nextOnTheWay` (`src/views.ts`), first available quest kept (achievement prerequisites skipped, since the line links to the quest map).
- No stored data changed.

## Why
- Owner focus: the quest menu. Recommended by the last two runs ([[2026-12-01 Next Dofus step on the home page]], [[2026-12-01 In-progress quests in the tracker]]): the Dofus page said « Verrouillée » and stopped there, for 14 of the 31 cards on a level 35 test character.

## Files affected
- `components/progression/DofusView.tsx`, `e2e/ui.spec.ts`.
- Notes: `docs/PROJECT_OVERVIEW.md`, dashboards `01`, `03`, [[Session Summaries]], this note.

## Tests performed and results
- `npm run typecheck`: clean. `npm test`: 192/192 passed (no new pure logic: `nextOnTheWay` already has its unit test).
- `npx next build`: OK. E2E on `next start` port 3100, full suite after the change: 102 passed, 1 skipped by design, 0 failed. New test (desktop and mobile): a fresh character's Dofus page shows « À faire dès maintenant », the link opens the quest map with that quest's sheet. Server stopped afterwards; 3101 left running.
- Browser pane, port 3100: 14 lines on 31 cards (Dofawa → « Les principes d'Archie m'aident »; Dokille → « Premier Contact », 6 steps). Console: one connection refused (the companion probe), nothing from the page.

## Next recommended actions
1. An « en cours » count on the sidebar region rows of the quest map.
2. Cap the « En cours » list at about 10, with a pointer to the status filter for the rest.
