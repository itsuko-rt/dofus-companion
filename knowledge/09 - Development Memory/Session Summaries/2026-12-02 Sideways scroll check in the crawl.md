---
type: session
date: 2026-12-02
---
# 2026-12-02 Sideways scroll check in the crawl

Run 81 of the continuous agent, owner focus GUI ([[ADR-0018 GUI direction - keep the pages, fix the frame]], [[GUI Audit and Plan]] third « Next » list, items 1 and 2).

## What changed
- `e2e/ui.spec.ts`: a `sidewaysOverflow` helper fails a page when the document, or any element inside `main` that scrolls (computed `overflow-x` auto or scroll) without asking for it in its classes, has `scrollWidth > clientWidth + 1`. Elements with `overflow-x-auto`, `overflow-x-scroll`, `overflow-auto` or `overflow-scroll` (tables, the quest map, carousels) are skipped. It runs in the `mobile` project (375 × 812), after the `load` event, on the six sitemap batches (625 pages), the encyclopaedia sample (15 sheets) and `/compte`, `/personnage`, `/compagnon` (not in the sitemap).
- The check flagged **no page**. The plan's assumption (other grids with long truncated text overflow like the Dofus list did) was wrong; no fix was needed.
- `components/progression/AchievementsView.tsx`: the line under « Succès » in the title band uses `line-clamp-2` instead of `truncate`, so « Aucun personnage : la progression reste dans ce navigateur. » shows whole at 375 px (seen in the pane). A new E2E test checks it is not cut.

## Why
Pages scroll inside their own `h-full overflow-y-auto` container, so the existing checks on `document.documentElement` could not see the 58 px overflow of the Dofus list fixed in run 80.

## Files affected
`e2e/ui.spec.ts`, `components/progression/AchievementsView.tsx`, [[GUI Audit and Plan]], `docs/PROJECT_OVERVIEW.md`, [[01 - PROJECT ROADMAP]].

## Tests performed and results
- `npm run typecheck`: clean. `npm test`: 210/210 passed.
- Mobile sitemap crawl alone with the new check: 6/6 passed (2.5 min). Encyclopaedia sample test: passed.
- The helper, run in the browser pane at 375 px on `/encyclopedie`, reports nothing, then reports the page container (600 > 375) once a 600 px block is put into it: the check does catch the case.
- Full E2E suite on `.next-test` at port 3100: 126 passed, 3 skipped by design, 0 failed (6.9 min).

## Remaining issues
- The check sees pages as loaded only: states reached by clicking (open drawers, filters, a selected achievement) and pages with a full character (long names, many items) are not crawled.
- A class prefixed by a breakpoint (`md:overflow-x-auto`) is not recognised as an opt-in; none exists inside pages today.

## Next recommended actions
- GUI third list item 3: Compte tabs on a phone (two labels wrap, one does not).
- Item 4: Compagnon keyboard order on a phone.
