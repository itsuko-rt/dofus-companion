---
type: session
date: 2026-12-01
---
# 2026-12-01 Quest drawer full screen on phones

## What changed
- `components/ui.tsx` `Drawer`: under 640 px (`sm`) it is `fixed inset-0 z-50`, the whole screen; from 640 px it is unchanged (`absolute`, right side of the map, `max-w-md`). Only the quest drawer uses this component.
- Why: the phone review asked for by [[2026-12-01 Recommended regions by startable quest]]. At 375 × 812 the drawer sat inside the map, under the page header, the « Régions » bar and the search row; its scrolling text area was 362 px tall, so steps, « Où trouver », rewards and « Ensuite » were read through a slot less than half the screen. Now the whole height is used; the close button stays at the top.
- No stored data changed. No ADR: a layout fix.

## Phone review (375 px, port 3100, a test character at level 50, quest « Laisse pas trainer tes fils (Jean-Sol Patre) »)
Seen, not changed (proposals):
1. « Ensuite, vous pourrez faire » lists the other version of the same quest (Marcelle Rouste), which is exclusive, not a next quest: the `excludes` edge is counted as a dependent. The twin is already named in its own box at the top.
2. Identical objectives repeat (« Déposer les indices pour Dark Vlad » five times in step 3); they come as such from the game files. Grouping them as « … (× 5) » would read better.
3. Long names in « Ensuite » and « Succès liés » are truncated to one line (« Laisse pas trainer tes fils (Marcelle Rou… »); two lines would fit on a phone.
4. « Où trouver »: a monster with no known zone says « zone non renseignée » (correct, kept).

## Files affected
- `components/ui.tsx`, `e2e/ui.spec.ts` (the mobile « En cours » test closes the drawer before opening « Régions »).
- Notes: `docs/PROJECT_OVERVIEW.md`, [[Session Summaries]], this note.

## Tests performed and results
- `npm run typecheck`: clean. `npm test`: 195/195 passed.
- `npx next build`: OK. Looked at in the browser pane at 375 × 812 after the change: the drawer covers the screen, scrolls, closes with its button; no console error after reload (earlier 404s came from my own probe of `/api/quests/<id>` ids).
- Full E2E on port 3100: the first run had 1 failure, the mobile « En cours » test, which opened « Régions » while the drawer was open (now covered). The test now closes the drawer first on a phone, as a player would. After that, the full run: 104 passed, 1 skipped by design, 0 failed. Server stopped afterwards; 3101 left running.
- `node scripts/check-knowledge.ts`: OK.

## Next recommended actions
1. Leave the exclusive twin out of « Ensuite » (proposal 1).
2. Group identical objectives (proposal 2).
3. Check the filter badge and « en cours » colours in the light theme.
