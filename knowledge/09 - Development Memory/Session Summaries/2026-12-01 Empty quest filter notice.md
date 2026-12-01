---
type: session
date: 2026-12-01
---
# 2026-12-01 Empty quest filter notice

## What changed
- Quest map (`components/quests/QuestTracker.tsx`): when a status or guide filter matches no quest of the region, a notice over the map says « Aucune quête de cette région ne correspond aux filtres : elles sont toutes grisées. » with a « Réinitialiser les filtres » button.
- The button puts status, guide, « Masquer les terminées » and « Jusqu’à mon niveau » back to their defaults (saved like any filter change). The existing empty-map message (checkboxes hiding every quest) gets the same button.
- Not shown in the « chaîne de … » focus view, where its banner already sits at the same place.

## Why
- Finding 1 of run 40's player pass ([[2026-12-01 Next step on a locked quest chain]]): « Sans guide » saved on the 3100 origin made Astrub open all grey with « Sans guide (0) » and no explanation. A player who set a filter last week falls into the same trap.

## Files affected
- `components/quests/QuestTracker.tsx`, `e2e/ui.spec.ts`.
- Notes: [[Quests]], `docs/PROJECT_OVERVIEW.md`, dashboards `01`, `03`, this note.

## Tests performed and results
- `npm run typecheck`: clean. `npm test`: 192/192 passed (no new pure logic: the check is one filter over the map's quests).
- `npx next build`: OK. E2E on `next start` port 3100: new test (desktop and mobile) selects « En cours » for a fresh character on region 9, sees the notice, reloads (the filter is saved, the notice comes back), resets, and the status select is back to « Tous les statuts ». Full suite after the change: 96 passed, 1 skipped by design, 0 failed. Server stopped afterwards; 3101 left running.
- Browser pane, port 3100: « Sans guide » saved in localStorage, Astrub shows the notice; the button clears it and the select shows « Avec ou sans guide ». One connection refused in the console, logged while the server restarted.

## Next recommended actions
1. The next available step under the home « Prochain Dofus » (finding 2 of run 40), with `nextOnTheWay`.
2. A short « En cours » list in the tracker sidebar.
