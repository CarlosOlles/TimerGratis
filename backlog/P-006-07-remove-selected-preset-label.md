# P-006-07 — Remove the redundant selected-preset label

**Status:** Blocked
**Parent:** [P-006](P-006-configuration-and-presets.md)
**Depends on:** P-006-06

## Objective

Reduce clutter in the preset list by removing the visible `Selected` word while
preserving the selected card treatment and non-visual accessibility semantics.

## Acceptance criteria

- A selected preset remains visually distinct through its existing selected
  surface and border treatment.
- The standalone visible `Selected` text is not rendered in the card actions.
- The selected state remains available to assistive technology through the
  card's accessible name and selected state.
- Edit and Delete actions retain their current behavior and layout remains
  usable at supported Dynamic Type sizes.
- Selection must not rely on color alone: the selected card retains a
  non-color visual difference such as its stronger border.

## Verification

- Update `src/features/presets/preset-manager.test.tsx` to assert the visible
  label is absent and selected accessibility semantics remain present.
- Run the focused preset-manager tests, all repository quality gates, and the
  web export.
- Verify the selected card at standard and large text sizes on a physical
  iPhone.

## Boundaries

- Do not change selection persistence, whole-card selection, preset ordering,
  or the Classic preset policy.

## Implementation note

Implemented and covered by automated tests on 2026-10-27. Standard and large-text physical-iPhone verification remains required before marking this ticket Done.

2026-11-03 orchestration review: no remaining repository implementation was
identified. Unblock by recording the required standard/large-text iPhone
selection, accessibility, Edit, and Delete results against an identified build.

