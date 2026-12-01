---
type: session
date: 2026-12-01
---
# 2026-12-01 Drop odds before hydration

Twenty-fourth run of the atlas-dev agent, continuous mode ([[ADR-0012 atlas-dev runs continuously and decides alone]]). Branch `agent/continuous`. Pushed, not merged. Task: debt L9, the flaky E2E « search → monster → drop » ([[04 - TECHNICAL DEBT]]).

## What changed
- First attempt (retry the fill until the result shows) still failed: 1 in 20 runs. The failure snapshot showed the inputs holding « 1 » and « 100 » while the result was computed from the preset 60 %.
- Cause: text typed before hydration stays in the DOM, but React 19 never puts it in state; typing the same value again fires no change. A player on a slow phone could hit it too.
- Fix: `components/encyclopedia/DropOdds.tsx` reads both inputs once on mount. The E2E keeps its plain fill and now checks exactly that case (comment in `e2e/ecosystem.spec.ts`).

## Decisions
- Fixed the component, not the test: the bug was real for players, and a retry could not work.
- Not extended to other controlled inputs: none is known to fail; noted in L9.

## Files affected
- `components/encyclopedia/DropOdds.tsx`, `e2e/ecosystem.spec.ts`, `knowledge/04 - TECHNICAL DEBT.md`, `docs/PROJECT_OVERVIEW.md`.

## Tests performed and results
- `npm run typecheck`: clean. `npm test`: 168/168 passed.
- `npx next build`: OK.
- The test alone, before the fix: 2 failures in 30 runs (desktop and mobile). After: 40/40 passed (20 repeats per project).
- Full E2E on `next start` port 3100: 86 passed, 1 skipped, 0 failed.

## Next recommended actions
1. Name documents in « Consulter » lines (action 620) and check action 621 (re-import).
2. L7: indexes on `monster.name` and `item.name` at import (same re-import).
3. L8: real-data tests fail in CI when `data/` is missing.
