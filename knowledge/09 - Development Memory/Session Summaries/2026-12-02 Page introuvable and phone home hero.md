---
type: session
date: 2026-12-02
---
# 2026-12-02 Page introuvable and phone home hero

## What changed
Items 1 and 2 of the second-walk « Next » list in [[GUI Audit and Plan]] ([[ADR-0018 GUI direction - keep the pages, fix the frame]]), one commit each.
- `app/not-found.tsx` (new): the site's 404 page in French. `PageHero` (kicker « Erreur 404 », title « Page introuvable », a map-pin-off icon), one line on why, the encyclopedia search (`EncyclopediaSearch`, the same component as `/encyclopedie`, without autofocus), then the five sections (Accueil, Progression, Encyclopédie, Métiers, Builds) as `Card` links in a `nav` « Sections du site ». It replaces Next.js's English default for unknown addresses and for every `notFound()` (encyclopedia sheets, Dofus and quest guides, job pages, spell pages).
- `e2e/ui.spec.ts`: a new test, desktop and mobile: `/cette-page-n-existe-pas` and `/encyclopedie/monstre/999999999` answer 404, one h1 « Page introuvable », a `noindex` robots tag, the five section links, no sideways scroll; the search lists results for « Bouftou »; the Métiers card opens `/metiers`.
- `components/Home.tsx`, home with no character, below 640 px only: welcome band padding 24 px instead of 48 px, title `text-2xl` instead of `text-3xl`, text `text-sm`, the block under it 20 px from the band instead of 32 px. From 640 px unchanged.

## Why
A wrong address showed a black English page with no way back but the tab bar. On a phone, a new visitor saw only the welcome text and the top of one class card.

## Decisions
- No `robots` in the page's metadata: Next.js already adds `<meta name="robots" content="noindex">` to every 404, and setting it too gave two robots tags (seen with curl on 3100).
- No canonical or `pageMeta` (it needs a path, and a 404 has none). No ADR: it applies ADR-0018.

## Files affected
- `app/not-found.tsx`, `e2e/ui.spec.ts`, `components/Home.tsx`.
- `docs/PROJECT_OVERVIEW.md`, [[GUI Audit and Plan]], `01`, `03`, session index, this note.

## Tests performed and results
- `npm run typecheck`: clean. `npm test`: 210/210 passed.
- `NEXT_DIST_DIR=.next-test npx next build`: OK.
- curl on 3100: `/nope`, `/encyclopedie/monstre/999999999`, `/encyclopedie/objet/abc`, `/metiers/xyz`, `/guides/dofus/xyz` all answer 404 with one robots `noindex` tag.
- E2E on 3100 (`.next-test`): `e2e/ui.spec.ts` (sitemap crawl and the new 404 test included), desktop and mobile: 75 passed, 3 skipped by design, 0 failed (5.2 min). Other specs not run.
- Browser pane on 3100: the 404 page at 375 px (unknown monster id) and at 800 px (unknown address); home with no character at 375 px before and after (« Créez votre personnage » at 443 px, then 311 px; Iop card 501–632 px and Crâ card 640–756 px after, the tab bar starting at 756 px) and at 800 px (unchanged look). Only console errors: the 404 documents themselves.

## Remaining issues
- For a sheet with an unknown id, the 404 body is not in the server HTML: the page streams (its metadata is generated first) and the not-found page is drawn from the streamed payload once the page hydrates; status and title are right, and visitors see it (checked in the pane and by E2E), but a client without JavaScript probably sees an empty main area (*assumed*, not tried). Addresses that match no route are fully server-rendered.
- The 404 page's canonical link is the layout's default (the site root); harmless while the page is `noindex`.

## Next recommended actions
1. Second-walk « Next » item 3: on a phone, show « Vos outils, par-dessus le jeu » before the Windows pairing card on Compagnon.
2. Item 4: the region header's progress sliver in the phone quest list.
