---
type: session
date: 2026-12-01
---
# 2026-12-01 Recommended regions named

## What changed
- `components/quests/QuestTracker.tsx`, follow-up 2 of [[2026-12-01 Quest menu filter count and summary line]]: the profile box at the top of the region list (desktop sidebar, « Régions » sheet on a phone) now says « Conseillée(s) au niv. N : A, B, C », each name a link to that region, with « et N autres (●) » when more than 3 regions are recommended. Before, a recommended region was only marked by a small dot on its row, easy to miss on a phone.
- Same rule as the dot and the default region (`isRecommended` in `src/regions.ts`, unchanged); the list keeps the regions' order.
- The row's dot now has screen-reader text (« conseillée pour votre niveau »); it had only a hover title.
- Placed inside the profile box (one line), not as a new section, so the region list still starts on a phone's first screen (E2E checks it).
- E2E (`e2e/ui.spec.ts`, « En cours » list test, level 70): the line reads « Conseillée(s) au niv. 70 : » and its first link points to a quest region page.
- No stored data changed.

## Seen, not changed
- At level 1 (no character), the line says « Incarnam, Île de Frigost »: Frigost's quests span levels 1–200 in the game data, so the existing rule recommends it. Worth a look: the rule could use the region's typical level rather than its lowest quest.

## Files affected
- `components/quests/QuestTracker.tsx`, `e2e/ui.spec.ts`.
- Notes: `docs/PROJECT_OVERVIEW.md`, [[01 - PROJECT ROADMAP]], [[03 - DEVELOPMENT STATUS]], [[Session Summaries]], this note.

## Tests performed and results
- `npm run typecheck`: clean. `npm test`: 193/193 passed.
- `npx next build`: OK. Full E2E on `next start` port 3100 after the last change: 104 passed, 1 skipped by design, 0 failed (a first run failed the new check on a phone: the hidden desktop sidebar holds a copy of the line, so the locator now keeps the visible one). Server stopped afterwards; 3101 left running.
- Browser pane, port 3100, 375 × 812, no character: the « Régions » sheet shows « Conseillées au niv. 1 : Incarnam, Île de Frigost » under « Créer un personnage », and Incarnam's row is still on the first screen. The only console error is the old 404 entry of that tab, already explained in [[2026-12-01 Quest menu filter count and summary line]].

## Next recommended actions
1. Frigost recommended at level 1 (above): look at `isRecommended`'s level window.
2. A phone review of the quest drawer below the guide block (steps, « Où trouver », rewards, « Ensuite », « Succès liés »).
3. Check the filter badge and « en cours » colours in the light theme.
