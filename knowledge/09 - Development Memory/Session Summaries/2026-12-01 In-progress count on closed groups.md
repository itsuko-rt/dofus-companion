---
type: session
date: 2026-12-01
---
# 2026-12-01 In-progress count on closed groups

## What changed
- Quest map sidebar (`components/quests/QuestTracker.tsx`): a closed region group (for example « Annexes et événements », closed by default) shows « ● N » on its header when N of the quests the character marked « en cours » belong to its regions; screen readers hear « N quête(s) en cours ». An open group shows nothing there: its rows already carry their own count.
- New E2E test for the « En cours » box: 12 quests in progress show 10, « Voir les 2 autres » reveals the two highest levels, « Réduire la liste » folds them back; the closed « Annexes et événements » header says 6, and once opened the Almanax row says 6 and the header no longer does.
- No stored data changed (it reads `character.active`).

## Why
- Owner focus: the quest menu. Both items left open by [[2026-12-01 In-progress count per region]]: a closed group hid its rows' counts, and the 10-quest cap was checked by hand only.

## Files affected
- `components/quests/QuestTracker.tsx`, `e2e/ui.spec.ts`.
- Notes: `docs/PROJECT_OVERVIEW.md`, dashboards `01`, `03`, [[Session Summaries]], this note.

## Tests performed and results
- `npm run typecheck`: clean. `npm test`: 192/192 passed (no new pure logic: a sum over the existing per-region count).
- `npx next build`: OK. E2E on `next start` port 3100: the two « En cours » tests pass on desktop and mobile; full suite after the change: 104 passed, 1 skipped by design, 0 failed. Server stopped afterwards; 3101 left running.
- Browser pane, port 3100: page loads; console shows only the usual refused connection to the companion port.

## Not covered
- Not looked at by eye with a character holding quests in progress (the E2E test covers the behaviour, desktop and mobile).

## Next recommended actions
1. On Dofus cards whose source is an achievement, link the achievement's own entry in the journal.
2. A short player pass on the quest menu on a phone width: sidebar length with « En cours », class quests and groups stacked.
