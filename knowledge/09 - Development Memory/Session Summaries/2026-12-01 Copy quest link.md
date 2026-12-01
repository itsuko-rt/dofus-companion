---
type: session
date: 2026-12-01
---
# 2026-12-01 Copy quest link

## What changed
- The quest drawer (`components/quests/QuestDrawer.tsx`) has a « Copier le lien » button next to « J’ai terminé ». It copies `<origin>/progression/quetes/<region>#quest:<id>`, built with the existing `questHref` (`components/quests/NextSteps.tsx`), so the link opens the quest's own region even when the drawer was opened from another page's search. The label becomes « Lien copié » (or « Copie impossible » when the browser refuses the clipboard) and resets when another quest is opened.
- Shown for quests only: achievements have no region page, so their deep link would be wrong.
- Row added to the « What the quest menu does » table in [[Quests]].

## Why
Owner focus on the quest menu; candidate 3 of run 64. Players share quests with friends or guildmates; the deep link existed but the address bar does not always hold it (closing the drawer clears the hash).

## Files affected
- `components/quests/QuestDrawer.tsx`, `e2e/ui.spec.ts`.
- `docs/PROJECT_OVERVIEW.md` (quest tracker row, `agent/continuous` row), [[Quests]], `Session Summaries.md`, this note.

## Tests performed and results
- `npm run typecheck`: clean. `npm test`: 207/207 passed (no new unit logic: the link reuses `questHref`).
- `npx next build`: OK. E2E on `next start` port 3100, full suite after the last change: 108 passed, 1 skipped by design, 0 failed (new test, desktop and mobile: the button copies an address ending in `#quest:64`, and a fresh load of that address opens « Alignement Bonta »). Server stopped afterwards.

## Remaining issues
- Not looked at in the browser pane; checked through Playwright only.
- The real clipboard was tested in Edge (Chromium) with clipboard permission granted; other browsers rely on the same `navigator.clipboard.writeText` call, and fall back to « Copie impossible ».

## Next recommended actions
1. « Terminer avec ses prérequis » at a « OU » choice: let the player pick the branch (run 64 candidate 2).
2. For the 29 quests without a DPLN page, a link to another community site's quest page (needs an ADR and a hand check of the URL pattern).
