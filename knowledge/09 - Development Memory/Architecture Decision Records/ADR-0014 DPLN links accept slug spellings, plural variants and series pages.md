---
type: adr
status: accepted
date: 2026-12-01
---
# ADR-0014 DPLN links accept slug spellings, plural variants and series pages

Decided by the `atlas-dev` agent under [[ADR-0012 atlas-dev runs continuously and decides alone]]. It refines how [[ADR-0003 Link community sites, never copy them]] is applied to Dofus Pour Les Noobs; ADR-0003 itself is unchanged (links only, read from the public sitemap, no page content).

## Context
Quest links to DPLN tutorials were made by exact title match between the quest name and the page slug: 1,390 of 1,984 quests on 2026-12-01. Measuring the 594 quests without a link ([[2026-12-01 DPLN guide coverage]]) showed that 374 are Almanax offerings (DPLN has one calendar page, not one page per offering), and most of the other 220 had a page that the matching missed:
- the slug drops an apostrophe (« L'élite squelettique » → `leacutelite-squelettique`) or writes it as the entity `rsquo` (`lrsquoetoile-du-sapik`);
- the slug drops the dots of initials (« G.O. pardi ! » → `go-pardi`);
- the page title is a plural or spacing variant (« Crocs en jambe » → `crocs-en-jambes`, « 7e » → `7-e`);
- one page covers a numbered set (`kilukru-pour-touristeamateurspeacutecialisteexpert` for the four « Kilukru pour … » quests).

## Decision
`matchGuides` (`src/guides.ts`) applies three rules in order; an ambiguous result still gives no link:
1. **exact**: the slug key equals the quest key, also trying the quest name without apostrophes and without dots, and reading `rsquo`/`lsquo` in slugs as an apostrophe. Stored status `auto_title_match`.
2. **variant**: the keys are equal once every word loses a final « s » and the spaces are removed, only for names of three words or more, only when no other quest name has the same loose form, and only for a page no exact match took. Status `auto_title_variant`.
3. **series**: a page whose key is `<prefix> <glued word>` where the prefix (two words or more) is shared by quests and the glued word spells, exactly and with each word once, the last words of at least two of them. Status `auto_series_page`.

The quest drawer tells the player which rule found the link; the quest region list says how many quests of each region have one.

## Alternatives considered
- **Fuzzy matching (edit distance):** would catch typos like `krazybwok`, but also link wrong pages; a wrong link is worse than none.
- **A hand-made alias table:** precise, but has to be kept up by hand when DPLN renames pages; the rules above cover the same cases from the sitemap alone.
- **Prefix pages** (`le-safari-des-ames` for the four « Le Safari des âmes … » quests, `le-monde-a-l-envers-partie1`…): left out; the same rule would link dungeon or zone pages to quests that only share a prefix.

## Consequences
- 1,571 of 1,984 quests have a link (1,554 of the 1,594 outside the Almanax); achievement links go from 334 to 363. The real-data test in `tests/objectives-guides.test.ts` keeps the figure at 1,500 or more.
- Correctness is sampled, not proven: 3 of 3 variant or series pages opened by hand matched their quests (Verification Status: UNVERIFIED).
- The 40 quests left without a link outside the Almanax have no DPLN page, or only a page that would need a guess (typo, prologue/part pages, a page for a whole set).
