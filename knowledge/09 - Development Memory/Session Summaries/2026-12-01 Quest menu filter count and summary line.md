---
type: session
date: 2026-12-01
---
# 2026-12-01 Quest menu filter count and summary line

## What changed
- `components/quests/QuestTracker.tsx`, findings 2 to 5 of [[2026-12-01 Quest menu phone review]]:
  - **Folded « Filtres » button (phone):** shows a small count of the filters that are on (status, guide, « Masquer les terminées », « Jusqu’à mon niveau »); screen readers hear « 2 filtres actifs ». Level and class are settings of the character, not counted.
  - **Mobile summary line:** adds « N en cours » (blue, only when N > 0), like the desktop « En cours » figure.
  - **Completion:** « < 1 % » when a few quests are done but the rounding gives 0, « > 99 % » when one is left but it gives 100. Same label on the desktop « Complétion » figure.
  - **« En cours » box (desktop truncation):** each row's hover title is the full quest name, followed by its region when it is in another region (it was the region only, or nothing).
- `src/regions.ts`: `completionLabel(done, total)`, with a unit test in `tests/regions.test.ts`.
- E2E (`e2e/ui.spec.ts`, filter notice test): on a phone the folded button is named « … 1 filtre actif » while the saved status filter is on, and « Filtres » again after « Réinitialiser les filtres ».
- No stored data changed.

## The 404 seen by runs 47 and 48
- Not a broken link or asset. On a fresh browser tab (port 3100) the quest pages (`/progression/quetes/incarnam`, `/progression/quetes/9#quest:1728`, with and without a saved character, phone and desktop) load with no request above 200/304 and an empty console. `/progression/quetes/9` answers 308 to its readable URL; `favicon.ico`, the PNG icons, `apple-touch-icon.png`, `manifest.webmanifest` and `robots.txt` answer 200.
- The message only shows in the older browser-pane tab, whose kept network log (last 494 requests) has no 404: it is an old console entry of that tab, from a probe request of an earlier run ([[2026-12-01 Quest menu phone review]] already put it down to one). The E2E suite also fails on any console error on these pages, and passes.

## Files affected
- `components/quests/QuestTracker.tsx`, `src/regions.ts`, `tests/regions.test.ts`, `e2e/ui.spec.ts`.
- Notes: `docs/PROJECT_OVERVIEW.md`, [[01 - PROJECT ROADMAP]], [[03 - DEVELOPMENT STATUS]], [[Session Summaries]], this note.

## Tests performed and results
- `npm run typecheck`: clean. `npm test`: 193/193 passed.
- `npx next build`: OK. Full E2E on `next start` port 3100 after the last change: 104 passed, 1 skipped by design, 0 failed (a first run failed the new check: the locator « Filtres » also matched « Réinitialiser les filtres »; it is now anchored, `/^Filtres/`). Server stopped afterwards; 3101 left running.
- Browser pane, port 3100, 375 × 812 with a test character (3 done, 2 en cours, status and « Masquer les terminées » filters saved): « 3/1302 terminées · 130 disponibles · 2 en cours · < 1 % » and « Filtres 2 ». Desktop: the « En cours » rows' titles are « Mise à l'épreuve » and « Tout est bien qui finit mal · Alignement Bonta ». Console empty. Test data removed afterwards.

## Next recommended actions
1. All five findings of the phone review are now done; a second look at the quest drawer on a phone (its sections after the guide block) could be the next review.
2. The « Régions » sheet on a phone could say which region is the recommended one at the top, not only with a dot.
