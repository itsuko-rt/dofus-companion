---
type: session
date: 2026-12-01
---
# 2026-12-01 Next Dofus step on the home page

## What changed
- Home « Que faire maintenant ? » › « Prochain Dofus » (`components/Home.tsx`): when the Dofus quest (or achievement) is « Verrouillée », a second line under it says « À faire dès maintenant (N étapes avant le Dofus) : <quête> » and opens that quest's sheet on its region map. The count is left out when one step remains.
- It reuses `nextOnTheWay` (`src/views.ts`, run 40), the same walk as the locked quest drawer and « Terminer avec ses prérequis », and keeps only the first available quest (an achievement prerequisite is skipped there, since the line links to the quest map).
- `WhatNow` now takes the graph and the done set instead of a `done` callback.

## Why
- Owner focus: the quest menu. Finding 2 of run 40's player pass ([[2026-12-01 Next step on a locked quest chain]]): a new character's home says « Dofawa · Quête : On marche sur des œufs · Verrouillée » and stops there. It now names « Les principes d'Archie m'aident » (level 35 test character on port 3100).

## Files affected
- `components/Home.tsx`, `e2e/ui.spec.ts`.
- Notes: `docs/PROJECT_OVERVIEW.md`, dashboards `01`, `03`, [[Session Summaries]], this note.

## Tests performed and results
- `npm run typecheck`: clean. `npm test`: 192/192 passed (no new pure logic: `nextOnTheWay` already has its unit test).
- `npx next build`: OK. E2E on `next start` port 3100, full suite after the change: 98 passed, 1 skipped by design, 0 failed. New test (desktop and mobile): a fresh character's home shows « À faire dès maintenant », the link opens the quest map with that quest's sheet. Server stopped afterwards; 3101 left running.
- Browser pane, port 3100: the line shows under Dofawa and links to `/progression/quetes/astrub#quest:1958`; console: one connection refused logged before the server was up, nothing from the page.

## Next recommended actions
1. A short « En cours » list in the quest tracker sidebar (quests marked in progress), each opening its drawer.
2. The same « À faire dès maintenant » line on the `/progression/dofus` cards whose source is locked.
