---
type: session
date: 2026-12-01
---
# 2026-12-01 Archmonster checklist

Sixth run of the atlas-dev agent ([[ADR-0011 Autonomous agent pushes to its own branches]]). Branch `agent/2026-12-01-archmonster-checklist`, from `agent/2026-12-01-drop-monster-links`. Pushed, not merged.

## What changed
- **New page `/encyclopedie/archimonstres`:** every monster of the game race « Archimonstres » (306 in game version 3.7.14.18). Each card shows:
  - the level range, from `monster_grade`;
  - the zones, from `monster_subarea`, each linked to its zone sheet. 6 archmonsters have only unnamed zones and show « zone non renseignée »;
  - the quest step that asks for the soul: « L'éternelle moisson, étape N », linked to the quest. It is read from the objective « Rapporter 1 âme de … » with the existing `objectiveTargets` parser;
  - a « capturé » box, per character, saved in this browser.
- **Filters:** name or zone (accents ignored), level band (by minimum level), « Masquer les capturés ». A counter shows how many are captured.
- **`loadArchmonsters`** in `src/encyclopedia.ts`.
- **`components/encyclopedia/archmonster-store.ts`:** the ticks in localStorage (`atlas:archimonstres:<character id>`), built like the atelier store. Not synced to the account: the character's `done` list only accepts graph node ids, and widening it is a schema and security change.
- **Links to the page:** from `/encyclopedie`, from the sheet of every archmonster, and in the sitemap.
- The list's links do not prefetch: about 1,000 links on one page started hundreds of prefetches.

## Why
The roadmap lists « Archmonster and wanted-poster checklists » as planned, and the previous run proposed it after checking the data. The game files hold the race, the levels, the zones and the soul quest. They do **not** hold the ordinary monster an archmonster replaces, nor its spawn rate: the page says so instead of guessing.

## Files affected
- New: `app/encyclopedie/archimonstres/page.tsx`, `components/encyclopedia/ArchmonsterChecklist.tsx`, `components/encyclopedia/archmonster-store.ts`, this note.
- Changed: `src/encyclopedia.ts`, `app/encyclopedie/page.tsx`, `app/encyclopedie/monstre/[id]/page.tsx`, `app/sitemap.ts`, `tests/ecosystem.test.ts`, `e2e/ecosystem.spec.ts`.
- Docs: `docs/PROJECT_OVERVIEW.md`, [[00 - PROJECT DASHBOARD]], [[01 - PROJECT ROADMAP]], [[03 - DEVELOPMENT STATUS]], [[Ecosystem Architecture]], [[Session Summaries]].

## Tests performed and results
- `npm run typecheck`: clean.
- `npm test`: 143/143 passed. New real-data test: race, unique ids, zone names, Ratlbol l'Aigri asked by a step of « L'éternelle moisson » (quest 439), Bouftou Royal (a soul of the same quest, not an archmonster) left out.
- `npx next build`: no errors.
- E2E on `next start` port 3100, full suite after the prefetch change: 68 passed, 1 skipped by design, 0 failed (desktop and mobile). New test: filter, tick, hide captured, survives a reload, no horizontal overflow.
- Browser pane: the page renders 306 cards; a tick updates the counter to « 1 / 306 » and writes the localStorage key; unticked afterwards.

## Remaining issues
- The ticks stay in one browser; they are not synced to the account.
- Wanted posters (races « Avis de recherche… ») are not done.

## Next recommended actions
1. Wanted-poster checklist with the same page and store (races « Avis de recherche », « … de Frigost », « … alignés », « … des Dimensions »).
2. Sync the archmonster ticks to the account, once the owner accepts widening the character's stored ids.
3. On a quest step of « L'éternelle moisson », link each soul to the archmonster sheet.
