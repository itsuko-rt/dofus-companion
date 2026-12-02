# GUI audit and plan

Started 2026-12-02 on the owner's request to « work on the GUI of the web site and find the best one for what we want to do ». Direction chosen: [[ADR-0018 GUI direction - keep the pages, fix the frame]]. One task from the list below per `atlas-dev` run, each visible, tested and committed alone.

## What the site is for
Two jobs, in this order of frequency for a returning player: **follow one character** (what to do next, quests, achievements, Dofus, level, professions, synced by the scanner and the Windows companion), and **look something up** (a monster, an item, a dungeon, a profession recipe, a build). Visitors from a search engine land on the lookup sheets, often with no character yet.

## Audit (2026-12-02)
Looked at on `next start` port 3100 in the browser pane, desktop 800 px and 768 px, phone 375 px (fresh profile of that origin, one default character). Status marks: *seen* = observed in the pane; *measured* = number read in the page.

| # | Where | Found | Seen / measured |
|---|---|---|---|
| 1 | Main bar | 7 links, words only from 1280 px: below that, 7 bare icons (shirt, crossed swords, pickaxe…) | seen at 800 px and 375 px |
| 2 | Main bar, phone | Icons in a scrolling top bar, far from the thumb; character chip hidden below 640 px | seen at 375 px |
| 3 | Main bar | « Personnages » twice (bar link and character chip); « Équipement » beside « Encyclopédie », which already lists items | seen |
| 4 | Sync tools | The scanner is the 5th sub-tab of Progression; the companion page is in the bar only once paired, otherwise reached from the home page or a quest « Épingler » button | seen; links found with grep |
| 5 | Page headers | Breadcrumbs above the band (Encyclopédie), below it (Métiers), none (Équipement, Builds, Compagnon); two band styles (radial glow on Encyclopédie, `PageHero` elsewhere) | seen |
| 6 | Phone footer | The legal links take a line of the screen on every page | seen at 375 px |
| 7 | Home, new character | « Classe non choisie » with an empty portrait square in the hero | seen |
| 8 | Builds | Six filters fill the first screen before any build; on a phone the results start below the fold | seen at 800 px |
| 9 | Top bar, 768 px | Five labelled sections fit with 10 px to spare; with the paired-companion icon it scrolls sideways | measured (links end at 663 px, right group 674–756 px) |

What works and stays: the home page's « Que faire maintenant ? » for the active character; the quest map, drawer and filters; the achievement journal; the parchment for reading content; the colour, type and radius rules of [[UI UX Guidelines]].

