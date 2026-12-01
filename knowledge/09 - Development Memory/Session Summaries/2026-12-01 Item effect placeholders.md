---
type: session
date: 2026-12-01
---
# 2026-12-01 Item effect placeholders

## What changed
- New `itemEffectText` in `src/stats.ts`: an item or set effect line whose text still holds a standalone « 0 » left by a template field is shown honestly.
  - Nothing static at all (min and max 0): the line describes a copy of the item (« Reçu le : 0 », « Échangeable : 0 », « Compatible avec : 0 », « Expiration : 0 »), so it is hidden.
  - Otherwise the « 0 » becomes « ? »: « Titre : 0 » → « Titre : ? », « Attitude 0 », « Consulter 0 », « Affronte : 0 (grade 5) », « Taille : 0 poces ».
- Applied on the item sheet, set bonuses, the equipment list (`searchItems` in `src/load.ts`) and the builds API; `isMetaEffect` uses it.

## Why
The owner saw rows named « . . . . . » and « ... » at the top of `/encyclopedie/objets`. Checked in the game data (VERIFIED, 3.7.14.18): only two items have no letter or digit in their name, item 19296 (type « Parchemin d'attitude », gives attitude 16, condition `PE!16`) and item 29230 (« Parchemin de titre », gives title 368, condition `Ot!368`). They are real game items with real effects and conditions, not filler, so they stay in the list, the search and the sitemaps; they sort first because punctuation sorts before letters.
Their sheets showed « Titre : 0 », which is false. Looking further: about 4,000 item effect lines say « 0 » (13 game actions). The game's templates read a field (`#1` or `#3`) that the item's static data leaves at 0: either the value exists only on a copy (a date, a compatibility), or the referenced id sits in another field (the title id is in the dice, the template reads `value`).

## Files affected
- `src/stats.ts`, `src/encyclopedia.ts`, `src/load.ts`, `app/api/builds/route.ts`, `tests/stats.test.ts`.

## Tests performed and results
- `npm run typecheck`: clean.
- `npm test`: 160/160 passed (2 new: unit cases; real data, only the 13 known placeholder actions change and item 29230 shows « Titre : ? »).
- `npx next build`: OK.
- E2E on `next start` port 3100, full suite: 81 passed, 1 skipped by design, 0 failed. `curl` of `/encyclopedie/objet/29230` shows « Titre : ? ».
- The production server on port 3101 still answered 200 after the build.

## Remaining issues
- The title, emote and document names are not resolved: the game's titles and emotes tables are not downloaded by `npm run import`. Adding them means two more files from the same release and a re-import (which deletes the database file, so the server on 3101 must be stopped first).
- The fix is at display time; the stored text in `data/game-*.sqlite` still says « 0 ». The rule relies on « no item shows a real standalone zero », which the real-data test checks for this game version.

## Next recommended actions
1. Import `titlesdata` and `emoticonsdata` and render « Titre : <name> » at import time.
2. Debt L3: build the class graph from one `loadGraphData` result.
3. Monster list by level and race on the `/encyclopedie/objets` pattern.
