---
type: status
updated: 2026-12-01
---
# Development status

A snapshot of where the project stands, checked against the code. Replace this snapshot after each significant session: the dated history belongs in [[Session Summaries]]. The earlier dated sections of this note (until 2026-11-23) stay in its git history and in the summaries they link to.

## Where we are
**Pre-launch. Not deployed.**

| Check | Result | When |
|---|---|---|
| `npm run typecheck` | clean | 2026-12-01 |
| `npm test` | 195/195 (on `agent/continuous`) | 2026-12-01 |
| E2E (Playwright, desktop and mobile) | 88 passed, 1 skipped by design, 0 failed (same branch) | 2026-12-01 |
| Production build | OK | 2026-12-01 |

## Branches
| Branch | Holds | State |
|---|---|---|
| `main` | Everything up to 2026-11-20: the map removal, the security audit, the vault | Stable |
| `develop` | +24 commits: game data foundation, all 19 classes, level page, Almanax, profession calculator, PR #2 fixes, Succès redesign | Not merged into `main` (PR #2) |
| `feature/atlas-ecosystem` | +5 on `develop`: encyclopaedia, atelier, drop odds, companion window, scanner that saves | Pushed; whether its PR is open was not checked (no `gh` here) |
| **docs/vault-cleanup** | This reorganisation of the vault, from `feature/atlas-ecosystem` | Local, 2026-11-25 |
| `agent/continuous` | The autonomous agent's runs since ADR-0012, one commit per task; latest: a region is recommended only when a quest the character can start now is near its level, so Valonia, Sufokia and Eliocalypse are no longer offered at level 120 ([[2026-12-01 Recommended regions by startable quest]]); before that, a region is recommended when the middle half of its quest levels covers the character's level, so Frigost is no longer offered at level 1 ([[2026-12-01 Recommended regions by typical level]]); before that, the region list names the regions recommended for the character's level in its profile box, up to 3 links ([[2026-12-01 Recommended regions named]]); before that, the quest map's folded « Filtres » button counts the filters that are on (phone), the phone summary line adds « N en cours » and « < 1 % », the « En cours » box gives full names on hover; the 404 seen in earlier runs was an old console entry, not a broken link ([[2026-12-01 Quest menu filter count and summary line]]); before that, the quest drawer shows the Dofus Pour Les Noobs guide link right after what unlocks the quest, instead of last ([[2026-12-01 Quest guide link higher in the drawer]]); before that, a review of the quest menu at phone and desktop width; the « En cours » box shows 5 quests instead of 10 so the region list starts on a phone's first screen, the other findings are listed for later runs ([[2026-12-01 Quest menu phone review]]); before that, a closed region group's header counts the quests marked « en cours » it hides, and the 10-quest cap of the « En cours » box has an E2E test ([[2026-12-01 In-progress count on closed groups]]); before that, the quest map's region rows count the quests marked « en cours » and the « En cours » box shows 10 before « Voir les N autres » ([[2026-12-01 In-progress count per region]]); before that, the locked cards of `/progression/dofus` name the first quest of their chain the character can do now ([[2026-12-01 Next step on the Dofus cards]]); before that, the quest map's sidebar lists the quests marked « en cours », each opening its sheet ([[2026-12-01 In-progress quests in the tracker]]); before that, the home « Prochain Dofus » names the first quest of a locked Dofus chain the character can do now ([[2026-12-01 Next Dofus step on the home page]]); before that, a saved filter that greys out a whole region is said on the quest map, with a reset button ([[2026-12-01 Empty quest filter notice]]); before that, a locked quest's drawer names the quests of its chain the character can do now and how many steps remain ([[2026-12-01 Next step on a locked quest chain]]); before that, the browser downloads a compact quest graph (`/api/graph/compact`, 103 KB gzip instead of 135 KB, map time unchanged, [[2026-12-01 Compact quest graph download]]); before that, the quest pages' region list comes with the static HTML, usable while the graph downloads (in the DOM at 0.7 s instead of 5.3 s on Fast 3G + 4x CPU, [[2026-12-01 Quest region list before the graph]]); before that, the /api/graph preload ([[2026-12-01 Quest page first load]]) | Pushed, not merged |
| **docs/system-documentation** | One note on the owner's wider tool ecosystem, out of this project's scope | Not merged, on purpose ([[06 - CLEANUP REPORT]]) |

