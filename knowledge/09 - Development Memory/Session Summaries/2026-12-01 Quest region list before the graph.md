---
type: session
date: 2026-12-01
---
# 2026-12-01 Quest region list before the graph

## What changed
- `/progression/quetes` and `/progression/quetes/<region>` now pass a region outline to `QuestTracker` (`loadRegionOutline` in `src/load.ts`, memoised per build; `regionOutline` in `src/regions.ts`): name, group, level range and slug of each region, no counts.
- While `/api/graph` downloads, the tracker renders that outline as the « Régions » list (working links, the current region highlighted, the same open and closed groups) next to « Chargement des quêtes… ». On phones the « Régions » button opens it as before. The slugs are set during render, so the static links use the readable URLs, not the redirecting ids.
- The sidebar groups, the mobile button and the page shell are shared between the loading and loaded states (no duplicated markup).

## Why
- Owner focus: the quest menu. Run 37 left two candidates: a per-region graph or the region list before the graph. The per-region graph does not fit as built: the sidebar's counts per region and the header's totals need every quest's status, hence the whole graph. The static list is small, standalone and useful during the 5 s wait on a slow phone.

## Results (Playwright, Edge, cold cache, medians of 3, hub / Astrub; run 37's script plus a « region link in the DOM » timer)
| Profile | Region list in the DOM, before → after | Map shown, before → after | HTML transferred |
|---|---|---|---|
| Unthrottled | 299 / 299 → 120 / 110 ms | 320 / 316 → 328 / 325 ms | 6.2 → 9.0 KB |
| Fast 3G + 4x CPU | 5,328 / 5,461 → 717 / 712 ms | 5,494 / 5,608 → 5,369 / 5,407 ms | 6.2 → 9.0 KB |

- The list is painted with the page's first paint (about 1.8 s throttled, unchanged). Map time unchanged within noise. `/api/graph` ends at about 3.6 s throttled; the remaining 1.8 s to the map is parsing, graph build, statuses and layout at 4x CPU.
- Screenshots of the loading state (desktop, phone with the sheet open, `/api/graph` held): list rendered, Astrub current, Incarnam linked to `/progression/quetes/incarnam`, no console error.

## Files affected
- `src/regions.ts`, `src/load.ts`, `app/progression/quetes/page.tsx`, `app/progression/quetes/[region]/page.tsx`, `components/quests/QuestTracker.tsx`, `tests/regions.test.ts`.
- Notes: Architecture, Quests, `docs/PROJECT_OVERVIEW.md`, dashboards `00`, `01`, `03`, this note.

## Tests performed and results
- `npm run typecheck`: clean. `npm test`: 188/188 passed (one new test: outline order, groups, slugs over all categories, no counts).
- `npx next build`: OK. E2E on `next start` port 3100, full suite after the change: 92 passed, 1 skipped by design, 0 failed. Server stopped afterwards; 3101 left running.
- Not checked: a real phone, warm-cache visits.

## Remaining issues
- The profile box and the class quests panel appear only with the graph (the profile box would flash « no profile » from the static HTML), so the list shifts down once when they arrive.
- The map still needs about 5.4 s on the throttled profile.

## Next recommended actions
- Cut the 1.8 s of main thread between the graph's arrival and the map (measure `new Graph`, the status map and `regionLayout` separately at 4x CPU first).
- A smaller graph payload (shorter keys or dropping fields the client never reads) would shorten the 3 s download without changing what the pages need.
