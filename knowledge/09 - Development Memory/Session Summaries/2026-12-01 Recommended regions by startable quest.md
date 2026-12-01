---
type: session
date: 2026-12-01
---
# 2026-12-01 Recommended regions by startable quest

## What changed
- `src/regions.ts`, follow-up 3 of [[2026-12-01 Recommended regions by typical level]]: `RegionSummary` gains `availableLevels` (the known levels of the region's quests the character can start now). `isRecommended` keeps the quartile rule and replaces « at least one quest available » with « at least one startable quest from 30 below to 10 above the character's level ». The +10 is the same window as `nextSteps`; 30 below was chosen by measuring (20 below dropped Otomaï, Bonta and Brâkmar at level 60).
- Why: Archipel de Valonia, Sufokia and Eliocalypse have quartiles 50–200, and a new character can start only their level-25 to level-55 quests until 200, so they were « conseillées » at 120 and 180 for a level-50 quest.
- Same rule everywhere it is used: the region list's dot and « Conseillées au niv. N » line, the default region of `/progression/quetes`, the home page's recommended regions.
- No stored data changed. No ADR: the same heuristic, tightened.

## Before / after (3.7.14.18, a character with no quest done, class 1)
| Level | Before | After |
|---|---|---|
| 1 | Incarnam | Incarnam |
| 20 | Astrub, Île de Pwâk | same |
| 60 | 12 regions | same 12 |
| 120 | 12 | 8: Sidimote, Bonta, Brâkmar, Cania, Saharach, Ecaflipus, Frigost, Xélorium (no Forêt Maléfique, Valonia, Eliocalypse, Sufokia) |
| 180 | 11 | 8: Sidimote, Saharach, Enutrosor, Ecaflipus, Frigost, Xélorium, Srambad, Osavora |
| 200 | 12 | 11: Eliocalypse dropped (its only startable quest is level 50) |

Every level from 1 to 200 still gets at least one recommendation: the real-data test now checks all 200 levels, not 6.

## Seen, not changed
- The rule looks at a character with nothing done in these checks; a real character's startable quests differ, which is the point of using them.

## Files affected
- `src/regions.ts`, `tests/regions.test.ts`, `tests/data.test.ts`.
- Notes: [[Quests]], `docs/PROJECT_OVERVIEW.md`, [[01 - PROJECT ROADMAP]], [[03 - DEVELOPMENT STATUS]], [[Session Summaries]], this note.

## Tests performed and results
- `npm run typecheck`: clean. `npm test`: 195/195 passed (the Valonia-like case: recommended at 60 and 80, not at 81 or 120; a startable quest above level + 10 does not count; real data: a recommendation at every level 1–200, Valonia at 60, none of Valonia, Sufokia, Eliocalypse at 120, no Eliocalypse at 200).
- `npx next build`: OK. Full E2E on `next start` port 3100 after the last code change: 104 passed, 1 skipped by design, 0 failed. Server stopped afterwards; 3101 left running. Not looked at in the browser pane (no layout change; the E2E « Conseillées au niv. 70 » check passed).
- `node scripts/check-knowledge.ts`: OK. `node scripts/changelog.ts --check`: 59 commits missing, as before (the changelog is written on pushes to `main`).

## Next recommended actions
1. A phone review of the quest drawer below the guide block (steps, « Où trouver », rewards, « Ensuite », « Succès liés »).
2. Check the filter badge and « en cours » colours in the light theme.
