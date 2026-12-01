---
type: architecture
updated: 2026-11-25
---
# Architecture

*Verified against the code on 2026-11-20. Pages table rechecked on 2026-11-25 (33 routes). Overview of all technical notes: [[02 - PROJECT ARCHITECTURE]].*

```mermaid
flowchart LR
  subgraph Import["npm run import (offline)"]
    DS[dofus-sqlite release JSON] --> IMP[scripts/import.ts]
    DD[dofusdude items.json] --> IMP
    DPLN[DPLN sitemap.xml] --> IMP
    IMP --> GDB[(data/game-version.sqlite)]
  end
  GDB --> LOAD[src/load.ts, src/professions.ts]
  LOAD --> PAGES[Static pages and guides]
  LOAD --> API[Read-only game API routes]
  FASH[Fashionista API] --> BUILDS[/api/builds, cached 1h/]
  BROWSER[Browser: localStorage progress, OCR worker] --> AUTH[/api/auth, /api/characters/]
  AUTH --> ADB[(data/app.sqlite)]
```

## Layers
| Layer | Where | Notes |
|---|---|---|
| Game data import | `scripts/import.ts`, `scripts/professions-import.ts` | Builds one SQLite file per game version and writes `data/report-<version>.json` |
| Pure engine | `src/criteria.ts`, `src/codes.ts`, `src/graph.ts`, `src/views.ts`, `src/layout.ts`, `src/regions.ts`, `src/effects.ts`, `src/spells.ts`, `src/stats.ts`, `src/recognize.ts`, `src/character.ts` | Tested with `node:test`; shared by server and browser |
| Data access | `src/load.ts`, `src/professions.ts` | Read-only, parameterised SQL |
| Accounts | `src/server/auth.ts`, `src/server/appdb.ts` | See [[Authentication]] |
| Routes | `app/` (App Router) | Mostly static pages; dynamic: `/api/auth`, `/api/characters`, `/api/builds` |
| UI | `components/` (per section) and `components/ui.tsx` (shared) | See [[Components]] |

## Installed versions (from `node_modules`, 2026-11-20)
next 16.4.6 · react 19.3.1 · typescript 7.0.2 · tailwindcss 4.3.5 · @xyflow/react 13.0.2 · tesseract.js 6.0.1 · Node 26.13.1 on the dev PC.

## Pages (`app/**/page.tsx`)
| Section | Routes |
|---|---|
| Home, about, legal | `/`, `/a-propos`, `/mentions-legales`, `/confidentialite` |
| Progression | `/progression/quetes`, `/progression/quetes/[region]`, `/progression/succes`, `/progression/dofus`, `/progression/niveau`, `/progression/scan` |
| Encyclopaedia (2026-11-21) | `/encyclopedie`, `/encyclopedie/monstre/[id]`, `/encyclopedie/objet/[id]`, `/encyclopedie/donjon/[id]`, `/encyclopedie/zone/[id]`, `/encyclopedie/panoplie/[id]` |
| Companion (2026-11-21) | `/compagnon` |
| Character | `/personnage`, `/personnage/sorts`, `/personnage/sorts/[id]` |
| Builds, equipment | `/builds`, `/equipement` |
| Professions | `/metiers`, `/metiers/[slug]`, `/metiers/atelier` |
| Maps | `/carte` (external links only) |
| Guides | `/guides`, `/guides/quetes`, `/guides/quetes/[region]`, `/guides/dofus`, `/guides/dofus/[slug]` |
| Account | `/compte`, `/compte/reinitialiser` |

API routes: [[API Documentation]].

## How quest prerequisites work
1. **Conditions:** each quest has a `startCriterion` expression in the game files, such as `PL>129&(Qf=272|Qf=273)&Qa!496`.
2. **Parsing:** `src/criteria.ts` turns it into a boolean tree, and `src/graph.ts` compiles that into nodes and edges:
   - `Qf=X` becomes a `requires` edge;
   - `(A|B)` becomes an OR gate;
   - `Qa!X` becomes an `excludes` edge;
   - `PL>N` becomes a level condition.
3. **Unknown codes** become "not interpreted" conditions, which never block silently. Their meaning and sources are listed in `src/codes.ts`.
4. **Status** is a pure function of progress and level: done, available, locked (listing what is missing) or excluded.

Current counts are in [[Quests]].

