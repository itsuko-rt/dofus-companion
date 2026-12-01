---
type: adr
status: accepted
date: 2026-12-01
---
# ADR-0015 Almanax offerings link the DPLN calendar page

Decided by the `atlas-dev` agent under [[ADR-0012 atlas-dev runs continuously and decides alone]]. It adds a fourth rule to [[ADR-0014 DPLN links accept slug spellings, plural variants and series pages]], which stays in force; [[ADR-0003 Link community sites, never copy them]] is unchanged (links only, from the public sitemap).

## Context
After ADR-0014, 373 of the 413 quests without a Dofus Pour Les Noobs link were the « Offrande à … » Almanax quests. DPLN has no page per offering. Its sitemap has one page, `calendrier-de-lalmanax.html`; read once by hand on 2026-12-01 to check what it covers (not copied), it explains where offerings are made and the level needed, and lists the offerings day by day.

## Decision
- `matchGuides` (`src/guides.ts`) adds the rule **calendar**, applied last: a quest still without a link whose name starts with « Offrande à » gets the calendar page, only if the sitemap has exactly one page with that slug. Stored status `auto_almanax_calendar`.
- The quest drawer says so plainly: the button reads « Voir le calendrier de l'Almanax », and the text says this is the page shared by all offerings, not a page for this one.
- The calendar link is **not counted as a guide**: `/guides/quetes` region counts and quest lists leave it out (`src/guides-data.ts`), and the import report counts it apart (`almanax_calendar_linked`).

## Alternatives considered
- **Leave « no guide » on 373 drawers:** honest, but sends players nowhere when a useful page exists.
- **Link the site's own Almanax page instead:** it shows today's offering but does not explain the whole system; both can coexist later.
- **Count the calendar as a guide:** would raise the region figures with a page that is not about the quest.

## Consequences
- All 373 offerings show the calendar link (1,571 per-quest links unchanged; 40 quests outside the Almanax still have none).
- If DPLN renames or duplicates the page, the rule gives no link rather than a guess (tested).
- That the page lists every day of the year is COMMUNITY information, sampled, not proven (only the first part of the page was read word for word).
