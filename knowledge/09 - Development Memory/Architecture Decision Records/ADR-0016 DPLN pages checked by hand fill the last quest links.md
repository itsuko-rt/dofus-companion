---
type: adr
status: accepted
date: 2026-12-01
---
# ADR-0016 DPLN pages checked by hand fill the last quest links

Decided by the `atlas-dev` agent under [[ADR-0012 atlas-dev runs continuously and decides alone]]. It adds a rule to [[ADR-0014 DPLN links accept slug spellings, plural variants and series pages]] and [[ADR-0015 Almanax offerings link the DPLN calendar page]], which stay in force. ADR-0014 set aside a hand-made alias table; this ADR accepts a small one, for the reason below. [[ADR-0003 Link community sites, never copy them]] is unchanged.

## Context
After ADR-0014 and ADR-0015, 40 quests outside the Almanax had no Dofus Pour Les Noobs link. The owner asked whether every quest has its guide. For each, the cached sitemap was searched again, and 13 candidate pages were opened one by one on 2026-12-01 to see which quest they guide (only the title and subject were read; nothing was copied). Eleven quests have a page that guides them but whose address no rule can tie to the quest name without guessing: a typo in the slug (`krazybwok`), an older title kept in the slug (`la-tenanciere-dame-cloude` for « La serveuse Dame Cloude »), a word added (`lessentiel-est-dans-le-lac-gele`), a « prologue » or « partie1 » suffix, one page for four stages, two pages of the same name.

## Decision
- `CHECKED_PAGES` in `src/guides.ts` maps the exact game name of each of these 11 quests to the slug that was opened and seen to guide it. `matchGuides` applies it as rule **checked** (status `checked_by_hand`), after the automatic rules and before the calendar rule, only when: the quest is still unlinked, no other quest bears that name, and the sitemap has that slug exactly once.
- The quest drawer says so: « L'adresse de cette page ne reprend pas le titre exact de la quête : nous l'avons ouverte à la main et elle guide bien cette quête. »
- An entry is added only after opening the page; a page that is about another quest (`distribution-de-pains-zizanesques`, `l-enfer-des-alteres`, `le-petit-manitou`) or only names the quests (`chemin-optimal--dopeuls`, `nouvelle-fourneacutee-de-justiciers`) is not linked.

## Alternatives considered
- **Leave the 11 without a link** (ADR-0014): honest, but the pages exist and were checked.
- **Fuzzy matching:** still rejected; it would also link the pages above that guide other quests.
- **Prefix pages as a rule** (`le-safari-des-ames`, `le-monde-a-l-envers-partie1`): still rejected as a rule; only the two checked cases are listed.

## Consequences
- 1,582 of 1,984 quests have a per-quest link (1,571 before); 373 Almanax offerings link the calendar; 29 quests have none, each with its reason in [[Quests#DPLN guide coverage (closed 2026-12-01)]].
- The table needs no upkeep: if DPLN renames or removes a page, the slug leaves the sitemap and the quest loses its link (never a wrong one). The real-data test fails if an entry stops matching, so the next import shows it.
- What the pages say is COMMUNITY information; that each guides its quest was checked by hand on 2026-12-01, page title and subject only.
