---
type: session
date: 2026-12-01
---
# 2026-12-01 Recommended regions by typical level

## What changed
- `src/regions.ts`, follow-up 1 of [[2026-12-01 Recommended regions named]]: `isRecommended` now checks the middle half of a region's quest levels (first and third quartile, new `levelLow` / `levelHigh` in `RegionSummary`) instead of its lowest and highest quest. Rule in one line: a place where something is available and whose quartile range covers the character's level, 5 below to 10 above. The tolerances are the old ones.
- Why: Île de Frigost's quests span 1–200 in the game data (one level-1 quest among 228, quartiles 120–190), so it was recommended at level 1, now named at the top of the region list and on the home page.
- Same rule everywhere it is used: the region list's dot and « Conseillées au niv. N » line, the default region of `/progression/quetes`, the home page's recommended regions.
- No stored data changed. No ADR: the same heuristic, tightened.

## Before / after (3.7.14.18, a character with no quest done, class 1)
| Level | Before | After |
|---|---|---|
| 1 | Incarnam, Île de Frigost | Incarnam |
| 20 | Incarnam, Astrub, Pwâk, Amakna, Cania, Frigost, Sufokia | Astrub, Île de Pwâk |
| 60 | 17 regions, Frigost included | 12: Otomaï, Wabbits, Moon, Pwâk, Amakna, Koalaks, Bonta, Brâkmar, Forêt Maléfique, Valonia, Eliocalypse, Sufokia |
| 120 | 19 regions | 12: Sidimote, Bonta, Brâkmar, Cania, Saharach, Forêt Maléfique, Ecaflipus, Frigost, Xélorium, Valonia, Eliocalypse, Sufokia |
| 180 | 14 regions | 11: Sidimote, Saharach, Enutrosor, Ecaflipus, Frigost, Xélorium, Srambad, Valonia, Eliocalypse, Osavora, Sufokia |
| 200 | 15 regions | 12: Enutrosor, Ecaflipus, Frigost, Xélorium, Srambad, Valonia, Nimotopia, Écailles, Atoll des Possédés, Eliocalypse, Osavora, Sufokia |

Every level from 1 to 200 still gets at least one recommendation (checked with a throwaway script over all 200 levels).

## Seen, not changed
- Regions whose quartiles are themselves wide (Archipel de Valonia 50–200, Sufokia 50–200, Eliocalypse 50–200) are still recommended over most of the level range. A tighter rule (for example the levels of the entry quests with no prerequisite) would need more checks; not done.

## Files affected
- `src/regions.ts`, `tests/regions.test.ts`, `tests/data.test.ts`, `e2e/ui.spec.ts`.
- Notes: [[Quests]], `docs/PROJECT_OVERVIEW.md`, [[01 - PROJECT ROADMAP]], [[03 - DEVELOPMENT STATUS]], [[Session Summaries]], this note.

## Tests performed and results
- `npm run typecheck`: clean. `npm test`: 195/195 passed (new: the quartile rule with a Frigost-like region; real data: a recommendation at levels 1, 20, 60, 120, 180, 200, Incarnam alone at 1, no Frigost at 20, Frigost at 180).
- `npx next build`: OK. Full E2E on `next start` port 3100 after the last change: 104 passed, 1 skipped by design, 0 failed. Server stopped afterwards; 3101 left running.
- Browser pane, port 3100, no character: « Conseillée au niv. 1 : Incarnam ». The console's one 404 is not among the page's loaded resources (the old entry of that tab, as in earlier runs). The « En cours » test now also checks that Frigost is not named at level 70.

## Next recommended actions
1. A phone review of the quest drawer below the guide block (steps, « Où trouver », rewards, « Ensuite », « Succès liés »).
2. Check the filter badge and « en cours » colours in the light theme.
3. Wide-range regions (Valonia, Sufokia, Eliocalypse): consider the levels of their entry quests.
