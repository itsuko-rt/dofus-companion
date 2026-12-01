---
type: session
date: 2026-12-01
---
# 2026-12-01 Same-name Dofus merged

## What changed
- Finding 1 of [[2026-12-01 Player walk and game markup]]: « Les Dofus » showed « Dofus Cacao », « Dofus Sylvestre » and « Dofus Vulbis » twice each. The game's `dofus` table holds 34 items but only 31 names (3.7.14.18, VERIFIED by a query): Cacao 20833/20987 (both level 50, no source), Sylvestre 29134 (no source) / 29136 (achievement 7761), Vulbis 21186 (level 100, no source) / 6980 (level 180, achievement 2198).
- `loadDofus` (`src/load.ts`) now passes its rows through the new pure `mergeDofusByName`: one entry per name, in the existing level order, with the quests and achievements of every item combined and a new `levels` field listing every level the items have. `level` stays the lowest, used for sorting.
- `dofusSlugs` gives items with the same name the same slug, so the guide pages are `/guides/dofus/cacao`, `/sylvestre`, `/vulbis` (was `cacao-20833`, `cacao-20987`…). Different names that slugify alike still get the item id appended. The encyclopaedia item sheets and achievement cards, which call `dofusSlugs` on the raw table, now link to those merged pages.
- Levels shown as « niveau 100 ou 180 » on the Dofus page, the guide table, the guide page and the home « Prochain Dofus ». The guide page's title and description now count the Dofus from the data (« les 31 Dofus ») instead of the hard-coded 34.

## Why
Three duplicate cards made the count wrong (« x / 34 ») and one Sylvestre card said no quest or achievement gives it while the other named one. Merging uses only what the data says; nothing is invented about which item is the « real » one.

## Files affected
- `src/load.ts`, `components/progression/DofusView.tsx`, `components/Home.tsx`, `app/guides/dofus/page.tsx`, `app/guides/dofus/[slug]/page.tsx`, `tests/guides.test.ts`, `tests/what-now.test.ts`, `docs/PROJECT_OVERVIEW.md`, `knowledge/00 - Dashboard/Project Overview.md`, this note, `Session Summaries.md`.

## Tests performed and results
- `npm run typecheck`: clean.
- `npm test`: 172/172 passed (1 new pure test of the merge and slugs; the real-data guide test now checks 31 distinct names, Vulbis levels [100, 180], Sylvestre carries achievement 7761).
- `npx next build`: OK. On `next start` port 3100: `/guides/dofus/vulbis`, `/cacao`, `/sylvestre` answer 200, `/guides/dofus/cacao-20833` 404; the guide title reads « les 31 Dofus »; the Vulbis page shows « niveau 100 ou 180 ».
- E2E on `next start` port 3100, full suite: 88 passed, 1 skipped by design, 0 failed. Server stopped afterwards.

## Remaining issues
- The old guide URLs with an item id (`/guides/dofus/cacao-20833`…) now return 404. The site is not deployed, so no redirect was added.
- The Dofus page was not looked at in the browser pane this run.

## Next recommended actions
1. Tell twin quests apart (finding 2: « Laisse pas trainer tes fils », 526/527).
2. Check the home's suggested regions (finding 3: « Krosmoz »).
