---
type: session
date: 2026-12-01
---
# 2026-12-01 DPLN coverage closed

## What changed
- The 40 quests outside the Almanax that had no Dofus Pour Les Noobs link were looked at one by one: the cached sitemap was searched again, and 13 candidate pages were opened by hand (title and subject only, nothing copied).
- 11 quests now link a page seen to guide them, through a short table of checked pages, `CHECKED_PAGES` in `src/guides.ts`, applied as rule `checked` (status `checked_by_hand`) only to a quest still unlinked, whose name no other quest bears, while the sitemap has that slug once ([[ADR-0016 DPLN pages checked by hand fill the last quest links]]).
- Quest drawer: for these links it says the page address does not repeat the quest title and that the page was opened by hand.
- Import re-run (`npm run import -- --tag v6.0_3.7.14.18`): « DPLN guides 1582/1984 (+373 Almanax calendar) »; achievement links unchanged (363).

## Final coverage (3.7.14.18, sitemap of 2026-12-01)
| | Quests |
|---|---|
| Per-quest page | **1,582** (1,532 exact, 19 variant, 20 series, 11 checked by hand) |
| Almanax calendar page | **373** |
| No link | **29** |
| Total | 1,984 |

Outside the Almanax: 1,565 / 1,594 (1,554 before).

## Per-quest table
| Id | Quest | Region | Status | Reason |
|---|---|---|---|---|
| 56 | La serveuse Dame Cloude | Alignement Bonta | linked, checked | slug keeps an older title (`la-tenanciegravere-dame-cloude`) |
| 164 | Bienvenue au Krazybwork saloon | Camps des Bworks et des Gobelins | linked, checked | typo in the slug (`krazybwok`) |
| 650 | L'essentiel est dans Lac Gelé | Île de Frigost | linked, checked | page title adds « le » |
| 711 | La fatalité | Île de Frigost | linked, checked | `la-fataliteacute-prologue` |
| 737–740 | Le Safari des âmes moniaques / hygdales / andalires / nésiques | Archipel de Vulkania | linked, checked | one page `le-safari-des-acircmes` for the four |
| 2091 | Le monde à l'envers | Événements | linked, checked | `le-monde-a-l-envers-partie1` starts it and links part 2 |
| 2511 | Premières armes | Tutoriel guidé | linked, checked | two pages of that name; `premieres-armes` is the 3.6 tutorial quest, the other the archive of the one removed in 2.29 |
| 2557 | L'amour est aveugle | Krosmoz | linked, checked | slug `l-amour-aveugle` drops « est » |
| 458–469, 708, 715, 940, 1617, 1679, 1843 | Chasse au Dopeul (18 classes) | Quêtes de temple | none | no page; `chemin-optimal--dopeuls` (opened) is a route between temples that names the quests without explaining them |
| 470 | Un bon gros par dix-neuf | Quêtes de temple | none | only named on that route page |
| 1457, 1459, 1460 | Apprentissage en tirage d'oreilles; Maîtrise en flanquage de rouste; Doctorat en bottage de fesses | Justiciers | none | no page; `nouvelle-fourneacutee-de-justiciers` (opened) only lists titles |
| 1458 | Licence en distribution de pains | Justiciers | none | `distribution-de-pains-zizanesques` (opened) guides another quest |
| 229 | Le déguisement du Koalak | Montagne des Koalaks | none | no page |
| 494 | Le Grand Manitou | Cania | none | only `le-petit-manitou`, another quest name (not opened) |
| 630 | On recherche le Comte Harebourg | Avis de recherche | none | no wanted-poster page; Harebourg pages are about his dungeon |
| 679 | Les indésirables | Île de Frigost | none | no page |
| 1930 | On recherche le Sans Visage | Avis de recherche | none | no page |
| 2462 | Altéré Go ! | Temporis | none | `l-enfer-des-alteres` (opened) guides another quest |

The same table, kept up to date, is in [[Quests#DPLN guide coverage (closed 2026-12-01)]].

## Why
The owner asked whether every quest has its DPLN guide. A rule could not reach these pages without guessing, so each was opened once and listed by name; the rest are recorded with their reason so the owner sees exactly which quests have no guide.

## Files affected
- `src/guides.ts`, `components/quests/QuestDrawer.tsx`, `tests/objectives-guides.test.ts`, `e2e/ui.spec.ts` (quest 56 now has a guide: the « no guide » checks use Justiciers quest 1457).
- Notes: ADR-0016, the ADR index, Quests, Data Pipeline, Database Schema, Community Sources, Verification Status, `docs/PROJECT_OVERVIEW.md`, dashboards `00`, `01`, `03`, `05`, this note.

## Tests performed and results
- `npm run typecheck`: clean. `npm test`: 204/204 passed (1 new unit test for the `checked` rule and its three guards; the real-data test checks every checked page still matches and that « Premières armes » gets the tutorial page).
- `npx next build`: OK. E2E on `next start` port 3100, full suite after the last code change: 104 passed, 1 skipped by design, 0 failed. Server stopped afterwards.
- Browser pane: `/api/quests/56` returns the checked link; the open drawer still showed « no guide » because the pane's HTTP cache held the old answer (`max-age=3600`); the E2E run on a fresh browser shows the new text.

## Remaining issues
- Pages were checked by title and subject, not read in full (COMMUNITY).
- After an import, a browser that cached `/api/quests/<id>` keeps the old guide answer up to an hour (existing cache policy, not changed here).

## Next recommended actions
- On the Dopeul temple quests, say in the drawer that DPLN has a route page for the daily Dopeul fights, labelled as a route, not a guide (would need a product decision on non-guide links).
- Re-check the 29 when the sitemap cache is refreshed (a week), by re-running the same search.
