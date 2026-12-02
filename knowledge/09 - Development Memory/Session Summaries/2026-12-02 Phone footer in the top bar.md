---
type: session
date: 2026-12-02
---
# 2026-12-02 Phone footer in the top bar

## What changed
GUI task 4 of [[GUI Audit and Plan]] ([[ADR-0018 GUI direction - keep the pages, fix the frame]]).
- `app/layout.tsx`: the footer shows from 768 px only (`hidden md:flex`), always with the full notice (it showed only from 640 px).
- `components/Nav.tsx`: below 768 px the top bar holds a `<details>`: its summary is an info icon and « Site de fan, non affilié à Ankama » (two lines, 10 px), so the legal notice is visible on every phone page (before, the footer hid it below 640 px); a tap opens a panel under the bar with the full notice and Guides, À propos, Confidentialité et cookies, Mentions légales. The panel is `fixed` because the bar's `overflow-x-auto` would clip an absolute one; `key={path}` closes it after a navigation.
- Decision: the bar rather than links at the end of the page content. Every page owns its scroll box (`h-full overflow-y-auto`), so end-of-content links meant editing some thirty pages; the bar has room on phones since the sections moved to the bottom tab bar.
- `e2e/ui.spec.ts` (navigation test): on mobile, no footer, the notice in the bar, the panel's four links, « Mentions légales » opens its page and the panel closes; on desktop, the footer holds the notice and the links.

## Why
The audit found the legal links taking a line of the screen on every phone page (row 6).

## Files affected
- `app/layout.tsx`, `components/Nav.tsx`, `e2e/ui.spec.ts`.
- `docs/PROJECT_OVERVIEW.md`, [[GUI Audit and Plan]], `01`, `03` dashboards, session index, this note.

## Tests performed and results
- `npm run typecheck`: clean. `npm test`: 209/209 passed (no new pure logic).
- `NEXT_DIST_DIR=.next-test npx next build`: OK.
- E2E on `next start` port 3100 (`.next-test`), specs `e2e/ui.spec.ts` (sitemap batches included) and `e2e/ecosystem.spec.ts`, desktop and mobile: 94 passed, 2 skipped by design, 0 failed (4.6 min). Not run: professions, account, scan, companion-sync, world specs (their pages did not change).
- Browser pane: `/encyclopedie` at 375 px (notice in the bar, panel open, no sideways scroll: page width 375) and `/mentions-legales` at desktop width (footer unchanged); no console error.

## Remaining issues
- Tapping outside the open panel does not close it (a `<details>` closes from its summary or a navigation).

## Next recommended actions
1. GUI task 5: the new-character hero (« Choisir la classe » instead of an empty portrait).
2. GUI task 6: the builds filters.
