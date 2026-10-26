# P-004-03 — Integrate app lifecycle recovery

**Status:** Done
**Parent:** [P-004](P-004-lifecycle-recovery.md)
**Depends on:** P-004-02

## Outcome

Persist and restore sessions across React Native foreground/background transitions without importing platform APIs into the timer domain.

## Verification

- Automated tests cover relaunch restoration, foreground reconciliation, and recovery persistence.
- React Native `AppState` remains in feature orchestration; the domain stays platform-independent.
- Physical-iPhone verification is handed off to P-009: start and pause sessions, then check short and multi-phase background/foreground transitions, lock/unlock, process relaunch, and completion while suspended.

