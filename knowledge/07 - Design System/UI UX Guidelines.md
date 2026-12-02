# UI and UX guidelines

From `docs/DESIGN_SYSTEM.md` (rules section) and `docs/AUDIT_UX.md`.

- **Radii:** tags `rounded-sm`, controls and panels `rounded-md` (capped at 6–8 px).
- **Elevation:** none for panels; one shadow only, for floating layers (popovers, drawer, toasts).
- **Gradients:** only as a scrim over official artwork.
- **Motion:** colour transitions, the drawer's short rise, progress width. Nothing loops or lifts. Content loaded after a fetch fades in (`.appear`, 160 ms, opacity only). `prefers-reduced-motion` turns it all off.
- **Icons:** lucide, one per meaning, always with text or an `aria-label`. No decorative icons.
- **Status:** never colour alone; icon + word (`STATUS` in `components/ui.tsx`).
- **Honesty in the UI:** missing data is shown as missing ("à vérifier en jeu", "butin ou achat"), never filled with guesses.
- **Accessibility:** one h1 per page (checked by E2E), keyboard-reachable navigation with a skip link, labels on every control.
- **Mobile:** layouts work at phone width (E2E runs a 375 px profile).
- **Touch targets:** a control that closes or leaves a full-screen layer (drawer, sheet, dialog) is at least 44 × 44 px and visible on a phone (an icon in a bordered box, not a faint glyph). Use `size-11` with a negative margin when the header must keep its height. Other small controls aim for 44 px where the row allows it; tight lists may stay smaller when the whole row is the target. Decided 2026-12-02 ([[GUI Audit and Plan]], fourth « Next » list, item 4).
