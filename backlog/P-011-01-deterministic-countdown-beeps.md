# P-011-01 — Make countdown beep playback deterministic

**Status:** Blocked
**Parent:** [P-011](P-011-address-physical-iphone-test-findings.md)  
**Depends on:** P-005-01, P-005-03

## Objective

Play one complete, equally perceived beep at each of the final three seconds,
without letting delayed playback overlap the next countdown event or accumulate
latency across the sequence.

## Acceptance criteria

- Countdown events at 3, 2, and 1 seconds request three equal beep sounds from
  the same preloaded asset.
- Before each countdown beep starts, any still-playing or delayed instance of
  the previous countdown beep is stopped and playback restarts from the
  beginning; stale asynchronous work cannot start after the newer beep.
- Audio scheduling does not delay, rewind, or otherwise alter the deterministic
  timer state, deadlines, event idempotency, or haptic cue delivery.
- Cue failures remain isolated from timer state and do not produce an unhandled
  rejection.

## Verification

- Add service tests for stop-before-replay ordering, delayed seek/play
  resolution, rapid successive countdown events, and failure isolation.
- Keep domain tests proving exactly one logical countdown event at 3, 2, and 1
  seconds.
- Run all quality gates, Expo Doctor, and the web export.
- On a physical iPhone, repeat at least ten countdown sequences and record
  whether all three equal, evenly spaced beeps are heard with no overlap or
  two-beep sequence.

## Boundaries

- Do not count UI ticks or move audio latency compensation into the timer
  engine.
- Do not replay countdown cues missed while the app was suspended.

## Implementation handoff (2026-10-30)

Repository implementation is complete. Automated results, compatibility evidence,
and the remaining physical-iPhone/listening checklist are recorded in
[`p011-verification.md`](../docs/testing/p011-verification.md).
Status is Blocked until the required device acceptance is observed. The
2026-11-03 orchestration review confirms the next action is the documented
physical-iPhone retest against an identified build, not another implementation.
