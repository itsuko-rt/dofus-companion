---
type: session
date: 2026-12-01
---
# 2026-12-01 In-progress count per region

## What changed
- Quest map sidebar (`components/quests/QuestTracker.tsx`): each region row shows « ● N » when N of the quests the character marked « en cours » (and has not finished) belong to it; screen readers hear « N quête(s) en cours ». Counted from the same list as the « En cours » box, so both always agree.
- The « En cours » box shows the first 10 quests (lowest level first), then a « Voir les N autres » button that expands the list (« Réduire la liste » folds it back). With 10 or fewer, nothing changes.
- No stored data changed (it reads `character.active`).

## Why
- Owner focus: the quest menu. Second recommendation of [[2026-12-01 In-progress quests in the tracker]]: a player sees which regions hold their current quests without opening each one, and a long list no longer pushes the class quests and regions far down.
- Decision: an expand button rather than a pointer to the status filter, because that filter only applies to the region on screen.

## Files affected
- `components/quests/QuestTracker.tsx`, `e2e/ui.spec.ts`.
- Notes: `docs/PROJECT_OVERVIEW.md`, dashboards `01`, `03`, [[Session Summaries]], this note.

## Tests performed and results
- `npm run typecheck`: clean. `npm test`: 192/192 passed (no new pure logic: a count by category).
- `npx next build`: OK. E2E on `next start` port 3100, full suite after the change: 102 passed, 1 skipped by design, 0 failed. The « En cours » test now also checks that the Astrub row says « 1 quête en cours ». Server stopped afterwards; 3101 left running.
- Browser pane, port 3100, a test character with 15 quests in progress: the box shows 10 and « Voir les 5 autres », which expands to « Réduire la liste »; « Alignement Bonta » shows « ● 6 ». Test character removed afterwards. Console: one connection refused, nothing from the page.

## Not covered
- The 10-quest cap has no E2E test (checked by hand only).
- A closed region group hides its rows, and so their counts; the group header has no count.

## Next recommended actions
1. On Dofus cards whose source is an achievement, link the achievement's own entry in the journal.
2. An « en cours » count on a closed region group's header.
