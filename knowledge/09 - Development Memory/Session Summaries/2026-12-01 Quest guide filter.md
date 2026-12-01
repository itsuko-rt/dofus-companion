---
type: session
date: 2026-12-01
---
# 2026-12-01 Quest guide filter

## What changed
- The quest map (`/progression/quetes/…`) has a third filter next to the status one: « Avec ou sans guide », « Avec guide (n) », « Sans guide (n) ». Like the status filter it dims the quests that do not match, so chains stay readable. The counts cover the quests the map currently shows (after « Masquer les terminées », « Jusqu'à mon niveau » and the class).
- `/api/graph` (`loadGraphData` in `src/load.ts`) carries `guidedQuests`: the quest ids with a tutorial of their own. Like `/guides/quetes`, the Almanax calendar page shared by all offerings is not counted (ADR-0015), so « Sans guide » in the Almanax lists the offerings.
- The choice is kept with the other tracker preferences in the browser (`dofus-companion:tracker:v1`); an older saved preference without it loads as « Avec ou sans guide ».

## Why
- Owner focus: the quest menu and DPLN guides. A player who wants to follow a tutorial (or wants to see what has none) can now spot those quests in a region at a glance. Recommended by the two previous session summaries.

## Files affected
- `src/load.ts`, `components/quests/useGame.ts`, `components/quests/QuestTracker.tsx`, `tests/data.test.ts`, `e2e/ui.spec.ts`.
- Notes: API Documentation, Quests, `docs/PROJECT_OVERVIEW.md`, dashboards `00`, `01`, `03`, this note.

## Tests performed and results
- `npm run typecheck`: clean. `npm test`: 184/184 passed (1 new real-data test: `guidedQuests` has no duplicates, at least 1,500 ids, all quest nodes, and fewer than 20 « Offrande à » quests).
- `npx next build`: OK. `/api/graph` measured on port 3100: 871,149 bytes, of which `guidedQuests` is 19,735 (1,571 ids); 134,535 bytes gzipped.
- Browser pane on port 3100, Alignement Bonta: options read « Avec guide (114) » and « Sans guide (1) », matching the region card on `/guides/quetes` (114 / 115).
- E2E on `next start` port 3100, full suite after the last change: 92 passed, 1 skipped by design, 0 failed (2 new: the guide filter on desktop and mobile; a first run failed on a wrong locator in the new test, fixed). Server stopped afterwards.

## Remaining issues
- The two-step load of the quest page (« Chargement des quêtes… » while `/api/graph` downloads) was not measured this run.
- The filter dims; it does not hide. A « hide » mode was not added (the status filter does not have one either).

## Next recommended actions
- Measure the quest page's first render on a throttled profile before deciding whether the two-step load needs work.
- Link the site's own Almanax page from the offering drawers (today's offering).
