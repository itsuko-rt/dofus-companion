---
type: session
date: 2026-12-01
---
# 2026-12-01 Title and emote names

## What changed
- `npm run import` now also downloads `titlesdata` and `emoticonsdata` from the same dofus-sqlite release (`v6.0_3.7.14.18`). No new source.
- `renderEffect` (`src/effects.ts`) takes two optional lookups, `title` and `emote`. The templates « Titre : #3 » (action 724) and « Attitude #3 » (action 10) read `#3`, but the id sits in the effect's dice (`#1`); the renderer now names them. A title shows both forms when they differ (« Vampyre Sanglant / Vampyre Sanglante »). An unknown id keeps the old placeholder, which `itemEffectText` still turns into « ? ».
- Game database re-imported. After the import, every title line (383, items and set bonuses) and every emote line (291) has a name; none is left at « 0 ».

## Why
Proposed by the last two runs and chosen by the owner's session: item sheets showed « Titre : ? » and « Attitude ? » where the game data has the real name. Checked first that the release carries both files (VERIFIED).
Finding (VERIFIED, 3.7.14.18): title 368 and emote 16 really are called « ... » and « . . . . . » in the French text, which is why their scrolls (items 29230 and 19296) have punctuation names. They now show « Titre : ... » and « Attitude . . . . . ».

## Files affected
- `scripts/import.ts`, `src/effects.ts`, `src/stats.ts` (comment), `tests/effects.test.ts`, `tests/stats.test.ts`, `docs/GAME_DATA_INVENTORY.md`, `docs/PROJECT_OVERVIEW.md`, `knowledge/05 - Technical Documentation/Data Pipeline.md`, `knowledge/03 - DEVELOPMENT STATUS.md`.

## Tests performed and results
- `npm run typecheck`: clean.
- `npm test`: 162/162 passed (1 new unit test; the real-data test now expects titles and emotes to be named).
- Re-import diff against the previous database: only `item` (582 rows) and `item_set` (12 rows) changed in content, plus timestamps (`game_version`, `data_source`, guide `checked_at`).
- `npx next build`: OK.
- E2E on `next start` port 3100, full suite: 81 passed, 1 skipped by design, 0 failed. `curl` of `/encyclopedie/objet/29230` shows « Titre : ... », `/encyclopedie/objet/19296` shows « Attitude . . . . . ».
- The production server on port 3101 was stopped for the import and not restarted here (the owner's session restarts it).

## Remaining issues
- Documents (« Consulter ? », action 620) and monsters in « Affronte : ? » (action 621) are still unknown: same pattern (id in the dice), but they need `documentsdata` and a check of action 621's fields.
- Quest and achievement rewards still count titles and emotes (`titles: 1`) without naming them.

## Next recommended actions
1. Name documents in « Consulter » lines from `documentsdata` (same release), and check action 621.
2. Name the title and emote rewards of quests and achievements with the same lookups.
3. Monster list by level and race on the `/encyclopedie/objets` pattern.
