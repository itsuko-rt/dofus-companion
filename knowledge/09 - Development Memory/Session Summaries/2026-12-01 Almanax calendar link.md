---
type: session
date: 2026-12-01
---
# 2026-12-01 Almanax calendar link

## What changed
- The 373 « Offrande à … » Almanax quests, none of which has a DPLN page of its own, now link DPLN's single Almanax calendar page (rule `calendar`, status `auto_almanax_calendar`, [[ADR-0015 Almanax offerings link the DPLN calendar page]]).
- Quest drawer: the button reads « Voir le calendrier de l'Almanax » and the text says it is the page shared by all offerings, not a page for that one.
- `/guides/quetes` counts and quest lists leave the calendar link out (still 1,571 per-quest links); the import prints and reports it apart.
- New E2E check of the drawer's guide text: calendar page, exact title, and the « no tutorial » wording.

## Files affected
- `src/guides.ts`, `src/guides-data.ts`, `scripts/import.ts`, `components/quests/QuestDrawer.tsx`, `tests/objectives-guides.test.ts`, `e2e/ui.spec.ts`.
- Notes: ADR-0015, the ADR index, Quests, Database Schema, Data Pipeline, `docs/PROJECT_OVERVIEW.md`, dashboards `00`, `01`, `03`, `05`, this note.

## Tests performed and results
- The DPLN page was read once (through a fetch, not copied) to check that it covers the offerings: it explains where and how to offer and has a day-by-day table; only the first part was read word for word.
- Import re-run: « DPLN guides 1571/1984 (+373 Almanax calendar) ».
- `npm run typecheck`: clean. `npm test`: 183/183 passed (1 new unit test: calendar rule and its no-guess guard; the real-data test checks that every « Offrande à » quest gets it).
- `npx next build`: OK. Drawer for « Offrande à Moomoo » seen in the browser pane on port 3100 with the calendar link.
- E2E on `next start` port 3100, full suite after the last change: 90 passed, 1 skipped by design, 0 failed (2 new: the guide-text check on desktop and mobile). Server stopped afterwards.

## Remaining issues
- The page's per-day table was not read word for word to the end (COMMUNITY, sampled).
- 40 quests outside the Almanax still have no link (ADR-0014).

## Next recommended actions
- A guide / no guide filter in the quest menu.
- Link the site's own Almanax page from the offering drawers too (today's offering).
