---
type: session
date: 2026-12-03
---
# 2026-12-03 Encyclopedie chips, breadcrumbs, level jump line

Run 87 of the continuous agent, owner focus GUI ([[ADR-0018 GUI direction - keep the pages, fix the frame]], [[GUI Audit and Plan]] sixth « Next » list, items 1, 4 and 2). Four commits (one per item, then the notes).

## What changed
- Item 1: `components/encyclopedia/EncyclopediaSearch.tsx`, the « Type de fiche » chips are 44 px tall below 640 px (`max-sm:min-h-11`, a little wider padding) in one row that scrolls sideways (`overflow-x-auto`, chips `shrink-0`); from 640 px the row wraps as before and the chips keep their old size.
- Item 4: `components/Breadcrumbs.tsx` (used only by `PageHero`), below 640 px each trail link is `inline-block` with `py-3.5 -my-3.5`: a 44 px tap area whose layout height stays the 16 px line, so the title band does not grow. The current page (not a link) is unchanged.
- Item 2: `components/progression/LevelView.tsx`, a `nav` « Aller à » above the first section once the data has loaded: « Suggestions · Zones · Donjons », plain anchor links to the existing heading ids `#sugg`, `#zones`, `#donjons`, 44 px tall on a phone. « Ressources » is left out (the section only exists when there are resources, and the brief named three).
- Not done: item 3 (quest map framing on a phone), left for its own run as planned.

## Why
Owner's brief for run 87. Decisions: a sideways-scrolling row for the chips rather than two or three wrapped rows of 44 px chips (keeps the search band short); negative margins for the breadcrumbs so every titled page keeps its band height.

## Files affected
`components/encyclopedia/EncyclopediaSearch.tsx`, `components/Breadcrumbs.tsx`, `components/progression/LevelView.tsx`, `e2e/ui.spec.ts`, [[GUI Audit and Plan]], `docs/PROJECT_OVERVIEW.md`, [[01 - PROJECT ROADMAP]], [[03 - DEVELOPMENT STATUS]].

## Tests performed and results
- `npm run typecheck`: clean. `npm test`: 212/212 passed.
- New E2E test « phone touch targets (GUI « Next » 6, items 1, 2, 4) » at 375 px: chips ≥ 44 px in a row under 50 px tall, no sideways scroll on /encyclopedie, « Accueil » trail link ≥ 44 px, the three jump links ≥ 44 px and « Donjons » brings `#donjons` into view. A first version failed because the sideways check only exempts a plain `overflow-x-auto` class (the chips had `max-sm:overflow-x-auto`); fixed in the component, the check was not changed.
- Full E2E suite on `.next-test` at port 3100: 140 passed, 3 skipped by design, 0 failed (4.2 min).
- Pane on 3100 at 375 px, no character: the jump line under the title band at level 45, the chip row on /encyclopedie with a thin scrollbar under it, no console error.

## Remaining issues
- Not checked on a real phone or with touch emulation of overlapping hit areas (a breadcrumb that wraps to two lines has hit areas that overlap by about 24 px; the later link wins).

## Next recommended actions
- Sixth list item 3 (quest map phone framing, keeping desktop framing and `#quest:` deep links), then a seventh walk.
