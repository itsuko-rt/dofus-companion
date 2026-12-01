---
type: adr
status: accepted
date: 2026-12-01
---
# ADR-0013 Checklists are stored on the character

Decided by the `atlas-dev` agent under [[ADR-0012 atlas-dev runs continuously and decides alone]].

## Context
The archmonster and wanted-poster checklists ([[2026-12-01 Archmonster checklist]], [[2026-12-01 Wanted-poster checklist]]) kept their ticks in the browser only, under `atlas:archimonstres:<character id>` and `atlas:avis-de-recherche:<character id>`. A player who signs in on another device lost them. The character's `done` list could not hold them: it accepts graph node ids only (`quest:N`, `ach:N`, `dungeon:N`, `obj:N`), and those ids feed the quest engine and the history.

## Decision
1. **A new optional field on the character JSON:** `checklists`, an object with at most two keys, `archimonstres` and `avis-de-recherche`, each a list of monster ids.
2. **Validation in `sanitizeCharacter`** (`src/character.ts`), which the browser and the server both use:
   - unknown keys are dropped;
   - an id must be an integer from 1 to 999,999,999; duplicates and anything else are dropped;
   - at most 2,000 ids per list;
   - the field is left out when every list is empty, so older characters keep exactly the same JSON.
3. **Not in `done` and not in the history.** The quest engine, the history and the undo never see checklist ticks.
4. **Old browser ticks move over once.** When a checklist page opens with a character, `adoptBrowserChecklist` (`components/useCharacter.ts`) adds the ids from the old key to the character (nothing is removed). The old key is deleted only after the saved character is read back with every id in it; if storage is blocked, the key stays and the move is tried again next time.
5. **No table change.** The `characters.data` JSON holds the field; the 2 MB body limit and the 20-character limit already bound it.

## Alternatives considered
- **Add `arch:N` and `wanted:N` to `done`:** mixes non-graph ids into quest progress, the history and the companion's writes.
- **A separate table and API:** more server code and a second sync path for a few hundred integers.
- **Keep them in the browser:** what players lose when they change device.

## Consequences
- Ticks sync with the account like the rest of the character and are part of the backup file.
- A backup exported before this change loads unchanged; one exported after, loaded by an older build, loses only the ticks (the old `sanitizeCharacter` drops the field).
- Ticks made with no character at all create a character, like quest ticks do; ticks stored under the default id `c0` before this change are not moved.
