---
type: session
date: 2026-12-01
---
# 2026-12-01 One level field for every page

Second run of the atlas-dev agent ([[ADR-0011 Autonomous agent pushes to its own branches]]). Branch `agent/2026-12-01-level-fields-typing`, from `agent/2026-12-01-level-field-idle-cancel`. Pushed, not merged.

## What changed
- **New `components/LevelInput.tsx`:** one character level field (1–200). It keeps the raw text while typing, so it can be emptied and retyped. The level it passes on is rounded and clamped by `parseLevel` (`src/zones-shared.ts`), and the field shows that level again on blur.
- **Used by every level field:**
  - level page (`LevelView`, which drops its own copy of this logic);
  - character profile (`CharacterProfile`);
  - quest tracker (`QuestTracker`);
  - spells (`SpellGuide`);
  - builds (`BuildsView`);
  - first-visit onboarding (`Onboarding`, next to its slider).
  
  Before, emptying any of these fields jumped straight to 1.
- [[04 - TECHNICAL DEBT]]: L5 now covers every level field.

## Why
The previous run's first proposal. It finishes debt L5 for the whole site instead of the level page only.

## Files affected
- New: `components/LevelInput.tsx`, this note.
- Changed:
  - `components/progression/LevelView.tsx`, `components/character/CharacterProfile.tsx`, `components/quests/QuestTracker.tsx`, `components/SpellGuide.tsx`, `components/builds/BuildsView.tsx`, `components/character/Onboarding.tsx`;
  - `docs/PROJECT_OVERVIEW.md`, [[03 - DEVELOPMENT STATUS]], [[04 - TECHNICAL DEBT]], [[Session Summaries]].

## Tests performed and results
- `npm run typecheck`: clean.
- `npm test`: 141/141 passed. `parseLevel` was already tested; the component adds no new logic.
- `npx next build`: no errors. E2E against `next start` on port 3100: 66 passed, 1 skipped by design, 0 failed.
- Browser pane, `/progression/quetes`:
  - empty field stayed empty while focused;
  - typing 120 then Tab gave 120;
  - emptying the field then Tab restored 120.
  
  No console errors. The other pages were not opened by hand.

## Remaining issues
- None found. Other number fields (quantities, alignment, profession levels) were left alone: they are not character levels.

## Next recommended actions
1. **Owner:** review and merge both agent branches, in order.
2. Debt L3: build the class graph from one `loadGraphData` result.
3. Debt L1: cache the `itemSources()` maps per database path.
