---
type: session
date: 2026-12-02
---
# 2026-12-02 Compte tabs, Compagnon order, home on a phone

Run 82 of the continuous agent, owner focus GUI ([[ADR-0018 GUI direction - keep the pages, fix the frame]], [[GUI Audit and Plan]] third « Next » list, items 3 and 4, then a fourth walk with a character that has progress).

## What changed
- `components/account/AccountView.tsx`: two tabs (« Connexion », « Créer un compte ») instead of three. « Mot de passe oublié ? » is a link under the login button; it shows the e-mail form, a line saying what it does and « Retour à la connexion », with the Connexion tab still selected. Measured at 375 px: before, a 309 px row of three tabs 58 px high, two labels on two lines; after, two tabs 38 px high (90 and 127 px wide). The server side (`forgot`) is unchanged.
- `components/companion/CompanionPageLayout.tsx` (new) and `app/compagnon/page.tsx`: the pairing card comes after the in-browser tools **in the markup** below 768 px and before them from 768 px (`useSyncExternalStore` on `matchMedia('(min-width: 768px)')`, the pattern of the achievement journal). Server HTML uses the phone order, and `md:order-first` keeps the desktop look until hydration. Keyed children, so the panel's state survives a resize.
- `components/Home.tsx`: found during the walk. With a character, the home's left column was 559 px wide at 375 px (the page's scroll box 575 for 375, measured), widened by the longest truncated quest or dungeon name: the grid had no column template below 1024 px, so its single implicit column took the content's minimum width. Now `grid-cols-1` and `lg:grid-cols-[minmax(0,1fr)_360px]`.
- `e2e/ui.spec.ts`: the Compagnon order test also checks the markup order at 375 and 1280 px; a Compte test (two one-line tabs, the forgot link and back); a home test with a level-60 character at 375 px using the crawl's `sidewaysOverflow` check (fails on the old build: checked).
- [[GUI Audit and Plan]]: items 3 and 4 marked done; a fourth « Next » list.

## Why
Owner's brief for run 82. Product decision: « Mot de passe oublié » is not a peer of login and sign-up but a step of login, so it moved out of the tab row instead of shrinking three labels (no shorter wording fitted 309 px at 14 px). For the Compagnon page, a client reorder keeps visual and reading order equal at both widths; a markup swap with CSS `order` alone would only have moved the mismatch to desktop.

## Files affected
`components/account/AccountView.tsx`, `components/companion/CompanionPageLayout.tsx`, `app/compagnon/page.tsx`, `components/Home.tsx`, `e2e/ui.spec.ts`, [[GUI Audit and Plan]], `docs/PROJECT_OVERVIEW.md`.

## Tests performed and results
- `npm run typecheck`: clean. `npm test`: 210/210 passed.
- In the pane on 3100: Compte tabs measured before and after; the forgot link and back clicked at 375 px. Compagnon: headings and focusable controls in document order at 375 px (tools, then pairing) and 1280 px (pairing first); Tab from the breadcrumb reaches « Ouvrir au premier plan » at 375 px and the pairing code field at 1280 px; no console error.
- New home test run alone against the pre-fix build: failed as expected. The `minmax(0,1fr)` fix applied live in the pane brought the scroll box back to 375 for 375.
- E2E on `.next-test` at port 3100, full suite (desktop and mobile, sitemap crawl included): before the home fix 128 passed, 3 skipped by design, 0 failed (5.3 min); with all three changes 130 passed, 3 skipped by design, 0 failed (4.5 min).

## Remaining issues
- The fourth « Next » list in [[GUI Audit and Plan]] (achievement titles at 155 px, nested scroll boxes, the 26 px close button of the quest sheet, a cut toast).
- The sitemap crawl still runs without a character; only the home now has a with-character check.
- The pane's screenshots lagged behind the page several times during the walk (drawers measured through the DOM instead).

## Next recommended actions
- Fourth list item 2 (achievement titles on a phone), then 3 (nested scroll boxes).
- Run the 375 px sideways check on Progression pages with a seeded character, not only the home.