## Ordered GUI tasks
1. ~~Five labelled sections at every width, a bottom tab bar on phones, characters behind the chip, Équipement under Encyclopédie~~ **built and tested 2026-12-02** ([[2026-12-02 GUI audit and labelled navigation]]). Fixes 1, 2, 3.
2. ~~One page header: `PageHero` with the breadcrumbs inside the band, used by Encyclopédie, Métiers, Builds, Équipement, Compagnon; drop the radial-glow variant~~ **built and tested 2026-12-02** ([[2026-12-02 One page header]]): every page that has a band now uses `PageHero` (24 files, encyclopedia sheets included), breadcrumbs at the top of the band, band width matched to the page body. Left apart on purpose: the achievement journal's header (a progress ring and three counters, not a title band) keeps its glow. Fixes 5.
3. ~~Sync tools in sight: the companion status link always in the top bar (« Compagnon » when not paired), and a « Synchroniser » card on the home page linking the scanner and the companion~~ **built and tested 2026-12-02** ([[2026-12-02 Sync tools in sight]]): the bar's companion link is an icon (green and named « Compagnon Windows relié » once paired and connected, crossed out when disconnected, with the count to confirm), its word « Compagnon » from 1536 px; the home « Scanner » card became « Synchroniser » with both links and the companion's state. Fixes 4.
4. ~~Phone footer~~ **built and tested 2026-12-02** ([[2026-12-02 Phone footer in the top bar]]): below 768 px there is no footer line; the top bar shows « Site de fan, non affilié à Ankama » (it was hidden on phones before) with an info icon, and a tap opens a panel with the full notice and the four links (Guides, À propos, Confidentialité et cookies, Mentions légales), closed again by a navigation. From 768 px the footer is unchanged. The links at the end of each page were set aside: every page owns its scroll box, so it would have meant touching some thirty pages. Fixes 6.
5. ~~New character hero~~ **built and tested 2026-12-02** ([[2026-12-02 Choose the class from the home hero]]): a character without a class shows, in place of the empty portrait square, a dashed « Choisir la classe » link (person-plus icon) to `/personnage#classe`, the class field of the profile (it now has `id="classe"`). Fixes 7.
6. ~~Builds filters~~ **built and tested 2026-12-02** ([[2026-12-02 Builds filters folded on phones]]): below 640 px only Classe and Niveau show, side by side; a « Plus de filtres et d’outils » button (with the count of filters that are on: element other than « Tous », sort other than « Meilleure correspondance ») opens Élément, Style de jeu, Version, Trier par and the four tool links. The first build card starts at 536 px of 812 (measured at 375 px, class chosen); with the panel open it starts at 876 px. Filter state is unchanged (component state, never stored). From 640 px nothing changed. Fixes 8.
7. ~~768–800 px bar~~ **built and tested 2026-12-02** with task 3: from 768 to 1023 px the five sections show their word without the icon, so the bar keeps 68 px free at 768 px and 46 px at 1024 px with the companion icon (measured in the pane, not paired; the « to confirm » badge takes about 26 px). An E2E check fails if the bar scrolls sideways at 768, 800, 1024 or 1280 px. Fixes 9.

## Next (seen 2026-12-02 at 375 px and 800 px, ordered)
The seven tasks above are done. Most useful next, from what was seen while building task 6:
1. ~~**Quests on a phone**~~ **built and tested 2026-12-02** ([[2026-12-02 Quest list on phones]]): below 640 px a region opens as a list of its quests grouped by status (en cours, disponibles, à vérifier, verrouillées, terminées; lowest level first), a tap opens the drawer; « Liste / Carte » switches to the graph; a `#quest:` deep link opens the map framed on its quest. The greyed case was a saved filter (seen again in the pane on 3100): the list says « Aucune quête … ne correspond aux filtres. » with the same reset button, and the region opened without a region in the URL was already the first recommended one. Follow-up built and tested the same day ([[2026-12-02 Quest list groups folded]]): « Verrouillées » and « Terminées » start folded with their count (a button with `aria-expanded`), unless the group is the only one.
2. ~~**Builds from 640 to 1023 px**~~ **built and tested 2026-12-02** ([[2026-12-02 Quest list groups folded]], second commit): from 768 px the six filters sit in three columns (two rows instead of three; seen at 800 px in the pane); from 640 to 767 px they keep two columns, from 1024 px one row of six.
3. ~~**Phone title bands**~~ **built and tested 2026-12-02** ([[2026-12-02 Job levels and shorter title bands]], second commit): the descriptions were shortened at every width rather than moved, so nothing is hidden on phones. At 375 px Métiers now takes two lines and Builds three (the Builds band measured 214 px, trail included; the Fashionista link stays in the text).
4. **Long notes at the end of pages**: the « Popularité et vues… » note on Builds and similar source notes are small grey paragraphs; one shared `SourceNote` component (icon, label, same type size) would make them consistent.
5. ~~**Métiers on a phone**~~ **built and tested 2026-12-02** ([[2026-12-02 Job levels and shorter title bands]]): below 640 px a job row shows « niv. 45 » on the right when the character has a level for it (the level column with its bar needs 640 px and was hidden); a job without a level shows nothing there, never a guessed level. From 640 px the column is unchanged (« niv. 45 / 200 » with its bar, « niveau non renseigné »).

Rejected for now (see the ADR): a character dashboard replacing the sections; task-named menus with sub-menus.
