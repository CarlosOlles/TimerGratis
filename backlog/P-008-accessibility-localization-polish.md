# P-008 — Complete accessibility, localization, and whole-app UI/UX polish

**Status:** Blocked
**Depends on:** P-003, P-005, P-006
**Enables:** P-009

## Outcome

Make the complete MVP coherent, readable, and operable in English and Spanish
across every route, timer state, overlay, supported layout, and accessibility
setting in realistic gym conditions.

The detailed current-state audit, standards comparison, page-by-page findings,
priorities, design gate, and verification matrix are defined in
[P-008-05 — Audit and refine the complete application UI/UX](P-008-05-refine-phase-label-and-language-control.md).
That child ticket is the whole-app design and polish capstone for this parent,
not only a fix for the rest label and language control.

## Complete product scope

- Audit and refine the navigation shell and retained routes: home/timer,
  configuration, and presets. P-011-02 removes workout history.
- Cover loading, error, empty, ready, active, paused, completed, selected, edit,
  validation, and destructive-confirmation states.
- Centralize and translate all user-facing strings in English and Spanish.
- Define a consistent visual system for typography, spacing, surfaces, inputs,
  buttons, focus, selection, destructive actions, and transient states.
- Make information hierarchy and the primary action immediately clear on every
  screen, especially during a workout.
- Add meaningful accessibility roles, names, values, hints, focus behavior,
  reading order, and timer announcements.
- Verify safe areas, touch targets, contrast, Dynamic Type, reflow, keyboard
  operation, and non-color status indicators.
- Respect reduced motion and avoid unnecessary active-timer animation.
- Implement the selected adaptive light/dark appearance policy consistently
  across navigation and feature surfaces after the revised design is approved.
- Preserve an active timer that requires no scrolling at standard text size.
- Support narrow iPhones first and constrain content sensibly on web/tablet.

## Governing standards

- Apple Human Interface Guidelines for layout, hierarchy, safe areas,
  localization, Dynamic Type, and practical 44 × 44 pt touch targets.
- WCAG 2.2 AA for use of color, text and non-text contrast, resize/reflow,
  keyboard access, visible/unobscured focus, and minimum target size.
- React Native accessibility semantics and the project conventions in
  `AGENTS.md` and `memory.md`.

The exact criteria and official references are recorded in P-008-05.

## Parent acceptance criteria

- Every MVP page, window, and state in P-008-05's audit matrix has an approved
  design and is usable in both languages without clipped critical content.
- Each screen has one clear page hierarchy and primary action; navigation,
  secondary actions, and destructive actions are consistent and subordinate.
- Core flows are operable with VoiceOver and keyboard/web access, with correct
  roles, names, state, focus order, focus restoration, and announcements.
- Phase, selection, outcome, validation, and destructive meaning never relies
  only on color; measured contrast meets the selected WCAG 2.2 AA thresholds.
- Supported Dynamic Type sizes preserve essential information and controls.
- The active timer is readable at gym distance and requires no scrolling at
  standard text size on the smallest supported target iPhone.
- English and Spanish layouts work across headers, forms, cards, dialogs, and
  timer states, including full `DESCANSO` and compact accessible `EN`/`ES`.
- Reduced-motion behavior, light/dark appearance policy, and responsive
  web/tablet behavior are defined and verified.
- Loading, error/retry, empty, populated, selected, pressed, focused, disabled,
  validation, and confirmation states are covered where applicable.
- Automated gates pass, browser comparison matches approved mockups, and the
  physical-iPhone checklist is complete or explicitly handed to P-009.

## Design and implementation procedure

1. Complete P-008-05's source-backed audit and record open product decisions.
2. Use `frontend-ui-engineering` to produce the design contract and required
   English/Spanish, standard/large-text, narrow-iPhone mockup matrix.
3. Review and approve mockups before production UI changes.
4. Split P-008-05 into P0/P1/P2 implementation children if one change would be
   too large to review and verify safely; update `backlog/index.md` if split.
5. Implement shared primitives and page changes without changing timer-domain
   behavior, persistence guarantees, or active configuration snapshots.
