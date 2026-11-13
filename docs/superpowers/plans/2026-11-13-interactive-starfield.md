# Interactive Starfield Implementation Plan

> Execute inline in the current session, following executing-plans. The user approved the proposed interaction direction.

**Goal:** Make the dark starfield respond visibly and gently to hover and pointer movement.

**Architecture:** Extend the existing canvas renderer with spring displacement, local brightness and bounded constellation links. Keep all interaction state within `initStars()` and use the existing theme and motion lifecycle.

**Tech Stack:** Astro, TypeScript, Canvas 2D, existing Playwright checks.

## Global constraints

- Preserve existing content, light palette, layout and dark palette.
- No new runtime dependencies; canvas DPR stays capped at 2 and animation near 30fps.
- Reduced motion is static; touch interaction must preserve native scrolling.

### Task 1: Implement and validate the interaction

Files: `src/scripts/stars.ts` (renderer and lifecycle), `README.md` (interaction description).

- [x] Add per-star spring state and smoothed pointer activation. Calculate bounded repulsion relative to each star's unmodified animated position and spring it back when inactive.
- [x] Draw a subtle radial glow, brighten nearby stars, connect at most 24 nearby stars with short low-opacity lines and a capped degree.
- [x] Bind pointer contact/release/cancellation and clear interaction on leave, blur, theme and visibility changes. Keep reduced-motion canvas static.
- [x] Run `npm test`, `npm run build`, and `npm run test:e2e -- tests/e2e/theme.spec.ts`.
- [x] Inspect browser screenshots at desktop/mobile sizes and exercise hover, movement, recovery, touch scrolling and dynamic motion preference changes.
- [x] Request independent code review and resolve material findings.

Validation: 37 unit tests passed; content validation, Astro checks and production build passed; all 8 desktop/mobile theme tests passed. Browser instrumentation confirmed local constellation strokes and glow on hover, fade-out on leave, and static canvas after changing reduced-motion preference. Native Chromium touch input scrolled 353px with no horizontal overflow at 390px width. Independent review found no important issues. Desktop/mobile screenshots are in `output/playwright/`. The preview browser could not fetch Google Fonts due to a connection error; this did not affect canvas behavior or the production build.

Release: The user explicitly approved direct production publication on 2026-11-13. Publish through the existing `main` branch / Cloudflare Pages integration, after the complete release gate; verify deployment completion and the production script before reporting success.
