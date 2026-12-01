---
type: session
date: 2026-12-01
---
# 2026-12-01 Full change history

Twenty-first run of the atlas-dev agent, continuous mode ([[ADR-0012 atlas-dev runs continuously and decides alone]]). Branch `agent/continuous`. Pushed, not merged.

## What changed
- Scanner page (`/progression/scan`), card « Historique des modifications »: still the last 8 by default, now with « Afficher tout l’historique (N) » to list every entry the character keeps (up to 200), and « Afficher les 8 dernières seulement » to fold it back. Each entry keeps its « Annuler » button. A line says the character keeps its last 200 changes.
- `MAX_HISTORY` is exported from `src/character.ts` so the page states the real limit.
- Decision (small, no ADR): the full list opens in the same card rather than on a separate page; nothing else on the site needs the history, and the undo action already lives there.

## Why
Roadmap backlog item « Full scan history page (only the last 8 are shown) », also limitation 6 of `docs/RAPPORT_SUCCES_SCAN.md` and a line of [[04 - TECHNICAL DEBT]]. Without it, a wrong save older than the last 8 changes (a long scan session, a companion sync) could not be found or undone from the site.

Idea (3) of run 20 was dropped: no quest step in the current game data (3.7.14.18) gives a profession (`jobs` is 0 everywhere), so there is nothing to show.

## Files affected
- `components/scan/ScanView.tsx`, `src/character.ts`, `e2e/scan.spec.ts`, `docs/PROJECT_OVERVIEW.md`, `knowledge/01 - PROJECT ROADMAP.md`, `knowledge/03 - DEVELOPMENT STATUS.md`, `knowledge/04 - TECHNICAL DEBT.md`.

## Tests performed and results
- `npm run typecheck`: clean.
- `npm test`: 168/168 passed (no new unit logic: a display toggle).
- `npx next build`: OK.
- E2E on `next start` port 3100, full suite: 84 passed, 1 skipped by design, 0 failed. New test: a character with 12 changes shows the last 8, all 12 on request, undoing the oldest removes only its quest, and folding hides it again.
- Browser pane: the expanded list of 12 looked right; no failed request on that page load. The pane's `localStorage` on 127.0.0.1:3100 (test server origin) held an earlier test store that was overwritten for this check and then cleared.

## Remaining issues
- No filter by source (scanner, companion, manual) in the history; not needed at 200 entries.
- « Consulter ? » (action 620) and « Affronte : ? » (action 621) on items are still unknown.

## Next recommended actions
1. Name documents in « Consulter » lines from `documentsdata`, and check action 621 (re-import).
2. Link the monster sheet's race to `/encyclopedie/monstres?race=…`.
3. L7: indexes on `monster.name` and `item.name` at import.
