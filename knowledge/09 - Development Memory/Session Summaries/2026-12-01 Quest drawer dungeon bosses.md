---
type: session
date: 2026-12-01
---
# 2026-12-01 Quest drawer dungeon bosses

## What changed
- Next action 1 of [[2026-12-01 Quest chain view exclusive alternatives]]: in the quest drawer's « Où trouver », a monster that guards a dungeon now names it, linked to its encyclopaedia sheet (« Bouftou Royal · boss du donjon Cour du Bouftou Royal »). Source: the game's dungeon → boss table (`dungeon_boss`), matched by the monster's exact name, like the zones. A monster with both zones and a dungeon shows both (« Meulou » lives in zones and guards « Tanière du Meulou »). « zone non renseignée » stays only when the game files give neither.
- Measured on `game-3.7.14.18` (script, not kept): over the 1,984 quests, 404 monster rows that said « zone non renseignée » now name a dungeon; 430 still have no zone and no dungeon (quest-only, event or summoned monsters).
- No stored data changed. No ADR: a display of existing game data.

## Files affected
- `src/load.ts` (`QuestDetails.targets.monsters[].dungeons`), `components/quests/QuestDrawer.tsx`, `tests/data.test.ts`.
- `docs/PROJECT_OVERVIEW.md`, [[Session Summaries]], this note.

## Tests performed and results
- `npm run typecheck`: clean. `npm test`: 199/199 passed (real-data test: Bouftou Royal links a dungeon sheet, Meulou names « Tanière du Meulou », Sanglier agressif has none).
- `npx next build`: OK. Full E2E on port 3100: 104 passed, 1 skipped by design, 0 failed. Browser pane, quest 439 « L'éternelle moisson »: Mob l'Éponge, Bouftou Royal and Tournesol Affamé name their dungeons with sheet links; every resource of the page answers 200 (console 404s came from the tab's earlier pages). Server stopped; 3101 left running.
- `node scripts/check-knowledge.ts`: OK.

## Next recommended actions
1. « Ensuite »: quests that only need this one « in progress » (`Qa=`) could be labelled « pendant cette quête », apart from those unlocked by finishing it.
2. Check the filter badge and « en cours » colours in the light theme.