## Completed (implemented and tested)
The modules are listed in [[00 - PROJECT DASHBOARD#What is built (implemented and tested)]]. Each one has unit tests, E2E tests, or both. The session that built it is in [[Session Summaries]].

## Done today on `agent/continuous` (built and tested, not merged)
- Player walk ([[2026-12-01 Player walk and game markup]]): Almanax and objective texts without raw `{{…}}`; same-name Dofus merged (31 cards); « Régions conseillées » only suggests places; twin quests 526/527 named by their start NPC, with « une seule des deux ».
- Counts read from the data: Dofus (31) and achievements (2 777) on `/guides`, `/progression/dofus`, `/progression/succes`.
- Builds the character can already wear come first on `/builds`, whatever the sort.
- Navigation (2026-12-02, `agent/continuous`, not merged): five sections named at every width (Accueil, Progression, Encyclopédie, Métiers, Builds); on phones a tab bar at the bottom of the screen; the characters page behind the always-shown character chip; Équipement linked from the Encyclopédie page with a breadcrumb. One page header (2026-12-02, same branch): every titled page uses the same band (`PageHero`) with its breadcrumbs at the top of it; the encyclopedia's radial-glow headers are gone; Builds and Compagnon gained breadcrumbs. Sync tools in sight (2026-12-02, same branch): the companion link always in the top bar (its status once paired), a « Synchroniser » card on the home page with the scanner and the companion; the bar no longer scrolls sideways at 768–1280 px (section icons hidden from 768 to 1023 px). Phone footer (2026-12-02, same branch): below 768 px no footer line; the fan-site notice sits in the top bar and opens the info links. New-character hero (same day and branch): a classless character's empty portrait is a « Choisir la classe » link to the class field. Builds filters (same day and branch): on phones only class and level show, the other filters and the tool links behind « Plus de filtres et d’outils »; the GUI plan's seven tasks are done, its « Next » list holds the following ones. Quests on phones (same day and branch): under 640 px a region opens as a list grouped by status, the map one tap away (« Liste / Carte »), deep links still open the map. Métiers on phones (same day and branch): a job row shows the character's level (« niv. 45 ») when it has one, nothing when not; the Builds and Métiers title-band descriptions are shorter (two and three lines at 375 px). Source notes (same day and branch): the small notes on where a page's facts come from share one `SourceNote` component (info icon, same type size) on Builds, Métiers and a job's page, the Dofus list, Équipement, the Dofus guides, the map links page and every encyclopedia sheet; the Métiers DofHub note moved below the list. « Page introuvable » (same day and branch): wrong addresses and unknown sheet ids show a French 404 page (title band, encyclopedia search, the five sections), HTTP 404, not indexed; on a phone with no character the home's welcome band is shorter, so the class choice starts on the first screen. Same day and branch: below 768 px the Compagnon page shows the in-browser tools before the Windows pairing card; the quest list header's progress bar is readable (134 px at 375 px, 112 px from 640 px; it was 12 px at both); a Dofus card whose icon is missing shows an egg, and the Dofus list no longer scrolls sideways at 375 px. 2026-12-03, same branch: on a phone « Que faire à mon niveau » shows 3 zones then « Voir les N autres zones » (5 930 px instead of 10 416 px at level 45, measured), a Dofus card's source name takes two lines, the scanner's capture choices share one width. Later the same day: the Encyclopédie type chips are 44 px tall on a phone in one sideways-scrolling row, every breadcrumb link is a 44 px target on a phone without a taller band, and « Que faire à mon niveau » opens with « Suggestions · Zones · Donjons » jump links. Direction and next GUI steps: [[ADR-0018 GUI direction - keep the pages, fix the frame]], [[GUI Audit and Plan]].
- DPLN tutorial links: 1,582 / 1,984 quests (1,390 before) with slug spellings, plural variants, series pages and 11 pages checked by hand ([[ADR-0016 DPLN pages checked by hand fill the last quest links]]); the 29 quests without a guide are listed with their reason in [[Quests#DPLN guide coverage (closed 2026-12-01)]]; drawer says which rule found the link, region cards count their guides ([[ADR-0014 DPLN links accept slug spellings, plural variants and series pages]]). The 373 Almanax offerings link DPLN's calendar page instead, said as such in the drawer and not counted as guides ([[ADR-0015 Almanax offerings link the DPLN calendar page]]). The quest map filters « Avec guide (n) / Sans guide (n) » with the same count ([[2026-12-01 Quest guide filter]]). An « Offrande à … » sheet gives the next day it is asked and that day's bonus: its `Ad=<id>` condition is the game calendar entry (VERIFIED: the 373 objectives ask that entry's item) ([[2026-12-01 Almanax offering day]]). The home « Almanax du jour » card links the quests of the day to their sheets ([[2026-12-01 Almanax card quest links]]). After a re-import the quest sheet shows the new guide links at once: game-data API answers are revalidated with an ETag tied to the game database instead of kept an hour ([[ADR-0017 Game-data answers are revalidated with an ETag]], [[2026-12-01 Game-data cache revalidation]]).
- Quest map on a phone (run 88, [[2026-12-03 Quest map framing on a phone]]): « Carte » first frames the first quest of the first chain at zoom 1 (names 12.5 px, was 55 %); deep links and list taps unchanged. Run 89 ([[2026-12-03 Map zoom buttons, Succes chips, map top framing]]): that first quest now sits near the top of the pane (52 px down, was centred), the map zoom buttons and the Succès category chips are 44 px on a phone, and an E2E check fails on any control under 24 px on 12 main pages at 375 px.
- Earlier runs: see [[Session Summaries]] (2026-12-01 notes).

## In progress
- **Scanner on the real game:** built and tested on synthetic game-like images only. Waiting for the owner to try it on a real « Terminées » list and an obtained-achievements list ([[2026-11-23 Scanner that saves quests and achievements]]).
- **Companion window above the real game:** built and tested in the browser. Not checked over a running DOFUS client ([[Companion Window]]).
- **Windows game companion** (branch feature/game-companion): phases 3–6 built: character from the window title, capture, quest and achievement lists, and sync with the site (pairing, modes, confirmations, idempotent writes), several characters and accounts (front window followed, server and account labels, unlink), the always-on-top overlay, and hardening (heading names never certain, log restored after restarts, window lockdown). All 9 phases built; the owner's test on real game lists is next ([[Game Companion Design]]).

## Blocking a public launch
From [[Release Checklist]]:
1. **E-mail provider:** password reset cannot send links in production.
2. **Hosting environment variables:** `NEXT_PUBLIC_SITE_URL` (https), `TRUSTED_IP_HEADER`, `APP_DB_PATH`, `LEGAL_*`.
3. **Backups** of `data/app.sqlite`, with one restore tested.
4. **Staging run:** OWASP ZAP baseline, headers over https.
5. **Legal review** ([[GDPR and Privacy]]): terms of service, DPAs, breach procedure, retention, minors.
6. **Ankama fan-site terms**, Fashionista maintainers informed, trademark check.

## Known limitations
- The scanner's OCR accuracy has not been measured on real DOFUS screenshots (UNVERIFIED). Names made only of numbers, or starting with them, cannot be matched.
- 621 of 1,984 quests have conditions the engine can't fully interpret. They are shown as « à vérifier en jeu », never guessed.
- Builds come from Fashionista. Budget, prices and verified damage are not available.
- Professions:
  - resources are known per zone, not per map, and there are no spot counts;
  - the profession XP table is not in the game files ([[ADR-0007 Profession XP comes from the player's screen]]).
- XP and kamas routes: no verified data, so not implemented.
- Item effects that name a document or a monster show « ? » in its place (« Consulter ? »): the item's static data does not carry it. Titles and emotes are named since 2026-12-01 (`titlesdata`, `emoticonsdata`, see [[2026-12-01 Title and emote names]]); so are the title, emote and ornament rewards of quests and achievements ([[2026-12-01 Cosmetic reward names]]). Lines only a copy of the item fills (« Reçu le », « Échangeable », « Compatible avec ») are hidden. See [[2026-12-01 Item effect placeholders]].
- Monster XP and profession progress are **not verified in game** (findings M5 and M6 in [[04 - TECHNICAL DEBT]]).

## Missing documentation
- No note yet for the Succès journal's code. [[Achievements]] covers the game facts; the code is described only in the three 2026-11-21 session summaries.
- [[Architecture]]'s versions line dates from 2026-11-20 and was not rechecked.
- The UI notes ([[Visual Identity]], [[UI UX Guidelines]], [[Components]]) predate the Succès and encyclopaedia designs.

Next steps: [[01 - PROJECT ROADMAP]].
