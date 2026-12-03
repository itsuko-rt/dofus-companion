---
type: session
date: 2026-12-03
---
# 2026-12-03 Map zoom buttons, Succès chips, map top framing

Run 89 of the continuous agent, owner focus GUI ([[ADR-0018 GUI direction - keep the pages, fix the frame]], [[GUI Audit and Plan]] seventh « Next » list, items 1 to 4), then a tap-target check at 375 px and an eighth « Next » list.

## What changed
- `app/globals.css`: below 640 px the quest map's zoom buttons (React Flow `Controls`) are 44 × 44 px, icon 16 px; desktop keeps 26 px.
- `components/progression/AchievementsView.tsx`: on a phone the four « Par où commencer » category buttons are 44 px in one row that scrolls sideways (they wrap from 640 px), and the « Sous-catégories » chips of an open category are 44 px.
- `components/FlowCanvas.tsx`: in the phone-only first framing, the first quest sits near the top of the pane instead of its middle. The pane height is read in a layout effect (before React Flow measures the nodes and runs the first fit) and gives the fit a bottom padding, so the quest stays at zoom 1, 52 px under the pane top with its chain header in view (measured: pane 487 px at 375 × 812). Deep links, « Tout ce qui mène à », desktop framing and the `sized` guard of `CenterOn` are unchanged; a pane with no height falls back to the centred fit.
- `components/account/AccountView.tsx`: « Mot de passe oublié ? » and « Retour à la connexion » are 44 px tall on a phone (20 px; with three links in a sentence on `/encyclopedie`, the only controls under 24 px on the main pages).
- `e2e/ui.spec.ts`: run 88's phone map test also checks the first quest is 34 px or more under the pane top and less than a fifth of the pane down, and that the zoom buttons are 44 px; a new Succès chips test; a new tap-target test over 12 main pages at 375 px (fails under 24 px, the WCAG 2.2 « 2.5.8 » floor; lists those under 44 px as a test annotation).
- Item 3 (two-line breadcrumbs) checked and found not real; nothing changed (see [[GUI Audit and Plan]]).

## Why
Owner's brief for run 89. Decisions: no `setViewport` after the fit (it would race the initial fit, which once sent a deep link's centring back to the first chain, as the comment in `FlowCanvas.tsx` records); a padding computed before the fit keeps one framing step. The tap-target test fails at 24 px, not 44: 44 px today would fail on 530 controls (measured at the first run, most of them 32 px Encyclopédie list rows, the rest 24 to 42 px: Progression tabs, quest toolbar, Dofus sources, Compagnon), which is a list of work, not a regression guard. Those are the eighth « Next » list.

## Files affected
`app/globals.css`, `components/FlowCanvas.tsx`, `components/progression/AchievementsView.tsx`, `components/account/AccountView.tsx`, `e2e/ui.spec.ts`, [[GUI Audit and Plan]], `docs/PROJECT_OVERVIEW.md`, [[03 - DEVELOPMENT STATUS]].

## Tests performed and results
- `npm run typecheck`: clean. `npm test`: 212/212 passed.
- E2E full suite on `.next-test` at port 3100: 143 passed, 5 skipped by design, 1 failed (5.8 min): the new tap-target test caught three 20 px links on `/encyclopedie` that are links in a sentence inside a flex `<p>`; the test now skips a link whose parent is a `<p>`. Re-run of the three new or extended tests (map, Succès chips, tap targets; desktop and mobile): 4 passed, 2 skipped by design, 0 failed.
- Pane on 3100 at 375 px, no character: « Carte » on Alignement Bonta at `scale(1)`, first quest 51.5 px under the pane top, zoom buttons 44 px, no console error; Succès shows the category row scrolling sideways. Breadcrumb wrap measured with a Playwright script (Edge) over 79 pages at 375 px.

## Remaining issues
- Not checked on a real phone, nor on short phones (pane under about 100 px would fall back to the centred fit).
- The zoom buttons column is 132 px tall at the bottom left of the map.

## Next recommended actions
- Eighth « Next » list in [[GUI Audit and Plan]], item 1: the Progression sub-tabs and the quest toolbar on a phone.
