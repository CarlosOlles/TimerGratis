# P-006 — Support configuration editing and reusable presets

**Status:** Blocked
**Depends on:** P-001, P-002  
**Enables:** P-003, P-008

## Outcome

Allow users to create, validate, save, edit, select, and reuse local Tabata configurations, including the built-in Classic preset.

## Scope

- Create an accessible editor for preparation, work, rest, rounds, sets, between-set rest, sound, and haptics.
- Surface validation errors using the domain validation rules.
- Store versioned presets and remember the last selected preset.
- Preserve the Classic preset defaults while defining how built-in presets may be copied or edited.
- Pass an immutable configuration snapshot into every new workout.

## Acceptance criteria

- Users can create, rename, edit, select, and remove user-owned presets locally.
- The Classic 10/20/10 × 8 × 1 preset is available with sound enabled and valid defaults for all other fields.
- Invalid values cannot start or save a workout configuration and receive clear field-level feedback.
- The last selected preset is restored after relaunch.
- Editing a preset during or after workout start cannot mutate that active workout's snapshot.

## Verification

- Component tests cover field boundaries, validation messages, and destructive confirmations.
- Persistence tests cover create/update/delete, last selection, round trips, and schema migration.
- Integration tests confirm a selected preset drives the correct timer flow.

## Child-ticket themes for the next iteration

- Configuration editor form.
- Validation presentation.
- Preset repository and versioned schema.
- Preset list, selection, and destructive actions.
- Built-in Classic preset policy.
- Workout snapshot integration.

## Product/architecture decision

Select the local persistence library and decide whether the Classic preset is immutable, directly editable, or copied before editing.

## Child tickets

- [P-006-01 — Edit and validate a configuration draft](P-006-01-configuration-editor.md)
- [P-006-02 — Persist presets with a versioned schema](P-006-02-versioned-preset-persistence.md)
- [P-006-03 — Manage and select presets](P-006-03-preset-management.md)
- [P-006-04 — Start workouts from selected snapshots](P-006-04-workout-snapshot-integration.md)
- [P-006-05 — Make workout cues mandatory](P-006-05-mandatory-cues.md)
- [P-006-06 — Select presets from the whole card](P-006-06-select-preset-card.md)
- [P-006-07 — Remove the redundant selected-preset label](P-006-07-remove-selected-preset-label.md)

Completed 2026-10-26. Users can create, rename, edit, select, and remove user-owned presets; directly edit Classic; restore the last selection; and start workouts from immutable snapshots. Preset state uses the versioned AsyncStorage repository in ADR-001.

Reopened 2026-10-27 for the pending selected-card label cleanup in P-006-07.

2026-11-03 orchestration review: the cleanup is implemented and automated
coverage exists. Parent completion is blocked on P-006-07's physical-iPhone
standard/large-text acceptance; no additional repository implementation was
identified. AsyncStorage and directly editable Classic are settled decisions
in ADR-001 and `memory.md`, superseding the earlier decision prompt.
