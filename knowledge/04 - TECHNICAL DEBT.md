---
type: debt
updated: 2026-12-01
---
# Technical debt

Known weaknesses in the code and the data, with where they live and what would fix them. Gathered on 2026-11-25 from:
- `docs/PR2_TECHNICAL_REVIEW.md`;
- `docs/SECURITY_AUDIT.md`;
- the `shortcut:` comments in the code;
- [[03 - DEVELOPMENT STATUS#Known limitations]].

Nothing here is new: each line points to its source. The "Fix" column comes from the source; it was not re-planned.

## Data foundation (PR #2 review, all unresolved)
| Id | Problem | Effect / fix |
|---|---|---|
| M2 | Quest objective targets are matched by name | Needs the `quest_objective` table with game ids |
| M3 | Dungeons and instances are missing from zones | Needs every subarea imported |
| M4 | Drop fields are not imported; there are duplicates | Data foundation work |
| M5 | Profession progress % | **Not verified in game** |
| M6 | What monster XP means | **Not verified in game.** The level page shows « valeur de base… » and never computes earned XP |
| M7 | ~~Static routes bake in a 503 when the data is missing at build time~~ **Fixed 2026-12-01** on `agent/continuous` (not merged): the five game-data `force-static` routes call `staticDataMissing()` (`src/load.ts`), which throws during `next build`, so a build without `data/` fails instead of shipping a 503 file | Done |
| M8 | Importer structure | Architectural work (review §7, §11) |

## Performance and code (PR #2 review, low priority, unresolved)
| Id | Problem | Where | Fix |
|---|---|---|---|
| L1 | ~~`itemSources()` reruns two full `GROUP BY` scans on every call~~ **Fixed 2026-12-01** on `agent/2026-12-01-item-sources-cache` (not merged): the scans took about 5.6 ms per call, now 0.1–0.2 ms after the first. Item search measured 35.7 → 31.2 ms (median, in process); the old « 270–320 ms » figure was not reproduced | `src/professions.ts`, `src/load.ts` | Build the maps once per database path |
| L2 | N+1 queries in `searchItems` (up to 120 rows) | `src/load.ts` | Fine at this scale; batch if the limit grows |
| L3 | ~~`loadClassExtras` loads the graph data twice~~ **Fixed 2026-12-01** on `agent/continuous` (not merged): the graph is built from the one `loadGraphData` result; a real-data test covers the class page quests and links | `src/load.ts` | Build the graph from one `loadGraphData` result |
| L4 | ~~`useWarmQuests` does not cancel its idle callback~~ **Fixed 2026-12-01** on `agent/2026-12-01-level-field-idle-cancel` (not merged) | `components/Nav.tsx` | `cancelIdleCallback` |
| L5 | ~~The level field cannot be emptied while typing~~ **Fixed 2026-12-01** on `agent/2026-12-01-level-field-idle-cancel` (level page), then every level field on `agent/2026-12-01-level-fields-typing` (not merged) | `components/LevelInput.tsx` | Keep the raw text, clamp on blur (`parseLevel` in `src/zones-shared.ts`) |
| L6 | Ankama game text (19 class summaries) is committed in Git | `src/breed-data.json` | Owner decision: accept, or generate at build time |
| L7 | No index on `monster.name` and `item.name` | import scripts | Disappears with M2; otherwise add indexes |
| L8 | ~~Real-data tests skip silently without `data/`~~ **Fixed 2026-12-01** on `agent/continuous` (not merged): the six real-data test files share `dataSkip()` (`tests/game-data.ts`). Without `data/` they still skip, so a fresh clone runs `npm test`; with `CI` or `REQUIRE_GAME_DATA` set, a missing database fails the run. No CI workflow runs the tests yet: a future one gets this for free | `tests/game-data.ts` | Done |
| L9 | ~~E2E « search → monster → drop » flaky at the drop-odds result~~ **Fixed 2026-12-01** on `agent/continuous` (not merged). Cause found from the failure snapshot: text typed before hydration stays in the inputs but React 19 never puts it in state, so the result kept the preset rate (a real bug for players on slow phones, not only the test). `DropOdds` now reads both inputs once on mount. Before: 2 failures in 30 runs; after: 40/40. Same day, the pattern was confirmed on the encyclopaedia search (typed text shown, no results) and fixed once in a shared hook, `useTypedBeforeHydration`, now used by the search boxes rendered at load (encyclopaedia, equipment, quests, recipes, archmonsters), the sign-in form (password managers) and `DropOdds` | `components/useTypedBeforeHydration.ts` | Read the DOM value on mount when it differs from the server render |

## Security (accepted or open, from `docs/SECURITY_AUDIT.md`)
| Id | Problem | State |
|---|---|---|
| F5 | Password reset cannot work in production: no e-mail provider | Open, launch blocker |
| F6 | Without `TRUSTED_IP_HEADER`, failed logins are counted per e-mail only, so a victim's login can be locked | Configuration at deploy |
| F7 | Account enumeration through registration | Open, solved with e-mail verification |
| F8 | No e-mail verification | Open, needs F5 |
| F9 | CSP allows `'unsafe-inline'` scripts | Accepted; revisit with nonces |
| F10 | 30-day sessions, no idle timeout, no "log out other devices" | Accepted; planned |
| F11 | No global storage quota (20 characters × 2 MB per account) | Accepted; monitor |
| F12 | Session cookie without the `__Host-` prefix | Optional hardening |

## Shortcuts marked in the code
| Where | Limit |
|---|---|
| `src/effects.ts` | The zero-plural marker is dropped; only the « Dommage(s) / Résistance(s) » wording is affected |
| `src/graph.ts` | AND-alternatives inside an OR are flattened, for drawing only |
| `src/stats.ts` | Mount stats are skipped: they are not in the item data |
| `scripts/import.ts` | A dungeon's minimum level is not a hard condition until its in-game meaning is confirmed |

## Product limits that are debt
- **Scanner:**
  - never measured on real DOFUS screens;
  - names that start with numbers cannot be matched;
  - the OCR model loads from jsDelivr.
  
  See [[Character Sync OCR]].
- **Same-name quests:** only pairs that exclude each other (526/527 in 3.7.14.18) are told apart by their start NPC (`nodeName`, `src/graph.ts`). « Joyeux Nowel » (side content) and « Dévotion à Sadida » 772/775 (class-exclusive) keep one name ([[2026-12-01 Twin quests told apart]]).
- **Quest conditions:** 621 of 1,984 quests have conditions the engine cannot fully interpret ([[Quests]]). After each patch, `node scripts/profile-codes.ts` shows which codes are still unknown.
- **Character backup:** importing a file can leave more than 20 characters in the browser; the account accepts 20 (`MAX_CHARACTERS`, now in `src/character.ts`), so the extra ones fail to sync and the sync shows an error. Since 2026-12-01 (`agent/continuous`, not merged) the import message warns when the total passes 20 and says how many are in excess; the import itself is not refused (a guest has no limit).
- **Scan history:** ~~only the last 8 entries are shown~~ **Fixed 2026-12-01** on `agent/continuous` (not merged): the card lists all of them (up to 200, `MAX_HISTORY`) on request (`components/scan/ScanView.tsx`). Entries older than the last 200 are still dropped by design.
- **Documentation:** see [[03 - DEVELOPMENT STATUS#Missing documentation]].
