---
type: session
date: 2026-12-01
---
# 2026-12-01 Checklists sync with the account

Tenth run of the atlas-dev agent, continuous mode ([[ADR-0012 atlas-dev runs continuously and decides alone]]). Branch `agent/continuous`. Pushed, not merged.

## What changed
- **Character model:** new optional field `checklists` (`archimonstres`, `avis-de-recherche`: monster ids), validated by `sanitizeCharacter` on the browser and the server: known keys only, integers 1 to 999,999,999, no duplicates, at most 2,000 per list, left out when empty. Helpers `toggleChecklist` and `mergeChecklist` in `src/character.ts`.
- **Checklist pages:** `useCaptured` (`components/encyclopedia/archmonster-store.ts`) now reads and writes the active character through `useCharacter`, so ticks sync with the account and go into the backup file. The count line says « enregistrés avec votre compte » when signed in, « enregistrés dans ce navigateur » otherwise.
- **Old ticks moved once:** `adoptBrowserChecklist` (`components/useCharacter.ts`) adds the ids kept under `atlas:<list>:<character id>` to the character and removes the old key only after reading back the saved character with every id in it.
- Decision recorded in [[ADR-0013 Checklists are stored on the character]].

## Why
Proposed by the last three runs: ticks stayed in one browser, so a player lost them on another device. ADR-0012 lets the agent take this decision.

## Files affected
- Changed: `src/character.ts`, `components/useCharacter.ts`, `components/encyclopedia/archmonster-store.ts`, `components/encyclopedia/ArchmonsterChecklist.tsx`, `tests/character.test.ts`, `e2e/account.spec.ts`.
- Docs: `docs/PROJECT_OVERVIEW.md`, [[00 - PROJECT DASHBOARD]], [[01 - PROJECT ROADMAP]], [[03 - DEVELOPMENT STATUS]], [[05 - DOCUMENTATION INDEX]], [[Database Schema]], [[Ecosystem Architecture]], [[Architecture Decision Records]], [[Session Summaries]].

## Tests performed and results
- `npm run typecheck`: clean.
- `npm test`: 148/148 passed. New: an old character keeps the same JSON; unknown lists, bad ids and duplicates are dropped; the 2,000 cap; toggle and merge; the JSON round trip.
- `npx next build`: no errors.
- E2E on `next start` port 3100, full suite after the last change: 75 passed, 1 skipped by design, 0 failed. New: the server strips bad checklist values from a `PUT`; an old browser key is moved onto the character and its key removed; a tick on the wanted-poster page reaches the account.
- Not checked: the browser pane was not opened; the move of old ticks while storage is full was not tested.

## Remaining issues
- Ticks made before this change with no character at all (default id `c0`) are not moved.
- An older build that loads a newer backup drops the ticks (ADR-0013, consequences).

## Next recommended actions
1. E2E test for the achievement reward link.
2. Items with only « other » sources in the quest drawer's « Où trouver ».
3. Show the archmonster and wanted-poster counts on the character page.
