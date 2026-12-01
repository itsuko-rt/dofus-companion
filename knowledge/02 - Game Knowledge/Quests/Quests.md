---
type: research
topic: Quests
source_name: Game files via dofus-sqlite
source_url: https://github.com/ledouxm/dofus-sqlite/releases/tag/v6.0_3.7.14.18
source_type: game-files
game_version: "3.7.14.18"
researched: 2026-11-19
last_verified: 2026-11-20
confidence: high
verification: VERIFIED
---

# Quests

| Fact (3.7.14.18) | Value |
|---|---|
| Quests / steps / categories | 1,984 / 2,233 / 44 |
| Graph nodes / edges | 5,050 / 5,607 (`requires` 4,427, `excludes` 236, `any_of` 228, `in_dungeon` 716) |
| Quests whose conditions are fully interpreted | 1,363 / 1,984 |
| « Offrande à … » condition `Ad=<n>` | VERIFIED 2026-12-01 (3.7.14.18): `n` is the id of an `almanax` calendar entry; for all 373 offerings the first objective asks that entry's quantity and item. The drawer shows the next day that entry is the day's own offering (`nextOfferingDay`, 4 years ahead): 371 get a day; Bryss (a season entry) and Yalpriaf (29 February: the 2028 one goes to an exact-year event entry, so its next day is 29 February 2032, past the window) get none in that window ([[2026-12-01 Almanax offering day]]). 387 quests carry `Ad=`: the 373 offerings plus 14 second quests of a day (treasure hunts, « La fête aux tire-fesses »…), linked from the home card ([[2026-12-01 Almanax card quest links]]) |
| Quests with a Dofus Pour Les Noobs link (title match, ADR-0014) | 1,571 / 1,984 (1,554 / 1,594 outside the Almanax); plus 373 Almanax offerings linked to the calendar page (ADR-0015). The quest map's guide filter uses the same count (`guidedQuests` in `/api/graph`) |
| Quest page first load (measured, not a game fact) | Map shown after 0.3 s unthrottled, 5.4 s on Fast 3G + 4x CPU (6.3 s before the `/api/graph` preload); the region list is in the static HTML since run 38 (0.7 s on that profile): [[Architecture#Quest page first load (measured 2026-12-01)]] |
| Longest `requires` chain | starts at quest 55 "Entraînement avec Tarche" (see `data/report-3.7.14.18.json`) |

**Start conditions:** each quest's `startCriterion` uses codes such as `PL` (level), `Qf` (quest done), `Qa` (quest active), `OA` (achievement). Meanings: [[Game Mechanics#Condition codes]].

## Class-specific quests (VERIFIED, 3.7.14.18, checked 2026-11-20)
40 quests have a class condition (`PG=<breed id>`). Every one of the 19 classes has:
- an Astrub class quest (level 12–20, after "Conseil de classe", 2009);
- a temple "Dévotion à …" (level 30, after quest 1958, subscribers only).

Two more quests have a per-class branch: "Ça sent le gaz" (1960) and "La colère des dieux" (1938).

**On the site (since 2026-11-20, `src/class-quests.ts`):** once a character has a class, the quest tracker lists its 4 class quests with their status and hides only the quests *exclusive* to another class (also left out of region counts). General quests and per-class-branch quests are never hidden. With no class chosen, nothing is hidden.

Data quirk: quest 775 is named "Dévotion à Sadida" but is the Zobal one (`PG=14`). It is shown as in the game files. The game data does not say which *general* quests suit a class; that would be COMMUNITY advice. Details: `docs/GAME_DATA_AND_PRODUCT_AUDIT.md` §3.

**Next step on a locked chain (2026-12-01, `nextOnTheWay` in `src/views.ts`):** a locked quest's drawer counts the quests and achievements still to finish before it and lists those available now. It walks the same prerequisites as « Terminer avec ses prérequis » (`prerequisitesToComplete`): at a « OU » choice only the first option is counted, and the drawer says so. Shown only when more than one step remains and at least one is available ([[2026-12-01 Next step on a locked quest chain]]).

**Filters that grey out a whole region (2026-12-01):** the status and guide filters are saved in the browser and dim the quests that do not match. When no quest of the region matches, the map says so with « Réinitialiser les filtres » (status, guide and both checkboxes back to their defaults); when the checkboxes hide every quest, the empty map offers the same button ([[2026-12-01 Empty quest filter notice]]).

**Recommended regions (2026-12-01, `isRecommended` in `src/regions.ts`):** a region or divine dimension is « conseillée » when the middle half of its quest levels (first to third quartile, from the game's `level_min`) covers the character's level, give or take 5 below and 10 above, and at least one quest the character can start now has a level from 30 below to 10 above its own (since [[2026-12-01 Recommended regions by startable quest]]; before, any available quest counted, so Archipel de Valonia, Sufokia and Eliocalypse, quartiles 50–200, were offered over most of the level range, 120 included, for their level-50 quest). Before, the full min–max range was used, so Île de Frigost (228 quests, levels 1–200, quartiles 120–190) was recommended at level 1 for its single level-1 quest. On 3.7.14.18 every level from 1 to 200 still gets at least one recommendation (level 1: Incarnam only). The rule is a site heuristic over game data, not a game fact ([[2026-12-01 Recommended regions by typical level]]).

**Objective links (2026-11-20, `src/objective-targets.ts`):** the quest drawer's « Où trouver » section reads the monsters and items named by the game's objective templates (kill, bring back, show, use, craft). It matches them by exact game name: about 99% resolve (1,369 of 1,382 monster objectives, 2,567 of 2,579 item ones). It shows the zones where each monster lives and where each item comes from (profession, recipe, or dropping monsters). Free-text objectives are not parsed.

**Objective sheet links (2026-12-01, branch `agent/2026-12-01-quest-target-links`, not merged):** each matched monster and item now carries its encyclopaedia sheet, linked in « Où trouver » and inside the objective text of « Étapes et objectifs » (so every soul of « L'éternelle moisson », quest 439, opens its archmonster or boss sheet). A name shared with an « (Expéditions) » copy links the regular monster. Monsters without a named zone (dungeon bosses) are now listed too, as « zone non renseignée ».

**Known limits** (`docs/RAPPORT_SUIVI_QUETES.md` §4):
- Frigost and Vulkania chains are very wide;
- the 390 Almanax quests aren't linked to dates;
- "one of" prerequisites can't be auto-ticked.
