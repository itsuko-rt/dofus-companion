---
type: session
date: 2026-12-02
---
# 2026-12-02 Choose the class from the home hero

## What changed
GUI task 5 of [[GUI Audit and Plan]] ([[ADR-0018 GUI direction - keep the pages, fix the frame]]).
- `components/Home.tsx`: when the active character has no class, the hero's empty portrait square becomes a link of the same size, dashed border, person-plus icon and « Choisir la classe », to `/personnage#classe`. With a class, the portrait is unchanged. The « Classe non choisie » line above the name stays.
- `components/character/CharacterProfile.tsx`: the class `<select>` has `id="classe"` (and a small scroll margin), so the link lands on it.
- `e2e/ui.spec.ts`: new test, a character with an empty profile clicks « Choisir la classe » on the home page and lands on `/personnage#classe` with the class field visible.

## Why
The audit found « Classe non choisie » next to an empty portrait square in the hero (row 7): the empty space now says what to do.

## Files affected
- `components/Home.tsx`, `components/character/CharacterProfile.tsx`, `e2e/ui.spec.ts`.
- `docs/PROJECT_OVERVIEW.md`, [[GUI Audit and Plan]], `01`, `03` dashboards, session index, this note.

## Tests performed and results
- `npm run typecheck`: clean. `npm test`: 209/209 passed (no new pure logic).
- `NEXT_DIST_DIR=.next-test npx next build`: OK.
- E2E on `next start` port 3100 (`.next-test`), spec `e2e/ui.spec.ts` (sitemap batches included), desktop and mobile: 72 passed, 2 skipped by design, 0 failed (4.1 min); the new test also run alone: 2 passed. Ecosystem passed with task 4 the same run; other specs not run.
- Browser pane: home page of a classless character at 375 px and desktop width; the link opens `/personnage#classe` with the class field in view; no console error.

## Remaining issues
- The top bar's character chip still shows an empty square for a classless character (left as is: the chip is a link to the same page).

## Next recommended actions
1. GUI task 6: the builds filters (class and level first, the rest folded on phones).
