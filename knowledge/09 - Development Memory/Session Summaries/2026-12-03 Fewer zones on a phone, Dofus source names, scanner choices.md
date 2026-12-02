---
type: session
date: 2026-12-03
---
# 2026-12-03 Fewer zones on a phone, Dofus source names, scanner choices

Run 86 of the continuous agent, owner focus GUI ([[ADR-0018 GUI direction - keep the pages, fix the frame]], [[GUI Audit and Plan]] fifth « Next » list, items 4 and 5, and one of run 84's extra findings), then a short walk for a sixth « Next » list. Four commits.

## What changed
- Item 4: `components/progression/LevelView.tsx` shows the first 3 zone cards below 640 px (`max-sm:hidden` on the others) and a « Voir les N autres zones » button (44 px, `aria-expanded`, `aria-controls="zones-list"`; « Voir moins de zones » once open), the same pattern as the suggestions' « Voir tout ». Measured at level 45, 375 px: page 5 930 px instead of 10 416 px (the expanded page measures 10 468 px, with the button), « Donjons de votre niveau » at 5 000 px instead of about 9 490 px.
- Elision: `deName` in `src/site.ts` (« d’Essai Walk », « d’Écaflip », « de Bob »; names starting with h or y keep « de », marked as a shortcut). Used by the level page's « Niveau d’… » line and by the job page's level fields' labels (all job names start with a consonant today, so the E2E labels did not change).
- Item 5: `components/progression/DofusView.tsx` lets « Quête : … » and « Succès : … » take two lines (`line-clamp-2`, full name in `title`), the status pill keeps its width (`shrink-0`). Measured at 375 px: « Quête : On marche sur des œufs » whole on two lines.
- Run-84 finding: `components/scan/ScanView.tsx` puts the three capture choices in one column below 640 px (309 px each, measured), a row from 640 px as before.
- Not done: the quest map's 55 % opening zoom on a phone. Raising `minZoom` alone would centre the view on the middle of the first chains and cut their start; it needs its own framing, now item 3 of the sixth list.
- Sixth « Next » list in [[GUI Audit and Plan]], from a walk at 375 px without a character (level page, Dofus, scanner, Encyclopédie, a monster sheet, Métiers, Builds, home).

## Why
Owner's brief for run 86. Decisions: 3 zones (the brief's number); the button folds the zones again rather than disappearing, so a player can shorten the page back; h and y stay « de » rather than guessing mute h.

## Files affected
`components/progression/LevelView.tsx`, `src/site.ts`, `components/professions/JobGuide.tsx`, `components/progression/DofusView.tsx`, `components/scan/ScanView.tsx`, `tests/guides.test.ts`, `e2e/ui.spec.ts`, [[GUI Audit and Plan]], `docs/PROJECT_OVERVIEW.md`, [[01 - PROJECT ROADMAP]], [[03 - DEVELOPMENT STATUS]].

## Tests performed and results
- `npm run typecheck`: clean. `npm test`: 212/212 passed (new `deName` test).
- E2E on `.next-test` at port 3100, full suite (the phone scroll-box test now also checks the zones button): 138 passed, 3 skipped by design, 0 failed (4.1 min).
- Pane on 3100 at 375 px, no character: the measurements above, no console error, no sideways scroll on the walked pages.

## Remaining issues
- « Niveau d’… » not seen with a real character in the pane (needs a character; covered by the unit test). Not checked on a real phone.

## Next recommended actions
- Sixth list item 1 (Encyclopédie type chips 44 px on a phone), then item 2 (jump line to « Donjons » on the level page).
