---
type: session
date: 2026-12-01
---
# 2026-12-01 Quest drawer unlocated monsters

## What changed
- Follow-up of [[2026-12-01 Quest drawer dungeon bosses]]: the 430 objective monster rows that still said « zone non renseignée » (no zone, no dungeon in the game files) now say what the game data does know, their race (`monster.race`, from monsterracesdata). VERIFIED (game files 3.7.14.18).
- A race starting with « Monstres de quête » (351 rows: « Monstres de quête », « … d'alignement », « … de Nowel », « … de Pwâk », « … d'Incarnam », « … de Vulkania ») reads « monstre de quête (<race>), sans zone fixe dans les fichiers du jeu ». Any other race (79 rows: 38 Dopeuls de Temple, 8 Monstres de Vulkania, 6 Archimonstres, 5 Monstres du Temple Céleste, Tofus, Pirates de l'Arche d'Otomaï, Avis de recherche de Frigost…) is named as is, followed by « zone non renseignée ». No place is guessed. Every one of the 430 has a race (measured, script not kept).
- Looked for more and found none: the `monster` table holds only id, name and race; `monster_subarea` and `dungeon_boss` are empty for these monsters.
- No stored data changed. No ADR: a display of existing game data.

## Files affected
- `src/load.ts` (`QuestDetails.targets.monsters[].race`), `src/objective-targets.ts` (`unlocatedLabel`), `components/quests/QuestDrawer.tsx`, `tests/objective-targets.test.ts`, `tests/data.test.ts`.
- `docs/PROJECT_OVERVIEW.md`, [[Session Summaries]], this note.

## Tests performed and results
- `npm run typecheck`: clean. `npm test`: 203/203 passed (new: the label per race; real data: Krazybwork has race « Monstres de quête » and no zone, Dopeul Iop « Dopeuls de Temple »).
- `npx next build`: OK. `/api/quests/164` on port 3100 returns `race: "Monstres de quête"` for Krazybwork. Full E2E on port 3100: 104 passed, 1 skipped by design, 0 failed. Server stopped; 3101 left running. The drawer itself was not looked at in the browser pane.
- `node scripts/check-knowledge.ts`: OK.

## Next recommended actions
1. Archmonsters and wanted-poster targets with no zone could link the archmonster and wanted-poster checklists instead of naming only their race.
2. DPLN coverage: re-read the sitemap for the 40 non-Almanax quests without a guide ([[2026-12-01 DPLN guide coverage]]).
