---
type: session
date: 2026-12-01
---
# 2026-12-01 Quest chain view exclusive alternatives

## What changed
- Follow-up of [[2026-12-01 Quest drawer next quests without exclusions]]: checked every user of `Graph.dependents` and of the unlock edges after « not done » / « not in progress » stopped counting.
  - `unlockedBy` (« Nouvelles quêtes débloquées »): unchanged in result (a « not done X » condition never turns true by finishing X; « in progress » is not changed by the simulation).
  - `nextOnTheWay` (drawer, home « Prochain Dofus », Dofus cards) and `prerequisitesToComplete`: use `preds`, not `dependents`; unaffected.
  - `countChains` (chain counts on /guides/quetes): measured on `game-3.7.14.18`, the same count in every region with the old and the new `dependents`.
  - `focusView` (« Chaîne de … »): **changed by run 54**. It drew the focused quest's exclusive alternatives (the twin of 526/527, 216 for 215) only because `dependents` held them. Fixed: it now adds the quests linked to the focused one by an exclusion edge, either way, drawn with their red dashed line. Quests that only ask « not in progress » (`Qa!`, no edge, such as the « Joyeux Nowel » variants) stay out: before run 54 they appeared as unlinked boxes.
  - `validateGraph`: its « missing references » came from `dependents` and lost unknown quests named only in « not done » conditions. It now also reads the edges' sources. Real data: 0 missing, 0 cycles.
- Decision: the chain view shows exclusive alternatives because « only one of the two » matters when planning a chain. No ADR: restoring earlier behaviour.

## Files affected
- `src/views.ts`, `tests/views.test.ts`; `docs/PROJECT_OVERVIEW.md`, [[Session Summaries]], this note.

## Tests performed and results
- `npm run typecheck`: clean. `npm test`: 199/199 passed.
- Real data (script, not kept): focus on 526 → 525, 526, 527 with both exclusion edges; 215 → 216 included; 495 (Qa! only) → alone.
- `npx next build`: OK. Full E2E on port 3100: 104 passed, 1 skipped by design, 0 failed. Browser pane: « Chaîne de Laisse pas trainer tes fils (Jean-Sol Patre) » shows 525, 526, 527 and the exclusion edges; every resource of the reloaded page answers 200 (console 404s came from the tab's pre-build bundle). Server stopped; 3101 left running.
- `node scripts/check-knowledge.ts`: OK.

## Next recommended actions
1. « Où trouver »: dungeon bosses say « zone non renseignée »; naming the dungeon from the game files would help.
2. Check the filter badge and « en cours » colours in the light theme.
