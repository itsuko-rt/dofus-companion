---
type: session
date: 2026-12-01
---
# 2026-12-01 Drop monsters link to their sheets

Fifth run of the atlas-dev agent ([[ADR-0011 Autonomous agent pushes to its own branches]]). Branch `agent/2026-12-01-drop-monster-links`, from `agent/2026-12-01-equipment-sheet-links`. Pushed, not merged.

## What changed
- **« butin : » lines (`components/professions/SourceLabel.tsx`):** each monster that drops an ingredient now links to its encyclopaedia monster sheet. That sheet shows the monster's zones, levels and full loot. The base chance stays next to the name.
- **Pages that show these lines:**
  - profession guides;
  - workshop;
  - equipment cards;
  - quest drawer « Où trouver »;
  - Almanax card.
- **`DropSource` (`src/professions-shared.ts`)** carries the game's `monsterId`, read in `itemSources` (`src/professions.ts`) from `monster_drop`. A monster without a name would show « monstre n°… » with no link.
- The E2E test « quest drawer shows where objective monsters live… » checks that « Sanglier agressif » links to its monster sheet.
- [[Ecosystem Architecture]]: the small-links list mentions both link changes of 2026-12-01.

## Why
Proposal 2 of the previous run: a player reading « butin : Larve Bleue » wants to know where that monster lives. The game data already links each drop to a monster id, so no data was invented.

## Files affected
- `components/professions/SourceLabel.tsx`, `src/professions.ts`, `src/professions-shared.ts`, `e2e/ui.spec.ts`.
- New: this note.
- Changed docs:
  - `docs/PROJECT_OVERVIEW.md` (branches and tests rows);
  - [[Ecosystem Architecture]], [[03 - DEVELOPMENT STATUS]], [[Session Summaries]].

## Tests performed and results
- `npm run typecheck`: clean.
- `npm test`: 142/142 passed. No new unit test: one id is added to existing rows. The E2E test covers it.
- `npx next build`: no errors.
- E2E on `next start` port 3100:
  - the updated quest drawer test passed on desktop and mobile;
  - full suite: 66 passed, 1 skipped by design, 0 failed.
- Browser pane, `/metiers/tailleur`:
  - 180 monster links;
  - « Larve Bleue » links to `/encyclopedie/monstre/31-larve-bleue` and opened that sheet;
  - the lines stay readable;
  - no console errors.

## Remaining issues
- Only the 3 best base chances per item are listed, as before.

## Next recommended actions
1. Encyclopaedia filters: items by type and level on `/encyclopedie`.
2. Archmonster checklist: first check what the game data holds about archmonsters (race, zone, the monster they replace) before promising anything.
