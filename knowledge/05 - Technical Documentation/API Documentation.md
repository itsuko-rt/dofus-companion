---
type: technical
---
# API documentation

*All routes are in `app/api/`. Verified 2026-11-20.*

## Public, read-only game data
| Route | Input | Cache |
|---|---|---|
| `GET /api/graph` | — (nodes, categories, `dofusQuests`, and since 2026-12-01 `guidedQuests`: quest ids with a tutorial of their own, about 20 KB of the 871 KB) | static (built once) |
| `GET /api/graph/compact` | — (the same data for the browser: nodes as rows per kind, ids rebuilt from kind and refId, `src/graph-wire.ts`; 103 KB gzip instead of 135 KB) | static (built once) |
| `GET /api/quests/:id` | numeric id | `no-cache` + ETag (see below) |
| `GET /api/achievements?categories=1,2` | positive integers, at most 200 | `no-cache` + ETag (see below) |
| `GET /api/achievements?ids=10,11` | positive integers, at most 100; rows returned in the order given (recommendations, deep links) | `no-cache` + ETag (see below) |
| `GET /api/achievements/search?q=` | text, trimmed to 80 characters, at least 2; accent-insensitive; matches name, dungeon, objective text, category, description; at most 40 results, each with what matched and the full row | `no-cache` + ETag (see below) |
| `GET /api/achievements/objectives` | — | static |
| `GET /api/encyclopedie/search?q=&kind=` | text trimmed to 80 characters, at least 2; `kind` one of item, monster, dungeon, zone, set (400 otherwise); at most 30 results | `no-cache` + ETag (see below) |
| `GET /api/atelier?lines=id:qty,…&sub=1` | at most 100 lines, quantities 1–100,000, malformed parts ignored; resources and intermediate crafts from the game recipes | `no-cache` + ETag (see below) |
| `GET /api/compagnon/titres` | — ; `{ version, names }`: quest and achievement category, area and subarea names, for the Windows companion's evidence rules | static (built once) |
| `GET /api/compagnon[?guide=<slug>]` | slug `[a-z0-9-]{1,80}` (400 otherwise, 404 unknown); guide list or one guide's steps | `no-cache` + ETag (see below) |

Achievement rows (since 2026-11-21): each objective may carry `place` (`kind` monster, zone or dungeon; `level` range; `zones`), from an exact name match in the game's monster, zone and dungeon tables; `dofus` is a list of `{ name, slug }` (slug of `/guides/dofus/<slug>`). (The page added `v=2` to these URLs until 2026-12-01; the ETag below now covers a payload change.)
| `GET /api/items/search?q=&type=&min=&max=` | text (60 characters), integers | `no-cache` + ETag (see below) |
| `GET /api/professions/:slug` | `[a-z-]{2,40}` | `no-cache` + ETag (see below) |
| `GET /api/builds?breed=9` | class from an allow-list | upstream cached 1 h (see [[Integrations]]) |

Game-data cache (since 2026-12-01, [[ADR-0017 Game-data answers are revalidated with an ETag]]): the dynamic routes above answer through `gameJson` in `src/load.ts` with `Cache-Control: public, no-cache` and an ETag made of the game database's file name, modification time and size and the server's start time. The browser keeps each answer and asks again every time: a bodiless 304 while nothing changed, the new answer right after a re-import or a restart (before, `max-age=3600` could show old DPLN guide links for an hour). `/api/graph` and `/api/graph/compact` are unchanged: built once per `next build`, so a re-import needs a rebuild for them and for the static pages, as before.

## Accounts (`/api/auth/:action`)
Every POST requires a same-origin request. Bodies are JSON, at most 16 KB.

| Action | Effect |
|---|---|
| `POST register` | Creates an account and starts a session (throttled: 10/h per IP) |
| `POST login` | Starts a session (throttled) |
| `POST logout` | Deletes the session |
| `POST forgot` | Always the same answer; sends a reset link (**no e-mail provider yet**) |
| `POST reset` | New password; ends all sessions |
| `POST delete` | Deletes the account; requires the password |
| `GET me` | Current user, or null |

Busy server (too many password hashes queued): `503` with `Retry-After`.

## Characters
| Route | Auth | Notes |
|---|---|---|
| `GET /api/characters` | session | The user's own characters only |
| `PUT /api/characters/:id` | session, same origin | Body at most 2 MB, validated by `sanitizeCharacter`; at most 20 characters; `409` if the stored copy is newer |
| `DELETE /api/characters/:id` | session, same origin | Scoped to the user |

Responses of auth and character routes are `no-store`. Details and test evidence: [[Security Audit]].

## Windows companion local API (`companion/api.mjs`, since 2026-11-25)
This is served by the companion on the player's PC, not by the site: `http://127.0.0.1:47120`. The site calls it from the browser, once paired ([[Game Companion Design]]).

| Method and path | Body / query | Answer |
|---|---|---|
| `GET /v1/status` | — | `{ app, version, mode, stopped, dofus, active: { characterKey, className, breedId, gameVersion } or null, list, lastEventId }` |
| `GET /v1/events` | `?after=<eventId>` | `{ events: [...] }`, oldest first, at most 200. Event ids sort by time |
| `POST /v1/ack` | `{ acks: [{ eventId, status }] }`, status `applied` / `pending` / `rejected` / `ignored`, at most 500 | `{ ok: true }`. Kept in the companion's log |
| `POST /v1/control` | `{ mode? , stop? }` | the new status |

Every request needs:
- `Authorization: Bearer <64 hex>`, the pairing code shown by the companion;
- a `Host` of `127.0.0.1:47120` or `localhost:47120` (DNS rebinding);
- an `Origin`, when present, from the allow-list: `http://127.0.0.1:3101`, `http://localhost:3101`, `http://localhost:3000`, `http://127.0.0.1:3000`, and the companion's `atlasUrl`.

Bodies are JSON, 64 KB at most. Error codes:

| Code | Meaning |
|---|---|
| 400 | Invalid body or query |
| 401 | Missing or wrong token |
| 403 | Origin not in the allow-list |
| 413 | Body over 64 KB |
| 415 | Not JSON |
| 421 | Wrong `Host` |

CORS answers carry `Access-Control-Allow-Private-Network: true` for Chrome's local-network rules.
