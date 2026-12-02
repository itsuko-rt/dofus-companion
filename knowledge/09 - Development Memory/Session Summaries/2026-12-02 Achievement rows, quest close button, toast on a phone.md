---
type: session
date: 2026-12-02
---
# 2026-12-02 Achievement rows, quest close button, toast on a phone

Run 83 of the continuous agent, owner focus GUI ([[ADR-0018 GUI direction - keep the pages, fix the frame]], [[GUI Audit and Plan]] fourth « Next » list, items 2, 4 and 5). Three commits.

## What changed
- `components/progression/AchievementCard.tsx` (item 2): the achievement name takes up to two lines (`line-clamp-2`, every width; it was `truncate`). Below 640 px the status line (« À faire · 0/2 · niv. 10 ») moved from the right column to under the name, so the right column holds only the points pill. Measured at 375 px in Donjons 1–50: the name gets 195 px (155 before, from the fourth walk) and none is cut. From 640 px the row looks as before.
- `components/ui.tsx` and `components/progression/AchievementsView.tsx` (item 4): the `Drawer`'s « Fermer » (the quest sheet, full-screen on a phone) is a 44 × 44 px box (`size-11`, a negative margin keeps the header's height), bordered and in text colour below 640 px, quieter from 640 px; the X icon is 22 px. The achievement category drawer's close button is 44 px too. [[UI UX Guidelines]] gets a touch-target rule.
- `components/quests/QuestTracker.tsx` (item 5): the quest map's undo toast was shrink-wrapped to half the map by `left-1/2` (200 px at 375 px, measured, the text cut on one line). Now `w-max` capped at 92 %, text on up to two lines (`line-clamp-2`), « Annuler » and « × » 44 px tall. Measured in the pane: a 345 px toast, « « Wogew l'hewmite » marquée terminée » whole on two lines.
- `e2e/ui.spec.ts`: an achievement-rows test at 375 px (no title cut, title at least 180 px, status line present), a quest-sheet test at 375 px (close button at least 44 px, closes the sheet; polled, since the sheet rises in with a transform), and the « Terminer avec ses prérequis » test checks the toast text is not cut.

## Why
Owner's brief for run 83. Decision for item 2: both of the plan's options together (two lines and the status under the name on a phone), since two lines alone in 155 px still cut the longer names. Item 4: an enlarged icon button rather than a second « Fermer » at the bottom of the sheet: one control, where people look for it.

## Files affected
`components/progression/AchievementCard.tsx`, `components/progression/AchievementsView.tsx`, `components/ui.tsx`, `components/quests/QuestTracker.tsx`, `e2e/ui.spec.ts`, [[GUI Audit and Plan]], [[UI UX Guidelines]], `docs/PROJECT_OVERVIEW.md`.

## Tests performed and results
- `npm run typecheck`: clean. `npm test`: 210/210 passed.
- In the pane on 3100 at 375 px: the Donjons 1–50 list (two-line names, status under them), the quest sheet's close button (44 × 44, bordered), the toast after marking a quest (345 px, two lines, buttons 44 px tall). The test character the click created was removed afterwards.
- E2E on `.next-test` at port 3100: the four touched tests, desktop and mobile: 8 passed; then the full suite (desktop and mobile, sitemap crawl included): 134 passed, 3 skipped by design, 0 failed (4.7 min).

## Remaining issues
- Fourth « Next » item 3 (scroll boxes inside scrolling pages on a phone) is still open.
- The toast test uses a short label; a very long quest name can still be cut after two lines (by design).
- Not checked on a real phone; light and dark were not compared (the site has one theme).

## Next recommended actions
- Fourth list item 3: below 640 px drop the `max-h` of the class choice and of « Que faire à mon niveau », show the first rows with « Voir tout ».
- A fifth walk with a character, on Progression pages, at 375 px.
