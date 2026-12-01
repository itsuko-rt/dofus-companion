---
type: session
date: 2026-12-01
---
# 2026-12-01 Quest menu phone review

## What changed
- Looked at the quest menu at 375 × 812 (phone) and 1366 × 850 (desktop) on `next start` port 3100, with a test character (Crâ, level 60, 3 quests done, 11 marked « en cours » across Almanax, Alignement Bonta and the Wabbits). Test character removed from the browser afterwards.
- One fix (`components/quests/QuestTracker.tsx`): the « En cours » box shows 5 quests instead of 10, and never folds a single quest behind the button (6 in progress show all 6). With 10 rows, the profile box, « En cours » and the class quests filled the whole « Régions » sheet on a phone (812 px): the first region started below the first screen, and on desktop only the « RÉGIONS » header was visible above the fold. It also said « Voir les 1 autres » with 11 quests.
- E2E test updated: 12 quests in progress show 5 and « Voir les 7 autres », and the Incarnam row is in the viewport (desktop and mobile).
- No stored data changed.

## Why
- Owner focus: the quest menu, after about ten small additions today. The sheet is called « Régions »: its first screen should show regions.

## Other findings, not fixed (for later runs)
1. **Drawer order on a phone:** the « Besoin d’aide pour cette quête ? » DPLN guide link is the last section, after the steps, rewards, « Ensuite », achievements and « Voir toute la chaîne ». On a phone it is several screens down; a player who opened a sheet to get help scrolls past everything. Candidate: move the guide block right after the « Pour la débloquer » / next-step blocks.
2. **Mobile summary line** (« 3/1302 terminées · 142 disponibles · 0 % ») does not say how many are « en cours », while the desktop figures do (« En cours »).
3. **« Filtres » button on a phone** gives no sign that a filter is on while it is folded (status, guide, « Masquer les terminées », « Jusqu’à mon niveau »). The empty-region notice covers only the all-grey case.
4. **Truncated names on desktop:** the 16 rem sidebar cuts « Entraînement avec T… », « Du pain pour les bra… » in the « En cours » box; the full name is only in the drawer (the button title gives the region, not the name).
5. **Completion rounding:** 3 of 1 302 done shows « 0 % ». True after rounding, but reads as nothing done.
6. Wording is otherwise consistent: « En cours » everywhere (box, status filter, desktop figure, legend), « Je l’ai commencée » in the drawer, « Réinitialiser les filtres » in both notices.

## Files affected
- `components/quests/QuestTracker.tsx`, `e2e/ui.spec.ts`.
- Notes: `docs/PROJECT_OVERVIEW.md`, dashboards `01`, `03`, [[Session Summaries]], this note.

## Tests performed and results
- `npm run typecheck`: clean. `npm test`: 192/192 passed.
- `npx next build`: OK. Full E2E on `next start` port 3100 after the change: 104 passed, 1 skipped by design, 0 failed. Server stopped afterwards; 3101 left running.
- Browser pane, port 3100, phone width: 11 in progress show 5 and « Voir les 6 autres », the Incarnam and La Source rows are on the first screen of the sheet; 6 in progress show all 6 without a button. Console: one 404 from a probe request of mine, nothing from the page.

## Next recommended actions
1. Finding 1: the guide link higher in the quest drawer.
2. Finding 3: a dot or count on the folded « Filtres » button when a filter is on.
