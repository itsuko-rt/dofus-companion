---
type: session
date: 2026-12-01
---
# 2026-12-01 Wanted-poster checklist

Seventh run of the atlas-dev agent ([[ADR-0011 Autonomous agent pushes to its own branches]]). Branch `agent/2026-12-01-wanted-poster-checklist`, from `agent/2026-12-01-archmonster-checklist`. Pushed, not merged.

## What changed
- **New page `/encyclopedie/avis-de-recherche`:** every monster of the game races « Avis de recherche », « … alignés », « … de Frigost », « … de Sufokia » and « … des Dimensions » (96 in game version 3.7.14.18). Each card shows the level range (`monster_grade`), the zones (`monster_subarea`, linked; 19 targets have no named zone and show « zone non renseignée »), the « On recherche … » quest when its name matches, and a « vaincu » box per character.
- **Quest match:** `wantedKey` in `src/encyclopedia.ts` drops « On recherche », the article (le, la, les, l') and a trailing dot, ignoring accents and case. 80 of the 96 targets get a quest. Left without one, because no quest name matches: the Guman pair (one quest « On recherche les Guman » for two targets), most Frigost targets, the Dimensions bosses Chi, Fou, Mi and a few others.
- **`loadWanted`** in `src/encyclopedia.ts`; the zone query is now shared with `loadArchmonsters` (`MONSTER_ZONES`).
- **One component for both lists:** `ArchmonsterChecklist` takes the list name, the verb (« capturé » or « vaincu »), the placeholder and the quest label. It shows a « Série » filter when the list has several races, only the level bands that hold a monster, and a « 201 et plus » band (Dimensions targets are level 1,040 to 1,600 in the files). Search also matches the series name.
- **Store:** `useCaptured(list, characterId)`; keys `atlas:archimonstres:<id>` (unchanged, existing ticks kept) and `atlas:avis-de-recherche:<id>`.
- **Links to the page:** from `/encyclopedie`, from the sheet of every wanted target, and in the sitemap.

## Why
The roadmap lists « Archmonster and wanted-poster checklists »; the previous run built the first half and proposed this one. The game data identifies the targets by race (checked before building: 96 monsters, all with levels), and quest names give the bounty quest. Nothing is guessed: no match means no quest shown.

## Files affected
- New: `app/encyclopedie/avis-de-recherche/page.tsx`, this note.
- Changed: `src/encyclopedia.ts`, `components/encyclopedia/ArchmonsterChecklist.tsx`, `components/encyclopedia/archmonster-store.ts`, `app/encyclopedie/page.tsx`, `app/encyclopedie/monstre/[id]/page.tsx`, `app/sitemap.ts`, `tests/ecosystem.test.ts`, `e2e/ecosystem.spec.ts`.
- Docs: `docs/PROJECT_OVERVIEW.md`, [[00 - PROJECT DASHBOARD]], [[01 - PROJECT ROADMAP]], [[03 - DEVELOPMENT STATUS]], [[Ecosystem Architecture]], [[Session Summaries]].

## Tests performed and results
- `npm run typecheck`: clean.
- `npm test`: 145/145 passed. New: `wantedKey` cases (article, accents, trailing dot, the Guman pair left apart); real data: series, unique ids, Qil Bil → « On recherche Qil Bil » (quest 32), Docteur Eggob → « On recherche le Docteur Eggob », an archmonster left out.
- `npx next build`: no errors.
- E2E on `next start` port 3100: 70 passed, 1 skipped by design, 0 failed (desktop and mobile). New test: series filter, quest link, tick, archmonster count stays at 0, tick kept after navigation, no horizontal overflow.
- Browser pane: the page renders 96 cards with the filters; no console errors.

## Remaining issues
- Ticks stay in one browser, as for the archmonsters.
- 16 targets have no quest link (no matching quest name). A step-objective match could find some, but short names (Chi, Fou, Mi) would give false matches.

## Next recommended actions
1. On a quest step of « L'éternelle moisson », link each soul to its archmonster sheet.
2. Sync both checklists to the account, once the owner accepts widening the character's stored ids.
