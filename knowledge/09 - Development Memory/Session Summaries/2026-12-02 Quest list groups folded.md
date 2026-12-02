---
type: session
date: 2026-12-02
---
# 2026-12-02 Quest list groups folded

## What changed
Follow-up of item 1 of the « Next » list in [[GUI Audit and Plan]] ([[ADR-0018 GUI direction - keep the pages, fix the frame]]), proposed in [[2026-12-02 Quest list on phones]].
- `components/quests/QuestTracker.tsx`: in the phone quest list (below 640 px), the « Verrouillées » and « Terminées » groups start folded. Their heading holds a button (chevron, « Verrouillées · 49 », `aria-expanded`, 44 px tall) that opens and closes the group. A group that is the only one in the list stays open, so a finished region still lists its quests. The fold state is not saved (resets on reload), like the « Liste / Carte » switch.
- `e2e/ui.spec.ts`: the mobile list test checks that « Verrouillées » starts with `aria-expanded="false"` and that tapping it shows more rows.

## Why
A big region (Frigost, 228 quests) was one long list; what a player looks for on a phone is what is in progress and what can be done now.

## Decisions
- Fold only locked and done; « À vérifier en jeu » stays open because it is a call to action. No ADR: it applies ADR-0018.

## Files affected
- `components/quests/QuestTracker.tsx`, `e2e/ui.spec.ts`.
- `docs/PROJECT_OVERVIEW.md`, [[GUI Audit and Plan]], [[Quests]] inventory, session index, this note.

## Tests performed and results
- `npm run typecheck`: clean. `npm test`: 210/210 passed.
- `NEXT_DIST_DIR=.next-test npx next build`: OK.
- E2E on 3100 (`.next-test`), `e2e/ui.spec.ts` tests matching « quest », desktop and mobile: 35 passed, 3 skipped by design, 0 failed. Other specs not run.
- Browser pane on 3100 at 375 px: Astrub shows « Disponibles · 2 » open and « Verrouillées · 49 » folded; a tap opens it; no console error.

## Remaining issues
- The fold state is not kept across regions or reloads.

## Second commit: Builds filters in three columns
« Next » item 2 of the GUI plan. `components/builds/BuildsView.tsx`: the filter card is `grid-cols-2 md:grid-cols-3 lg:grid-cols-6`, so from 768 to 1023 px the six filters take two rows instead of three. Below 640 px (folded filters) and from 1024 px nothing changed. Checks: typecheck clean, build OK, E2E « builds » test desktop and mobile 2 passed; seen in the pane at 800 px (three columns, no console error). The 640–767 px band was not looked at (unchanged code path).

## Next recommended actions
1. « Next » item 3: phone title bands on Builds and Métiers (description four lines at 375 px).
