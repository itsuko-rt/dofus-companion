---
type: session
date: 2026-12-01
---
# 2026-12-01 Map OU choice opens drawer

## What changed
- `components/quests/QuestTracker.tsx`: Shift or Ctrl + right click on a quest map node no longer marks the first option of a « OU » choice. When the way to the quest crosses an open choice (`wayToComplete(...).choices` not empty), the quest's drawer opens instead, with the branch picker added in run 66 ([[2026-12-01 OU choice branch pick]]); nothing is marked. With no open choice, behaviour is unchanged. The « Aide » box says so.
- `components/FlowCanvas.tsx`: a deep link (`centerOn` at mount) is now the node the initial `fitView` frames. Found while writing the E2E test: on `/progression/quetes/27#quest:1317` the map stayed at the fit zoom (0.81) on the region's first chain, with « Malédiction ! » ~800 px below the window, because the initial fit ran after `CenterOn` (measured in the browser pane). Waiting for `useNodesInitialized` before centring was tried and did not help (0/5), so it was dropped.
- Row added to the « What the quest menu does » table in [[Quests]]; the deep link row updated.

## Why
Owner focus on the quest menu; candidate 3 of run 67. The map had no room for a picker, so it silently marked the first branch, which is wrong progress for a player who did another one. Decision: never guess at a choice from the map; send the player to the picker (one more click, no wrong data).

## Files affected
- `components/quests/QuestTracker.tsx`, `components/FlowCanvas.tsx`, `e2e/ui.spec.ts`.
- `docs/PROJECT_OVERVIEW.md`, [[Quests]], `Session Summaries.md`, this note.

## Tests performed and results
- `npm run typecheck`: clean. `npm test`: 208/208 passed (no new pure logic: the branch reuses the tested `wayToComplete`).
- `npx next build`: OK. E2E on `next start` port 3100, full suite after the last change: 113 passed, 2 skipped by design, 0 failed; server stopped afterwards (new test: Shift + right click on « Malédiction ! » opens the drawer with the choice box and saves nothing; desktop only, since the gesture needs a mouse and a keyboard; it also checks that the deep-linked node is in the window). Before the framing fix it failed 2 runs out of 3 (node off-screen, another chain under the pointer) and 5/5 on `toBeInViewport`; after it, 5/5 passed. The run 67 hidden-pane test still passes (4/4).
- Browser pane: the deep link opens framed on « Malédiction » and its options. One React error 185 (NaN in the minimap and background) is in the pane's console from a load before a marker logged mid-session, most likely the pane's very first load at the start of the run (build before this change); no new one in 5 later loads. Not proven either way.

## Remaining issues
- The initial `fitView` in a pane that has just opened may still produce NaN (React error 185 seen once in the browser pane, see above): candidate 1 of run 67, not fixed here.
- The 29 quests without a DPLN guide still have no community link.

## Next recommended actions
1. Reproduce NaN in the map's initial framing with a hidden first load at other entry points (no deep link, region switch, chain view).
2. A link to another community site's page for the 29 quests without a DPLN guide (ADR, URL pattern checked by hand).
