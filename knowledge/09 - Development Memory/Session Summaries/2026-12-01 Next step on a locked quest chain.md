---
type: session
date: 2026-12-01
---
# 2026-12-01 Next step on a locked quest chain

## What changed
- A locked quest's drawer now has a box under « Pour la débloquer » : « Il reste N étapes avant cette quête. À faire dès maintenant : » followed by the prerequisites the character can start now (clickable, up to 6; one in another region opens that region).
- `nextOnTheWay` in `src/views.ts` reuses `prerequisitesToComplete` (the walk behind « Terminer avec ses prérequis »), so both count the same quests. At a « OU » choice only the first option is counted, and the box says so.
- The box shows only when more than one step remains and at least one of them is available. With one step left, « Pour la débloquer » already names it.

## Why
- Owner focus: the quest menu, back to what a player sees (performance work paused). In the player pass, « Six pieds sous terre » (Astrub, level 35 test character on port 3100) said only « Terminer la quête « Ça tombe à l'eau » », which is locked too. The player had to click back through the chain to find « Les principes d'Archie m'aident », the one they can do now. Long chains (Frigost, alignment) make this worse.
- `/api/graph/compact` (run 39) kept as it is: it saves 31 KB per visit on every page, and it is already tested. Nothing added to it.

## Files affected
- `src/views.ts`, `components/quests/QuestDrawer.tsx`, `tests/views.test.ts`, `e2e/ui.spec.ts`.
- Notes: Quests, `docs/PROJECT_OVERVIEW.md`, dashboards `01`, `03`, this note.

## Tests performed and results
- `npm run typecheck`: clean. `npm test`: 192/192 passed (one new test: available prerequisites, count, OR choice flagged, after progress).
- `npx next build`: OK. E2E on `next start` port 3100, full suite after the change: 94 passed, 1 skipped by design, 0 failed (2 new: desktop and mobile, the box on « Six pieds sous terre » says 2 steps and opens « Les principes d'Archie m'aident »). Server stopped afterwards; 3101 left running.
- Browser pane, port 3100: the box shows on « Six pieds sous terre »; no console error from the page (one connection refused logged while the server restarted).

## Other findings from the player pass (not fixed)
1. **A saved filter dims the whole map without saying so.** The 3100 origin had « Sans guide » saved from an earlier test: Astrub opened with every quest dimmed and « Sans guide (0) ». A player who set the filter last week sees the same. Proposal: when the filter leaves 0 quests, say it on the map with a « Réinitialiser les filtres » button.
2. **Home « Prochain Dofus » says « Verrouillée » and stops there** (Dofawa, « On marche sur des œufs »). `nextOnTheWay` could give its first available step there too.
3. Not opened this run: the tracker with quests marked « en cours » (there is only the status filter; no list of my current quests).

## Next recommended actions
1. Empty-filter message with a reset button on the quest map (finding 1).
2. The next available step under the home « Prochain Dofus » (finding 2).
3. A short « En cours » list in the tracker sidebar.
