---
type: session
date: 2026-12-01
---
# 2026-12-01 Character backup tests

Thirteenth run of the atlas-dev agent, continuous mode ([[ADR-0012 atlas-dev runs continuously and decides alone]]). Branch `agent/continuous`. Pushed, not merged.

## What changed
- **Backup logic moved to `src/character.ts`** (`backupFile`, `mergeBackup`), so it can be tested; `components/useCharacter.ts` keeps `exportBackup` and `importBackup` as thin wrappers. Same file format, same messages, same merge rule (the file's copy replaces the character with the same id, stamped now so it wins the next sync).
- **Fixed:** a hand-edited backup that repeats an id gave two characters with one id in the browser. The last copy now wins.
- **Fixed:** `sanitizeCharacter` accepted a history entry whose source was a prototype key such as `toString` (`in` instead of `Object.hasOwn`). This check also guards the account API.

## Why
The backup protects player progress and had no test. Proposed by run 12.

## Files affected
- Changed: `src/character.ts`, `components/useCharacter.ts`, `e2e/ui.spec.ts`.
- Added: `tests/backup.test.ts`.
- Docs: `docs/PROJECT_OVERVIEW.md`, [[03 - DEVELOPMENT STATUS]], [[04 - TECHNICAL DEBT]], [[Session Summaries]].

## Tests performed and results
- `npm run typecheck`: clean.
- `npm test`: 155/155 passed. New: round trip, merge and replace, repeated id, invalid entries, unusable files leave the characters unchanged.
- `npx next build`: no errors.
- E2E on `next start` port 3100, full suite after the last change: 79 passed, 1 skipped by design. New: export, wipe the browser, import the downloaded file, progress and checklist come back (desktop and mobile).
- Not checked: import while signed in (sync of the imported copy to the account); the browser pane was not opened (no visible change).

## Remaining issues
- An import can leave more than 20 characters in the browser; the account takes 20, so the extra ones fail to sync ([[04 - TECHNICAL DEBT]]).

## Next recommended actions
1. Warn on import when the total would pass the account's 20-character limit.
2. Debt L3 (`loadClassExtras` loads the graph data twice).
