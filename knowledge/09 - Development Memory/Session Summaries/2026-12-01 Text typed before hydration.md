---
type: session
date: 2026-12-01
---
# 2026-12-01 Text typed before hydration

Twenty-fifth run of the atlas-dev agent, continuous mode ([[ADR-0012 atlas-dev runs continuously and decides alone]]). Branch `agent/continuous`. Pushed, not merged. Task: idea 1 of the previous run, check whether other fields lose text typed before hydration like the drop odds did ([[2026-12-01 Drop odds before hydration]], debt L9 in [[04 - TECHNICAL DEBT]]).

## What changed
- Confirmed on the encyclopaedia search: a Playwright probe that holds the page scripts, types « bouftou », then releases them showed the text in the box and no results.
- Fixed once: `components/useTypedBeforeHydration.ts` returns a ref; on mount it hands the field's text to state when it differs from what the server rendered (`defaultValue`), so an untouched field changes nothing.
- Used by the text fields rendered at load: encyclopaedia search (also the atelier and the companion search), equipment search, quest search, recipe search, archmonster search, the sign-in form (a password manager may fill it early), and `DropOdds` (its own effect replaced).
- New E2E « a search typed before the page is interactive still shows its results » holds the scripts so the typing is always before hydration.

## Decisions
- Not applied to fields mounted only after client state loads (character creation, companion pairing code, account deletion, password reset, the level field): they cannot receive text before hydration. Selects and number fields left alone.

## Files affected
- `components/useTypedBeforeHydration.ts` (new), `components/encyclopedia/EncyclopediaSearch.tsx`, `components/encyclopedia/DropOdds.tsx`, `components/encyclopedia/ArchmonsterChecklist.tsx`, `components/equipment/EquipmentView.tsx`, `components/quests/QuestTracker.tsx`, `components/professions/JobGuide.tsx`, `components/account/AccountView.tsx`.
- `tests/hydration.test.ts` (new), `e2e/ecosystem.spec.ts`, `knowledge/04 - TECHNICAL DEBT.md`, `docs/PROJECT_OVERVIEW.md`.

## Tests performed and results
- `npm run typecheck`: clean. `npm test`: 169/169 passed.
- `npx next build`: OK.
- New E2E, 10 repeats per project: 20/20 passed. The same probe against the old build failed.
- Full E2E on `next start` port 3100: 88 passed, 1 skipped, 0 failed.
- Not checked: the sign-in form with a real password manager.

## Next recommended actions
1. Name documents in « Consulter » lines (action 620) and add L7 indexes, in one re-import.
2. L8: real-data tests fail in CI when `data/` is missing.
