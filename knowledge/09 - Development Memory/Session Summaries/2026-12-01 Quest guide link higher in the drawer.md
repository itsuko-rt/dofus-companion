---
type: session
date: 2026-12-01
---
# 2026-12-01 Quest guide link higher in the drawer

## What changed
- `components/quests/QuestDrawer.tsx`: the « Besoin d’aide pour cette quête ? » block (Dofus Pour Les Noobs guide link, or the notice that no guide was found) moved from the end of the quest drawer to right after the « Pour la débloquer » / next-step block, before « Étapes et objectifs », « Où trouver », « Récompenses », « Ensuite » and « Succès liés ». Its content and wording are unchanged; it gained `data-testid="quest-guide"`.
- E2E (`e2e/ui.spec.ts`, guide link test): on « Un sanglier un peu trop agressif » (quest 64) the guide block sits above the « Étapes et objectifs » heading.
- No stored data changed.

## Why
- Finding 1 of [[2026-12-01 Quest menu phone review]]: on a phone the guide was several screens down, after every other section. A player who opens a sheet for help now finds the link after the status buttons, the description and what unlocks the quest. The owner cares about the DPLN guides.
- Kept below the unlock conditions: they are the site's own answer to « can I do it », and a short list in most sheets.

## Files affected
- `components/quests/QuestDrawer.tsx`, `e2e/ui.spec.ts`.
- Notes: `docs/PROJECT_OVERVIEW.md`, [[01 - PROJECT ROADMAP]], [[03 - DEVELOPMENT STATUS]], [[Session Summaries]], this note.

## Tests performed and results
- `npm run typecheck`: clean. `npm test`: 192/192 passed.
- `npx next build`: OK. Full E2E on `next start` port 3100 after the change: 104 passed, 1 skipped by design, 0 failed. Server stopped afterwards; 3101 left running.
- Browser pane, port 3100, 375 × 812: quest 64's sheet shows the status buttons, the description, « Pour commencer » and the unlock list on the first screen; the guide block follows the unlock list.

## Not done (findings 2 to 5 of the phone review, still open)
2. A dot or count on the folded « Filtres » button when a filter is on.
3. The « en cours » count in the mobile summary line.
4. The full quest name as the hover title in the « En cours » box (desktop truncation).
5. « 0 % » for 3 of 1 302 done: show « < 1 % » or the count.

## Next recommended actions
1. Finding 2 (folded « Filtres » button).
2. Findings 3 and 5 together (same summary line).
