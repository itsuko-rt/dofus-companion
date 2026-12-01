---
type: session
date: 2026-12-01
---
# 2026-12-01 Quest drawer next quests without exclusions

## What changed
- Bug fixed: `src/graph.ts` `Graph.dependents` (quest or achievement → the nodes it leads to) counted every condition naming it, including « not done X » (`Qf!X`, `OA!X`) and « not in progress X » (`Qa!X`). So the drawer's « Ensuite, vous pourrez faire » listed quests that finishing this one closes, such as the other version of the twin quest « Laisse pas trainer tes fils » (526/527), and the focus view (`focusView`) drew them as direct unlocks. Now only positive references (`Qf=`, `QF>X,0`, `OA=`) and « started » (`Qa=`) count. In the game files: 236 « not done » and 626 « not in progress » conditions were affected (measured with a script on `game-3.7.14.18`). `unlockedBy` is unchanged in result: a « not done » condition can never become true by finishing a quest. Exclusion edges themselves are untouched (still drawn, still used for twins and chain counting).
- `src/objective-targets.ts` `groupObjectives`: a step's identical objectives in a row show once with « (× N) » (the game files repeat « Déposer les indices pour Dark Vlad » five times in one step). Only consecutive repeats: a first version merged all repeats and turned step 1 of « Laisse pas trainer tes fils » into « Aller voir Léthaline Sigisbul (× 3) » at the top, though those visits come at different points of the step. Decision: keep the game's order.
- Drawer rows (« Ensuite », « Succès liés », « Nouvelles quêtes débloquées », « À faire dès maintenant »): names wrap to two lines (`line-clamp-2`) instead of being cut to one; the level stays on one line.
- Owner's findings from [[2026-12-01 Quest drawer full screen on phones]] (1 to 3). No stored data changed. No ADR: a bug fix and display tweaks.

## Files affected
- `src/graph.ts`, `src/objective-targets.ts`, `components/quests/QuestDrawer.tsx`.
- Tests: `tests/graph.test.ts` (dependents leave out « not done » / « not in progress »), `tests/data.test.ts` (real data: 526 and 527 are not each other's next quest; no dependent comes only from an exclusion), `tests/objective-targets.test.ts` (grouping).
- Notes: `docs/PROJECT_OVERVIEW.md`, [[Session Summaries]], this note.

## Tests performed and results
- `npm run typecheck`: clean. `npm test`: 198/198 passed (the real-data test fails on the old code: 526 listed 527).
- `npx next build`: OK. Full E2E on port 3100 after the last change: 104 passed, 1 skipped by design, 0 failed. Looked at quest 526 in the browser pane at 375 px: « Aller voir Léthaline Sigisbul (× 2) », « Déposer les indices pour Dark Vlad (× 5) », no « Ensuite » section listing the twin; no console error after reload (earlier 404s came from the stale bundle after the rebuild). Server stopped afterwards; 3101 left running.
- `node scripts/check-knowledge.ts`: OK.

## Next recommended actions
1. Check the filter badge and « en cours » colours in the light theme.
2. « Où trouver »: dungeon bosses say « zone non renseignée »; naming the dungeon from the game files would help.
