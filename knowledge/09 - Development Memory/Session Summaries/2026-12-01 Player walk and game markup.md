---
type: session
date: 2026-12-01
---
# 2026-12-01 Player walk and game markup

## What changed
- Run 27 walked the main player journeys on the production server (port 3101, test character « Testeur », Crâ level 60) as a player would: home, quests, achievements, Dofus, character, encyclopaedia, professions, builds.
- Fixed the one real bug seen: the home page's Almanax bonus showed the game's raw markup, « … sur les créatures de type {{monsterRace,173::Goules}}. ». `loadAlmanax` (`src/load.ts`) now passes the bonus name and text through the existing `cleanGameText`, as the spell texts and quest step texts already did. 72 of the 376 Almanax entries carry such markup (3.7.14.18, VERIFIED by a scan of the database), so about one day in five was affected.
- Same scan: one quest objective list (quest 2515, Osavora) held « x3 {{item,31480::[Lait nourricier]}} ». `loadQuestDetails` now cleans each objective too; the quest drawer shows « x3 [Lait nourricier] ». The brackets are the game's own text and are kept.
- The scan found markup in no other text column the site shows raw (spell descriptions and quest step descriptions were already cleaned).

## Why
The owner's session asked for a player's walk and the single most useful fix, a real bug first. Raw `{{…}}` on the home page is the most visible bug found.

## Files affected
- `src/load.ts`, `tests/data.test.ts`, `docs/PROJECT_OVERVIEW.md`, this note, `Session Summaries.md`.

## Tests performed and results
- `npm run typecheck`: clean.
- `npm test`: 171/171 passed (1 new real-data test: no `{{` in any Almanax entry, the Goules text is clean, quest 2515's objectives are clean).
- `npx next build`: OK. `curl /api/almanax` on port 3100: no `{{` left. Home page on port 3100 in the browser pane shows « … créatures de type Goules. », no console error.
- E2E on `next start` port 3100, full suite: 88 passed, 1 skipped by design, 0 failed. Server stopped afterwards.
- The 3101 server keeps serving the build it started with until the owner's session restarts it, so it still shows the old text.

## Other findings from the walk (not fixed, for later runs)
1. **Duplicate Dofus cards.** `/progression/dofus` (« Les 34 Dofus ») lists « Dofus Cacao » twice, « Dofus Sylvestre » twice (one card says no quest or achievement gives it, the other names « En attendant le printemps ») and « Dofus Vulbis » twice (levels 100 and 180). The game has several items with one name (ids 20833/20987, 29134/29136, 21186/6980). Proposal: one card per name, sources merged, and a count that says how many distinct Dofus there are. Also check the guide page and the home « Prochain Dofus ».
2. **Twin quests shown as duplicates.** « Laisse pas trainer tes fils » exists twice (ids 526 and 527, two NPCs, each excludes the other in its condition). The home « Presque débloquées » shows the same line twice and the quest list shows two identical rows. Proposal: show the start NPC or zone to tell them apart, and say that only one can be done.
3. **Home « Régions conseillées » leads with « Krosmoz »**, which is a quest category, not a place, and the quest page opened on Krosmoz too. Check how the suggested region is picked for a level 60 character.
4. **Builds sorted above the character's level.** For a level 60 Crâ, the first « À jour » build is « Niveau 70 requis ». Check whether « Meilleure correspondance » should rank builds the character can wear first.
5. **Quest page loads in two steps** (« Chargement des quêtes… » first). Not measured; worth timing on a slow profile.
6. The browser pane was small (800×288), so the layout was checked by page text, not by eye. The scanner page and the quest drawer were not opened.

## Remaining issues
- The objective brackets « [Lait nourricier] » are kept as the game writes them; the quest drawer does not link that item (target matching needs the bare name).

## Next recommended actions
1. Merge same-name Dofus into one card (finding 1).
2. Tell twin quests apart (finding 2).
3. Check the home's suggested regions (finding 3).
