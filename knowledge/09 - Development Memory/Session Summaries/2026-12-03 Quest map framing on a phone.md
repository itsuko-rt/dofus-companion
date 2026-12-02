---
type: session
date: 2026-12-03
---
# 2026-12-03 Quest map framing on a phone

Run 88 of the continuous agent, owner focus GUI ([[ADR-0018 GUI direction - keep the pages, fix the frame]], [[GUI Audit and Plan]] sixth « Next » list, item 3), then a short seventh walk and a seventh « Next » list.

## What changed
- `components/FlowCanvas.tsx`: new prop `phone`. In the first-framing choice (`fit`), after the focus (`fitIds`) and deep-link (`centerOn`) cases, a phone frames only the first quest of the first chain (the top-left node already computed for large chains; the chain frame if no quest is placed). One node in a 375 px pane fits above `maxZoom: 1`, so the map opens at zoom 1 and quest names are 12.5 px. Desktop (`phone` false) is unchanged; `CenterOn` and its `sized` guard are untouched.
- `components/quests/QuestTracker.tsx`: passes its existing `phone` state (`(max-width: 639px)`) to `FlowCanvas`. The map only mounts on a phone after « Carte » or a deep link, when that state is already set.
- Seventh walk and « Next » list in [[GUI Audit and Plan]].

## Why
Owner's brief for run 88. Decision: the first chain's start rather than the first available quest, because the desktop framing starts there too, the layout does not move with progress (so the first view is stable), and the phone list that opens first already lists the available and « en cours » quests, each tap aiming the map.

## Files affected
`components/FlowCanvas.tsx`, `components/quests/QuestTracker.tsx`, `e2e/ui.spec.ts`, [[GUI Audit and Plan]], [[Quests]], `docs/PROJECT_OVERVIEW.md`, [[03 - DEVELOPMENT STATUS]].

## Tests performed and results
- `npm run typecheck`: clean. `npm test`: 212/212 passed.
- New E2E test « quest map on a phone: « Carte » opens on the first quest at a readable zoom … » (mobile project, 375 px): zoom ≥ 0.96 after framing, one quest node wholly inside the map pane, name font 12.5 px, no NaN in the viewport; then `#quest:64` on Alignement Bonta frames that node inside the pane at zoom ≥ 0.9.
- E2E `ui.spec.ts -g quest` (desktop and mobile): 44 passed, 4 skipped by design, 0 failed. Full suite on `.next-test` at port 3100: 141 passed, 4 skipped by design, 0 failed (5.3 min).
- Pane on 3100 at 375 px, no character: « Carte » on Alignement Bonta opens at `scale(1)` on « Entraînement avec Tarche », no console error, nothing written to localStorage.

## Remaining issues
- The first quest is centred vertically, so about a third of the phone pane is empty above it (seventh list, item 4).
- Not checked on a real phone; the old build was not re-run against the new test (the 0.55 minimum zoom of the old framing is below the test's 0.96).

## Next recommended actions
- Seventh « Next » list, item 1: 44 px map zoom buttons on a phone.
