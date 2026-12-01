---
type: session
date: 2026-12-01
---
# 2026-12-01 OU choice branch pick

## What changed
- `src/views.ts`: new `wayToComplete(g, id, done, picks?)` returns the quests « Terminer avec ses prérequis » marks done and the open « OU » choices crossed on the way (`{ gate, options, picked }`, only choices with two options or more). A pick (gate → option) replaces the old « always the first option »; an unknown pick falls back to the first; a choice already settled by a done quest is not offered. `prerequisitesToComplete` and `nextOnTheWay` take the same optional `picks`, so callers that pass none (guides, scan, map Shift + right click) behave as before.
- `components/quests/QuestDrawer.tsx`: when the way to a quest crosses a choice, a box under the buttons shows one select per choice (« quelle quête avez-vous faite ? »). « Terminer avec ses prérequis » marks the picked branch; « Il reste N étapes » follows the pick. Picks reset when another quest opens.
- `components/quests/QuestTracker.tsx`: `mark` passes the picks through; history and undo unchanged (one undo restores everything).
- Row added to the « What the quest menu does » table in [[Quests]].

## Why
Owner focus on the quest menu; candidate 1 of run 66. A player who did « La fatalité » before « Malédiction ! » had « La destinée » marked instead, which is wrong progress.

## Files affected
- `src/views.ts`, `components/quests/QuestDrawer.tsx`, `components/quests/QuestTracker.tsx`, `tests/views.test.ts`, `e2e/ui.spec.ts`.
- `docs/PROJECT_OVERVIEW.md`, [[Quests]], `Session Summaries.md`, this note.

## Tests performed and results
- `npm run typecheck`: clean. `npm test`: 208/208 passed (new test: default pick, chosen pick, unknown pick, settled choice).
- `npx next build`: OK. E2E on `next start` port 3100, full suite after the last change: 110 passed, 1 skipped by design, 0 failed (new test, desktop and mobile: on « Malédiction ! », pick « La fatalité », mark with prerequisites, quest 711 saved and 710 not, « Annuler » removes it). Server stopped afterwards.
- Looked at once in the browser pane: the choice box renders. On the very first load of `/progression/quetes/27#quest:1317` in a freshly opened pane the page crashed once (React error 185, NaN in the map's SVG viewport); reloads and other loads did not reproduce it. It looks like the map centring before the pane had a size, not the new box, but this was not proven.

## Remaining issues
- The map's Shift / Ctrl + right click still takes the first option (no room for a picker there).
- The one-off crash above is unexplained.

## Next recommended actions
1. Reproduce the first-load crash (deep link in a zero-size or just-opened window) and guard the map centring against NaN.
2. For the 29 quests without a DPLN page, a link to another community site's quest page (needs an ADR and a hand check of the URL pattern).
