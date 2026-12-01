---
type: session
date: 2026-12-01
---
# 2026-12-01 In-progress quests in the tracker

## What changed
- Quest map sidebar (`components/quests/QuestTracker.tsx`): a « En cours · N » box above the class quests lists the quests the character marked « Je l’ai commencée » and has not finished, lowest level first. Each one is a button: a quest of the region on screen opens its drawer in place (map centred on it); a quest of another region opens that region on the quest. On mobile the regions sheet closes on click.
- The search results and this list share one `openQuest` helper (same behaviour as the search had).
- Nothing shows when no quest is marked in progress. No stored data changed (it reads `character.active`).

## Why
- Owner focus: the quest menu. Third finding of run 40's player pass ([[2026-12-01 Next step on a locked quest chain]]): the only way to find one's current quests was the « En cours » status filter, region by region.

## Files affected
- `components/quests/QuestTracker.tsx`, `e2e/ui.spec.ts`.
- Notes: `docs/PROJECT_OVERVIEW.md`, dashboards `01`, `03`, [[Session Summaries]], this note.

## Tests performed and results
- `npm run typecheck`: clean. `npm test`: 192/192 passed (no new pure logic: a filter and a sort over the character's marks).
- `npx next build`: OK. E2E on `next start` port 3100, full suite after the change: 100 passed, 1 skipped by design, 0 failed. New test (desktop and mobile): two quests marked in progress, one in Astrub (drawer opens in place) and one in another region (that region opens on the quest). Server stopped afterwards; 3101 left running.
- Browser pane, port 3100: marking « Les principes d'Archie m'aident » in progress adds it to « En cours · 1 »; unmarked afterwards. Console: one connection refused logged before the server was up, nothing from the page.

## Next recommended actions
1. The « À faire dès maintenant » line (`nextOnTheWay`) on the locked cards of `/progression/dofus`.
2. An « en cours » dot or count in the region rows of the sidebar, so a player sees which regions hold their current quests.
