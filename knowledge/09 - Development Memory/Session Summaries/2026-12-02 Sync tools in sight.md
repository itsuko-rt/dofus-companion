---
type: session
date: 2026-12-02
---
# 2026-12-02 Sync tools in sight

## What changed
GUI tasks 3 and 7 of [[GUI Audit and Plan]] ([[ADR-0018 GUI direction - keep the pages, fix the frame]]).
- `components/Nav.tsx`: the companion link is always in the top bar. Before pairing it is a monitor icon named « Compagnon » (title « Compagnon Windows »); once paired it keeps its former names (« Compagnon Windows relié », with the count to confirm, or « Compagnon Windows déconnecté » and a crossed-out icon), so the existing E2E selectors still hold. The word « Compagnon » shows from 1536 px only. It is marked `aria-current` on `/compagnon`.
- Same file: from 768 to 1023 px the five sections show their word without the icon. Measured in the browser pane (not paired): 68 px free between the sections and the right group at 768 px, 46 px at 1024 px, 144 px at 1280 px; the « to confirm » badge takes about 26 px, so the paired bar fits too (computed, not seen with a real companion).
- `components/Home.tsx`: the « Scanner » shortcut card became « Synchroniser », a section with two links (« Scanner une capture » → `/progression/scan`, « Compagnon Windows » → `/compagnon`) and the companion's state (non relié, relié, déconnecté) from `useCompanionSync`, the hook the top bar already uses.
- E2E selectors changed on purpose: `e2e/ui.spec.ts` checks the « Compagnon » link and no sideways scroll of the bar at 768, 800, 1024 and 1280 px, and the home « Synchroniser » card's two links; `e2e/companion-sync.spec.ts` (unpaired test) now also expects the « Compagnon » link in the bar.

## Why
The audit found the companion page reachable from the bar only once paired, and the scanner as the fifth sub-tab of Progression (row 4); and a top bar that would scroll at 768 px with the companion icon (row 9).

## Files affected
- `components/Nav.tsx`, `components/Home.tsx`, `e2e/ui.spec.ts`, `e2e/companion-sync.spec.ts`.
- `docs/PROJECT_OVERVIEW.md`, [[GUI Audit and Plan]], `01`, `03` dashboards, session index, this note.

## Tests performed and results
- `npm run typecheck`: clean. `npm test`: 209/209 passed (no new pure logic).
- `npx next build`: OK.
- E2E on `next start` port 3100, specs `e2e/ui.spec.ts` (its sitemap-crawl batches included) and `e2e/companion-sync.spec.ts`, desktop and mobile: 73 passed, 2 skipped by design, 0 failed (4.0 min). Not run this time: professions, ecosystem, account and scan specs (their pages did not change).
- Browser pane: home page and top bar seen at 1280, 1024, 768 and 375 px; no sideways scroll at any of them (page scroll width 375 at 375 px), no console error.

## Remaining issues
- The paired states were not seen in the pane (no companion paired on port 3100); their width is computed from the badge size.
- With no character, the home page shows the onboarding and no « Synchroniser » card; the bar's link still leads to the companion.

## Next recommended actions
1. GUI task 4: the phone footer (one « Infos » link instead of a line on every screen).
2. GUI task 5: the new-character hero (« Choisir la classe » instead of an empty portrait).
3. GUI task 6: the builds filters.
