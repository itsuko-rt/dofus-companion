---
type: adr
status: accepted
date: 2026-12-02
---
# ADR-0018 GUI direction: keep the pages, fix the frame

Decided by the `atlas-dev` agent under [[ADR-0012 atlas-dev runs continuously and decides alone]], after the owner asked on 2026-12-02 to « work on the GUI of the web site and find the best one for what we want to do ». The audit behind it is in [[GUI Audit and Plan]].

## Context
Atlas des Douze serves two jobs: following one character's progression (quests, achievements, Dofus, level, synced by the scanner and the Windows companion) and looking up game data (encyclopedia, professions, builds). The pages themselves are mature: the home page already answers « Que faire maintenant ? » for the active character, the quest map, drawer and achievement journal went through many passes, and the visual system (night browns, parchment, Rowdies and Roboto, flat panels: `docs/DESIGN_SYSTEM.md`) is consistent. The audit on 2026-12-02 (desktop 800 / 768 px and phone 375 px, `next start` on port 3100) found the weak points in the **frame around the pages**, not inside them:
- the main bar had 7 links whose words only showed from 1280 px: on a laptop, a tablet or a phone the player saw 7 bare icons (a shirt, two crossed swords, a pickaxe) and had to guess;
- on a phone those icons sat in a horizontally scrolling top bar, far from the thumb, and the active character chip was hidden;
- « Personnages » was in the bar and again as the character chip; « Équipement » (a filtered list of equippable items) sat beside « Encyclopédie », which already lists items;
- page headers differ (breadcrumbs above the band on Encyclopédie, below it on Métiers, none on Équipement), and the scanner and the companion, the two sync tools, are hard to find.

## Options compared
1. **One dashboard built around the active character** (every section becomes a panel of the character's page). Fits the progression job, but the lookup job (encyclopedia, builds, professions, most visitors arriving from a search engine on a sheet) would sit under a character that a visitor may not have. Large rewrite of pages that work, with E2E coverage to redo. Rejected.
2. **Task-first navigation** (« Suivre », « Chercher », « Synchroniser » as top menus with sub-menus). Closer to the two jobs, but it hides the sections one click deeper behind words that are not the game's own, and a sub-menu is worse on a phone than a tab bar. Rejected as the main structure; its useful part (group the sync tools) is kept as a later task.
3. **Keep the pages, fix the frame** (chosen): five labelled sections at every width, a bottom tab bar on phones, characters behind the active character chip, related lists grouped under their section, then one consistent page header and the sync tools made visible. Small, separately testable steps; nothing a player saved moves.

## Decision
- The main navigation has **five sections**, always with a word next to the icon: Accueil, Progression (Quêtes, Succès, Dofus, Niveau, Scanner as sub-tabs), Encyclopédie (with the Équipement list and the map directory), Métiers, Builds.
- From 768 px they sit in the top bar; **below 768 px they move to a tab bar fixed at the bottom of the screen** (icon over a short word, « Encyclo » for Encyclopédie). The body keeps 56 px for it, and floating bottom panels sit above it.
- **Characters** are reached through the active character chip at the right of the top bar, shown at every width (portrait only below 1024 px, with its name in the accessible label); with no character, a « Personnage » link takes its place. The account link stays beside it.
- **Équipement** leaves the bar: linked from the Encyclopédie page and given a breadcrumb « Accueil › Encyclopédie › Équipement »; the bar marks Encyclopédie as current on it.
- Later steps follow the ordered list in [[GUI Audit and Plan]], one per run.

## Consequences
- Every section is named at every width; on a phone the sections are under the thumb and the top bar keeps the character, the companion status and the account.
- One more click to reach Équipement (via Encyclopédie) and Personnages on phones moves from a bar icon to the character portrait: both still one tap from any page.
- The E2E navigation test changed deliberately: it walks the five sections, the character chip and the account, then reaches Équipement through the encyclopedia.
- A sixth section would not fit the phone tab bar: new areas go under an existing section or behind the chip.
