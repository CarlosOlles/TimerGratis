# P-006-06 — Select presets from the whole card

**Status:** Done
**Parent:** [P-006](P-006-configuration-and-presets.md)
**Depends on:** P-006-03

## Objective

Make preset selection faster by treating the preset card as the selection
target and removing the redundant per-card Select button.

## Acceptance criteria

- Pressing anywhere on a preset card outside its nested action controls selects
  and persists that preset.
- No `Select <preset name>` button is rendered.
- Edit and Delete remain independently accessible controls and do not trigger
  card selection when pressed.
- Selected state remains visible and is announced accessibly.
- Loading and persistence errors continue to use the existing error state.

## Verification

- Update component tests first to cover card selection, Select-button absence,
  selected semantics, and nested action isolation.
- Run `npm.cmd test -- src/features/presets/preset-manager.test.tsx`, followed by
  all repository quality gates and the web export.

## Boundaries

- Do not change delete confirmation or Classic's non-deletable policy.
- Do not change preset ordering, persistence schema, or navigation.
