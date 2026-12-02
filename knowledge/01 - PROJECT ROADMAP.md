---
type: roadmap
updated: 2026-12-01
---
# Project roadmap

The one list of what is done, what comes next, and what is blocked. Statuses were checked against the code and git on 2026-11-25.

It merges four notes, now archived with their full text: [[Product Roadmap]] (the original five phases), [[Milestones]], [[Priorities]] and [[Feature Backlog]]. The principles are in [[Vision and Goals]].

**Status words:**
- **done:** implemented and tested;
- **in progress;**
- **planned:** agreed, not started;
- **idea:** not agreed;
- **blocked:** waiting on something;
- **rejected.**

## Priorities (in order)
1. **Trust in the scanner:** the owner tests it on real DOFUS lists, then it is calibrated on what was missed.
2. **Merge the open work:** `feature/atlas-ecosystem` → `develop` → `main` (owner).
3. **Launch blockers:** see [[Release Checklist]] and [[03 - DEVELOPMENT STATUS#Blocking a public launch]].
4. **Data foundation:** findings M2–M4 in [[04 - TECHNICAL DEBT]]. This must come before the equipment builder and the progression planner.
5. **Player value:** the ecosystem next steps below (« Que faire maintenant ? » on the home page is done).
6. **Class content (layer B):** sourced Crâ and Pandawa advice, only from sources that pass [[Verification Status]].

**Out of scope for now:**
- an in-site map ([[ADR-0005 Remove the in-site map]]);
- XP and kamas routes (no verified data);
- an optimisation solver (Fashionista links instead);
- prices, breaking and runes ([[Competitor Analysis]]).

## The original five phases (from `docs/RAPPORT_ARCHITECTURE.md` §9)
| Phase | Status |
|---|---|
| 1. Data foundations: import, condition parser, graph compiler | **done** (`scripts/import.ts`, `src/criteria.ts`, `src/graph.ts`). The deeper foundation work is M2–M8 |
| 2. Quest map: graph views, quest sheet, tracking | **done**, redesigned after N1ark |
| 3. Encyclopaedia, Crâ and Pandawa | **done**: spells of all 19 classes, achievements, Dofus, equipment, builds. Dungeon, monster, zone, item and set sheets since 2026-11-21 |
| 4. Accounts and progress | **done**, with SQLite instead of Postgres ([[ADR-0002 SQLite for game and account data]]). The N1ark import is still an idea |
| 5. Community content: routes, sourced guides, post-patch review | **not started** |

## Backlog
| Feature | Status | Source or note |
|---|---|---|
| Windows game companion: character detection from the window title, quest and achievement recognition, sync to the site | **built** 2026-11-25, all 9 phases; **accuracy on real game lists not measured yet** (owner test) | [[Game Companion Design]] |
| Scanner accuracy on real DOFUS screens | **in progress** (owner test) | [[Character Sync OCR]] |
| Companion window checked above the running game | **in progress** (owner test) | [[Companion Window]] |
| Game data foundation: quest objectives with game ids, all subareas (dungeons), drop fields, integrity gate after import | planned | M2–M4, M8 in [[04 - TECHNICAL DEBT]] |
| In-game checks: monster XP, profession XP panel, one spell tooltip | planned (owner, in game) | M5, M6 |
| E-mail provider for password reset and verification | **blocked** (choice of provider) | `docs/RELEASE_READINESS.md` |
| E-mail verification at sign-up | blocked (needs the e-mail provider) | Also stops registration enumeration |
| "Log out other devices", idle session timeout | planned (not in the code) | `docs/SECURITY_AUDIT.md` F10 |
| Terms of service page | planned (no route yet) | [[GDPR and Privacy]] |
| « Que faire maintenant ? » on the home page | **done** 2026-11-30: next Dofus and dungeons at your level, next to the quests and almost-finished achievements already there. The « score à la Mazakiel » of the report was not built (no agreed formula) | `docs/RAPPORT_SUCCES_SCAN.md` §8, [[2026-11-30 Que faire maintenant on the home page]] |
| Full scan history (only the last 8 were shown) | **built and tested** 2026-12-01 on `agent/continuous` (not merged): « Afficher tout l’historique » in the same card instead of a separate page, every entry (up to 200) undoable, [[2026-12-01 Full change history]] | `components/scan/ScanView.tsx` |
| Encyclopaedia: sitemaps for about 27,700 item, monster and set sheets | **built and tested** 2026-12-01 on `agent/continuous` (not merged): one sitemap per kind listed in robots.txt, sampled E2E crawl. Not submitted to search engines (needs hosting) | [[Ecosystem Architecture]], [[2026-12-01 Encyclopaedia sitemaps]] |
| Encyclopaedia filters (items by type and level, monsters by race and level) | built and tested on `agent/continuous` (2026-12-01, `/encyclopedie/objets` and `/encyclopedie/monstres`, not merged; each monster sheet links « Tous les monstres de race … » to that filtered list, [[2026-12-01 Monster race link]]). The other half, equipment cards linked to the sheets (item, set, recipe ingredients), is built and tested on `agent/2026-12-01-equipment-sheet-links` (not merged) | same, [[2026-12-01 Equipment cards link to the sheets]] |
| Player-walk fixes: Almanax markup, same-name Dofus, suggested regions, twin quests, counts from the data | **built and tested** 2026-12-01 on `agent/continuous` (not merged) | [[2026-12-01 Player walk and game markup]], [[2026-12-01 Twin quests told apart]] |
| Quest tutorials: more DPLN links without guessing | **built and tested** 2026-12-01 on `agent/continuous` (not merged): 1,582 / 1,984 quests linked (1,390 before; 11 pages checked by hand, [[ADR-0016 DPLN pages checked by hand fill the last quest links]]), rule shown in the drawer, guides counted per region. The 373 Almanax offerings link DPLN's calendar page, said as such ([[ADR-0015 Almanax offerings link the DPLN calendar page]]). The quest map filters quests with / without a guide ([[2026-12-01 Quest guide filter]]). Offering sheets give their next day from the game calendar ([[2026-12-01 Almanax offering day]]); the home Almanax card links the day's quests ([[2026-12-01 Almanax card quest links]]). The guide link sits right after the unlock conditions in the drawer, no longer last ([[2026-12-01 Quest guide link higher in the drawer]]). Coverage closed: 29 quests have no DPLN guide, each with its reason in [[Quests#DPLN guide coverage (closed 2026-12-01)]] (18 Dopeul temple quests, 4 Justiciers degrees, 2 wanted posters, 5 others). A re-import shows at once in open browsers (ETag, [[ADR-0017 Game-data answers are revalidated with an ETag]]) | [[2026-12-01 DPLN guide coverage]], [[ADR-0014 DPLN links accept slug spellings, plural variants and series pages]] |
| `/builds`: builds the character can wear ranked before higher-level ones | planned (walk finding 4) | [[2026-12-01 Player walk and game markup]] |
| Quest page loads in two steps: measure on a slow profile | **measured and improved** 2026-12-01 on `agent/continuous` (not merged): map shown after 6.3 s on Fast 3G + 4x CPU, 5.4 s with an `/api/graph` preload (0.3 s unthrottled). Since run 38 the region list comes with the static HTML (in the DOM at 0.7 s instead of 5.3 s, same profile; [[2026-12-01 Quest region list before the graph]]). Since run 39 the browser downloads a compact graph (103 KB gzip instead of 135 KB; map time unchanged, [[2026-12-01 Compact quest graph download]]). Left: the map itself, which waits for the flow-graph chunk and about 1.2 s of hydration at 4x CPU; our graph code is about 0.3 s of it ([[2026-12-01 Quest page first load]]) | same |
| Locked quest: which quests of its chain can be done now | **built and tested** 2026-12-01 on `agent/continuous` (not merged): the drawer counts the steps left and lists the available ones ([[2026-12-01 Next step on a locked quest chain]]). Performance work on the quest pages paused at the owner's request | `src/views.ts` `nextOnTheWay` |
| Home « Prochain Dofus »: first doable quest of a locked chain | **built and tested** 2026-12-01 on `agent/continuous` (not merged) ([[2026-12-01 Next Dofus step on the home page]]) | `components/Home.tsx` |
| Dofus page: first doable quest of a locked chain on each card | **built and tested** 2026-12-01 on `agent/continuous` (not merged) ([[2026-12-01 Next step on the Dofus cards]]) | `components/progression/DofusView.tsx` |
| Quest map sidebar: « En cours » list of the quests marked in progress | **built and tested** 2026-12-01 on `agent/continuous` (not merged) ([[2026-12-01 In-progress quests in the tracker]]); region rows count them and the list shows 10 before « Voir les N autres » ([[2026-12-01 In-progress count per region]]); a closed group's header carries the count of its rows ([[2026-12-01 In-progress count on closed groups]]); the list shows 5 since the phone-width review, so the regions start on the first screen ([[2026-12-01 Quest menu phone review]]); filter count on the folded « Filtres » button, « en cours » and « < 1 % » in the phone summary line, full names on hover ([[2026-12-01 Quest menu filter count and summary line]]); the recommended regions named at the top of the list ([[2026-12-01 Recommended regions named]]), chosen by the middle half of their quest levels so Frigost is not offered at level 1 ([[2026-12-01 Recommended regions by typical level]]), and only with a startable quest near the character's level ([[2026-12-01 Recommended regions by startable quest]]) | `components/quests/QuestTracker.tsx` |
| Quest map: say when the filters grey out a whole region | **built and tested** 2026-12-01 on `agent/continuous` (not merged): notice and « Réinitialiser les filtres » ([[2026-12-01 Empty quest filter notice]]) | `components/quests/QuestTracker.tsx` |
| GUI: keep the pages, fix the frame (owner focus from 2026-12-02) | direction decided ([[ADR-0018 GUI direction - keep the pages, fix the frame]]); steps 1 (five labelled sections and a phone tab bar), 2 (one page header with the breadcrumbs inside), 3 (sync tools in sight), 4 (phone footer), 5 (new-character hero), 6 (builds filters) and 7 (768 px bar) **built and tested** 2026-12-02 on `agent/continuous` (not merged); « Next » items 1 (quest list on phones), 2 (builds filters at 768 px), 3 (phone title bands), 4 (one `SourceNote` for source notes) and 5 (job levels in the Métiers list) **built and tested** the same day; a fresh « Next » list (walk of 2026-12-02 at 375 px and 800 px) holds the following GUI steps; its items 1 (« Page introuvable ») and 2 (phone home without a character) **built and tested** the same day, then items 3 (Compagnon tools first on a phone), 4 (readable quest header bar) and 5 (Dofus egg when the icon is missing); a third « Next » list (short walk at 375 px) holds the following steps; its items 1 (in-page sideways-scroll check in the 375 px crawl; nothing flagged) and 2 (Succès title line not cut) **built and tested** the same day; the fourth and fifth « Next » lists **built and tested** 2026-12-02 and 2026-12-03 (the fifth's items 4 and 5: three zones then « Voir les N autres zones » on « Que faire à mon niveau », Dofus card sources on two lines); a sixth « Next » list (walk of 2026-12-03 at 375 px): items 1 (Encyclopédie chips 44 px), 2 (jump line on the level page) and 4 (44 px breadcrumb links) **built and tested** 2026-12-03, item 3 (quest map phone framing: first quest at zoom 1) **built and tested** 2026-12-03; a seventh « Next » list (short walk at 375 px) is **planned** | [[GUI Audit and Plan]] |
| More companion guides (region quests, dungeon achievements, atelier checklist) | planned | same |
| Archmonster and wanted-poster checklists | archmonsters built and tested on `agent/2026-12-01-archmonster-checklist` (not merged), [[2026-12-01 Archmonster checklist]]; wanted posters built and tested on `agent/2026-12-01-wanted-poster-checklist` (not merged), [[2026-12-01 Wanted-poster checklist]]; ticks synced with the account on `agent/continuous` (not merged), [[ADR-0013 Checklists are stored on the character]] | same |
| Backup and export of a character to a file | **built** 2026-11-19 (found 2026-12-01: « Sauvegarde » on the Personnages page, Exporter / Importer of all characters as JSON, `exportBackup` / `importBackup` in `components/useCharacter.ts`). No automated test | same |
| Class guides with sourced advice (layer B) | planned | [[Cra]], [[Pandawa]] |
| Label event-only zones (Nowel) on the level page | idea (no game-data flag found) | `docs/PR2_TECHNICAL_REVIEW.md` §12 |
| Nonce-based CSP | idea | `next.config.ts` still uses `'unsafe-inline'` |
| Self-host the tesseract model | idea | Removes the jsDelivr dependency |
| tesseract.js 7 | idea | Needs a scanner retest |
| N1ark progress import | idea | Export format UNVERIFIED |
| Keyboard navigation of the quest graph | idea | |
| Recommended routes, XP and kamas routes (layer C) | **blocked** (no verified data) | [[XP Routes]], [[Kamas Routes]] |
| In-site map, optimisation solver | **rejected** | [[ADR-0005 Remove the in-site map]] |

Before starting one of these, write a spec with [[Feature Specification]].

## Done
| Date | Milestone | Commits |
|---|---|---|
| 2026-11-19 | Quest graph, spells, Fashionista builds, accounts, achievements, Dofus, equipment, quest tracker, scanner v1, visual redesign, launch preparation | `1c8b1c3` … `71e79b0` |
| 2026-11-19/20 | First security audit, Playwright E2E | `320c1ef`, `6f38cc6` |
| 2026-11-20 | Professions guide, map removed, pre-launch security audit, knowledge base | `3f64221`, `02b400a`, `72ad961`, `8b16623` (on `main`) |
| 2026-11-20 | Game data foundation (classes, monsters, drops, XP), all 19 classes, class-aware progression, level page, Almanax, profession calculator, PR #2 fixes | `77a772e` … `25f2a8a` (on `develop`) |
| 2026-11-21 | Succès redesign, visual redesign, refinement | `b9f9a29`, `99bec5c`, `0ef399a` (on `develop`) |
| 2026-11-21 | Encyclopaedia, atelier, drop odds, companion window, sitemap | `a274a82`, `5503976` (on `feature/atlas-ecosystem`) |
| 2026-11-23 | Scanner that saves what it reads, window sharing with a frame | `e1da0c2`, `8ffe8b7` (on `feature/atlas-ecosystem`) |
| — | **Public launch** | planned |

Commit-by-commit history for 2026-11-19 and 2026-11-20: [[2026-11-19 log]] · [[2026-11-20 log]] (archived). After that: [[Session Summaries]].
