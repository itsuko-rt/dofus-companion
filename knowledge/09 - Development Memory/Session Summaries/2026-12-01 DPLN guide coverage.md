---
type: session
date: 2026-12-01
---
# 2026-12-01 DPLN guide coverage

## What changed
- **Run 31 finished first** (separate commit): `/builds` puts the builds the character can already wear before the higher-level ones, whatever the sort (`src/build-order.ts`, `tests/build-order.test.ts`). The leftover byte-order mark in the test file was removed.
- **Measured** how many quests link to a Dofus Pour Les Noobs tutorial, from the cached sitemap (`data/raw/dpln-sitemap.xml`, 2,511 URLs) and the 3.7.14.18 game database. Before: 1,390 / 1,984. After: **1,571 / 1,984**.
- **Matching rules** in `src/guides.ts` ([[ADR-0014 DPLN links accept slug spellings, plural variants and series pages]]): apostrophe dropped or written `rsquo` in slugs, initials without dots, plural/space variants for names of three words or more, series pages (« … pour touristeamateurspecialisteexpert »). `GUIDE_STATUS` stores the rule in `external_guide.status`; `scripts/import.ts` uses it.
- **Quest menu:** the quest drawer says which rule found the link, and without a link says plainly that DPLN has no page of that name and that no link beats a wrong one. `/guides/quetes` shows on each region card how many of its quests have a guide.
- Import re-run (`npm run import -- --tag v6.0_3.7.14.18`): 1,532 exact + 19 variant + 20 series quest links; 362 exact + 1 variant achievement links (334 before).

## Coverage by category (quests with a link / quests)
| Category | Before | After |
|---|---|---|
| Almanax | 16 / 390 | 17 / 390 |
| Île de Frigost | 200 / 228 | 225 / 228 |
| Quêtes mondiales | 131 / 145 | 145 / 145 |
| Alignement Brâkmar | 103 / 120 | 120 / 120 |
| Alignement Bonta | 102 / 115 | 114 / 115 |
| Avis de recherche | 78 / 82 | 80 / 82 |
| Île de Nowel | 67 / 79 | 79 / 79 |
| Archipel de Vulkania | 30 / 60 | 56 / 60 |
| Sufokia | 43 / 57 | 57 / 57 |
| Quêtes de temple | 20 / 39 | 20 / 39 |
| Justiciers | 4 / 21 | 17 / 21 |
| Enutrosor | 25 / 33 | 33 / 33 |
| Srambad | 27 / 33 | 33 / 33 |
| Xélorium | 21 / 28 | 28 / 28 |
| Other 30 categories | 523 / 554 | 547 / 554 |
| **Total** | **1,390 / 1,984** | **1,571 / 1,984** |

Outside the Almanax: 1,374 / 1,594 before, 1,554 / 1,594 after.

## Why quests lacked a link (measured on the 594 before)
- 374 Almanax offerings: DPLN has one calendar page, no page per offering.
- About 130: the slug drops the apostrophe (`leacutelite`) or writes `rsquo`. About 10: initials without dots, plural or spacing variants. 20: one page for a set of four quests.
- Left (40 outside the Almanax): no page for the 18 « Chasse au Dopeul » quests (only a route page), the four Justiciers degrees, two wanted posters and a few others; pages that would need a guess: `bienvenue-au-krazybwok-saloon` (typo), `lessentiel-est-dans-le-lac-gele`, `la-fatalite-prologue`, `le-monde-a-l-envers-partie1..3`, `le-safari-des-ames` (four quests), `l-amour-aveugle`, and two pages both called `premieres-armes` (ambiguous).

## Files affected
- `src/guides.ts`, `scripts/import.ts`, `src/guides-data.ts`, `app/guides/quetes/page.tsx`, `components/quests/QuestDrawer.tsx`, `tests/objectives-guides.test.ts`.
- Notes: Quests, Data Pipeline, Database Schema, Community Sources, Verification Status, ADR-0014, the ADR index, `docs/PROJECT_OVERVIEW.md`, dashboards `00`, `01`, `03`, `05`, this note.

## Tests performed and results
- `npm run typecheck`: clean. `npm test`: 182/182 passed (4 new in `tests/objectives-guides.test.ts`: slug spellings, variant with its two guards, series with its two guards, real-data coverage ≥ 1,500 with one example per rule).
- Three DPLN pages opened by hand (one variant, one series, one plural): each covers the matched quest(s).
- `npx next build`: OK. `/guides/quetes` on port 3100 shows the counts (Île de Frigost « 225 sur 228 »), seen in the browser pane.
- E2E on `next start` port 3100, full suite after the last code change: 88 passed, 1 skipped by design, 0 failed. Server stopped afterwards.

## Remaining issues
- Link correctness is sampled, not proven (UNVERIFIED).
- The drawer wording per rule was not looked at in the browser pane (checked by build and code only).

## Next recommended actions
- A link from the Almanax category to the DPLN Almanax calendar page, instead of 373 « no guide » drawers.
- Show the « Chasse au Dopeul » route page on the temple quests only if a rule can name it without guessing; otherwise leave them.
