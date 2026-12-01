---
type: session
date: 2026-12-01
---
# 2026-12-01 Quest menu inventory

## What changed
- [[Quests]] gains a « What the quest menu does » section: every built feature of the quest map, its sidebar and the quest drawer, with where it lives and the commit that brought it. Commits were found with `git log -S` on the visible French labels, not guessed.
- [[Quests]] « Known limits »: « the 390 Almanax quests aren't linked to dates » marked OUTDATED (offerings show their next day since `0b1d580`).
- Documentation only; no code changed.

## Why
- Proposals had started to repeat built work: run 63 proposed a guide filter built in run 34, and its idea 2 (show the « checked on » date of a quest's DPLN guide in the drawer) has been built since `2cfed11` (« Lien vérifié le … » / « vérifié le … » from `checkedAt`). The inventory is the list to check before proposing quest-menu work.

## Files affected
- `knowledge/02 - Game Knowledge/Quests/Quests.md`
- this note, [[Session Summaries]]

## Tests performed and results
- `node scripts/check-knowledge.ts`: see the commit message.
- No code change, so no typecheck, unit test or E2E run was needed.

## Remaining issues
- The inventory is by hand: a later run that adds a quest-menu feature must add its row.

## Next recommended actions
1. « Copier le lien » in the quest drawer: the `#quest:<id>` deep link exists but a player has to copy the address bar; one button using the existing URL.
2. The 29 quests with no DPLN link: link DofusDB's quest page as a fallback « autre source » (link only, ADR rules), if the owner wants a second site.
3. « one of » prerequisites can't be auto-ticked by « Terminer avec ses prérequis »: offer the choice in the drawer.
