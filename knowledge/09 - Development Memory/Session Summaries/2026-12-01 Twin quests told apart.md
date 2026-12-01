---
type: session
date: 2026-12-01
---
# 2026-12-01 Twin quests told apart

## What changed
- Finding 2 of [[2026-12-01 Player walk and game markup]]: « Laisse pas trainer tes fils » exists twice (quests 526 and 527), each excluding the other in its condition (`Qa!527&Qf!527` / `Qa!526&Qf!526`, VERIFIED in the 3.7.14.18 criteria). The home « Presque débloquées », the quest map and the drawer showed two identical names.
- `loadGraphData` (`src/load.ts`) now gives a quest node a `start` field (its start NPC from `quest_start`) only when a quest with the same name excludes it. In 3.7.14.18 that is exactly 526 (Jean-Sol Patre) and 527 (Marcelle Rouste); no other node carries the field, so the graph JSON barely grows.
- `nodeName` (`src/graph.ts`) shows « Laisse pas trainer tes fils (Jean-Sol Patre) ». It is used wherever a quest name is shown: quest map nodes and chain titles, drawer heading and conditions, search results, the « Chaîne de … » title, NextSteps, the home page's quest names and the static quest guide.
- The drawer of a twin quest says it exists in two versions, links the other one, and says « Une seule des deux peut être faite : commencer l’une ferme l’autre. »
- Folded in: `/guides` and `/progression/succes` count the achievements from the data (2 777 in 3.7.14.18) instead of a hard-coded « 2 777 », and say « Les succès » without data.
- Vault dashboards (`00`, `01`, `03`, `04`) brought up to date with today's `agent/continuous` work (run 29 had updated only `docs/PROJECT_OVERVIEW.md`).

## Decision
Twin quests stay two nodes (two real game quests, two progress marks); only their shown name changes. The game name is kept in `label`, so name-based matching (guides, objective targets) is unaffected. No ADR: small.

## Files affected
- `src/load.ts`, `src/graph.ts`, `src/guides-data.ts`, `components/FlowCanvas.tsx`, `components/Home.tsx`, `components/quests/NextSteps.tsx`, `components/quests/QuestDrawer.tsx`, `components/quests/QuestTracker.tsx`.
- `app/guides/page.tsx`, `app/progression/succes/page.tsx`.
- `tests/graph.test.ts`, `tests/data.test.ts`.
- `docs/PROJECT_OVERVIEW.md`, the four dashboards, this note, `Session Summaries.md`.

## Tests performed and results
- `npm run typecheck`: clean. `npm test`: 175/175 passed (2 new: `nodeName`; real data, only 526/527 carry a start NPC).
- `npx next build`: OK. On `next start` port 3100: `/api/graph` gives 526 « Jean-Sol Patre » and 527 « Marcelle Rouste »; `/guides` and `/progression/succes` read « Les 2 777 succès » from the data.
- E2E on `next start` port 3100, full suite after the last code change: 88 passed, 1 skipped by design, 0 failed. Server stopped afterwards.

## Remaining issues
- The drawer note and the home page were not looked at in the browser pane (owner's profile; checked by the API and unit tests).
- Other same-name quests that do not exclude each other keep one name: the « Joyeux Nowel » series (side content, hidden from suggestions) and « Dévotion à Sadida » 772/775 (two class-exclusive quests; a character sees only its class's one).

## Next recommended actions
1. Builds above the character's level ranked first on `/builds` (walk finding 4).
2. Time the quest page's two-step load on a slow profile (walk finding 5).
