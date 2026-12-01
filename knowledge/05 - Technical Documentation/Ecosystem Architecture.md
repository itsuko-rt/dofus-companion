---
type: architecture
date: 2026-11-21
---
# Ecosystem architecture

How the Atlas modules connect, so a player moves between related information without searching again. Research behind it: [[Competitor Analysis]], [[Teckium Tool Analysis]], [[Desktop Companion Research]]. Data rules: [[ADR-0001 Game data from the game files]], [[ADR-0003 Link community sites, never copy them]].

## Modules and links (implemented 2026-11-21 unless marked)
```mermaid
graph LR
  Quest[Quêtes] -- objectives name --> Monster[Monstre]
  Quest -- objectives name --> Item[Objet]
  Monster -- drops, base rate per grade --> Item
  Monster -- lives in --> Zone
  Monster -- boss of --> Dungeon[Donjon]
  Dungeon -- key --> Item
  Dungeon -- achievements --> Ach[Succès]
  Zone -- resources --> Item
  Item -- recipe --> Item
  Item -- profession --> Job[Métier]
  Item -- set --> Set[Panoplie]
  Item -- Dofus guide --> Dofus
  Ach -- objective place --> Monster
  Ach -- objective place --> Zone
  Level[Mon niveau] --> Zone
  Level --> Dungeon
  Item -- add --> Atelier
  Dofus -- step-by-step --> Companion[Compagnon]
  Ach -- pin --> Companion
```
Every arrow is a link on the page, and most also exist in the other direction. For example, an item sheet lists the monsters that drop it, and the monster sheet lists the item.

## Encyclopaedia (`/encyclopedie`)
- **Sheets:**
  - `monstre/<id>-<slug>`: grades, zones, drops, dungeons where it is the boss, quests and achievements;
  - `objet/<id>-<slug>`: effects, set, recipe, dropped by, harvested in, opens (dungeon key), quests that ask for it, used in recipes;
  - `donjon/<id>-<slug>`: bosses, key, zone, rooms, achievements;
  - `zone/<id>-<slug>`: monsters (regular ones apart from the rest), resources, dungeons, achievements;
  - `panoplie/<id>-<slug>`: items and set bonuses.
- **Code:** `src/encyclopedia.ts` (server) and `src/encyclopedia-shared.ts` (client-safe: URLs, `dropOdds`).
- **Index:** one index per database file, built in about 0.4 s on first use: the search list, quest↔monster and quest↔item from the objective templates (`src/objective-targets.ts`), ingredient→recipes, resource→zones, key→dungeon, and objective name→achievements. After that, a sheet loads in about 5 ms (measured locally).
- **Search:** `GET /api/encyclopedie/search?q=&kind=`. Every word must match, accents are ignored. Exact names come first, then regular monsters before summons, quest and wanted variants of the same name.
- **Drop odds** (`components/encyclopedia/DropOdds.tsx`): the exact probability over N fights from a rate. The rate starts at the game's base rate. Prospection and bonuses are **not** applied, because their rule is not in the game files.

## Atelier (`/metiers/atelier`)
- A craft list for the active character, kept in this browser (`atlas:atelier:<characterId>`).
- `GET /api/atelier?lines=id:qty,…&sub=1` adds up the ingredients using the game recipes (`src/atelier-shared.ts` `expand`):
  - optional sub-crafts, with a depth and cycle guard;
  - « J’ai » column; done crafts are left out of the totals;
  - a share link.

## Companion (`/compagnon`)
See [[Companion Window]] and [[ADR-0008 Companion window in the browser]].

## Smaller links added
- Achievement objectives that name a monster, zone or dungeon link to its sheet.
- « Où aller » dungeon rows open the dungeon sheet.
- The Succès page accepts `&a=<id>` to open one achievement.
- Names on the level page link to the sheets.
- The menu entry « Cartes » became « Encyclopédie », which links to `/carte`.
- On the agent branches of 2026-12-01 (not merged):
  - Équipement cards link to the item, set and ingredient sheets.
  - Every « butin : » monster links to its monster sheet (`SourceLabel`, so on the professions, workshop, equipment, quest drawer and Almanax). `DropSource` carries `monsterId` for that.

## Not built, and why
See the « Do not build » list in [[Competitor Analysis]]: prices, breaking and runes, the profession XP formula ([[ADR-0007 Profession XP comes from the player's screen]]), breeding, maps, multi-account tools.

## Next steps (planned)
Their place in the overall order: [[01 - PROJECT ROADMAP]].

1. **Sitemap and SEO:** dungeons and zones are in the sitemap since 2026-11-21 (624 URLs, every one crawled by the E2E suite). Since 2026-12-01 (`agent/continuous`, not merged) items, monsters and sets (about 27,700) have one sitemap per kind, `/encyclopedie/sitemap/{objets,monstres,panoplies}.xml` (`app/encyclopedie/sitemap.ts`, `sheetHrefs` in `src/encyclopedia.ts`), all listed in robots.txt next to `/sitemap.xml`; no sitemap index file, robots.txt is enough. The E2E suite loads five sheets per kind.
2. **Encyclopaedia filters:** items by type and level, like the equipment page. Built since run 15 of 2026-12-01: `/encyclopedie/objets` (a plain GET form, the filter lives in the URL; `parseItemFilter` and `itemFilterQuery` in `src/encyclopedia-shared.ts`, `loadItemList` in `src/encyclopedia.ts`, 100 items per page by level then name; « all types » leaves out the game type « Objet invisible »; branch `agent/continuous`, not merged). That page's cards link to the item, set and ingredient sheets since 2026-12-01 (branch `agent/2026-12-01-equipment-sheet-links`, not merged). Monsters by race and level since run 19 of 2026-12-01: `/encyclopedie/monstres` (`parseMonsterFilter`, `monsterFilterQuery`, `loadMonsterList`; a monster is listed when one of its grades is in the range, no upper level by default since grades go up to 2400; « all races » leaves out the `NOT_REGULAR` races of `src/zones.ts`, choosing one shows them; branch `agent/continuous`, not merged).
3. **More companion guides:** a region's quests, a dungeon's achievements, the atelier list as a checklist.
4. **Archmonster and wanted-poster checklists** per character, from the `monster` races and zones in the data. Archmonsters are built since 2026-12-01 (`/encyclopedie/archimonstres`, `loadArchmonsters` in `src/encyclopedia.ts`, ticks in localStorage per character; branch `agent/2026-12-01-archmonster-checklist`, not merged). Wanted posters are built since 2026-12-01 too (`/encyclopedie/avis-de-recherche`, `loadWanted` in `src/encyclopedia.ts`, the same component with a « Série » filter, ticks under `atlas:avis-de-recherche:<character id>`; the « On recherche … » quest is matched by name with `wantedKey`, 80 of the 96 targets get one; branch `agent/2026-12-01-wanted-poster-checklist`, not merged). Since run 10 of 2026-12-01 the ticks of both lists live on the character (`checklists`, validated by `sanitizeCharacter`) and sync with the account; ticks under the old browser keys are moved over once ([[ADR-0013 Checklists are stored on the character]], branch `agent/continuous`, not merged).
5. **Backup and export** of a character to a file: already built (2026-11-19, « Sauvegarde » on the Personnages page), with no automated test.
