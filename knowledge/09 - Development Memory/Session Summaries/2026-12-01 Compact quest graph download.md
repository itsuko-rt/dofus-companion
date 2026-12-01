---
type: session
date: 2026-12-01
---
# 2026-12-01 Compact quest graph download

## What changed
- New static route `/api/graph/compact`: the same data as `/api/graph` without repeated keys and derivable ids (`packGraph` / `unpackGraph` in `src/graph-wire.ts`). Nodes are rows per kind (`[refId, label, criterion, level, category, points, start]`, trailing nulls dropped); the id is rebuilt from kind and refId; extra edges are `[from, to, kind]`. `packGraph` refuses a node whose id or order would not survive, so a schema change fails the build instead of corrupting the download.
- `useGame` (quests, Dofus, scan) and the idle warm-up in `Nav` download and preload the compact form and unpack it to the same `GraphData`. Every consumer is unchanged.
- `/api/graph` keeps the plain form for the companion (`companion/read.mjs`) and `scripts/smoke.ts`.

## Why
- Owner focus: the quest menu. Run 38 left three candidates. Before picking, the 1.8 s between the graph's arrival and the map was profiled at 4x CPU (CDP sampling profiler, Fast 3G, Astrub).
- **Finding:** our own code is a small part of it. Unpacking, `new Graph` (~110 ms at 4x), statuses, region summaries, the layout and `FlowCanvas` add up to about 0.3 s. The rest is React hydrating the page and evaluating modules (~1.2 s at 4x, lucide icons ~0.1 s of it). The map waits for the flow-graph chunk (104 KB gzip, `@xyflow/react` and dagre), which arrives at 4.5 s, after the graph (3.6 s): on `next start` (HTTP/1.1, six connections) it is the last file.
- So the map's critical path in this lab is that chunk, not the graph. The compact graph still saves 31 KB per visit, and every other page downloads the graph on idle, so it is a saving for every visitor.

## Results (Playwright, Edge, cold cache, medians of 5, hub / Astrub, `measure3.mjs` = run 38's script with 5 runs)
| | Graph transferred (gzip) | Graph decoded | Graph download ends (Fast 3G + 4x CPU) | Map shown (Fast 3G + 4x CPU) | Map shown (unthrottled) |
|---|---|---|---|---|---|
| Before | 134.8 KB | 871 KB | 3,630 / 3,621 ms | 5,999 / 6,161 ms | 290 / 294 ms |
| After | 103.4 KB (−23 %) | 396 KB (−55 %) | 3,310 / 3,301 ms | 5,961 / 6,170 ms | 285 / 302 ms |

- Before and after were measured back to back on the same machine (a game client was running, so both are about 0.6 s slower than run 38's 5.4 s). A first pair without that load gave 5,346 / 5,344 → 5,317 / 5,397 ms. **The map's time is unchanged within noise**; the graph download ends 0.3 s sooner.
- Tried and dropped: building the graph as soon as the download ends (from `Nav`, with `useSyncExternalStore` to keep hydration matching). It made the map about 0.1 s slower (5,423 / 5,508 ms in the same session as 5,317 / 5,397): the build then competes with hydration for the main thread.

## Files affected
- `src/graph-wire.ts`, `app/api/graph/compact/route.ts`, `components/quests/useGame.ts`, `components/Nav.tsx` (comment), `tests/graph-wire.test.ts`.
- Notes: Architecture, API Documentation, `docs/PROJECT_OVERVIEW.md`, dashboards `01`, `03`, this note.

## Tests performed and results
- `npm run typecheck`: clean. `npm test`: 191/191 passed (three new: round trip through JSON, refusals, and on the real data the compact form unpacks to exactly `/api/graph` and is under 60 % of its size).
- `npx next build`: OK. E2E on `next start` port 3100, full suite after the change: 92 passed, 1 skipped by design, 0 failed. Server stopped afterwards; 3101 left running. Browser pane: Astrub loads `/api/graph/compact` and shows the region counts.
- Not checked: a real phone, an HTTP/2 host (where bandwidth is shared across all files and the 31 KB should count more), warm-cache visits.

## Remaining issues
- The map still needs about 5.4 s on the throttled profile (6.0 s with the game running).

## Next recommended actions
- The flow-graph chunk is the critical path: start it earlier or make it smaller (for example a `modulepreload` with high priority, or check what of `@xyflow/react` and dagre the map really uses). Measure first.
- Hydration costs about 1.2 s at 4x CPU; lucide icons alone about 0.1 s. Profile which components hydrate on the quest pages.
- Brotli would cut the graph to 73 KB (gzip 103 KB); it depends on the host, not on the code.
