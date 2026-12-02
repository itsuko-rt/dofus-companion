---
type: session
date: 2026-12-02
---
# 2026-12-02 Quest list on phones

## What changed
Item 1 of the « Next » list in [[GUI Audit and Plan]] ([[ADR-0018 GUI direction - keep the pages, fix the frame]]).
- `src/views.ts`: `questListGroups(graph, ids, status, isActive)` sorts a region's quests into « en cours » (marked started, not done), available, to check in game, locked, done; lowest level first, then name; gates left out.
- `components/quests/QuestTracker.tsx`: below 640 px (`matchMedia`) the region opens as that list instead of the graph, with the same filters (checkboxes hide, status and guide filters keep only matching quests). A row shows the status icon (a blue dot for « en cours »), the name, « Dofus » when the quest gives one, the level; a tap opens the drawer and sets the map's framing on that quest. A « Liste / Carte » switch (`aria-pressed`, hidden from 640 px) sits next to « Filtres ». A `#quest:` deep link (« Copier le lien », `questHref`, the « En cours » box for another region) opens the map, framed on its quest, as before; « Voir toute la chaîne » shows the graph too. Desktop unchanged: no switch, always the map.
- With no quest matching the filters, the notice keeps its text and « Réinitialiser les filtres » button; in the list it ends with « . » instead of « : elles sont toutes grisées. ».
- `e2e/ui.spec.ts`: on the mobile project, the three map tests without a deep link (right click and undo, guide filter dimming, whole-region filter notice) tap « Carte » first (deliberate: the phone opens on the list); one new mobile-only test (list, drawer, switch both ways, deep link opens the map).

## Why
At 375 px the graph was cramped. The « greyed » start the owner saw came from a saved status filter: seen again in the pane on port 3100, where that origin had one saved; the reset worked and the list showed Astrub's 51 quests. The region opened without one in the URL was already the first recommended region (`isRecommended`), so nothing changed there.

## Decisions
- List as the phone default, not the first recommended region: the URL already picks it, and the list is what the graph lacked on a phone. No ADR: it applies ADR-0018.
- The switch is not saved: every visit on a phone starts on the list, except a deep link.

## Files affected
- `src/views.ts`, `tests/views.test.ts`, `components/quests/QuestTracker.tsx`, `e2e/ui.spec.ts`.
- `docs/PROJECT_OVERVIEW.md`, [[GUI Audit and Plan]], [[Quests]] inventory, `01`, `03` dashboards, session index, this note.

## Tests performed and results
- `npm run typecheck`: clean. `npm test`: 210/210 passed (1 new).
- `NEXT_DIST_DIR=.next-test npx next build`: OK.
- E2E on 3100 (`.next-test`), `e2e/ui.spec.ts` tests matching « quest », « sitemap » or « robots », desktop and mobile: 49 passed, 3 skipped by design, 0 failed (4.9 min). Other specs not run.
- Browser pane on 3100: Astrub at 375 px opens on the list (2 available, 49 locked), a tap opens the drawer; at desktop width the map shows with no switch; no console error.

## Remaining issues
- The list has no right-click equivalent (marking done is in the drawer).
- Long regions (Frigost, 228 quests) are one long list; groups are not folded.

## Next recommended actions
1. « Next » item 2: Builds from 640 to 1023 px, three filter columns from 768 px.
