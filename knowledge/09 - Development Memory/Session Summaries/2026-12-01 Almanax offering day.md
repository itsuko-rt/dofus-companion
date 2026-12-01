---
type: session
date: 2026-12-01
---
# 2026-12-01 Almanax offering day

## What changed
- The sheet (drawer) of an « Offrande à … » quest says on which day it is asked: « C'est l'offrande d'aujourd'hui » or « Prochain jour de cette offrande : vendredi 1 octobre 2027 », with that day's bonus, « d'après le calendrier de l'Almanax des fichiers du jeu (jour de Paris) ». Before, the sheet only said « Jour de l'Almanax (Ad=16) » under the conditions.
- The condition itself now reads « Venir le jour de cette offrande dans l'Almanax (date ci-dessus) ».
- `src/almanax-shared.ts`: `almanaxEntryOf(criterion)` reads the calendar entry id from `Ad=<n>`; `nextOfferingDay(entries, id, from)` finds the first day, up to 4 years ahead, whose own offering is that entry (the same rule as the home page's Almanax card, so exact-year events and season entries are handled the same way).
- The drawer reuses the home card's cached `/api/almanax` fetch (static file); nothing is fetched for other quests.

## Why
- Owner focus: the quest menu. A player looking at an offering in the quest map had no way to know when it can be done; the site already had the calendar (home card) but did not connect it to the 373 offering quests.
- The brief's candidate « link the site's own Almanax page » has no target: the site has no Almanax page, only the home card. Showing the day in the drawer answers the same need without a new page.

## Research finding
- VERIFIED (game files 3.7.14.18): in an offering's condition `Ad=<n>`, `n` is the `almanax` entry id. For all 373 offerings the first objective asks exactly that entry's quantity and item (two differ only by a space in « Potion de cité : … »). 371 get a day within 4 years from 1 December 2026; Bryss (a season entry, never a day's own offering) and Yalpriaf (29 February 2028 goes to an exact-year event; next is 2032) do not, and the sheet says the calendar gives no day in the next four years.

## Files affected
- `src/almanax-shared.ts`, `components/quests/QuestDrawer.tsx`, `components/AlmanaxCard.tsx` (export of the cached fetch), `tests/almanax.test.ts`, `tests/data.test.ts`, `e2e/ui.spec.ts`.
- Notes: Quests, `docs/PROJECT_OVERVIEW.md`, dashboards `00`, `01`, `03`, this note.

## Tests performed and results
- `npm run typecheck`: clean. `npm test`: 186/186 passed (2 new: a unit test of `almanaxEntryOf` / `nextOfferingDay` with exact year, today, season and past-year cases; a real-data test that every offering's entry exists, its item matches the objective, and at most 5 have no day).
- `nextOfferingDay` for all 373 offerings: 67 ms in total in Node.
- `npx next build`: OK. Browser pane on port 3100, « Offrande à Moomoo »: « Prochain jour de cette offrande : vendredi 1 octobre 2027 », bonus shown; no new console error (one `ERR_CONNECTION_REFUSED` already present).
- E2E on `next start` port 3100, full suite after the last code change: 92 passed, 1 skipped by design, 0 failed (the drawer guide test now also checks the offering day and bonus, desktop and mobile). Server stopped afterwards.

## Remaining issues
- The quest page's first-render measurement (candidate 1 of the brief) was not done this run.
- Dates read « 1 octobre », not « 1er octobre » (the browser's French date format).

## Next recommended actions
- Measure the quest page's first render on a throttled profile.
- In the Almanax region of the quest map, a « today's offering » shortcut (select the quest due today).
