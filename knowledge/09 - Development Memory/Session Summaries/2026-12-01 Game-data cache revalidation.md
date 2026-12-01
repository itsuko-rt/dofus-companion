---
type: session
date: 2026-12-01
---
# 2026-12-01 Game-data cache revalidation

## What changed
- The dynamic game-data routes (`/api/quests/:id`, `/api/achievements`, `/api/achievements/search`, `/api/encyclopedie/search`, `/api/atelier`, `/api/items/search`, `/api/professions/:slug`, `/api/compagnon`) answer through `gameJson` in `src/load.ts`: `Cache-Control: public, no-cache` and an ETag from `dataEtag` (game database file name, modification time, size, server start time). A matching `If-None-Match` (also `W/` or in a list) gets a 304 with no body, and the body is not built.
- Before: `max-age=3600`, so after a re-import a browser could show a quest sheet's old DPLN guide links for an hour.
- The achievement page's hand-bumped `v=2` URL suffix is gone: the server start time in the tag covers a payload change.
- `/api/graph` and `/api/graph/compact` unchanged (`force-static`, built once per `next build`, `s-maxage` only, no browser max-age).
- Decision: [[ADR-0017 Game-data answers are revalidated with an ETag]]; route table: [[API Documentation]].

## Why
Run 61's proposal, chosen by the owner's session: a player issue after an import (stale guide links).

## Files affected
`src/load.ts`, the eight route files under `app/api/`, `components/progression/AchievementsView.tsx`, `tests/data-etag.test.ts` (new), `e2e/ecosystem.spec.ts`, `docs/SECURITY_AUDIT.md`, `docs/PROJECT_OVERVIEW.md`, vault notes above and dashboards.

## Tests performed and results
- `npm run typecheck`: passed. `npm test`: 206/206 passed (2 new: the tag changes with mtime, size and restart; 200 → 304 → 200 after the file changes, no body built on a 304).
- `npx next build`: passed.
- Scripted check on `next start` port 3100: `/api/quests/18` gave an ETag; the same `If-None-Match` got 304 with 0 bytes; after setting the database file's modification time to now (content unchanged, as a re-import does), the old tag got 200 with a new ETag.
- Full E2E against port 3100 (desktop and mobile): 106 passed, 1 skipped by design, 0 failed (new test: 304 for the current tag, full answer for another one).

## Remaining issues
- An unchanged answer now costs one small request (304) instead of none during the hour.
- After a re-import, the static graph and pages still need `next build`, as before.

## Next recommended actions
- None required for this item.
