---
type: adr
status: accepted
date: 2026-12-01
---
# ADR-0017 Game-data answers are revalidated with an ETag

Decided by the `atlas-dev` agent under [[ADR-0012 atlas-dev runs continuously and decides alone]].

## Context
The dynamic game-data routes (`/api/quests/:id`, `/api/achievements`, `/api/achievements/search`, `/api/encyclopedie/search`, `/api/atelier`, `/api/items/search`, `/api/professions/:slug`, `/api/compagnon`) answered with `Cache-Control: public, max-age=3600`. They read the newest `data/game-*.sqlite` on each request, so a re-import (new DPLN guide links, for example) reached the server at once, but a browser that had opened the same quest sheet in the last hour kept showing the old answer. A re-import of the same game version keeps the same file name, so the game version alone cannot tell the answers apart. The achievement page worked around a payload change with a hand-bumped `v=2` in its URLs.

## Decision
- `gameJson(req, db, body)` in `src/load.ts` answers these routes with `Cache-Control: public, no-cache` and `ETag: "<file name>-<mtime>-<size>-<server start>"` (`dataEtag`). When the request's `If-None-Match` holds that tag (also as `W/` or in a list), it answers 304 with no body and does not build one.
- The server start time is part of the tag, so a deployment with a new payload shape is never answered with a 304; the achievement page's `v=2` is removed.
- `/api/graph` and `/api/graph/compact` stay `force-static` (built once per `next build`, no browser max-age): unchanged, and consistent with the static pages, which also need a rebuild after a re-import.

## Alternatives considered
- **A data version in the URL with a long max-age:** no request at all between imports, but the browser learns the version from the static graph, which is only rebuilt by `next build`; after a re-import without a rebuild, old versioned answers would stay fresh in the browser. Rejected as not always correct.
- **A shorter max-age:** still stale for that long, still a full download after it.

## Consequences
- An unchanged answer costs one small request and a 304 (no query, no body) instead of none; a changed one shows at once.
- A server restart makes every browser download each answer once more.
- Several server instances would each have their own start time: extra 200s, never a stale answer.
