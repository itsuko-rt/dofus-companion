---
type: session
date: 2026-12-01
---
# 2026-12-01 Quest map hidden first load crash

## What changed
- `components/FlowCanvas.tsx`: `CenterOn` (the map centring on a searched or deep-linked quest) waits until the map pane has a size before its animated `setCenter`, and centres when the pane gets one. See [[Quest map crash on a hidden first load]].
- `e2e/ui.spec.ts`: new test that hides the map section for the first 2 s of `/progression/quetes/27#quest:1317` and expects no NaN in the viewport and no page error.

## Why
Run 66 saw the page crash once (React error 185, NaN in the map's SVG) on the first load of a quest deep link in a freshly opened browser pane. A crash beats a feature.

## How it was found
- A Playwright script (fresh context per load, 4 links: three `#quest:` deep links in regions 27, 9, 31 and Astrub without one) at 1280 × 800, 375 × 812, 120 × 90, a 1 × 1 window resized to 1280 × 800 during load, 6× CPU slowdown, and the map section hidden at first load.
- Before the fix: every deep link with the map hidden at load crashed (NaN in viewBox, pattern, minimap, then React 185); Astrub without a deep link did not; no other scenario crashed (2 runs each).
- Cause: d3's zoom interpolation, used by an animated `setCenter`, divides by the viewport size; at 0 × 0 the zoom is 0 / 0 = NaN, and NaN never equals itself, so the minimap re-renders forever.

## Tests performed and results
- `npm run typecheck`: clean. `npm test`: 208/208 passed.
- The new E2E test failed on the build without the fix (NaN in the viewport) and passes with it.
- After the fix, the same script, 8 runs of each scenario and link: 192 loads, 0 failed (32 with the map hidden at load). A « whole document hidden » variant of the script was broken (its init script ran before `<html>` existed) and is not counted.
- `npx next build`: OK. Full E2E on `next start` port 3100 after the last change: 112 passed, 1 skipped by design, 0 failed. Server stopped afterwards.

## Remaining issues
- `fitView` itself can also produce NaN when the pane is 0 × 0 and none of the nodes to frame are measured (bounds 0 × 0, so 0 / 0 in `getViewportForBounds`). The script never hit it (Astrub, which only fits, never crashed); why React Flow avoids it was not checked. Not guarded.

## Next recommended actions
1. For the 29 quests without a DPLN page, a link to another community site's quest page (needs an ADR and a hand check of the URL pattern).
2. The map's Shift / Ctrl + right click still takes the first option of a « OU » choice.
