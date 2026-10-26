# P-004-02 — Reconcile restored sessions

**Status:** Done
**Parent:** [P-004](P-004-lifecycle-recovery.md)
**Depends on:** P-004-01

## Outcome

Reconcile running recovery snapshots against the current timestamp before rendering while preserving paused precision and suppressing stale countdown playback.

## Verification

- Pure reconciliation advances through every expired phase using absolute deadlines.
- Paused sessions retain exact remaining milliseconds.
- Missed phase and countdown cues are suppressed; completion is emitted once.

