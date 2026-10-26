# P-003-02 — Control the Classic workout

**Status:** Done
**Parent:** [P-003](P-003-core-workout-experience.md)  
**Depends on:** P-003-01

## Outcome

Connect the timer screen to the deterministic domain so a user can start, pause, resume, and skip the built-in Classic workout.

## Acceptance criteria

- Starting snapshots the built-in Classic configuration and begins preparation.
- UI refreshes reconcile from absolute timestamps rather than tick counts.
- Pause, resume, and the always-visible Skip control invoke the matching domain transitions.

## Verification

- Fake-clock component tests cover controls, exact deadlines, and a complete Classic flow.
- Run the required repository quality gates and a production web export.

Completed 2026-10-26. The home route now runs the Classic configuration through the deterministic engine. Fake-clock tests cover start, pause, resume, skip, delayed reconciliation, and full completion; all quality gates and the web export pass.

