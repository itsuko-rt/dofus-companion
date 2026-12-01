# Community sources

Community content is never presented as game mechanics. The terms of each site decide how we may use it.

| Source | URL | Type | How we use it | Terms / reason | Label |
|---|---|---|---|---|---|
| Dofus Fashionista | https://dofusfashionista.gg | build optimiser, LGPL-3.0, public read API | builds via API, cached 1 h | API is public; inform maintainers before launch | COMMUNITY |
| Dofus Pour Les Noobs | https://www.dofuspourlesnoobs.com | written guides | link only, on title match (exact, plural variant or series page, ADR-0014; plus 11 pages checked by hand, ADR-0016; 1,582 quests) | terms art. 4.2: no reproduction without written consent | COMMUNITY |
| DofusDB | https://dofusdb.fr | database and map | `/carte` link; occasional cross-check only | robots.txt blocks AI bots | COMMUNITY |
| Dofus Maps | https://dofus-maps.com | map and resources | `/carte` link | ad-funded site with its own consent | COMMUNITY |
| N1ark (Dofus Quests) | https://dofus.n1ark.com | quest graph, local tracking | inspiration for the tracker; possible import of a user's export (format UNVERIFIED) | `robots.txt`: use=reference | COMMUNITY |
| Mazakiel "Progression Dofus" | GitHub (no licence) | progress tracker | idea only (show the reason for each suggestion); no code copied | no licence | COMMUNITY |
| DofusBook, Dofus Creator, DofusLab | — | build tools | links only | no API; DofusBook behind Cloudflare | COMMUNITY |
| DofHub | https://dofhub.com/en | prices, dungeon profitability, drops, professions | link only: dungeon sheets, `/metiers`, `/a-propos` (Atlas has no prices or kamas data) | terms (CGU §4, §6) forbid scraping or reusing its databases; refuses automated fetches (HTTP 403, 2026-12-01) | COMMUNITY |
| DofusCollection | https://www.dofuscollection.com/accueil | builds made from your own items (game update 3.8 per its page title) | link only: `/builds`, `/a-propos` | no licence or API found | COMMUNITY |
| Doflinks | https://doflinks.fr/ | French directory of fan sites (Dofus, Wakfu, Retro, Touch) | link only: `/carte`, `/a-propos` | no licence found | COMMUNITY |

All three links live in `src/community-links.ts` (added 2026-12-01, [[2026-12-01 DofHub DofusCollection Doflinks links]]).

**Disagreements:** none recorded yet. When two sources disagree, record both in the topic note and in [[Research Log]].
