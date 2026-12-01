---
type: session
date: 2026-12-01
---
# 2026-12-01 Quest page first load

## What changed
- Measured the first load of `/progression/quetes` and `/progression/quetes/astrub` (Playwright, Edge, cold cache, 3 runs each, medians), unthrottled and on Fast 3G (DevTools preset values) + 4x CPU slowdown through CDP. Full table in [[Architecture#Quest page first load (measured 2026-12-01)]].
- `useGame` (`components/quests/useGame.ts`) calls React's `preload('/api/graph', { as: 'fetch', crossOrigin: 'anonymous' })`, which renders a `<link rel="preload">` into the static HTML of every page using the game graph (quests, Dofus, achievements, scan).

## Why
- Owner focus: the quest menu; this measurement had been skipped three runs in a row.
- Before: on the throttled profile the map appeared after 6.3 s (6,289 ms hub, 6,402 ms Astrub) and `/api/graph` only started at 4.1 s, after hydration. That is a real problem for a phone on a slow connection; the smallest change was to start the download with the page instead.

## Results (medians of 3, hub / Astrub)
| Profile | Map shown, before | Map shown, after | `/api/graph` start, before → after |
|---|---|---|---|
| Unthrottled | 361 / 331 ms | 342 / 310 ms | 185 → 20 ms |
| Fast 3G + 4x CPU | 6,289 / 6,402 ms | 5,378 / 5,483 ms | 4,146 → 628 ms |

- First paint unchanged (about 1.7 s throttled, 0.1 s unthrottled). `/api/graph`: 135 KB transferred (gzip), 871 KB decoded. JS: 12 files, 287 KB transferred. Main-thread script about 0.16 s unthrottled, 1.4 s at 4x CPU.
- One `/api/graph` request per load (the preload is reused by `fetchGraph`), no console message.

## Files affected
- `components/quests/useGame.ts`.
- Notes: Architecture, Quests, `docs/PROJECT_OVERVIEW.md`, dashboards `00`, `01`, `03`, this note.

## Tests performed and results
- `npm run typecheck`: clean. `npm test`: 187/187 passed.
- `npx next build`: OK; both quest pages' HTML carry the preload link.
- E2E on `next start` port 3100, full suite after the change: 92 passed, 1 skipped by design, 0 failed. Server stopped afterwards; 3101 left running.
- Not checked: a real phone, other throttling profiles, warm-cache visits.

## Remaining issues
- On the throttled profile the map still takes about 5.4 s: 422 KB to download in all and about 1.4 s of script at 4x CPU.

## Next recommended actions
- A per-region graph payload (the region page needs one category's nodes plus their cross-region prerequisites) would cut most of the 871 KB; measure again the same way (`measure.mjs` approach described above).
- Render the region list from the static page before the graph arrives, so the left column is useful during the wait.
