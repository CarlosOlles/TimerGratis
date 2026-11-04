# P-011 — Address physical-iPhone workout test findings

**Status:** Blocked
**Depends on:** P-003, P-005, P-006  
**Enables:** P-009, P-010

## Outcome

Resolve the six product and reliability findings observed during the
2026-10-29 physical-iPhone workout test so countdown cues are consistent and
audible, preset navigation operates on the selected workout, the final
countdown visual is stable, and workout history is removed from the product.

## Scope

- Make the three countdown beeps equally timed and prevent delayed playback
  from overlapping or shortening the audible sequence.
- Remove the workout-history route, navigation, copy, placeholder UI, and
  remaining product requirements.
- Maximize playback volume and raise source-asset gain where maximum player
  volume is still insufficient in gym noise.
- Load the selected workout when opening configuration.
- Return to the main training screen after selecting a workout.
- Use only orange during the final three countdown seconds.

## Acceptance criteria

- Every finding has an owning child ticket with focused automated and
  physical-device verification.
- The changes preserve timestamp-based timer behavior, immutable active
  configuration snapshots, cue failure isolation, accessibility, and
  English/Spanish behavior.
- The P-009 device matrix records the original observations and links each
  failure to its follow-up ticket.
- All six child tickets are complete and the affected flows pass the required
  repository quality gates and physical-iPhone checks.

## Child tickets

1. [P-011-01 — Make countdown beep playback deterministic](P-011-01-deterministic-countdown-beeps.md)
2. [P-011-02 — Remove workout history](P-011-02-remove-workout-history.md)
3. [P-011-03 — Increase workout cue loudness](P-011-03-increase-cue-loudness.md)
4. [P-011-04 — Configure the selected workout](P-011-04-configure-selected-workout.md)
5. [P-011-05 — Return home after workout selection](P-011-05-return-home-after-workout-selection.md)
6. [P-011-06 — Use a stable orange countdown background](P-011-06-stable-orange-countdown-background.md)

## Verification

- Run focused tests for each child ticket, then `npm.cmd test`,
  `npm.cmd run typecheck`, `npm.cmd run lint`, and
  `npm.cmd run format:check`.
- Run `npx.cmd expo-doctor` after audio dependency/configuration changes and
  `npx.cmd expo export --platform web` after route or UI changes.
- Repeat the affected scenarios on a physical iPhone in representative gym
  noise and record results in the P-009 device matrix.

## Boundaries

- Do not change timer-domain timing to compensate for audio latency.
- Do not add workout-history persistence, analytics, cloud storage, or an
  account system.
- Do not claim a physical-device pass until observed evidence is recorded.

## Implementation handoff (2026-10-30)

Repository implementation is complete. Automated results, compatibility evidence,
and the remaining physical-iPhone/listening checklist are recorded in
[`p011-verification.md`](../docs/testing/p011-verification.md).
Status is Blocked until the required device acceptance is observed. The
2026-11-03 orchestration review found no additional eligible implementation;
all six children require the existing physical-iPhone/listening retest against
an identified candidate. Record those results in the P-009 matrix before
marking this parent Done.
