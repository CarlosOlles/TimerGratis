# P-005-06 — Balance countdown cue volume

**Status:** Superseded
**Parent:** [P-005](P-005-cues-and-keep-awake.md)
**Depends on:** P-005-05

## Objective

Reduce the countdown beep level so it sounds more consistent with the other
workout cues.

## Product decision

Set the countdown player volume to `0.6`. Keep transition, rest, and workout
completion players at `1.0`.

## Acceptance criteria

- Only the player used for 3, 2, and 1 countdown events is configured to volume
  `0.6`.
- Work-transition, rest/between-set-rest, and completion players remain at
  volume `1.0`.
- Cue mapping, replay-from-start behavior, idempotency, audio mode, and failure
  isolation remain unchanged.
- The implementation stays within Expo Audio's documented `0.0`–`1.0` range
  and does not modify or re-encode the source assets.

## Verification

- Update the device sound service tests to assert per-player volume instead of
  a shared maximum value.
- Run the focused cue-service tests, all repository quality gates, Expo Doctor,
  and the web export.
- Compare countdown, transition, rest, and completion cues on a physical iPhone
  through its speaker and Bluetooth headphones at one unchanged media-volume
  setting.

## Boundaries

- Do not change system media volume, cue assets, haptics, or audio routing.

## Implementation note

Implemented and covered by automated tests on 2026-10-27. Speaker and Bluetooth comparison on a physical iPhone remains required before marking this ticket Done.

Superseded on 2026-10-30 by the physical-device loudness decision in
[P-011-03](P-011-03-increase-cue-loudness.md), which requires maximum player
volume for every cue and controlled source-gain increases where needed.

