---
type: session
date: 2026-12-02
---
# 2026-12-02 One page header

## What changed
GUI task 2 of [[GUI Audit and Plan]] ([[ADR-0018 GUI direction - keep the pages, fix the frame]]).
- `components/ui.tsx`: `PageHero` takes `trail` (the breadcrumbs, drawn at the top of the band, with their BreadcrumbList data), `icon` (shown left of the kicker and title) and `width` (the band's max width, set to the page body's so both line up; default `max-w-7xl` as before).
- The encyclopedia's own radial-glow header is gone: the Encyclopédie page, Monstres, Objets, Archimonstres, Avis de recherche and every encyclopedia sheet (`components/encyclopedia/Sheet.tsx`) use `PageHero` in the encyclopedia colour, with their icon.
- Breadcrumbs moved from the page body into the band on Métiers (index, profession, atelier), Équipement (now in the encyclopedia colour, since it lives under Encyclopédie), the guides (5 pages), Cartes, À propos, Confidentialité and Mentions légales. Builds and Compagnon, which had none, gained « Accueil › Builds » and « Accueil › Compagnon ».
- Scope wider than the five pages the plan named: every page that already had a band got the same treatment, so the site has one header, not two.

## Why
The audit found two header styles and breadcrumbs above, below or missing depending on the page (audit row 5).

## Files affected
- `components/ui.tsx`, `components/encyclopedia/Sheet.tsx`, `components/equipment/EquipmentView.tsx`, `components/builds/BuildsView.tsx`, `app/encyclopedie/` (5 pages), `app/metiers/` (3), `app/guides/` (5), `app/carte`, `app/compagnon`, `app/a-propos`, `app/confidentialite`, `app/mentions-legales`.
- `docs/PROJECT_OVERVIEW.md`, [[GUI Audit and Plan]], `01`, `03` dashboards, session index, this note.

## Tests performed and results
- `npm run typecheck`: clean. `npm test`: 209/209 passed (no new pure logic: a component prop).
- `npx next build`: OK.
- E2E on `next start` port 3100, specs `e2e/ui.spec.ts` (its 6 sitemap-crawl batches included, desktop and mobile), `e2e/professions.spec.ts`, `e2e/ecosystem.spec.ts`, `e2e/companion-sync.spec.ts`: 103 passed, 2 skipped by design, 0 failed (3.5 min). `account.spec.ts` and `scan.spec.ts` not run (their pages did not change apart from no header markup). No E2E selector changed.
- Browser pane: Encyclopédie, Builds, Métiers, Compagnon, Équipement seen at desktop width; Monstres, Builds and a monster sheet (Belguel) at 375 px: one band each with the trail at its top, no horizontal scroll (scroll width 375), one `h1` and one breadcrumb navigation per page, no console error.

## Remaining issues
- The achievement journal keeps its own header (progress ring and counters) with the glow: it is a dashboard, not a title band. Left as is on purpose.
- The character profile, class guide, Dofus, level, scanner and account pages have a band but no breadcrumbs (they had none before); not added.

## Next recommended actions
1. GUI task 3: the companion link always in the top bar and a « Synchroniser » card on the home page.
2. GUI task 4: the phone footer.
3. GUI task 5: the new-character hero.
