---
type: session
date: 2026-12-01
---
# 2026-12-01 Encyclopaedia sitemaps

Twelfth run of the atlas-dev agent, continuous mode ([[ADR-0012 atlas-dev runs continuously and decides alone]]). Branch `agent/continuous`. Pushed, not merged.

## What changed
- **Sitemaps for the encyclopaedia sheets:** `/encyclopedie/sitemap/objets.xml` (21,622 items), `…/monstres.xml` (5,135 monsters), `…/panoplies.xml` (941 sets). Each lists every named sheet once, under the 50,000-URL limit. Built at `next build` with `generateSitemaps` (`app/encyclopedie/sitemap.ts`).
- **robots.txt** lists the three new sitemaps after `/sitemap.xml`. Dungeons and zones stay in the main sitemap.
- **Roadmap correction:** « Backup and export of a character to a file » was marked planned, but it exists since 2026-11-19 (« Sauvegarde » on the Personnages page). Now marked built, with no automated test.

## Decision
No sitemap index file: robots.txt may list several sitemaps, and Next.js does not generate an index for `generateSitemaps`. One sitemap per kind keeps the URLs readable. Not an ADR: it is reversible and has no effect on stored data.

## Files affected
- New: `app/encyclopedie/sitemap.ts`.
- Changed: `src/encyclopedia.ts` (`sheetHrefs`), `src/encyclopedia-shared.ts` (`ENCY_SITEMAPS`), `app/robots.ts`, `app/sitemap.ts` (comment), `tests/ecosystem.test.ts`, `e2e/ui.spec.ts`.
- Docs: `docs/PROJECT_OVERVIEW.md`, [[01 - PROJECT ROADMAP]], [[03 - DEVELOPMENT STATUS]], [[Ecosystem Architecture]], [[Session Summaries]].

## Tests performed and results
- `npm run typecheck`: clean.
- `npm test`: 150/150 passed. New: each sitemap kind has as many URLs as named rows in the game database, no duplicate, well-formed sheet paths.
- `npx next build`: no errors; the three sitemaps are prerendered.
- E2E on `next start` port 3100, full suite after the last change: 77 passed, 1 skipped by design. New: robots.txt lists the three sitemaps, each is XML with more than the expected minimum of URLs, and five sheets per kind (first, last, three between) load with one h1 and no script error.
- Not checked: the sitemaps were not submitted to a search engine (needs hosting); not every one of the 27,700 sheets was loaded.

## Remaining issues
- `lastModified` is the build time for every URL, as in the main sitemap.
- The backup export and import have no automated test.

## Next recommended actions
1. A unit test for `importBackup` (merge, replace, invalid file) and an E2E round trip.
2. Debt L3: `loadClassExtras` loads the graph twice.
3. Encyclopaedia filters: browse every item (not only equipment) by type and level.
