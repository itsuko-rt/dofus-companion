---
type: session
date: 2026-12-03
---
# 2026-12-03 Quest pill, achievement undo, touch targets

Run 85 of the continuous agent, owner focus GUI ([[ADR-0018 GUI direction - keep the pages, fix the frame]], [[GUI Audit and Plan]] fifth « Next » list, items 2, 1 and 3). Three commits.

## What changed
- Item 2, a bug: the quest sheet's status pill showed the graph status, which has no « in progress » (that is the player's mark, kept in `progress.active`). `src/views.ts` has one rule, `listGroupOf(status, active)` (« active » when marked started and not done), used by `questListGroups` (phone list) and by the pill in `components/quests/QuestDrawer.tsx`. `StatusPill` (`components/ui.tsx`) accepts `'active'`: « En cours », timer icon, info colour.
- Item 1: `components/UndoToast.tsx`, the quest map's undo toast as a component (10 s, Ctrl+Z, « Annuler », 44 px « Fermer »). `QuestTracker.tsx` uses it (no behaviour change, except that the 10 s restart now keys on the message text). `AchievementsView.tsx` wraps `setMark`: marking an achievement done snapshots `done` / `active` and shows « « … » marqué obtenu · Annuler », fixed above the phone tab bar (`bottom-[4.5rem]`, `md:bottom-4`); « Annuler » calls `restoreProgress`, as the quest map does.
- Item 3: below 640 px the expanded achievement's footer buttons, « Épingler au compagnon », its « ouvrir » link and the guide link are at least 44 px tall (`max-sm:min-h-11`; `AchievementCard.tsx`, `companion/PinButton.tsx`).
- `e2e/ui.spec.ts`: the « Terminer avec ses prérequis » test first clicks « Je l'ai commencée » and reads « En cours » in the pill, then « Plus en cours »; the achievements test measures the two buttons at 375 px and marks, undoes from the toast, and marks again. Unit test for `listGroupOf`.

## Why
Owner's brief for run 85. Decision: the toast shows for any achievement marked done from the card (both « Je l'ai obtenu » and the « confirmer » button), not for objective checkboxes, which undo themselves by unticking.

## Files affected
`src/views.ts`, `components/ui.tsx`, `components/UndoToast.tsx`, `components/quests/QuestDrawer.tsx`, `components/quests/QuestTracker.tsx`, `components/progression/AchievementsView.tsx`, `components/progression/AchievementCard.tsx`, `components/companion/PinButton.tsx`, `tests/views.test.ts`, `e2e/ui.spec.ts`, [[GUI Audit and Plan]], [[Quests]], `docs/PROJECT_OVERVIEW.md`.

## Tests performed and results
- `npm run typecheck`: clean. `npm test`: 211/211 passed.
- E2E on `.next-test` at port 3100: the three touched tests (desktop and mobile) passed first; then the full suite: 138 passed, 3 skipped by design, 0 failed (4.7 min).
- Pane on 3100 at 375 px, no character: « Je l'ai obtenu » 44 px tall, the toast 345 × 58 px above the tab bar with the full name on two lines, no console error; 3100 storage cleared afterwards.

## Remaining issues
- Not checked on a real phone. The Dofus page and home quest pills still show the graph status for a started quest (they do not list started quests as such).

## Next recommended actions
- Fifth list item 4 (« Que faire à mon niveau » zones cut to 3 on a phone, « Niveau d'… » elision) and item 5 (Dofus card source on two lines).
