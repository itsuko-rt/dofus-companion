---
type: session
date: 2026-12-02
---
# 2026-12-02 GUI audit and labelled navigation

## What changed
- Audit of the site's GUI in the browser pane (`next start` port 3100; 800 px, 768 px and 375 px): home, quest map, encyclopedia, professions, builds, companion, equipment. Findings and the ordered GUI task list in [[GUI Audit and Plan]].
- Direction decided: [[ADR-0018 GUI direction - keep the pages, fix the frame]] (character dashboard and task-named menus compared and rejected).
- Step 1 built:
  - `components/Nav.tsx`: five sections (Accueil, Progression, Encyclopédie, Métiers, Builds), named next to their icon at every width (before: words from 1280 px only, 7 links). From 768 px in the top bar; below, a tab bar fixed at the bottom of the screen (icon over a word, « Encyclo »). The character chip shows at every width (portrait only below 1024 px; accessible name « Personnages : <name>, <class>, niveau N »), with a « Personnage » link when there is no character. « Personnages » and « Équipement » left the bar; Encyclopédie is marked current on `/equipement`.
  - `app/layout.tsx`: the body keeps 56 px at the bottom for the tab bar below 768 px.
  - `app/encyclopedie/page.tsx`: link « Équipement : les objets équipables et leurs effets, par type et niveau ». `components/equipment/EquipmentView.tsx`: breadcrumb « Accueil › Encyclopédie › Équipement ».
  - `components/builds/BuildsView.tsx`: the build comparison panel sits above the tab bar on phones.

## Why
Owner's new focus: the web site's GUI. The pages were mature; the frame was not: a player below 1280 px saw seven unnamed icons, and on a phone they scrolled at the top of the screen.

## Files affected
- `components/Nav.tsx`, `app/layout.tsx`, `app/encyclopedie/page.tsx`, `components/equipment/EquipmentView.tsx`, `components/builds/BuildsView.tsx`, `e2e/ui.spec.ts`.
- `docs/PROJECT_OVERVIEW.md`, [[ADR-0018 GUI direction - keep the pages, fix the frame]], [[GUI Audit and Plan]], [[Design Decisions]], `00`, `01`, `03`, `05` dashboards, ADR and session indexes, this note.

## Tests performed and results
- `npm run typecheck`: clean. `npm test`: 209/209 passed (no new pure logic).
- `npx next build`: OK. E2E on `next start` port 3100, full suite: 101 passed, 2 skipped by design, 12 failed: the 12 sitemap-crawl batches (6 desktop, 6 mobile), which ran for 22 minutes under parallel load and hit their 120 s timeout. Rerun alone: desktop 6/6 and mobile 6/6 passed (about 80 s per batch, close to the timeout). Server stopped afterwards. The navigation test changed deliberately: it walks the five sections, the character chip (« Personnages ») and the account, then reaches Équipement through the encyclopedia and checks Encyclopédie is marked current.
- Browser pane: tab bar seen at 375 px on the quest map, labelled bar at 800 px with no horizontal page scroll (scroll width 800); at 768 px the bar's links end at 663 px and the right group at 756 px (measured). No console error.

## Remaining issues
- With the companion paired, the 768–800 px bar may scroll sideways (one more icon); not measured with a paired companion (GUI task 7).
- On phones the footer's legal links still take a line above the tab bar (GUI task 4).

## Next recommended actions
1. GUI task 2: one page header (`PageHero` with breadcrumbs inside the band) on Encyclopédie, Métiers, Builds, Équipement, Compagnon.
2. GUI task 3: the companion link always in the top bar and a « Synchroniser » card on the home page.
3. GUI task 4: the phone footer.
