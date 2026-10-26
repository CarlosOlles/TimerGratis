# P-004 — Recover active workouts across app lifecycle changes

**Status:** Done
**Depends on:** P-002, P-003  
**Enables:** P-007, P-008, P-009

## Outcome

Ensure an active workout reconstructs the correct state after backgrounding, screen lock, process interruption, or relaunch without relying on JavaScript timers running continuously.

## Scope

- Persist a versioned active-session recovery snapshot with the configuration and progress required for reconstruction.
- Reconcile elapsed time from timestamps on foreground and relaunch.
- Advance across all expired phases while preventing duplicate transitions, cues, and completion records.
- Define safe handling for corrupt, incompatible, or incomplete recovery data.
- Integrate app lifecycle changes without contaminating the pure domain layer.

## Acceptance criteria

- Foregrounding after short and long suspensions yields the same logical state as uninterrupted execution.
- Relaunch can restore a valid active or paused workout from persisted data.
- Missed countdown cues are not replayed in a burst after a long suspension.
- The same recovered workout cannot produce duplicate completion records.
- Invalid recovery data fails safely and does not crash or invent workout history.

## Verification

- Automated lifecycle tests cover exact deadlines, multi-phase jumps, completion, and corrupt snapshots.
- Persistence round-trip and schema-version tests pass.
- Physical-iPhone checks cover background/foreground and lock/unlock behavior.

Completed 2026-10-26. Automated coverage verifies versioned running and paused
round trips, exact-deadline and multi-phase reconciliation, relaunch restoration,
foreground reconciliation, completion idempotency, stale-cue suppression, and
corrupt snapshot handling. The physical-iPhone background, lock/unlock, and
process-relaunch matrix remains explicitly handed off to P-009.

## Child-ticket themes for the next iteration

- Recovery snapshot schema and versioning.
- Lifecycle adapter.
- Reconciliation orchestration.
- Corrupt/incompatible state handling.
- Duplicate-event protection.
- Device lifecycle test protocol.

## Product/architecture decision

Select the lightweight persistence library and migration convention shared with P-006 and P-007.

Decision: use the established AsyncStorage adapter and versioned JSON migration convention from ADR-001 for active-session recovery. Workout history remains a separate structured-storage decision.

## Child tickets

- [P-004-01 — Persist active-session recovery snapshots](P-004-01-recovery-snapshot.md)
- [P-004-02 — Reconcile restored sessions](P-004-02-recovery-reconciliation.md)
- [P-004-03 — Integrate app lifecycle recovery](P-004-03-app-lifecycle-adapter.md)
