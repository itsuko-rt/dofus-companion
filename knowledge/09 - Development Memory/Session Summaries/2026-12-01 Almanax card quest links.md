---
type: session
date: 2026-12-01
---
# 2026-12-01 Almanax card quest links

## What changed
- The home page's « Almanax du jour » card now ends its offering block with « Quête du jour : Offrande à … » (or « Quêtes du jour : … · … » when the day opens a second quest), each a link to the quest's sheet on the Almanax region of the quest map (`/progression/quetes/almanax#quest:<id>`).
- `loadAlmanax` (`src/load.ts`) gives each calendar entry its `quests` (name and link), read from the quests whose condition carries `Ad=<entry id>` (`almanaxEntryOf`, the same reader as the offering sheet). `AlmanaxEntry` gains the `quests` field; the static `/api/almanax` file carries it.

## Why
- Owner focus: the quest menu. The card named the day's offering item but gave no way to reach the quest itself; the quest sheet already says when an offering is due ([[2026-12-01 Almanax offering day]]), so the card was the missing way back.
- Candidate 1 of the brief (measuring the quest page's first load on a throttled connection) was not chosen this run.

## Research finding
- VERIFIED (game files 3.7.14.18): 387 quests carry an `Ad=` condition, all in the Almanax category: the 373 « Offrande à … » and 14 second quests of a day, such as « La fête aux tire-fesses » (with Chik) or « Chasse au trésor de Milivar » (which also needs two other quests not done).

## Files affected
- `src/almanax-shared.ts`, `src/load.ts`, `components/AlmanaxCard.tsx`, `tests/almanax.test.ts`, `tests/data.test.ts`, `e2e/ui.spec.ts`.
- Notes: Quests, `docs/PROJECT_OVERVIEW.md`, dashboards `00`, `01`, `03`, this note.

## Tests performed and results
- `npm run typecheck`: clean. `npm test`: 187/187 passed (1 new real-data test: 387 quest links, each on the Almanax region and pointing to a graph node; Chik's day lists its offering then « La fête aux tire-fesses »).
- `npx next build`: OK. Browser pane on port 3100: the card shows « Quête du jour : Offrande à Ezimuos » linking `/progression/quetes/almanax#quest:1059`; no new console error (the `ERR_CONNECTION_REFUSED` already present).
- E2E on `next start` port 3100, full suite after the last code change: 92 passed, 1 skipped by design, 0 failed (the home Almanax test now clicks the day's offering and checks its sheet opens, desktop and mobile). Server stopped afterwards.

## Remaining issues
- The quest page's first-load measurement on a throttled connection is still not done.
- The card's « Prochains jours » list does not link its quests (kept short on purpose).

## Next recommended actions
- Measure the quest page's first load on a throttled profile.
- In the Almanax region of the quest map, a « today's offering » shortcut.
