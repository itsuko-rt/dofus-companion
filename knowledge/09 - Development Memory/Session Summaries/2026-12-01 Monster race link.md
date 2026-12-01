---
type: session
date: 2026-12-01
---
# 2026-12-01 Monster race link

Twenty-second run of the atlas-dev agent, continuous mode ([[ADR-0012 atlas-dev runs continuously and decides alone]]). Branch `agent/continuous`. Pushed, not merged.

## What changed
- Monster sheet (`/encyclopedie/monstre/…`): a link « Tous les monstres de race « … » » under the title opens `/encyclopedie/monstres?race=…`, every level. Built with the list's own `monsterFilterQuery`, so the URL is the one the filter form makes. Shown only when the game data gives the monster a race.
- E2E: the monster-list test now follows that link back from a Tofu sheet and checks the filtered list.

## Why
Idea (2) of run 21: the race was plain text on the sheet, while the list by race already existed. A player on one Tofu can now see all Tofus and their levels in one click.

## Files affected
- `app/encyclopedie/monstre/[id]/page.tsx`, `e2e/ecosystem.spec.ts`, `docs/PROJECT_OVERVIEW.md`, `knowledge/01 - PROJECT ROADMAP.md`, `knowledge/04 - TECHNICAL DEBT.md`.

## Tests performed and results
- `npm run typecheck`: clean. `npm test`: 168/168 passed (no new unit logic: a link).
- `npx next build`: OK.
- E2E on `next start` port 3100: first full run 83 passed, 1 skipped, 1 failed (mobile, « search → monster → drop », drop-odds result not shown; a test this change does not touch). The ecosystem spec then passed 3 times in a row (54/54), and a second full run: see the commit message. Recorded as debt L9.
- Browser pane not used (a single link, covered by E2E).

## Remaining issues
- L9: one unconfirmed E2E flake on the drop-odds fields.

## Next recommended actions
1. Name documents in « Consulter » lines (action 620) and check action 621 (re-import).
2. L7: indexes on `monster.name` and `item.name` at import (same re-import).
3. L9: make the drop-odds E2E wait for the page to be interactive.
