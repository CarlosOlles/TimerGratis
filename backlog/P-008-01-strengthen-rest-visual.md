# P-008-01 — Strengthen the active rest visual

**Status:** Done
**Parent:** [P-008](P-008-accessibility-localization-polish.md)
**Depends on:** P-003-01

## Objective

Make rest unmistakable at a glance in a gym by using a stronger red full-screen
background for normal rest and between-set rest.

## Acceptance criteria

- Running rest and between-set rest use the same stronger, saturated red token.
- Preparation, work, paused, completion, and final-three-second warning colors
  remain unchanged.
- REST text remains present so color is not the only state indicator.
- Text and controls retain usable contrast against the stronger red.

## Verification

- Add or update timer-screen tests first for both rest variants and phase text.
- Run `npm.cmd test -- src/features/timer/timer-screen.test.tsx`, followed by all
  repository quality gates and the web export.
- Verify the result on a physical iPhone under normal gym lighting.

## Boundaries

- Do not redesign unrelated timer states or controls.
- Do not remove accessible phase labels in favor of color-only communication.
