---
type: session
date: 2026-12-02
---
# 2026-12-02 Compagnon order, quest header bar, Dofus egg

## What changed
Items 3, 4 and 5 of the second-walk « Next » list in [[GUI Audit and Plan]] ([[ADR-0018 GUI direction - keep the pages, fix the frame]]), one commit each, and a third « Next » list from a short walk.
- `app/compagnon/page.tsx`: the pairing card and the companion view sit in one flex column; below 768 px the pairing card has `order-last`, so « Vos outils, par-dessus le jeu » and the in-browser companion come first. From 768 px unchanged.
- `components/quests/QuestTracker.tsx`: the region title block takes the rest of the header row on a phone (`flex-1`, `sm:flex-initial`) and the progress bar fills it (`min-w-16 flex-1`); from 640 px the bar is `w-28` and no longer shrinks (`sm:flex-none`).
- `components/progression/DofusView.tsx`: a lucide `Egg` in the card's circle when the Dofus has no icon id or its image fails (`data-missing` on the image, `peer-data-[missing]` on the egg; a ref also catches an image that failed before hydration). The list grid has `grid-cols-1` and the quest and achievement names `min-w-0`, so long names truncate instead of widening the column.
- `e2e/ui.spec.ts`: three tests (desktop and mobile projects): Compagnon order at 375 and 1280 px; quest header bar at least 64 px at 375 and 1280 px; Dofus at 375 px with every item icon answering 404: an egg shows and the page's scroll container does not scroll sideways.

## Why
Pairing is done from the PC, so on a phone the tools that work in the browser matter first. The quest header bar was 12 px wide at 375 px and at 967 px (measured), useless at a glance. A Dofus card without its icon showed an empty circle.

## Decisions
- CSS `order` rather than a second copy of the pairing card, as the brief asked; the cost is that phone keyboard order still meets the pairing card first (written as third-list item 4).
- The egg is the icon the site already uses for Dofus (`FlowCanvas`, `Home`); no new art.
- No ADR: these apply ADR-0018.

## Files affected
- `app/compagnon/page.tsx`, `components/quests/QuestTracker.tsx`, `components/progression/DofusView.tsx`, `e2e/ui.spec.ts`.
- `docs/PROJECT_OVERVIEW.md`, [[GUI Audit and Plan]], `01`, `03`, session index, this note.

## Tests performed and results
- `npm run typecheck`: clean. `npm test`: 210/210 passed.
- `NEXT_DIST_DIR=.next-test npx next build`: OK.
- E2E on 3100 (`.next-test`): `e2e/companion-sync.spec.ts` and `e2e/ui.spec.ts` filtered to companion, Dofus and quest tests (`-g "ompagnon|Dofus|quêt|quest|Quest|barre|bar"`), desktop and mobile: 43 passed, 3 skipped by design, 0 failed. The sitemap crawl and the other specs were not run (only class names changed).
- Browser pane on 3100: Compagnon at 375 px (title band, then the tools, pairing card at the end) and 800 px (pairing first, unchanged); quest header bar 12 px before, 134 px after at 375 px (measured); Dofus at 375 px with the images forced to fail (eggs shown) and with them loading (no egg, 0 broken); the Dofus scroll container 433 px wide for 375 before the grid fix, 375 px after (measured in the DOM, then E2E).

## Remaining issues
- Phone keyboard order on Compagnon (see above).
- Other pages may overflow inside their scroll container the same way the Dofus list did; the E2E overflow checks only read the document (third-list item 1).

## Next recommended actions
1. Third-walk « Next » item 1: check each page's scroll container for sideways scroll at 375 px in the sitemap crawl, fix what it finds.
2. Item 2: let the Succès title band's line wrap on a phone.
