# P-011-05 — Return home after workout selection

**Status:** Blocked
**Parent:** [P-011](P-011-address-physical-iphone-test-findings.md)  
**Depends on:** P-006-06

## Objective

After selecting a workout from the preset list, return immediately to the main
training screen with that workout active.

## Acceptance criteria

- Selecting an unselected workout persists the selection and returns to the
  existing main training screen only after the selection succeeds.
- The main screen displays the selected workout and Start uses its immutable
  configuration snapshot without requiring another refresh or tap.
- Selection failure keeps the user on the preset list with a localized error;
  nested Edit/Delete actions do not trigger selection or navigation.
- Back-stack behavior does not create duplicate home screens or return the user
  to a stale preset list after normal selection.

## Verification

- Add navigation/integration tests for successful selection, failure, nested
  actions, persisted selection, and the configuration used by Start.
- Run all quality gates and the web export.
- Verify the selection and back-navigation flow on a physical iPhone.

## Boundaries

- Do not change preset ordering, deletion rules, or whole-card accessibility
  semantics.

## Implementation handoff (2026-10-30)

Repository implementation is complete. Automated results, compatibility evidence,
and the remaining physical-iPhone/listening checklist are recorded in
[`p011-verification.md`](../docs/testing/p011-verification.md).
Status is Blocked until the required device acceptance is observed. The
2026-11-03 orchestration review confirms the next action is the documented
physical-iPhone retest against an identified build, not another implementation.
