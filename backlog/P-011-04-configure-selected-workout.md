# P-011-04 — Configure the selected workout

**Status:** Blocked
**Parent:** [P-011](P-011-address-physical-iphone-test-findings.md)  
**Depends on:** P-006-01, P-006-02, P-006-04

## Objective

Make **Configure workout** open an edit form populated from the currently
selected workout instead of creating a blank new preset.

## Acceptance criteria

- The action resolves the current selected preset, including the editable
  Classic override, and pre-populates all editable fields with that preset's
  values.
- Saving updates the same preset identity and keeps it selected; cancelling
  leaves stored and selected state unchanged.
- Missing, corrupt, or concurrently deleted selection data fails safely with a
  localized recovery path and never overwrites another preset.
- Editing a selected preset cannot mutate an already-running workout's
  immutable configuration snapshot.

## Verification

- Add integration tests for Classic and user preset loading, save, cancel,
  missing selection, and active-workout snapshot isolation.
- Run all quality gates and the web export.
- Verify the selected values, identity, save, and cancel paths on a physical
  iPhone in English and Spanish.

## Boundaries

- Do not remove the separate create-new-preset capability if it remains
  reachable from the presets flow.

## Implementation handoff (2026-10-30)

Repository implementation is complete. Automated results, compatibility evidence,
and the remaining physical-iPhone/listening checklist are recorded in
[`p011-verification.md`](../docs/testing/p011-verification.md).
Status is Blocked until the required device acceptance is observed. The
2026-11-03 orchestration review confirms the next action is the documented
physical-iPhone retest against an identified build, not another implementation.
