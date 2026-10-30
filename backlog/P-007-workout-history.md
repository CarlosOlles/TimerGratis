# P-007 — Persist workout history and session outcomes

**Status:** Superseded
**Depends on:** None (superseded)
**Enables:** None

All scope, criteria, verification, and the former blocking decision below are
archival and superseded by P-011-02. They are not future requirements.

## Outcome

Record completed and abandoned workouts locally and present a trustworthy history based on immutable configuration snapshots.

## Scope

- Create a versioned local history store for `WorkoutSession` records.
- Derive session timing, interval counts, and outcomes from domain events and recovery state.
- Write completion exactly once and define intentional abandonment behavior.
- Present a useful history list and session details without adding cloud accounts or synchronization.
- Preserve existing history through supported schema migrations.

## Acceptance criteria

- Completed workouts record start/end timestamps, outcome, interval counts, active time, and configuration snapshot.
- Confirmed abandonment follows the decided history policy and cannot be mistaken for completion.
- Recovery, repeated callbacks, or navigation cannot create duplicate records.
- History remains available across relaunches and supported data migrations.
- Users can distinguish completed from abandoned sessions wherever both are shown.

## Verification

- Repository tests cover round trips, ordering, duplicate prevention, and migrations.
- Integration tests cover completion and abandonment from active and recovered workouts.
- UI tests cover empty, populated, and mixed-outcome history states.

## Child-ticket themes for the next iteration

- Session aggregation from domain events.
- History repository and schema.
- Completion idempotency.
- Abandonment flow and policy.
- History list and session details.
- Migration and integration tests.

## Blocking product decision

Decide whether abandoned sessions appear in normal history, a filtered view, or are retained only for aggregate statistics.

## Superseded decision

On 2026-10-30, the product owner removed workout history from the product rather
than repairing or implementing its persistence. [P-011-02](P-011-02-remove-workout-history.md)
owns removal of the existing placeholder surface and stale requirements. No
P-007 implementation work should begin.
