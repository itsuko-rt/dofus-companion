---
type: bug
status: fixed
severity: medium
found: 2026-12-01
---
# Quest map crash on a hidden first load

## What happened
Opening a quest deep link (`/progression/quetes/27#quest:1317`) while the map had no size (a page loaded in a hidden or just-opened window) crashed the page: NaN in every SVG of the map (viewBox, background pattern, minimap), then React error 185 (« Maximum update depth exceeded »). Seen once in run 66; reproduced every time in run 67 by hiding the map section for the first 2 s. Without a `#quest:` in the address the page did not crash.

## Cause
`CenterOn` in `components/FlowCanvas.tsx` called `setCenter(…, { duration: 400 })` as soon as the hash was read. An animated move goes through d3's zoom interpolation, which divides by the viewport size: with a 0 × 0 pane that is 0 / 0, so the zoom became NaN. NaN never equals itself, so the minimap kept re-rendering until React gave up.

## Fix
`CenterOn` waits until the pane has a size (`useViewportStore`, width and height above 0) before centring, and centres when it gets one.

## Test that guards it
`e2e/ui.spec.ts`, « quest deep link opened while the map has no size (hidden pane) does not crash the map »: failed on the old build, passes after the fix.