6. Use `browser-testing-with-devtools` for responsive, accessibility-tree,
   keyboard, console, and screenshot comparison of the web export.
7. Run required automated gates and complete the physical-iPhone matrix.

## Optional UI-skills support

The installed UI skills may support implementation when selected for the
specific surface under review:

- Start with `ui-skills-root` to load only the smallest useful UI-skills
  context.
- Use `improve-ui` for evidence-based whole-surface audits and actionable
  implementation findings, and `baseline-ui` for focused hierarchy, spacing,
  typography, and layout cleanup.
- Use `fixing-accessibility` for web accessibility checks and as an audit aid
  for names, roles, focus, keyboard operation, contrast, and forms. React
  Native accessibility APIs, Apple guidance, WCAG 2.2 AA, and physical-device
  verification remain authoritative.
- Use `fixing-motion-performance` when auditing countdown or transition motion,
  reduced-motion behavior, and web animation performance.
- Use `create-design-md` if the approved design contract should be captured or
  refreshed in `DESIGN.md`.
- Use `fixing-metadata` only for an HTML/web surface that actually owns document
  metadata; it does not apply to native Expo Router screen metadata.

These are optional implementation aids, not new dependencies or substitutes
for `frontend-ui-engineering`, `browser-testing-with-devtools`, Expo SDK 58
documentation, or this ticket's acceptance and verification requirements.

## Verification summary

- Automated tests cover affected routes/states, locales, semantics, validation,
  confirmations, and behavior preservation.
- Browser checks cover 320, 375, 390, 768, 1024, and 1440 CSS-pixel widths,
  both locales, keyboard/focus, accessibility tree, contrast, and console.
- Physical-iPhone checks cover safe areas, standard/large text, VoiceOver,
  reduced motion, appearance, gym-distance reading, low-precision operation,
  workout flow, and preset create/edit/select/delete flow.
- Required commands are `npm.cmd test`, `npm.cmd run typecheck`,
  `npm.cmd run lint`, `npm.cmd run format:check`, and
  `npx.cmd expo export --platform web`.

## Product decisions still requiring approval

- Final product name is settled as TimerGratis in `memory.md`; do not reopen it.
- Permanent Skip-control placement.
- Largest supported Dynamic Type category and the approved active-screen
  fallback at extreme sizes.

Do not settle these implicitly during implementation.

## Child tickets

- [P-008-01 — Strengthen the active rest visual](P-008-01-strengthen-rest-visual.md) — Done
- [P-008-02 — Fix the presets header and safe-area overlap](P-008-02-fix-presets-header-overlap.md) — Blocked (native retest)
- [P-008-03 — Add English and Spanish language selection](P-008-03-add-english-spanish-language-control.md) — Blocked (device/accessibility acceptance)
- [P-008-04 — Show localized motivation after workout completion](P-008-04-show-localized-completion-motivation.md) — Blocked (device acceptance)
- [P-008-05 — Audit and refine the complete application UI/UX](P-008-05-refine-phase-label-and-language-control.md) — Blocked (mockup decisions and browser/device checks)
- [P-008-06 — Set the neon stopwatch artwork as the app icon](P-008-06-set-neon-stopwatch-app-icon.md) — Blocked (integrated; rights and installed-iPhone acceptance)

2026-11-03 review artifacts and the remaining gate evidence are linked from
the [orchestration handoff](../docs/testing/backlog-orchestration-2026-11-03.md).
No production UI approval or physical-iPhone pass is inferred from this batch.

## Product review response — 2026-11-04

The owner requested revisions before implementation and selected adaptive
light/dark appearance. Appearance policy is settled; revised visual designs
still require approval. The largest supported Dynamic Type category and
extreme-size fallback are explicitly deferred, with production UI work to
remain Blocked. Skip placement and language-control location remain unapproved.
The P-008-05 review package is being revised without production changes.

P-008 cannot be marked Done until P-008-05's whole-app acceptance criteria and
verification are complete, in addition to all other child-ticket outcomes,
including P-008-06's app-icon integration.
