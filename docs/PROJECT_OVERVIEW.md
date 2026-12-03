# Atlas des Douze — project overview

> **Start here.** This page explains the project to someone who has never seen the code. **Part 1** needs no technical knowledge. **Part 2** is for developers.
> Every commit is listed in [CHANGELOG.md](../CHANGELOG.md), updated automatically after each push to `main`. The detailed, day-to-day project memory is the Obsidian vault in [`knowledge/`](../knowledge/README.md), whose entry point is [the project dashboard](../knowledge/00%20-%20PROJECT%20DASHBOARD.md).
>
> *Last checked against the repository: 2026-11-30, on branch `feature/que-faire-maintenant`. It contains everything on `docs/project-documentation` and `feature/game-companion`; see [Branches](#branches-where-the-work-is).*

**Status words used on this page**

| Mark | Meaning |
|---|---|
| ✅ | **Built and tested**: code exists, and automated tests pass |
| 🟡 | **Built, not verified for real**: tested on synthetic data or in a browser, not yet confirmed in the real game or in production |
| ⏳ | **Planned**: agreed, not started |
| ⛔ | **Blocked**: waiting on a decision or on data that does not exist |
| ❌ | **Rejected**: decided against, with a recorded reason |

---

# Part 1 — What we are building (non-technical)

## In one paragraph
**Atlas des Douze** is a free companion website for the game **DOFUS** (DOFUS 3, the Unity version, game data 3.7.14.18). It helps a player know **what to do next** and **why**:
- which quests they can start;
- what each Dofus requires;
- which achievements they are close to;
- what their profession can craft.

Everything is computed from the **game's own data files**, not from guesswork. When something is unknown, the site says so instead of inventing it. It is a fan project, not affiliated with Ankama, and **not published online yet**.

## Why it matters
DOFUS has about 2,000 quests and 2,800 achievements, linked by conditions that are hard to follow. Players usually juggle several community sites, wikis and spreadsheets. Atlas brings the official information together, links everything to everything (a quest to its monsters, a monster to its drops, a drop to its recipes), and remembers each character's progress.

## What a player can do today
| | Feature | In plain words |
|---|---|---|
| ✅ | **Quest tracker** | All quests by region, with their real prerequisites and a map of quest chains. Tick what you have done. « Régions conseillées » only suggests places (regions and divine dimensions), never a questline such as Krosmoz or an alignment. In a quest's sheet the Dofus Pour Les Noobs guide link comes right after what unlocks the quest, before the steps and rewards. Twin quests (same name, only one can be done, such as « Laisse pas trainer tes fils ») are named by the character who gives them, and their sheet says only one can be done. A « Avec guide / Sans guide » filter dims the quests of the region map that have, or lack, a Dofus Pour Les Noobs tutorial, with the count of each. An Almanax offering's sheet says the next day it is asked (or that it is today) and that day's bonus, from the game's calendar; the home page's « Almanax du jour » card links the day's quests (the offering and, some days, a second quest) to their sheets. On a slow connection the region list shows with the page and works as links while the quest map loads. A locked quest's sheet says how many quests remain before it and which of them the character can start right now, so a long chain no longer has to be walked back one blocker at a time. The sidebar lists the quests the character marked « en cours » (« En cours · N »), each one opening its sheet, in its own region (the first 5, then « Voir les N autres », so the region list still starts on a phone's first screen), and each region row shows how many of them it holds (« ● 2 »). On a phone the folded « Filtres » button shows how many filters are on, and the summary line counts the quests « en cours » and says « < 1 % » rather than « 0 % » when a few are done. The top of the region list names the regions recommended for the character's level (« Conseillées au niv. 70 : … », up to 3 links). A region is recommended when the middle half of its quest levels covers the character's level, so Frigost (one level-1 quest among 228, most of them 120–190) is no longer offered to a new character, and when a quest the character can start now is near its level (30 below to 10 above), so wide regions such as Archipel de Valonia or Sufokia are no longer offered at level 120 for a level-50 quest. A quest's « Ensuite, vous pourrez faire » lists only quests that need it done; quests that need it only in progress (for example the five side investigations of « Une enquête alambiquée - Investigation ») come apart under « Pendant cette quête, vous pourrez aussi faire »; neither lists the other version of a twin quest or a quest it closes; the chain view (« Voir toute la chaîne ») still shows a quest's exclusive alternative, such as the other version of a twin quest, with its red dashed exclusion line, but no longer adds quests that only ask it « not in progress » as unlinked boxes; « Où trouver » names the dungeon a boss guards, and a monster the game places in no zone and no dungeon is described by its game race (« monstre de quête (Monstres de quête), sans zone fixe dans les fichiers du jeu », « Dopeuls de Temple, zone non renseignée ») instead of a bare « zone non renseignée »; a step's identical objectives in a row show once with « (× 5) »; long names there and in « Succès liés » take two lines; « Copier le lien » in a quest's sheet copies the address that reopens it on its region map; when the way to a quest crosses a « OU » choice (« La destinée », « La fatalité » or « La rivalité » before « Malédiction ! »), the sheet lets the player pick which quest « Terminer avec ses prérequis » marks done, instead of always the first; on the map, Shift or Ctrl + right click on such a quest opens that sheet to pick the branch instead of marking the first one; on a phone the sheet's close button is a 44 px bordered box (was a 26 px grey « × »), and the « marquée terminée » message after a click names the quest in full on up to two lines; on a phone (under 640 px) a region opens as a list (« En cours », « Disponibles », « À vérifier en jeu », « Verrouillées », « Terminées », lowest level first; « Verrouillées » and « Terminées » folded with their count until tapped) where a tap opens the quest's sheet, with a « Liste / Carte » switch for the map; a link to a quest still opens the map framed on it; a quest marked « Je l’ai commencée » shows « En cours » in its sheet's status pill, as in the list (it said « Disponible »); on a phone « Carte » opens on the first quest of the region's first chain at a readable size (it showed the whole start of the region at about half size), near the top of the map with its chain title above it (it was centred), and the map's zoom buttons are 44 px. All built and tested on `agent/continuous`, not merged. |
| ✅ | **Achievement journal** | All achievements, what each one asks, where to go, what is almost done. Quest and achievement rewards name their title, emote or ornament (« Titre : … »), built and tested on `agent/continuous`, not merged. On a phone an achievement's name takes up to two lines and its status (« À faire · 0/2 · niv. 10 ») sits under it instead of beside it; marking an achievement obtained shows « « … » marqué obtenu · Annuler » for 10 seconds, so a mistaken tap can be taken back; on a phone the buttons of an opened achievement, the « Par où commencer » categories and the sub-category chips are 44 px tall (built and tested on `agent/continuous`, not merged). |
| ✅ | **Dofus planner** | The 31 Dofus and the quest or achievement that gives each one. Game items sharing a name (two « Dofus Cacao », « Sylvestre », « Vulbis ») are one card with their levels and sources combined. A card whose quest or achievement is still locked names the first quest of its chain the character can do now and how many steps remain. A card whose icon is missing shows an egg instead of an empty circle. On a phone a card's quest or achievement name takes up to two lines instead of being cut. Built and tested on `agent/continuous`, not merged. |
| ✅ | **Characters** | Several characters, with their class, level, professions and saved builds. Progress can sync across devices with an optional account. |
| ✅ | **Classes and spells** | The 19 classes and all their spells, with effects in French. |
| ✅ | **Builds** | Community builds from Dofus Fashionista, with stats recomputed from the item data. |
| ✅ | **Encyclopaedia** | Sheets for monsters, items, dungeons, zones and sets, all linked to each other, with exact drop chances. Archmonster and wanted-poster checklists per character, synced with the account. An item list filtered by game type and level (`/encyclopedie/objets`) and a monster list filtered by race and level (`/encyclopedie/monstres`). All built and tested on agent branches, not merged. |
| ✅ | **Professions and Atelier** | What each profession can gather or craft, and a shopping list of resources for what you want to craft. The list of professions shows the character's level in each (on a phone « niv. 45 » on the row, only when a level is known; built and tested on `agent/continuous`, not merged). |
| ✅ | **« Que faire à mon niveau »** | Zones, monsters and dungeons for a given level. |
| ✅ | **« Que faire maintenant ? »** | On the home page: the next Dofus to aim for and the dungeons at your level, next to the quests you can start and the achievements you have almost finished. When the next Dofus quest is still locked, the card names the first quest of its chain you can do now and how many steps remain (built and tested on `agent/continuous`, not merged). |
| ✅ | **Navigation** | Five sections, each named at every screen width (next to its icon, except between 768 and 1023 px where the word alone keeps the bar from scrolling): Accueil, Progression (quests, achievements, Dofus, level, scanner), Encyclopédie (with the equipment list), Métiers, Builds. On a phone they sit in a tab bar at the bottom of the screen; the characters page opens from the active character's portrait at the top. Every page opens with the same title band, its « Accueil › … » trail at the top of it. The Windows companion's link is always in the top bar (its status once paired), and the home page has a « Synchroniser » card with the scanner and the companion. On a phone there is no footer line: the top bar shows « Site de fan, non affilié à Ankama », which opens the guides, about, privacy and legal links (closed again by a tap outside or Escape). On a phone the Builds page shows only the class and level filters; « Plus de filtres et d’outils » opens the others and the tool links; from 768 to 1023 px its six filters sit in three columns. The small notes saying where a page's facts come from (or what is left out) look the same everywhere: an info icon and small grey text (`SourceNote`). A wrong address, or a sheet whose id is not in the game data, shows a French « Page introuvable » page (HTTP 404, not indexed) with the encyclopedia search and the five sections. On a phone with no character yet, the home's welcome band is shorter, so the class choice starts on the first screen. On a phone the Compagnon page shows the tools that work in the browser before the Windows pairing card (in that order for the keyboard and screen readers too), and the quest list header's progress bar is readable (it was a 12 px sliver). The Compte page has two tabs, Connexion and Créer un compte; « Mot de passe oublié ? » is a link under the login button. On a phone no list scrolls inside a scrolling page: the class choice of a new character is part of the page, with « Retour / Continuer » held at the bottom of the screen, and « Que faire à mon niveau » shows the first 6 game suggestions of each kind with « Voir tout », and the first 3 zones with « Voir les N autres zones », so its dungeons start about 5 000 px down at level 45 instead of 9 500. The scanner's three capture choices are one full-width column on a phone. On a phone the Encyclopédie type chips are 44 px tall in one row that scrolls sideways, every « Accueil › … » trail link is a 44 px target without making the title band taller, and « Que faire à mon niveau » opens with « Suggestions · Zones · Donjons » links that jump to each section. An end-to-end check at 375 px fails on any control under 24 px on 12 main pages and lists those under 44 px. Built and tested on `agent/continuous`, not merged (ADR-0018). |
| ✅ | **Almanax** | Today's offering and bonus, and the next days. |
| 🟡 | **Scanner** | Show a screenshot, or share the DOFUS window, and the quests or achievements read on screen are marked done. Accurate on test images; **not yet measured on real game screens**. |
| 🟡 | **Windows game companion** | A small Windows program that sees which character you are playing, reads the lists you open in the game, and sends them to the site. It never touches the game. Built and tested, **not yet tried end to end with real game lists**. |
| ✅ | **Always-on-top windows** | A browser window for step-by-step guides, and the companion's overlay, both staying above the game. |

