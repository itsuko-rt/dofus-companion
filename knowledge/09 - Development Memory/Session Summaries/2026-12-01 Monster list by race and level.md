---
type: session
date: 2026-12-01
---
# 2026-12-01 Monster list by race and level

## What changed
- New page `/encyclopedie/monstres`: every monster filtered by game race and a level range, 100 per page by lowest grade level then name, each linked to its monster sheet. A plain GET form like `/encyclopedie/objets`: the filter lives in the URL and works without JavaScript.
- `parseMonsterFilter` and `monsterFilterQuery` (`src/encyclopedia-shared.ts`), `loadMonsterList` (`src/encyclopedia.ts`). The integer parsing of `parseItemFilter` is now a shared helper (same behaviour).
- Link from the encyclopaedia home; the page is in `/sitemap.xml`.

## Decisions
- A monster is listed when one of its grades is in the range (a player fighting at level 50 meets a 45–65 monster).
- No upper level by default: monster grades go past 200 in the data (634 monsters, up to 2400 for the Willorque, VERIFIED in 3.7.14.18). The maximum is clamped at 5000.
- « Toutes les races » leaves out the `NOT_REGULAR` races (quest monsters, archmonsters, wanted posters, dopples, summons), the same rule as the level page; choosing one of those races lists them. The race list is split into two groups.

## Why
Idea (3) of run 18. Idea (2), naming title and emote rewards, needs a re-import: quest and achievement rewards store only counts (`scripts/import.ts`), not the ids.

## Files affected
- `app/encyclopedie/monstres/page.tsx` (new), `app/encyclopedie/page.tsx`, `app/sitemap.ts`, `src/encyclopedia-shared.ts`, `src/encyclopedia.ts`, `tests/ecosystem.test.ts`, `e2e/ecosystem.spec.ts`, `docs/PROJECT_OVERVIEW.md`, dashboards `00`, `01`, `03`, `knowledge/05 - Technical Documentation/Ecosystem Architecture.md`.

## Tests performed and results
- `npm run typecheck`: clean.
- `npm test`: 164/164 passed (2 new: filter parsing, real-data list).
- `npx next build`: OK.
- E2E on `next start` port 3100, full suite: 83 passed, 1 skipped by design, 0 failed (new monster-list test, desktop and mobile).
- Looked once at `/encyclopedie/monstres?race=Bouftous` in the browser pane: 8 Bouftous listed with their levels; no failed request on that page load.

## Remaining issues
- Monster icons are not shown (the item list shows icons; monster images are not copied locally).

## Next recommended actions
1. Name the title and emote rewards of quests and achievements: keep the reward ids at import (`titlesReward`, `emotesReward`), then name them with the existing lookups. Needs a re-import.
2. Name documents in « Consulter ? » (action 620) from `documentsdata`, and check action 621.
3. Link each zone sheet's monsters to the monster list filtered by that race.
