---
type: session
date: 2026-11-30
---
# 2026-11-30 Que faire maintenant on the home page

## What changed
- **A « Que faire maintenant ? » card at the top of the home page**, for a character that exists:
  - **Prochain Dofus:** the Dofus not obtained yet whose quest or achievement can be started now, lowest level first. If none can be started, the lowest-level one, with its status (for example « Verrouillée »). A Dofus that no quest or achievement gives (loot, trade, event) is skipped. The line links to the quest in its region, or to the Succès journal.
  - **Donjons à votre niveau:** up to 3 dungeons the character can enter (minimum level reached) whose suggested level is within 10 of theirs, closest first, with their bosses. Each links to its encyclopaedia sheet.
- The home page already had « Objectifs du moment » (quests to do now, almost unlocked), the recommended regions and the almost-finished achievements. They were kept; the new card adds what was missing.
- The Dofus list and the dungeons are read on the server by `app/page.tsx` and built into the static page.

## Why
The roadmap's priority 5 (player value). `docs/RAPPORT_SUCCES_SCAN.md` §8 asked for almost-finished achievements and dungeons in reach on the home page. The « score à la Mazakiel » it mentions was **not** built: there is no agreed formula, and Atlas does not invent one.

## Files affected
- **New:** `src/what-now.ts` (`nextDofus`, `dungeonsNow`), `tests/what-now.test.ts`.
- **Changed:** `app/page.tsx`, `components/Home.tsx`, `docs/PROJECT_OVERVIEW.md`, [[00 - PROJECT DASHBOARD]], [[01 - PROJECT ROADMAP]], [[03 - DEVELOPMENT STATUS]], [[Session Summaries]].

## Tests performed and results
- `tests/what-now.test.ts`, 3/3: an available source beats a lower-level locked one; obtained and sourceless Dofus skipped; the fallback when nothing is available; none when everything is obtained; dungeons filtered by entry level and band, sorted by closeness.
- `npm run typecheck` clean; `npm test` 140/140; production build OK.
- E2E against `next start -p 3101`: 66 passed, 1 skipped by design, 0 failed. No E2E test was added for the card.
- In the browser pane, with a level-60 Crâ and no progress: the card shows Dofawa (« Verrouillée ») and three dungeons advised at level 60. Both kinds of link answer 200; no console error.

## Remaining issues
- A dungeon's minimum level is not confirmed as a hard in-game condition (shortcut in `scripts/import.ts`). The card uses it only as a filter.
- Not looked at on a phone-sized screen (the mobile E2E pass covers the home page, not this card).
- Dungeons are not marked as done: the site does not track dungeon completion.

## Next recommended actions
1. Owner: look at the card with a real character's progress.
2. Possibly: say what unlocks a locked Dofus quest (the « Presque débloquées » logic of the quest list could be reused).
