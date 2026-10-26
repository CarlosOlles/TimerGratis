# P-002 — Build the deterministic timer domain

**Status:** Proposed  
**Depends on:** P-001  
**Enables:** P-003, P-004, P-005, P-007

## Outcome

Provide a pure, deterministic timer state machine and validated configuration model that remain correct despite delayed UI ticks, pauses, skips, and large wall-clock jumps.

## Scope

- Implement the configuration, active-phase, timer-state, workout-session, and domain-event models.
- Validate all configurable durations and counts against agreed limits.
- Calculate remaining time from absolute deadlines rather than callback counts.
- Define phase progression, pause/resume, skip, reset, completion, and multi-phase reconciliation.
- Emit idempotent events for UI, cues, and persistence without importing platform services.
- Cover the domain with fake-clock tests.

## Acceptance criteria

- Every timer transition in `memory.md` is represented by a valid discriminated-union state.
- Classic 20/10 × 8, zero-duration phases, multiple sets, pause/resume, skip, reset, and large time jumps behave deterministically.
- Completion and countdown events are emitted no more than once for the same logical transition.
- Invalid configurations are rejected with actionable validation results.
- Domain code imports no React, React Native, navigation, storage, cue, or wall-clock implementation.

## Verification

- Run domain tests using a fake clock; no test waits in real time.
- Run mutation/boundary-oriented cases around exact deadlines and zero-duration phases.
- Run TypeScript checks to validate exhaustive state handling.

## Child-ticket themes for the next iteration

- Domain models and invariants.
- Configuration validation.
- Phase-transition rules.
- Reducer/command handling and selectors.
- Domain event idempotency.
- Fake-clock scenario suite.

## Blocking product decision

Settle the exact transition between sets, including whether the final round has no rest and is followed only by an optional `betweenSets` phase. The current recommendation is no final-round rest.
