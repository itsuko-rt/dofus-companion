---
type: session
date: 2026-12-02
---
# 2026-12-02 Job levels and shorter title bands

## What changed
Items 5 and 3 of the « Next » list in [[GUI Audit and Plan]] ([[ADR-0018 GUI direction - keep the pages, fix the frame]]), one commit each.
- `components/professions/ProfessionsIndex.tsx` (item 5): below 640 px a job row shows a small « niv. 45 » badge on the right when the active character has a level for that job (`character.jobs[id]`, the level the player declared on the profession page or synced). The level column with its progress bar already existed but was hidden below 640 px. A job without a level shows nothing on a phone; from 640 px the column is unchanged (« niv. 45 / 200 », « niveau non renseigné »).
- `app/metiers/page.tsx`, `components/builds/BuildsView.tsx` (item 3): the title-band descriptions are shorter, at every width. Métiers: « Ressources par niveau, lieux de récolte et recettes, d’après les données du jeu. » Builds: « Des builds partagés sur Dofus Fashionista, classés pour votre personnage, stats recalculées avec les données du jeu. » (the Fashionista link stays).
- `e2e/professions.spec.ts`: the profession-level test also opens `/metiers` at 375 px and checks « niv. 45 » on Bûcheron and no « niv. » on Mineur. `e2e/ui.spec.ts`: the first-visit test now looks for « Des builds partagés sur Dofus Fashionista » (selector changed on purpose with the text).

## Why
A player on a phone could not see their own job levels in the list. The band descriptions took four lines at 375 px, pushing the content down.

## Decisions
- Shorten the text rather than move it under the band: nothing is hidden at any width and no markup is duplicated. No ADR: it applies ADR-0018.
- Unknown level on a phone shows nothing rather than « niveau non renseigné », to keep the row short; the level is never guessed.

## Files affected
- `components/professions/ProfessionsIndex.tsx`, `app/metiers/page.tsx`, `components/builds/BuildsView.tsx`, `e2e/professions.spec.ts`, `e2e/ui.spec.ts`.
- `docs/PROJECT_OVERVIEW.md`, [[GUI Audit and Plan]], `01`, `03`, session index, this note.

## Tests performed and results
- `npm run typecheck`: clean. `npm test`: 210/210 passed.
- `NEXT_DIST_DIR=.next-test npx next build`: OK.
- E2E on 3100 (`.next-test`): `e2e/professions.spec.ts` and `e2e/ui.spec.ts`, desktop and mobile: 79 passed, 3 skipped by design, 0 failed (5.4 min). Other specs not run.
- Browser pane on 3100: at 375 px Métiers shows « niv. 45 » (Bûcheron) and « niv. 120 » (Mineur), Alchimiste nothing; its band description takes two lines; the Builds band takes three lines (band 214 px, trail included). At 800 px Métiers is unchanged (level column with bars). No console error. The test character was removed from 3100's storage afterwards.

## Remaining issues
- The 640–767 px band was not looked at for Métiers (unchanged code path).

## Next recommended actions
1. « Next » item 4: one shared `SourceNote` component for the small grey source notes at the end of pages (Builds « Popularité et vues… », Métiers DofHub note).
