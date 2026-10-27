# P-006-05 — Make workout cues mandatory

**Status:** Done
**Parent:** [P-006](P-006-configuration-and-presets.md)
**Depends on:** P-006-01, P-006-02, P-006-04

## Objective

Remove sound and haptic choices from preset editing and guarantee that every
new or loaded workout configuration enables both cue types.

## Product decisions

- Sound and haptic cues are mandatory rather than user preferences.
- The persisted configuration shape retains both Boolean fields for schema and
  active-session compatibility, but application-owned creation and load paths
  normalize both values to `true`.
- Existing stored presets and recovery snapshots with disabled cue flags must
  be accepted and normalized, not rejected or destructively cleared.

## Acceptance criteria

- Create/edit forms expose no sound or haptic switches.
- Form submission always returns `soundEnabled: true` and
  `hapticsEnabled: true` without mutating the input object.
- Built-in, newly created, stored, selected, and recovered configurations enter
  application behavior with both flags enabled.
- Existing valid version-one stored documents remain readable.
- Validation limits and unrelated configuration behavior remain unchanged.

## Verification

- Update editor tests first and observe failures for visible cue switches and
  disabled submissions.
- Add persistence and recovery regression cases for previously disabled flags.
- Run focused configuration/persistence/recovery tests, then all repository
  quality gates.

## Boundaries

- Do not introduce a persistence schema version solely for normalization.
- Do not remove persisted fields while version-one documents and active
  snapshots depend on them.
- Do not change timer-domain timing or transition rules.
