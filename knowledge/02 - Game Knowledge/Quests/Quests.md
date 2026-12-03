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
| Quests with a Dofus Pour Les Noobs link (ADR-0014, ADR-0016) | 1,582 / 1,984 per-quest links (1,565 / 1,594 outside the Almanax; 11 of them pages checked by hand); plus 373 Almanax offerings linked to the calendar page (ADR-0015); 29 with none, listed in [[#DPLN guide coverage (closed 2026-12-01)]]. The quest map's guide filter uses the same count (`guidedQuests` in `/api/graph`) |
| Quest page first load (measured, not a game fact) | Map shown after 0.3 s unthrottled, 5.4 s on Fast 3G + 4x CPU (6.3 s before the `/api/graph` preload); the region list is in the static HTML since run 38 (0.7 s on that profile): [[Architecture#Quest page first load (measured 2026-12-01)]] |
| Longest `requires` chain | starts at quest 55 "Entraînement avec Tarche" (see `data/report-3.7.14.18.json`) |

**Start conditions:** each quest's `startCriterion` uses codes such as `PL` (level), `Qf` (quest done), `Qa` (quest active), `OA` (achievement). Meanings: [[Game Mechanics#Condition codes]].

## What the quest menu does (inventory, 2026-12-01)
Built and tested, on `agent/continuous` unless the commit is older. Read this before proposing quest-menu work: every row below already exists. Map = `components/quests/QuestTracker.tsx`, drawer = `components/quests/QuestDrawer.tsx`.

| Feature | Where | Since |
|---|---|---|
| One page per region (`/progression/quetes/<slug>`), chains drawn top to bottom, a chain folds by clicking its title | map | `1ab8c09` |
| Click opens the drawer; right click done / not done; Shift or Ctrl + right click done with all prerequisites; Ctrl + Z undo; « Aide » box lists these | map | `1ab8c09` |
| Deep link `#quest:<id>` opens the drawer on the right region, map centred (the initial framing targets the quest since run 68; before, it overrode the centring) | map | `0f9d234`, run 68 |
| Quest search across all regions | map toolbar | `1c8b1c3` |
| Filters: level, class, status, « Masquer les terminées », « Jusqu’à mon niveau »; folded « Filtres » button on phones counts the active ones | map toolbar | `1ab8c09`, `72db524` |
| Guide filter « Avec guide (n) / Sans guide (n) » | map toolbar | `3553eef` ([[2026-12-01 Quest guide filter]]) |
| Notice + « Réinitialiser les filtres » when the filters grey out the whole region | map | `8737ef1` |
| « Tout ce qui mène à … » chain view (focus), exclusive alternatives shown | map | `1ab8c09`, `c5d1c0a` |
| Class quests box; other classes' quests hidden; global progress bar | sidebar | `44c8c4d` (progress bar `0f9d234`) |
| « En cours · N » box (quests marked started), count per region row and per closed group | sidebar | `5e0eb74`, `37e7462`, `eb33c9d` |
| Recommended regions for the character's level, named with links | sidebar | `9cf9fdd`, `6f62921`, `e7743f9` |
| Region list in the static HTML; compact graph download | page load | `f702b3a`, `fc8e646`, `3c66e30` |
| Buttons: « J’ai terminé », « Je l’ai commencée », « Terminer avec ses prérequis », « Annuler » | drawer | `1c8b1c3`, `0f9d234`, `1ab8c09` |
| « Terminer avec ses prérequis » at a « OU » choice: one select per open choice on the way picks the branch marked done (first option by default); « Il reste N étapes » follows the pick; undo unchanged | drawer | run 66 ([[2026-12-01 OU choice branch pick]]) |
| Map Shift / Ctrl + right click on a quest whose way crosses an open « OU » choice opens the drawer (branch picker) instead of marking the first option; « Aide » says so | map | run 68 ([[2026-12-01 Map OU choice opens drawer]]) |
| « Copier le lien »: copies the `#quest:<id>` address of the quest's region page (quests only, not achievements) | drawer | run 65 ([[2026-12-01 Copy quest link]]) |
| Description, start NPC and zone, objectives, rewards (items, titles, emotes, ornaments linked) | drawer | `2cfed11`, `be3900e`, `4b50465` |
| Objective monsters and items link to their sheets; « Où trouver » with zones, dungeon of a boss, race when no zone | drawer | `013ef54`, `7cf52ac`, `7a353f8` |
| « Pour la débloquer » and, when locked, « Il reste N étapes … À faire dès maintenant » | drawer | `92c129b` |
| DPLN guide link (or calendar page for Almanax offerings, or « no guide »), placed after the unlock block, with « vérifié le <date> » from `checkedAt` | drawer | `2cfed11`, `b938667`, `75f088a`, `a2aad8a` |
| « Ensuite, vous pourrez faire » (no quests it closes) and « Pendant cette quête » | drawer | `240b2d4`, `21f96f9` |
| « Nouvelles quêtes débloquées » after marking done | drawer | `2cfed11` |
| Twin quests told apart (« Une seule des deux peut être faite ») | drawer | `497796f` |
| Almanax offering: today or the next day it is asked | drawer | `0b1d580` |
| Full screen on phones; WCAG AA text on the parchment | drawer | `3dae54e`, `7b05693` |
| Status pill says « En cours » for a quest marked started and not done (same rule as the list, `listGroupOf` in `src/views.ts`); it showed the graph status (« Disponible ») | drawer | run 85 ([[2026-12-03 Quest pill, achievement undo, touch targets]]) |
| Phone (< 640 px): the region opens as a list grouped by status (`questListGroups` in `src/views.ts`), a tap opens the drawer; « Liste / Carte » switch; a deep link opens the map | map | run 75 ([[2026-12-02 Quest list on phones]]) |
| Phone list: « Verrouillées » and « Terminées » folded with their count, unless alone | map | run 76 ([[2026-12-02 Quest list groups folded]]) |
| Phone map: « Carte » first frames the first quest of the first chain at zoom 1 (names 12.5 px; was 55 %); deep links and list taps still frame their quest | map | run 88 ([[2026-12-03 Quest map framing on a phone]]) |
| Phone map: that first quest sits near the top of the pane (52 px down, was centred); zoom buttons 44 px | map | run 89 ([[2026-12-03 Map zoom buttons, Succes chips, map top framing]]) |
| Locked quest's first doable step also on the home « Prochain Dofus » and the Dofus page | home, `/progression/dofus` | `a76bd6d`, `9bb1868` |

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

## DPLN guide coverage (closed 2026-12-01)
Measured on 3.7.14.18 and the sitemap cached on 2026-12-01 ([[2026-12-01 DPLN coverage closed]]): of 1,984 quests, **1,582** link a page of their own (1,532 exact title, 19 plural/space variant, 20 series page, 11 checked by hand), **373** Almanax offerings link the shared calendar page, **29** have no link. « Opened » below means the page was opened by hand on 2026-12-01 and only its title and subject were read.

**Checked by hand (ADR-0016), 11 quests:**

| Id | Quest | Region | DPLN page | Why no rule finds it |
|---|---|---|---|---|
| 56 | La serveuse Dame Cloude | Alignement Bonta | `la-tenanciegravere-dame-cloude` | slug keeps an older title; page heading is the quest |
| 164 | Bienvenue au Krazybwork saloon | Camps des Bworks et des Gobelins | `bienvenue-au-krazybwok-saloon` | typo in the slug |
| 650 | L'essentiel est dans Lac Gelé | Île de Frigost | `lessentiel-est-dans-le-lac-geleacute` | page title adds « le » |
| 711 | La fatalité | Île de Frigost | `la-fataliteacute-prologue` | « (Prologue) » suffix |
| 737–740 | Le Safari des âmes moniaques / hygdales / andalires / nésiques | Archipel de Vulkania | `le-safari-des-acircmes` | one page for the four stages |
| 2091 | Le monde à l'envers | Événements | `le-monde-a-l-envers-partie1` | part 1 starts the quest and links part 2 |
| 2511 | Premières armes | Tutoriel guidé | `premieres-armes` | two pages of that name; the other (`premiegraveres-armes`) archives the quest removed in 2.29 |
| 2557 | L'amour est aveugle | Krosmoz | `l-amour-aveugle` | slug drops « est » |

**No link, 29 quests:**

| Id | Quest | Region | Status | Reason |
|---|---|---|---|---|
| 458–469, 708, 715, 940, 1617, 1679, 1843 | Chasse au Dopeul (18 classes: Crâ, Ecaflip, Iop, Osamodas, Eniripsa, Sacrieur, Enutrof, Sadida, Pandawa, Sram, Xélor, Féca, Roublard, Zobal, Steamer, Eliotrope, Huppermage, Ouginak) | Quêtes de temple | no page | only a route page, `chemin-optimal--dopeuls` (opened: an order of temples on a map image; it names the quests but does not explain them) |
| 470 | Un bon gros par dix-neuf | Quêtes de temple | no page | the same route page names it (as « dix-huit ») without guiding it |
| 1457 | Apprentissage en tirage d'oreilles | Justiciers | no page | `nouvelle-fourneacutee-de-justiciers` (opened) only lists titles of new Justiciers quests |
| 1458 | Licence en distribution de pains | Justiciers | page covers another quest | `distribution-de-pains-zizanesques` (opened) guides « Distribution de pains zizanesques » |
| 1459 | Maîtrise en flanquage de rouste | Justiciers | no page | as 1457 |
| 1460 | Doctorat en bottage de fesses | Justiciers | no page | as 1457 |
| 229 | Le déguisement du Koalak | Montagne des Koalaks | no page | no slug with « deguisement » or « koalak » |
| 494 | Le Grand Manitou | Cania | page covers another quest | only `le-petit-manitou` (another quest name; not opened) |
| 630 | On recherche le Comte Harebourg | Avis de recherche | no page | no « on-recherche » page for him; the Harebourg pages are about his dungeon and fights |
| 679 | Les indésirables | Île de Frigost | no page | no slug with « indesirables » |
| 1930 | On recherche le Sans Visage | Avis de recherche | no page | no slug with « visage » |
| 2462 | Altéré Go ! | Temporis | page covers another quest | `l-enfer-des-alteres` (opened) guides « L'enfer des Altérés » only |

**Known limits** (`docs/RAPPORT_SUIVI_QUETES.md` §4):
- Frigost and Vulkania chains are very wide;
- the 390 Almanax quests aren't linked to dates (OUTDATED since 2026-12-01: the 373 offerings show their next day, `0b1d580`; the 14 second quests of a day are linked from the home card);
- "one of" prerequisites can't be auto-ticked.
