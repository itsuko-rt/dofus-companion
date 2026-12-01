---
type: session
date: 2026-12-01
---
# 2026-12-01 Suggested regions are places

## What changed
- Leftover from [[2026-12-01 Same-name Dofus merged]]: « 34 Dofus » was still hard-coded. `/progression/dofus` (title, description) and `/guides` (description, Dofus guide card) now count with `loadDofus` (« Les 31 Dofus » in 3.7.14.18), and say « Les Dofus » without data. The comment in `app/page.tsx`, `README.md` and `docs/RAPPORT_DEVELOPPEMENT.md` no longer say 34. Own commit.
- Finding 3 of [[2026-12-01 Player walk and game markup]]: `isRecommended` (`src/regions.ts`) only excluded side content, so « Krosmoz » (category 23, group « Quêtes spéciales ») was suggested as a region on the home page and opened by default on the quest page. It now accepts only the « Régions » and « Dimensions divines » groups: questlines (Krosmoz, Temples, Tours de la Fratrie, alignments…) are never suggested. The quest page's fallback, when nothing is recommended, opens the first real region before any other category.
- Decision (no ADR, small): « Régions conseillées pour votre niveau » means places to go. Divine dimensions are places and stay eligible; alignment and special questlines are not.

## Why
A level 60 player was sent to « Krosmoz », which is not somewhere to go.

## Files affected
- `app/progression/dofus/page.tsx`, `app/guides/page.tsx`, `app/page.tsx`, `README.md`, `docs/RAPPORT_DEVELOPPEMENT.md` (first commit).
- `src/regions.ts`, `components/quests/QuestTracker.tsx`, `tests/regions.test.ts`, `docs/PROJECT_OVERVIEW.md`, this note, `Session Summaries.md`.

## Tests performed and results
- `npm run typecheck`: clean. `npm test`: 173/173 passed (1 new test: Krosmoz and an alignment are never recommended, a divine dimension and a region are).
- Real data, level 60 character with no progress: suggested regions are now Camps des Bworks et des Gobelins, Île d'Otomaï, Île des Wabbits (all group « Régions »).
- `npx next build`: OK. On `next start` port 3100: `/guides` reads « chacun des 31 Dofus » and « Les 31 Dofus, leur niveau… »; `/progression/dofus` title « Les 31 Dofus ».
- E2E on `next start` port 3100, full suite after both changes: 88 passed, 1 skipped by design, 0 failed. Server stopped afterwards.

## Remaining issues
- The home page and quest page were not looked at in the browser pane (it uses the owner's profile; checked by a real-data script instead).
- `/guides` still hard-codes « 2 777 succès ».

## Next recommended actions
1. Tell twin quests apart (finding 2: « Laisse pas trainer tes fils », 526/527).
2. Builds above the character's level ranked first (finding 4).
3. Count the achievements on `/guides` from the data like the Dofus.
