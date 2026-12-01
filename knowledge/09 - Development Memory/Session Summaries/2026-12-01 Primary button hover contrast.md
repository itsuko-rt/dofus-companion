---
type: session
date: 2026-12-01
---
# 2026-12-01 Primary button hover contrast

## What changed
- Follow-up of [[2026-12-01 Parchment contrast]]: the primary `Button` / `ButtonLink` (`components/ui.tsx`) turned light green on hover (`bg-cta-hi`, #77a816) with white text, **2.84:1**, under WCAG AA. Same pattern on the two green buttons of `components/companion/CompanionView.tsx`.
- Fix with existing tokens: the hover keeps the brighter green (the brand's « lights up » cue) and switches the text to dark ink, `hover:text-bg` (#15110d): **6.62:1**. `--color-bg` is not redefined in the `.parchment` scope, so the ratio is the same in the quest drawer. Rest state unchanged (white on `cta`, 4.73:1).
- Alternatives measured and not taken: a darker hover green (#4d720a, 5.63:1) would need a new token and make hover darker than rest; `accent-ink` on `cta-hi` gives 5.93:1 but `accent-ink` is redefined light inside `.parchment`.
- No ADR: a colour correction inside the existing design tokens. `app/globals.css` comment on `--color-cta-hi` records the pairing.

## Files affected
- `components/ui.tsx`, `components/companion/CompanionView.tsx`, `app/globals.css` (comment only).
- `docs/PROJECT_OVERVIEW.md`, [[Session Summaries]], this note.

## Tests performed and results
- `npm run typecheck`: clean. `npm test`: 201/201 passed. `npx next build`: OK.
- Browser pane on port 3100, quest drawer of « Mise à l'épreuve »: « J'ai terminé cette quête » hovered (`:hover` true) computes rgb(21,17,13) on rgb(119,168,22), ratio 6.62.
- Full E2E on port 3100 after the change: 104 passed, 1 skipped by design, 0 failed. Server stopped; 3101 left running.
- `node scripts/check-knowledge.ts`: OK.

## Not checked
- The companion page buttons were not hovered in the browser (same classes, same ratio by construction).
- The achievement sheet's parchment was not opened (still open from the previous run).

## Next recommended actions
1. The 430 objective monsters with no zone and no dungeon: what the game data says about them.
2. Contrast pass on an achievement sheet (parchment).
