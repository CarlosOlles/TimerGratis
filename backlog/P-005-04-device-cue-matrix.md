# P-005-04 — Verify cues on a physical iPhone

**Status:** Blocked
**Parent:** [P-005](P-005-cues-and-keep-awake.md)  
**Depends on:** P-005-02, P-005-03, and an installed iOS build produced by the P-009 delivery work

## Outcome

Verify silent mode, speaker and headphone routing, concurrent music, interruptions, Low Power Mode haptic limitations, and keep-awake cleanup on a physical iPhone.

## Scope

- Exercise the implemented cue behavior on a physical iPhone using a signed development or preview build.
- Record the build, device, iOS version, audio route, and observed result for every check.
- Confirm that cue suppression or delivery failure never changes timer progress.
- Confirm that keep-awake is active only during running and paused workouts.
- Route failures back to P-005 when implementation changes are needed and to P-009 when they are build or installation failures.

## Acceptance criteria

- The complete matrix in [`../docs/testing/p005-device-cue-matrix.md`](../docs/testing/p005-device-cue-matrix.md) has recorded pass/fail evidence from a physical iPhone.
- Silent mode, the built-in speaker, Bluetooth headphones, concurrent music, audio interruption, and route disconnection have been exercised.
- Normal and Low Power Mode haptic behavior has been recorded without treating platform-suppressed haptics as timer failure.
- Keep-awake activation and cleanup have been observed for idle, running, paused, completed, reset, and abandoned states.
- Any failed row has an owner and follow-up ticket or reproduction note.

## Verification

Follow the matrix without substituting Expo Go for the signed build being evaluated. P-005 and this child ticket remain open until the evidence is recorded; preparing the matrix alone does not constitute device verification.

## Dependency note

2026-11-03 orchestration review: repository services and the test matrix are
implemented. A tester must install the candidate on a physical iPhone and
record the signed-build identity and observed matrix results. This session has
no physical-iPhone execution surface; no device pass is inferred.

This ticket does not depend on completion of the P-009 parent. P-009 depends on P-005, so making the two parents depend on each other would prevent either milestone from completing. The narrow prerequisite is an installable iOS build supplied by the relevant P-009 delivery work.

