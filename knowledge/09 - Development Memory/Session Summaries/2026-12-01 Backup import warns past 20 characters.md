---
type: session
date: 2026-12-01
---
# 2026-12-01 Backup import warns past 20 characters

Fourteenth run of the atlas-dev agent, continuous mode ([[ADR-0012 atlas-dev runs continuously and decides alone]]). Branch `agent/continuous`. Pushed, not merged.

## What changed
- **Added:** after a backup import, when the browser now holds more than 20 characters, the message warns that an account keeps 20 at most, says how many are in excess, and that those stay in the browser without syncing until some are deleted.
- **Changed:** `MAX_CHARACTERS` moved from `src/server/auth.ts` to `src/character.ts` so the server limit and the warning share one value. The import message is built by `backupImportMessage` in `src/character.ts` (same wording as before for the counts).

## Why
Known limitation recorded by run 13 ([[04 - TECHNICAL DEBT]]): an import could silently leave characters that fail to sync.

## Decision
The import is not refused or cut down: a guest has no limit, and dropping characters from a file would lose progress. A warning is enough; the player chooses what to delete.

## Files affected
- Changed: `src/character.ts`, `src/server/auth.ts`, `components/useCharacter.ts`, `components/character/CharacterProfile.tsx`, `tests/backup.test.ts`.
- Docs: `docs/PROJECT_OVERVIEW.md`, [[03 - DEVELOPMENT STATUS]], [[04 - TECHNICAL DEBT]], [[Session Summaries]].

## Tests performed and results
- `npm run typecheck`: clean.
- `npm test`: 156/156 passed. New: message counts, replacements, no warning at exactly 20, warning past 20.
- `npx next build`: no errors.
- E2E on `next start` port 3100, full suite after the last change: 79 passed, 1 skipped by design.
- Not checked: the warning in a browser with more than 20 characters (no E2E for it; the wiring is one call); the browser pane was not opened.

## Next recommended actions
1. Debt L3 (`loadClassExtras` loads the graph data twice): a two-line fix in `src/load.ts`.
2. Encyclopaedia filters for every item type.
