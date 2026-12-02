---
type: session
date: 2026-12-02
---
# 2026-12-02 No scroll boxes on a phone and fifth walk

Run 84 of the continuous agent, owner focus GUI ([[ADR-0018 GUI direction - keep the pages, fix the frame]], [[GUI Audit and Plan]] fourth « Next » list, item 3, then a fifth walk). Two commits.

## What changed
- `components/character/Onboarding.tsx` (item 3): below 640 px the class choice is no longer a 448 px box scrolling inside the page (`max-h` and `overflow-y-auto` now start at `sm:`), and the « Retour / Continuer » bar is `sticky bottom-0` in the page's scroller, so « Continuer » sits on the first screen and stays there while the classes scroll by. From 640 px nothing changes.
- `components/progression/LevelView.tsx` (item 3): each « Suggestions du jeu » list shows its first 6 rows below 640 px (the others get `max-sm:hidden`) and a 44 px « Voir tout (N) » button (`aria-expanded`, `aria-controls`, « Voir moins » once open, hidden from 640 px); the 288 px inner scroll starts at `sm:`.
- `e2e/ui.spec.ts`: a test at 375 px for both (no inner scroll on the class grid, « Continuer » in the viewport after picking Zobal; on the level page 6 rows shown, all after « Voir tout », `aria-expanded` toggles), and a test that seeds a level-45 Iop with a done quest, a quest in progress and an obtained achievement, then checks the quest list, an open quest sheet, achievements, Dofus, niveau and the scanner for sideways scroll at 375 px.
- [[GUI Audit and Plan]]: item 3 marked built with its measures; a fifth « Next » list.

## Why
Owner's brief for run 84. Decision: the class list is not cut behind « Voir tout »: choosing a class needs every class in sight. The sticky bar answers the actual complaint (« Continuer » two screens down).

## Measures (375 × 812, pane on 3100)
- Class choice, before: a 448 px box holding 2547 px of cards, page 1565 px, « Continuer » at 1051 px (screen 700 px). After: no box, page 3565 px, « Continuer » at 708–744 px in a 756 px scroller, on the first screen and after picking a class.
- « Que faire à mon niveau » at level 60, before: five 288 px boxes (contents 554, 1162, 1244, 328, 1370 px), page 10 236 px. After: no inner box, page 10 290 px. At 1280 px both pages are unchanged (box 448 px; five 288 px lists; no button).

## Files affected
`components/character/Onboarding.tsx`, `components/progression/LevelView.tsx`, `e2e/ui.spec.ts`, [[GUI Audit and Plan]], `docs/PROJECT_OVERVIEW.md`.

## Tests performed and results
- `npm run typecheck`: clean. `npm test`: 210/210 passed.
- E2E on `.next-test` at port 3100, full suite (desktop and mobile): first run 135 passed, 1 failed, 3 skipped: « level page opens at the level an achievement links to » looked for « Catacombres », now a suggestion row behind « Voir tout » on a phone. The test now opens the « Voir tout » lists before checking (deliberate selector change). Rerun of the full suite: 138 passed, 3 skipped by design, 0 failed (4.0 min).
- Fifth walk in the pane at 375 and 1280 px with a test character created through the site's own buttons, removed afterwards.

## Remaining issues
- Not checked on a real phone. The sticky bar also shows on the other onboarding steps (short, harmless).
- The five items of the fifth « Next » list.

## Next recommended actions
- Fifth list item 1 (undo after « Je l'ai obtenu ») and item 2 (« En cours » pill in the quest sheet).