## Quest page first load (measured 2026-12-01)
The quest pages are static HTML; the map needs the static `/api/graph` (871 KB decoded, 135 KB gzip) and 12 JS files (287 KB transferred, 880 KB decoded). Measured with Playwright (Edge, cold cache, medians of 3) on `next start` port 3100, `/progression/quetes` and `/progression/quetes/astrub`:

| Profile | First paint | « Chargement des quêtes… » replaced by the map | `/api/graph` (start → end) | Main-thread script / all tasks |
|---|---|---|---|---|
| Unthrottled, before | 152 / 104 ms | 361 / 331 ms | 185 → 224 ms | 166 / 336 ms |
| Unthrottled, with preload | 128 / 100 ms | 342 / 310 ms | 20 → 63 ms | 163 / 323 ms |
| Fast 3G + 4x CPU, before | 1,732 / 1,724 ms | 6,289 / 6,402 ms | 4,146 → 5,549 ms | 1,436 / 2,849 ms |
| Fast 3G + 4x CPU, with preload | 1,712 / 1,732 ms | 5,378 / 5,483 ms | 628 → 3,646 ms | 1,405 / 2,649 ms |

The graph download used to start only after hydration. `useGame` now renders `<link rel="preload" href="/api/graph" as="fetch" crossorigin>` into the static HTML, so it starts with the JS (one request, reused by `fetchGraph`, no console warning). What remains on the throttled profile is shared bandwidth (422 KB in all) and about 1.4 s of script at 4x CPU. A per-region payload is the next lever if this matters ([[2026-12-01 Quest page first load]]).

**Region list in the static HTML (2026-12-01, run 38).** The server pages pass `loadRegionOutline` (`src/load.ts`, memoised per build; `regionOutline` in `src/regions.ts`) to `QuestTracker`: region names, groups, level ranges and readable slugs, without counts (they need the character). While the graph downloads, the tracker renders that list as working links next to « Chargement des quêtes… » (on phones, behind the « Régions » button). Same method, medians of 3, hub / Astrub:

| Profile | Region list in the DOM, before → after | Map shown, before → after | HTML transferred |
|---|---|---|---|
| Unthrottled | 299 / 299 → 120 / 110 ms | 320 / 316 → 328 / 325 ms | 6.2 → 9.0 KB |
| Fast 3G + 4x CPU | 5,328 / 5,461 → 717 / 712 ms | 5,494 / 5,608 → 5,369 / 5,407 ms | 6.2 → 9.0 KB |

The list is in the DOM at 0.7 s and painted with the rest of the page at first paint (about 1.8 s throttled, unchanged). The map's time is unchanged within noise. A per-region graph would not shrink much as built: the region list's counts and the header's totals need every quest's status, hence the whole graph ([[2026-12-01 Quest region list before the graph]]).

**Compact graph download (2026-12-01, run 39).** The browser downloads `/api/graph/compact` (`packGraph` / `unpackGraph` in `src/graph-wire.ts`: rows per node kind, ids rebuilt from kind and refId) and unpacks it to the same `GraphData`; `/api/graph` stays plain for the companion and scripts. 134.8 → 103.4 KB gzip, 871 → 396 KB decoded; the download ends 0.3 s sooner on Fast 3G + 4x CPU, but the map's time is unchanged within noise. A CPU profile at 4x shows why: after the graph arrives, our code (unpack, `new Graph` ~110 ms, statuses, layout, `FlowCanvas`) takes about 0.3 s; hydration and module evaluation about 1.2 s; and the map waits for the flow-graph chunk (104 KB gzip), the last file to arrive (4.5 s) on `next start`. Building the graph as soon as it arrives, before that chunk, made the map 0.1 s slower and was dropped ([[2026-12-01 Compact quest graph download]]).

## Where state lives
- **No account:** everything in the browser (`localStorage` key `dofus-companion:characters:v2`).
- **With an account:** characters are synced to `data/app.sqlite` through `/api/characters`. A newer copy from another device wins (409).

## Planned versus built
The original plan (`docs/RAPPORT_ARCHITECTURE.md`) proposed Kysely, better-sqlite3, PostgreSQL, Vitest and elkjs. The built system uses:
- `node:sqlite` only ([[ADR-0002 SQLite for game and account data]]);
- `node:test`;
- `@xyflow/react` with `dagre`.

Related: [[Database Schema]] · [[Data Pipeline]] · [[API Documentation]].
