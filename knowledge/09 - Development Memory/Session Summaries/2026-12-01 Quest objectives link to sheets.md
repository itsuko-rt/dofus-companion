---
type: session
date: 2026-12-01
---
# 2026-12-01 Quest objectives link to sheets

Eighth run of the atlas-dev agent ([[ADR-0011 Autonomous agent pushes to its own branches]]). Branch `agent/2026-12-01-quest-target-links`, from `agent/2026-12-01-wanted-poster-checklist`. Pushed, not merged.

## What changed
- **Quest drawer, « Étapes et objectifs »:** the monster or item an objective names is a link to its encyclopaedia sheet, inside the sentence (« Rapporter 1 âme de [Meulou] à Assistante d'Otomaï. »). This covers the 337 souls of « L'éternelle moisson » (quest 439: 286 archmonsters plus dungeon bosses) and every other templated objective (kill, bring back, show, use, craft).
- **Quest drawer, « Où trouver »:** the names are links too. Monsters without a named zone (dungeon bosses such as Bouftou Royal) were left out before; they are now listed as « zone non renseignée ».
- **Duplicate names:** a monster name shared with its « (Expéditions) » copy links the regular monster (Bouftou Royal → 147, not 7835). 66 objective monster names are shared; the rule is « not Expéditions first, then lowest id ».
- **Wanted posters:** each card shows its series (the game race) under the name when the list has several series.
- `loadQuestDetails` (`src/load.ts`): `targets.monsters[]` and `targets.items[]` gain `href`. Items already needed an id; monsters get one by name.

## Why
Proposed by the previous run: from the archmonster checklist a player opens « L'éternelle moisson », and the drawer listed the souls as plain text. Every name now leads to the sheet with levels, zones and drops. Only game data is used; a name with no monster stays plain text.

## Files affected
- Changed: `src/load.ts`, `components/quests/QuestDrawer.tsx`, `components/encyclopedia/ArchmonsterChecklist.tsx`, `tests/data.test.ts`, `e2e/ui.spec.ts`.
- Docs: `docs/PROJECT_OVERVIEW.md`, [[03 - DEVELOPMENT STATUS]], [[Quests]], [[Session Summaries]].

## Tests performed and results
- `npm run typecheck`: clean.
- `npm test`: 146/146 passed. Changed: quest 64 targets carry monster and item sheet links. New: quest 439, Bouftou Royal links to monster 147 (not its Expéditions copy), Meulou keeps its zones, more than 300 monsters listed.
- `npx next build`: no errors.
- E2E on `next start` port 3100: 70 passed, 1 skipped, 2 failed on the first run (my new test's locator matched two sections); after fixing the locator the new test passed on desktop and mobile. Total 72 passed, 1 skipped by design. The full suite was not re-run after that locator-only change.
- Browser pane: wanted-poster cards show the series; the « L'éternelle moisson » drawer shows linked souls; no console errors.

## Remaining issues
- The objective link uses the first occurrence of the name in the sentence; a giver NPC whose name contains the target's name would put the link on the wrong word (none seen).
- Items whose only source is « other » with no drops are still not in « Où trouver », so they are not linked in the objective either.
- Checklists still stay in one browser (not synced to the account; owner decision).

## Next recommended actions
1. Link quest reward items in the drawer to their item sheets (the ids are already in the rewards).
2. Sync the checklists to the account, once the owner accepts widening the character's stored ids.
