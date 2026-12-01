---
type: session
date: 2026-12-01
---
# 2026-12-01 Stale build warning after import

## What changed
- `staleBuildNotice` in `src/load.ts`: when `.next/BUILD_ID` exists and is older than the game database, it returns a warning to run `npm run build` and restart `next start`. No production build, or a build newer than the database: nothing.
- `scripts/import.ts` prints it after its final report; the standalone `scripts/creatures-import.ts` and `scripts/professions-import.ts` print it after theirs.
- `README.md`: the re-import line says it.

## Why
Run 62's proposal (1), taken in run 63. The `force-static` routes (`/api/graph`, `/api/graph/compact`, `/api/zones`, `/api/achievements/objectives`) and the static quest pages are built once by `next build`; after an import an owner could keep serving the previous data without knowing it. The dynamic routes already revalidate ([[ADR-0017 Game-data answers are revalidated with an ETag]]).

Run 62's proposal (2), giving `/api/zones` and `/api/achievements/objectives` the `gameJson` ETag, was not done: they are `force-static` like `/api/graph` (no request at build time, served as files), so the ETag helper does not apply; the warning above covers their staleness.

## Files affected
`src/load.ts`, `scripts/import.ts`, `scripts/creatures-import.ts`, `scripts/professions-import.ts`, `tests/data-etag.test.ts`, `README.md`, `docs/PROJECT_OVERVIEW.md`, [[Session Summaries]].

## Tests performed and results
- `npm run typecheck`: passed. `npm test`: 207/207 passed (1 new: no build, newer build, older build).
- On the real files: before `next build` the notice fired (the database had been touched after the last build in run 62); after `next build` it returned nothing.
- The three scripts load (imported in Node); a full `npm run import` was not run (it rewrites `data/`).
- `npx next build`: passed. Full E2E against port 3100 (desktop and mobile): 106 passed, 1 skipped by design, 0 failed.

## Remaining issues
- The check uses modification times: copying a database with an old time onto a newer build would not warn.

## Next recommended actions
- None required for this item.