## What we are working on now
1. **Trying the scanner and the Windows companion on real game screens.** Everything passes on test images. The real-game accuracy test is the next step, and the owner has to do it in the game.
2. **Merging the finished work** into the main branch, in order (see [Branches](#branches-where-the-work-is)).
3. **Preparing a public launch.** Several owner decisions are needed first: e-mail provider, hosting, backups, legal review.

## What is not possible, and why
| | What | Why |
|---|---|---|
| ⛔ | XP and kamas routes, market prices | No verified data exists. The game files have no prices, and Atlas never invents numbers. |
| ⛔ | Reading the character's level or server automatically | The game does not show them in its window title, the only place the companion reads without OCR. |
| ❌ | A map inside the site | Built, then removed: it could not be made reliable from the game files. Atlas links to DofusDB and Dofus Maps instead. |
| ❌ | Anything that plays for you, or reads the game's memory | Never. The companion only looks at the screen, like a screen recorder. |

---

# Part 2 — Technical documentation

## Architecture at a glance
```mermaid
flowchart LR
  subgraph Offline["Offline, once per game version"]
    FILES["Official game data<br/>(dofus-sqlite, dofusdude)"] --> IMP["npm run import"]
    IMP --> GDB[("data/game-&lt;version&gt;.sqlite<br/>read-only")]
  end
  subgraph Site["Atlas site (Next.js)"]
    GDB --> PAGES["Static pages and guides"]
    GDB --> API["Read-only game API"]
    AUTH["Accounts API"] --> ADB[("data/app.sqlite<br/>accounts, characters")]
  end
  subgraph Player["Player's PC"]
    BROWSER["Browser: progress in localStorage,<br/>scanner OCR, guide window"]
    COMP["Windows companion (Electron):<br/>window title, captures, OCR"]
    DOFUS["DOFUS window"]
  end
  PAGES --> BROWSER
  API --> BROWSER
  BROWSER -. "optional account" .-> AUTH
  DOFUS -- "title and pixels, read by Windows" --> COMP
  COMP -- "events on 127.0.0.1, pairing code" --> BROWSER
  FASH["Dofus Fashionista API"] --> API
```

**How data flows:**
- **Game data** is imported offline into a read-only SQLite file.
- **The site** builds mostly static pages from it.
- **A player's progress** lives in their browser. With an optional account, it is copied to the account database.
- **The Windows companion** never writes progress itself. It produces events, and the site (in the player's browser) validates and applies them.

Details: [Project architecture](../knowledge/02%20-%20PROJECT%20ARCHITECTURE.md) · [Architecture](../knowledge/05%20-%20Technical%20Documentation/Architecture.md) · [Ecosystem architecture](../knowledge/05%20-%20Technical%20Documentation/Ecosystem%20Architecture.md).

## Technology stack
| Layer | Technology |
|---|---|
| Site | Next.js 16 (App Router), React 19, TypeScript 7, Tailwind CSS 4 |
| Data | SQLite through Node's built-in `node:sqlite` (Node 24+), two separate files |
| OCR (scanner and companion) | Tesseract.js 6.0.1, run on the player's machine |
| Quest graph | `@xyflow/react`, `@dagrejs/dagre` |
| Windows companion | Electron 45.3.0, in its own folder `companion/` with its own dependencies |
| Tests | `node:test` (unit), Playwright with Edge (end to end, desktop and mobile) |
| Automation | GitHub Actions: changelog update on `main` |

Dependencies and the data each one receives: [Integrations](../knowledge/05%20-%20Technical%20Documentation/Integrations.md).

## Database structure
Two SQLite files, kept apart so that a game-data import can never touch player data.

```mermaid
flowchart TB
  subgraph G["data/game-&lt;version&gt;.sqlite (rebuilt by each import)"]
    Q["quest, quest_step, quest_category"] --- N["node, edge<br/>prerequisite graph"]
    A["achievement, achievement_objective"] --- N
    M["monster, monster_grade, monster_drop"] --- I["item, item_set, recipe, job"]
    D["dungeon, world_area, world_subarea"] --- M
  end
  subgraph U["data/app.sqlite (migrated forward, never rebuilt)"]
    US["users"] --- S["sessions"]
    US --- C["characters (JSON per character)"]
  end
```

Every table, with row counts: [Database schema](../knowledge/05%20-%20Technical%20Documentation/Database%20Schema.md). The import pipeline: [Data pipeline](../knowledge/05%20-%20Technical%20Documentation/Data%20Pipeline.md).

## External data sources and APIs
| Source | Used for | How |
|---|---|---|
| [dofus-sqlite](https://github.com/ledouxm/dofus-sqlite) | Quests, achievements, spells, monsters, recipes… | Downloaded at import time |
| [dofusdude](https://github.com/dofusdude/dofus3-main) | Items and sets | Downloaded at import time |
| [Dofus Fashionista](https://dofusfashionista.gg) | Community builds | Read-only API, cached for one hour on the server |
| [Dofus Pour Les Noobs](https://www.dofuspourlesnoobs.com/) | Links to quest tutorials: 1,582 of 1,984 quests (exact title, plural variant or one page for a set, ADR-0014; 11 pages checked by hand, ADR-0016; 29 quests have none, listed with their reason in the vault note Quests); the 373 Almanax offerings link its calendar page, said as such (ADR-0015) | Sitemap at import; content never copied |
| DofusDB, Dofus Maps | Maps | Links only |
| DofHub, DofusCollection, Doflinks | Prices and profitability, builds from your own items, a directory of fan sites | Links only (DofHub terms forbid reusing its data) |
| jsDelivr | The OCR model, downloaded on first use | Browser / companion |

Ankama publishes no API for game data or player progress. Atlas never copies or scrapes community sites ([ADR-0003](../knowledge/09%20-%20Development%20Memory/Architecture%20Decision%20Records/ADR-0003%20Link%20community%20sites,%20never%20copy%20them.md)). The site's own API routes: [API documentation](../knowledge/05%20-%20Technical%20Documentation/API%20Documentation.md).

## The Windows companion, step by step
```mermaid
sequenceDiagram
  participant D as DOFUS window
  participant C as Companion (Windows)
  participant S as Atlas site (player's browser)
  C->>D: reads the title (character, class) every 2 s
  Note over C: Player opens « Terminées » and presses Ctrl+Shift+F9
  C->>D: captures the window's pixels (kept in memory)
  C->>C: OCR, then matching with the game names
  C->>C: logs events (sûr / à confirmer), never twice
  S->>C: asks for new events (pairing code, 127.0.0.1 only)
  S->>S: checks each event, matches the profile by exact in-game name
  S->>S: writes progress (Automatic) or waits for a click (Assisted)
  S->>C: says what it did with each event
```

Full design, phase reports, install guide and troubleshooting: [Game companion design](../knowledge/05%20-%20Technical%20Documentation/Game%20Companion%20Design.md). Decision: [ADR-0009](../knowledge/09%20-%20Development%20Memory/Architecture%20Decision%20Records/ADR-0009%20Windows%20companion%20reads%20the%20window%20title%20and%20screen.md).

## Current development status
### Feature status
| Area | Status | Evidence |
|---|---|---|
| Quests, achievements, Dofus, characters, spells, builds, equipment | ✅ | Unit and end-to-end tests |
| Encyclopaedia, atelier, drop odds, level page, Almanax | ✅ | Unit and end-to-end tests (sitemap of 624 URLs crawled; item, monster and set sitemaps, about 27,700 URLs, sampled) |
| Accounts and sync | ✅ | Tests and a live security probe (2026-11-20) |
| Scanner (screenshot, shared window) | 🟡 | 7/7 names on synthetic game lists; real screens not measured |
| Windows companion, phases 1–9 | 🟡 | 9 of 9 phases built and tested; the real-list accuracy test is pending |
| Always-on-top overlay | 🟡 | Windows reports it topmost and not focusable; look over the game not checked |
| Public launch | ⛔ | Owner decisions: e-mail provider, hosting, backups, legal review ([Release checklist](../knowledge/08%20-%20Security%20and%20Deployment/Release%20Checklist.md)) |

### Companion phases
| Phase | Status |
|---|---|
| 1. Audit · 2. Design | ✅ |
| 3. Window and character detection | ✅ |
| 4–5. Quest and achievement lists | ✅ on synthetic lists · 🟡 real lists |
| 6. Sync with the site | ✅ |
| 7. Several characters and accounts | ✅ · 🟡 two real DOFUS windows not tried |
| 8. Overlay | ✅ · 🟡 look not checked |
| 9. Hardening and tests | ✅ |

### Branches: where the work is
| Branch | Holds | State |
|---|---|---|
| `main` | Everything up to 2026-11-20 | Stable |
| `develop` | Game data foundation, all classes, level page, Almanax, Succès redesign | Not merged into `main` yet |
| `feature/atlas-ecosystem` | Encyclopaedia, atelier, companion window, scanner that saves | Pushed |
| `docs/vault-cleanup` | The vault reorganisation | Pushed |
| `feature/game-companion` | The Windows companion, phases 1–9 | Pushed |
| `docs/project-documentation` | This page, the changelog and its workflow | Pushed |
| `feature/que-faire-maintenant` | « Que faire maintenant ? » on the home page, from `docs/project-documentation` | Pushed |
| `agent/2026-12-01-level-field-idle-cancel` | Debt L4 and L5 (level field can be emptied while typing; idle callback cancelled), from `feature/que-faire-maintenant` | Pushed, not merged |
| `agent/2026-12-01-level-fields-typing` | One shared level field (`LevelInput`) for every page with a level, from `agent/2026-12-01-level-field-idle-cancel` | Pushed, not merged |
| `agent/2026-12-01-item-sources-cache` | Debt L1: item sources (gathered, crafted) built once per game database, from `agent/2026-12-01-level-fields-typing` | Pushed, not merged |
| `agent/2026-12-01-equipment-sheet-links` | Equipment cards link to the item, set and ingredient sheets of the encyclopaedia, from `agent/2026-12-01-item-sources-cache` | Pushed, not merged |
| `agent/2026-12-01-drop-monster-links` | « butin : » monsters link to their encyclopaedia sheets (professions, workshop, equipment, quest drawer, Almanax), from `agent/2026-12-01-equipment-sheet-links` | Pushed, not merged |
| `agent/2026-12-01-archmonster-checklist` | `/encyclopedie/archimonstres`: the 306 archmonsters with levels, zones and the « L'éternelle moisson » step, ticked per character in the browser, from `agent/2026-12-01-drop-monster-links` | Pushed, not merged |
| `agent/2026-12-01-wanted-poster-checklist` | `/encyclopedie/avis-de-recherche`: the 96 wanted-poster targets with series, levels, zones and their « On recherche » quest, ticked per character in the browser (same component and store as the archmonsters), from `agent/2026-12-01-archmonster-checklist` | Pushed, not merged |
| `agent/2026-12-01-quest-target-links` | Quest drawer: the monsters and items named by objectives link to their encyclopaedia sheets, inside the step list and in « Où trouver » (every soul of « L'éternelle moisson » included; dungeon bosses listed as « zone non renseignée »); series tag on each wanted-poster card, from `agent/2026-12-01-wanted-poster-checklist` | Pushed, not merged |
| `agent/continuous` | Continuous agent runs (ADR-0012), one commit per task, from `agent/2026-12-01-quest-target-links`. Latest: on a phone, the quest map's zoom buttons and the Succès category chips are 44 px, the map's first quest sits near the top of the pane instead of its middle, « Mot de passe oublié ? » is 44 px, and an E2E check fails on controls under 24 px on 12 main pages at 375 px while listing those under 44 px (seventh-walk « Next » items 1, 2, 4; item 3 checked, not real), with an eighth « Next » list in the GUI plan; before that, on a phone, the quest map (« Carte ») first frames the first quest of the first chain at zoom 1, quest names 12.5 px instead of about 7 (sixth-walk « Next » item 3), with a seventh « Next » list in the GUI plan; before that, on a phone, the Encyclopédie type chips are 44 px tall in one sideways-scrolling row, breadcrumb links are 44 px targets with the band unchanged, and « Que faire à mon niveau » has « Suggestions · Zones · Donjons » jump links (sixth-walk « Next » items 1, 4, 2); before that, on a phone, « Que faire à mon niveau » shows the first 3 zones with « Voir les N autres zones » (page 5 930 px instead of 10 416 at level 45) and says « Niveau d’Essai… » with an elided « de » (`deName`), a Dofus card's source name takes two lines, and the scanner's capture choices have one width (fifth-walk « Next » items 4 and 5, and a run-84 finding), with a sixth « Next » list in the GUI plan; before that, the quest sheet's status pill says « En cours » for a quest marked started (it said « Disponible »; one rule with the list, `listGroupOf`), an undo toast after marking an achievement obtained (the quest map's toast is now one `UndoToast` component), and 44 px buttons in an opened achievement on a phone (fifth-walk « Next » items 2, 1, 3); before that, on a phone (under 640 px), no scroll box inside a scrolling page: the class choice of « Nouveau personnage » is part of the page with « Retour / Continuer » stuck to the bottom of the screen, and « Que faire à mon niveau » shows the first 6 suggestions of each kind with a « Voir tout » button (fourth-walk « Next » item 3); a fifth « Next » list in the GUI plan from a walk of the Progression pages with a character that has progress, and an E2E check that those pages and an open quest sheet do not scroll sideways at 375 px; before that, on a phone, achievement names take up to two lines with their status under them (fourth-walk « Next » item 2), the quest sheet's close button is a 44 × 44 px bordered target, with a touch-target rule in the UI guidelines (item 4), and the undo message after marking a quest shows the quest name in full on two lines (item 5); before that, Compte has two tabs on one line each and « Mot de passe oublié ? » as a link under the login button (third-walk « Next » item 3); the Compagnon page's markup follows what is seen (tools first on a phone, pairing first from 768 px) for the keyboard and screen readers (item 4); the home with a character no longer scrolls sideways at 375 px (its column was 559 px wide), and a fourth « Next » list in the GUI plan from a walk with a character that has progress; before that, the E2E crawl at 375 px also fails when a page's own scroll container (not only the document) scrolls sideways, over the 625 sitemap pages, the encyclopaedia sample and Compte, Personnages, Compagnon; it found no page to fix (third-walk « Next » item 1); the line under « Succès » in its title band takes two lines instead of being cut on a phone (item 2); before that, below 768 px the Compagnon page shows the in-browser tools before the Windows pairing card (second-walk « Next » item 3), the quest list header's progress bar is readable at every width (12 px before; item 4), and a Dofus card with a missing icon shows an egg while the Dofus list no longer scrolls sideways at 375 px (item 5), with a third « Next » list in the GUI plan; before that, a French « Page introuvable » page (`app/not-found.tsx`: title band, encyclopedia search, the five sections; HTTP 404 for wrong addresses and unknown sheet ids; second-walk « Next » item 1) and, on a phone with no character, a shorter home welcome band so the class choice starts on the first screen (item 2); before that, one `SourceNote` component for the source notes at the end of pages (Builds, Métiers, job pages, Dofus, Équipement, Dofus guides, map links, encyclopedia sheets; GUI « Next » item 4) and a fresh « Next » list in the GUI plan; before that, the Builds and Métiers title bands have a shorter description (two and three lines at 375 px instead of four; GUI « Next » item 3); before that, on a phone the Métiers list shows the character's level on each job row it has one for (« niv. 45 »; GUI « Next » item 5); before that, the Builds filters sit in three columns from 768 to 1023 px (GUI « Next » item 2); before that, in the phone quest list, the « Verrouillées » and « Terminées » groups start folded with their count; before that, on phones (under 640 px) a quest region opens as a list grouped by status, the map one tap away (« Liste / Carte »), quest links still open the map on their quest (GUI « Next » item 1); before that, on phones the Builds page shows only the class and level filters, the others and the tool links behind « Plus de filtres et d’outils », so the first build shows on the first screen (GUI task 6); the phone info panel closes on a tap outside or Escape; the character chip shows a person icon for a character without a class; before that, on the home page, a character without a class shows a « Choisir la classe » link in place of its empty portrait, opening the class field of the character page (GUI task 5); before that, on phones the footer line is gone; the top bar shows the « Site de fan, non affilié à Ankama » notice, which opens the Guides, À propos, Confidentialité et cookies and Mentions légales links (GUI task 4); before that, sync tools in sight: the companion link always in the top bar (« Compagnon » before pairing, its status after), a « Synchroniser » card on the home page linking the scanner and the companion, and the top bar no longer scrolls sideways at 768–1280 px (section icons hidden from 768 to 1023 px; GUI tasks 3 and 7); before that, one page header: every titled page (encyclopedia, sheets, professions, builds, equipment, companion, guides, legal pages) opens with the same title band (`PageHero`), its breadcrumbs at the top of the band, and the encyclopedia's radial-glow header is gone (GUI task 2); before that, GUI direction chosen (ADR-0018: keep the pages, fix the frame) after an audit of the site at phone and desktop widths, and its first step: five labelled sections at every width (Accueil, Progression, Encyclopédie, Métiers, Builds), a tab bar at the bottom of the screen on phones, characters behind the always-shown character chip, Équipement linked from the Encyclopédie page; before that, on the quest map, Shift or Ctrl + right click on a quest whose way crosses an open « OU » choice opens its drawer, where the branch is picked, instead of marking the first option, and a `#quest:<id>` deep link now opens the map framed on that quest (the initial framing sent it back to the region's first chain); before that, a quest deep link opened while the map has no size (hidden or just-opened window) no longer crashes the map (NaN zoom, React error 185): the centring waits until the map has a size; before that, « Terminer avec ses prérequis » lets the player pick the branch of each « OU » choice on the way; before that, a « Copier le lien » button in the quest drawer copies the #quest:<id> address of the quest's region page; before that, the Quests vault note lists what the quest menu already does (feature, where, commit), so later runs stop re-proposing built work (documentation only); before that, `npm run import` (and the standalone creatures and professions imports) ends with a warning when the production build in `.next` is older than the game database, since its static graph, zones, objectives and pages still show the previous import until `npm run build`; before that, game-data API answers (quest sheets, achievements, searches, atelier, professions, companion guides) are revalidated with an ETag tied to the game database and the server start instead of kept an hour, so a re-import shows new guide links at once (ADR-0017); before that, DPLN coverage closed: 11 more quests link a tutorial page opened by hand and seen to guide them (1,582 of 1,984; the slug had a typo, an older title, a « prologue » or « partie1 » suffix, or two pages shared the name), and the 29 quests left without a guide are listed with their reason in the vault (18 Dopeul temple quests, 4 Justiciers degrees, 2 wanted posters, 5 others); before that, in the quest drawer's « Où trouver », the 430 objective monsters with no zone and no dungeon are described by their game race instead of a bare « zone non renseignée »: 351 are quest monsters (« monstre de quête (…), sans zone fixe dans les fichiers du jeu »), the other 79 name their race (Dopeuls de Temple, Archimonstres, Monstres de Vulkania…); before that, the green primary buttons (« J'ai terminé cette quête » and every primary button, plus the companion page's) keep their light green on hover but switch to dark ink, 6.6:1 instead of 2.8:1 for white; before that, text on the parchment sheets (quest drawer, achievement sheet) meets WCAG AA contrast: the paper accent is darker (#7d4704, 6.0:1 on parchment instead of 3.97:1, 4.6:1 instead of 3.2:1 in the « Disponible » badge), the « Lire le guide complet » button has light ink (6.0:1 instead of 3.4:1), spell rewards' violet 4.8:1 instead of 4.2:1, and the unlock-condition code box sits on paper (10.2:1 instead of 1.3:1); the site has no light theme, so the dark pages are unchanged; before that, the quest drawer lists the quests that need this one only « in progress » (`Qa=`, 132 such links from 29 quests in the game files) under « Pendant cette quête, vous pourrez aussi faire », apart from « Ensuite », which they no longer join; before that, the quest drawer's « Où trouver » names the dungeon a boss guards, linked to its sheet (« Bouftou Royal · boss du donjon Cour du Bouftou Royal »), from the game's dungeon → boss table, instead of « zone non renseignée » (404 such rows over all quests; 430 monsters still have no zone and no dungeon); before that, the quest map's chain view shows the quest's exclusive alternative again (the twin of « Laisse pas trainer tes fils », with its exclusion line; lost when the next quests stopped counting exclusions), no longer adds quests that only ask it « not in progress » as unlinked boxes, and the graph check again reports unknown quests named only in « not done » conditions; before that, the quest drawer's « Ensuite » no longer lists the quests the finished one closes (the twin of « Laisse pas trainer tes fils » among them: 236 « not done » and 626 « not in progress » conditions in the game files were counted as next quests), a step's objectives repeated in a row show once with « (× N) », and long names in « Ensuite » and « Succès liés » wrap to two lines; before that, on a phone (under 640 px) the quest drawer covers the whole screen instead of the lower half under the page header, where its text area was about 360 px tall; before that, a region is « conseillée » only when a quest the character can start now is near its level (30 below to 10 above), so Valonia, Sufokia and Eliocalypse are no longer offered at level 120; before that, a region is « conseillée » when the middle half of its quest levels (quartiles) covers the character's level, not its full min–max range, so Frigost is no longer recommended at level 1; before that, the quest map's region list names the regions recommended for the character's level at the top, in the profile box (up to 3, as links; the rows kept only a dot); before that, on a phone the folded « Filtres » button of the quest map counts the filters that are on, the summary line adds « N en cours » and says « < 1 % » instead of « 0 % » when a few quests are done, and the « En cours » box gives the full quest name on hover; the quest drawer's DPLN guide link moved up, right after the unlock conditions (it was the last section); the quest map's « En cours » box shows 5 quests instead of 10 (the region list started below a phone's first screen) and never folds a single quest behind « Voir les 1 autres »; a closed region group's header in the quest map counts the quests marked « en cours » it hides; the quest map's region rows count the quests marked « en cours », and the « En cours » box shows 10 before « Voir les N autres »; the locked cards of the Dofus page name the first quest of their chain the character can do now; the quest map's sidebar lists the quests marked « en cours », each opening its sheet; the home « Prochain Dofus », when its quest is locked, names the first quest of its chain the character can do now; when a saved status or guide filter greys out a whole region, the quest map says so with « Réinitialiser les filtres »; a locked quest's sheet names the quests of its chain the character can do now and how many remain; the browser downloads a compact quest graph (`/api/graph/compact`, 103 KB instead of 135 KB gzip, 396 KB instead of 871 KB to parse; map time unchanged on Fast 3G + 4x CPU, measured); the quest pages' region list comes with the static HTML (in the DOM at 0.7 s instead of 5.3 s on Fast 3G + 4x CPU, measured); the quest pages preload /api/graph (map after 5.4 s instead of 6.3 s on Fast 3G + 4x CPU, measured); the home Almanax card links the day's quests; Almanax offering sheets give their next day from the game calendar; guide / no guide filter in the quest map; Almanax offerings link the DPLN calendar page; DPLN tutorial links for 1,571 of 1,984 quests (1,390 before), counted per region on /guides/quetes; builds the character can wear listed first | Pushed, not merged |

Merge order: `feature/atlas-ecosystem` → `develop` → `main`, then `docs/vault-cleanup`, `feature/game-companion` and `docs/project-documentation`. The changelog workflow starts working once it reaches `main`.

## Roadmap and remaining tasks
Ordered list, statuses and blocked items: [Project roadmap](../knowledge/01%20-%20PROJECT%20ROADMAP.md). The next ones:
1. ⏳ Owner test of the scanner and companion on real game lists, then calibration.
2. ⏳ Merging the branches (owner).
3. ⏳ Data foundation work (quest objectives with game ids, every subarea, drop fields), findings M2–M4 in [Technical debt](../knowledge/04%20-%20TECHNICAL%20DEBT.md).
4. ⛔ Launch blockers: [Release checklist](../knowledge/08%20-%20Security%20and%20Deployment/Release%20Checklist.md).

## Known bugs and limitations
- 621 of 1,984 quests have conditions the engine cannot fully interpret. They are shown as « à vérifier en jeu », never guessed.
- OCR accuracy on real DOFUS screens is not measured (scanner and companion).
- The companion cannot read level or server, and cannot tell apart two characters with the same name on two servers.
- Monster XP and profession progress are not verified in game.
- Whether Ankama accepts automatic screen reading is not confirmed (UNVERIFIED). Interval capture is off by default.

Full lists: [Development status](../knowledge/03%20-%20DEVELOPMENT%20STATUS.md#known-limitations) · [Technical debt](../knowledge/04%20-%20TECHNICAL%20DEBT.md) · [Bug history](../knowledge/09%20-%20Development%20Memory/Bug%20History/Bug%20History.md).

## Testing and security
| Check | Last result | When |
|---|---|---|
| Typecheck (`npm run typecheck`) | clean | 2026-11-25 |
| Unit tests (`npm test`) | 212/212 passed (on `agent/continuous`; the real-data tests skip without `data/`, and fail instead with `CI` or `REQUIRE_GAME_DATA` set) | 2026-12-03 |
| End to end (`npx playwright test`, desktop and mobile) | Run 89: full suite with the extended phone map test, the Succès chips test and the new tap-target test: 143 passed, 5 skipped by design, 1 failed (the new tap-target test, on three links in a sentence; test fixed), then those three tests again: 4 passed, 2 skipped by design, 0 failed; run 88: full suite with the new phone map framing test (zoom, first quest in view, deep link still framed): 141 passed, 4 skipped by design, 0 failed (5.3 min); run 87: full suite with the new phone touch-target test (Encyclopédie chips, breadcrumb links, level page jump line): 140 passed, 3 skipped by design, 0 failed (4.2 min); run 86: full suite with the new zones-button check on « Que faire à mon niveau »: 138 passed, 3 skipped by design, 0 failed (4.1 min); run 85: full suite with the new « En cours » pill, achievement undo toast and 44 px button checks: 138 passed, 3 skipped by design, 0 failed (4.7 min); run 84: full suite with the new phone scroll-box test and the Progression sideways check: 138 passed, 3 skipped by design, 0 failed (4.0 min); run 83: full suite with the new achievement-row, quest-sheet close button and toast checks: 134 passed, 3 skipped by design, 0 failed (4.7 min); run 82: full suite with the new Compte, Compagnon and home-with-character checks: 130 passed, 3 skipped by design, 0 failed (4.5 min); run 81: full suite (sitemap crawl with the new in-page sideways check at 375 px): 126 passed, 3 skipped by design, 0 failed (6.9 min); run 80: companion-sync and the companion, Dofus and quest tests of ui (three new), filtered: 43 passed, 3 skipped by design, 0 failed; run 79: ui (sitemap crawl and the new 404 test included): 75 passed, 3 skipped by design, 0 failed (5.2 min); run 78: ui (sitemap crawl included), professions and ecosystem specs: 103 passed, 3 skipped by design, 0 failed (5.5 min); run 74: ui (sitemap crawl included) and ecosystem specs: 96 passed, 2 skipped by design, 0 failed (4.8 min); run 73: ui (sitemap crawl included) and ecosystem specs: 94 passed, 2 skipped by design, 0 failed; after task 5, ui again: 72 passed, 2 skipped, 0 failed; companion-sync last passed in run 72, professions in run 71, account and scan in run 70's full suite (on `agent/continuous`) | 2026-12-03 |
| Dependency audit (`npm audit`, site and companion) | 0 vulnerabilities | 2026-11-25 |
| Security audits | Pre-launch audit and fixes F1–F4 done; open findings F5–F12 listed | 2026-11-20 |

Security controls:
- password hashing (scrypt), hashed session tokens and throttling;
- data isolation between accounts;
- strict security headers;
- the companion reachable from this PC only (127.0.0.1), with a pairing code, Host and Origin checks, and locked windows.

Details: [Security overview](../knowledge/08%20-%20Security%20and%20Deployment/Security%20Overview.md) · [Security audit note](../knowledge/08%20-%20Security%20and%20Deployment/Security%20Audit.md) · [full report](SECURITY_AUDIT.md) · [Privacy (GDPR)](../knowledge/08%20-%20Security%20and%20Deployment/GDPR%20and%20Privacy.md).

## Important technical decisions
| Decision | Why |
|---|---|
| [ADR-0001](../knowledge/09%20-%20Development%20Memory/Architecture%20Decision%20Records/ADR-0001%20Game%20data%20from%20the%20game%20files.md) Game data from the game files | The only reliable source; never invented |
| [ADR-0002](../knowledge/09%20-%20Development%20Memory/Architecture%20Decision%20Records/ADR-0002%20SQLite%20for%20game%20and%20account%20data.md) SQLite for game and account data | No database server needed; two separate files |
| [ADR-0003](../knowledge/09%20-%20Development%20Memory/Architecture%20Decision%20Records/ADR-0003%20Link%20community%20sites,%20never%20copy%20them.md) Link community sites, never copy them | Respect for their work and their terms |
| [ADR-0004](../knowledge/09%20-%20Development%20Memory/Architecture%20Decision%20Records/ADR-0004%20Scanner%20reads%20screenshots%20locally.md) Scanner reads screenshots locally | Screenshots never leave the player's computer |
| [ADR-0005](../knowledge/09%20-%20Development%20Memory/Architecture%20Decision%20Records/ADR-0005%20Remove%20the%20in-site%20map.md) Remove the in-site map | Could not be made reliable |
| [ADR-0006](../knowledge/09%20-%20Development%20Memory/Architecture%20Decision%20Records/ADR-0006%20No%20ads%20or%20analytics%20without%20consent.md) No ads or analytics without consent | Privacy by default |
| [ADR-0007](../knowledge/09%20-%20Development%20Memory/Architecture%20Decision%20Records/ADR-0007%20Profession%20XP%20comes%20from%20the%20player's%20screen.md) Profession XP comes from the player's screen | The XP table is not in the game files |
| [ADR-0008](../knowledge/09%20-%20Development%20Memory/Architecture%20Decision%20Records/ADR-0008%20Companion%20window%20in%20the%20browser.md) Companion window in the browser | Always on top without installing anything |
| [ADR-0009](../knowledge/09%20-%20Development%20Memory/Architecture%20Decision%20Records/ADR-0009%20Windows%20companion%20reads%20the%20window%20title%20and%20screen.md) Windows companion reads the window title and screen | Automatic progress without touching the game |
| [ADR-0010](../knowledge/09%20-%20Development%20Memory/Architecture%20Decision%20Records/ADR-0010%20Changelog%20written%20by%20a%20workflow%20on%20main.md) Changelog written by a workflow on main | Every update visible on GitHub without asking |
| [ADR-0011](../knowledge/09%20-%20Development%20Memory/Architecture%20Decision%20Records/ADR-0011%20Autonomous%20agent%20pushes%20to%20its%20own%20branches.md) Autonomous agent pushes to its own branches | The `atlas-dev` agent works alone; its work stays on `agent/*` branches until the owner merges it |

## Where to find more
| To… | Open |
|---|---|
| See every change, with links to GitHub | [CHANGELOG.md](../CHANGELOG.md) |
| Browse the whole project memory (best in Obsidian) | [knowledge/00 - PROJECT DASHBOARD.md](../knowledge/00%20-%20PROJECT%20DASHBOARD.md) |
| Find any note or report | [Documentation index](../knowledge/05%20-%20DOCUMENTATION%20INDEX.md) |
| Run the project | [README.md](../README.md) (in French) and [Quick links](../knowledge/00%20-%20Dashboard/Quick%20Links.md) |
| Read long reports | [`docs/`](.) — for example [GAME_DATA_INVENTORY.md](GAME_DATA_INVENTORY.md), [PR2_TECHNICAL_REVIEW.md](PR2_TECHNICAL_REVIEW.md), [RELEASE_READINESS.md](RELEASE_READINESS.md) |
