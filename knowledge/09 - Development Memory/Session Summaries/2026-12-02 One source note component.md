---
type: session
date: 2026-12-02
---
# 2026-12-02 One source note component

## What changed
Item 4 of the first « Next » list in [[GUI Audit and Plan]] ([[ADR-0018 GUI direction - keep the pages, fix the frame]]), then a second walk of the site and a fresh « Next » list.
- `components/ui.tsx`: new `SourceNote` (a `<p>` with an info icon, `text-xs`, `text-faint`, relaxed line height; `className` for spacing). Server and client pages can use it.
- Converted, texts and links unchanged: Builds « Popularité et vues… » (`components/builds/BuildsView.tsx`), Métiers DofHub note (`app/metiers/page.tsx`, now below the list of jobs instead of above it), a job's page tiers and recipes legends (`components/professions/JobGuide.tsx`), the Dofus list « Source : … » (`components/progression/DofusView.tsx`, its external-link icon pointed at nothing and became the info icon), Équipement « rareté » note (`components/equipment/EquipmentView.tsx`), Dofus guides « Source : … » (`app/guides/dofus/[slug]/page.tsx`), the map links page « Sites indépendants… » (`app/carte/page.tsx`), every encyclopedia sheet « Données du jeu DOFUS … » (`components/encyclopedia/Sheet.tsx`, 11 px before, 12 px now).
- [[GUI Audit and Plan]]: item 4 marked built; a « Next, second walk » list of five items, each marked seen or assumed.

## Why
The same kind of note had five looks (with or without icon, 11 or 12 px, muted or faint). On a phone the DofHub note sat above the jobs list.

## Decisions
- Kept out on purpose: section intros, empty states, the account and about-page disclaimers, the drop-odds method note, the guides' titled « D’où viennent ces informations ? » section. No ADR: it applies ADR-0018.
- The DofHub note moved to the end of Métiers: the page's content comes first, the note is about what the page does not do.

## Files affected
- `components/ui.tsx`, `components/builds/BuildsView.tsx`, `app/metiers/page.tsx`, `components/professions/JobGuide.tsx`, `components/progression/DofusView.tsx`, `components/equipment/EquipmentView.tsx`, `app/guides/dofus/[slug]/page.tsx`, `app/carte/page.tsx`, `components/encyclopedia/Sheet.tsx`.
- `docs/PROJECT_OVERVIEW.md`, [[GUI Audit and Plan]], `01`, `03`, session index, this note.

## Tests performed and results
- `npm run typecheck`: clean. `npm test`: 210/210 passed.
- `NEXT_DIST_DIR=.next-test npx next build`: OK.
- E2E on 3100 (`.next-test`): `e2e/ui.spec.ts` (sitemap crawl included), `e2e/professions.spec.ts` and `e2e/ecosystem.spec.ts`, desktop and mobile: 103 passed, 3 skipped by design, 0 failed (5.5 min). Other specs not run.
- Browser pane on 3100: at 375 px the Métiers DofHub note sits below « Autres » with its icon, no sideways scroll (page width 375); the Builds note and a dungeon sheet's version note show the icon. Walk of the site at 375 px and 800 px (no character in that origin). Only console error: the 404 of the wrong address typed on purpose.

## Remaining issues
- The map links page and Équipement were checked at 375 px only by script (icon present, page width 375). Not looked at in the pane: the Dofus guide pages and a job page's legends after the change (same component, checked only by the sitemap crawl's load test).

## Next recommended actions
1. Second-walk « Next » item 1: a French « page introuvable » in the site's frame (a not-found page in `app/`).
2. Item 2: a shorter home hero on phones when there is no character yet.
