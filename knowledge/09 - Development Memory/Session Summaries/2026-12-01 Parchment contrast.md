---
type: session
date: 2026-12-01
---
# 2026-12-01 Parchment contrast

## What changed
- Task from the owner's session: « check the light theme of the quest menu ». Finding: **the site has no light theme.** `app/layout.tsx` sets `colorScheme: 'dark'`, `app/globals.css` sets `:root { color-scheme: dark }` and has no `prefers-color-scheme` rule; with the browser in light mode the quest map renders exactly as in dark mode (checked in the browser pane). The only light surface of the quest menu is the **parchment** scope (`.parchment`), used by the quest drawer (`Drawer` in `components/ui.tsx`) and the achievement sheet. The audit covered both: the dark sidebar and map, and the parchment drawer.
- Method: a script in the browser pane computed, for every visible text element, its colour composited over its real background (alpha tints included) and the WCAG ratio; plus static ratios of the CSS tokens. Pages: `/progression/quetes` at desktop and 375 px, with a quest marked « en cours » (sidebar « En cours » box, region count « ● 1 »), « Conseillée au niv. 1 », a status filter greying the region (empty-filter notice, phone « Filtres 1 » badge), and drawers of quests 1, 18, 64, 439 (dungeon boss links), 747 (« Pendant cette quête »), 955 (Almanax day block), 1728, 1976. Test progress was undone afterwards.
- Dark theme (sidebar, map, notices, badge): **no failure** in what today's runs added.
- Parchment failures and fixes (`app/globals.css`, `.parchment` scope only; dark tokens unchanged):
  - `--color-accent` #a35f08 → **#7d4704**: accent text on parchment 3.97 → 6.0; in the « Disponible » badge (accent/10 tint) 3.18 → 4.6; minimum measured in the drawers after the fix 4.81.
  - new `--color-accent-ink` **#f1e4c6** in the scope: « Lire le guide complet » (bg-accent, text-accent-ink) 3.36 → 6.0. The achievement « ready » badge icon uses the same pair and gets the same ink.
  - `--color-check` #6a45c2 → **#5f3db3**: spell rewards (check/15 tint) 4.17 → 4.76 (static, no spell quest opened).
  - `components/quests/QuestDrawer.tsx`: the unlock-condition code box (« Condition brute ») used `bg-bg` (the night colour) under parchment ink: 1.27 → 10.19 with `bg-surface-2`. Older (2026-11-19).
- Which were today's: the guide button (moved up today) and the accent in today's « Pendant cette quête » / « Où trouver » / Almanax blocks. The accent token itself, the spell colour and the code box are older.
- No ADR: a colour correction inside the existing design tokens.

## Older failures found, not fixed
- Primary `Button` hover (`hover:bg-cta-hi`, white on #77a816): **2.84:1**, site-wide (« J'ai terminé cette quête » and every primary button). Fix idea: a darker hover such as a brightness change on `cta`, or dark ink on `cta-hi`.
- The achievement sheet was not opened in the browser (the category click did not open one); its parchment colours share the fixed tokens.

## Files affected
- `app/globals.css`, `components/quests/QuestDrawer.tsx`.
- `docs/PROJECT_OVERVIEW.md`, [[Session Summaries]], this note.

## Tests performed and results
- `npm run typecheck`: clean. `npm test`: 201/201 passed.
- `npx next build`: OK. Contrast script after the fix: 0 failures in the drawers of quests 18, 439, 747, 955 and in the dark sidebar at desktop and 375 px. Full E2E on port 3100 after the last change: 104 passed, 1 skipped by design, 0 failed. Server stopped; 3101 left running.
- `node scripts/check-knowledge.ts`: OK.

## Next recommended actions
1. Fix the primary button hover contrast (2.84:1).
2. The 430 objective monsters with no zone and no dungeon: find what the game data says about them (quest-only, event, summoned, archmonster).
