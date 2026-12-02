---
type: session
date: 2026-12-02
---
# 2026-12-02 Builds filters folded on phones

## What changed
GUI task 6 of [[GUI Audit and Plan]] ([[ADR-0018 GUI direction - keep the pages, fix the frame]]), the last of the plan's list.
- `components/builds/BuildsView.tsx`: the filter card is two columns at every width below 1024 px (it was one below 640 px). Below 640 px only Classe and Niveau show; a « Plus de filtres et d’outils » button (`aria-expanded`, with the count of filters that are on) opens Élément, Style de jeu, Version, Trier par and the four tool links (Fashionista, Dofus Builds, Dofus Creator, DofusCollection). From 640 px everything shows as before and the button is hidden. Filter state is unchanged: component state, never stored or put in the URL.
- `components/Nav.tsx` (run 73 leftovers): the phone info panel closes on a tap outside it or on Escape; the character chip shows a person icon instead of an empty square for a character without a class.
- `e2e/ecosystem.spec.ts`: on the mobile project, the community-links test checks « Trier par » is hidden, opens the fold, checks it shows, then checks the DofusCollection link (deliberate change: that link is folded on phones).
- [[GUI Audit and Plan]]: task 6 marked built, and a « Next » section with five ordered GUI improvements seen this run.

## Why
Audit row 8: six filters filled the first phone screen before any build. Measured at 375 × 812 with a class chosen: the first build card now starts at 536 px (on screen); with the fold open, at 876 px (below the fold, as before).

## Files affected
- `components/builds/BuildsView.tsx`, `components/Nav.tsx`, `e2e/ecosystem.spec.ts`.
- `docs/PROJECT_OVERVIEW.md`, [[GUI Audit and Plan]], `01`, `03` dashboards, session index, this note.

## Tests performed and results
- `npm run typecheck`: clean. `npm test`: 209/209 passed (no new pure logic).
- `NEXT_DIST_DIR=.next-test npx next build`: OK.
- E2E on `next start` port 3100 (`.next-test`), specs `e2e/ui.spec.ts` (sitemap batches included) and `e2e/ecosystem.spec.ts`, desktop and mobile: 96 passed, 2 skipped by design, 0 failed (4.8 min). Other specs not run.
- Browser pane on 3100: Builds at 375 px (folded and open, `aria-expanded` true once open) and at 800 px (unchanged, button hidden); info panel opened, closed by Escape, kept open by a tap inside, closed by a tap outside (scripted events); chip of a classless character shows the person icon; no console error.

## Remaining issues
- The info panel's outside-tap and Escape were checked with scripted events in the pane, not with a real touch device.

## Next recommended actions
1. The first item of the plan's « Next » section: quests on a phone open on a usable view.
