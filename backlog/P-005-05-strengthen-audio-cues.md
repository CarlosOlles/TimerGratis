# P-005-05 — Strengthen and differentiate audio cues

**Status:** Done
**Parent:** [P-005](P-005-cues-and-keep-awake.md)
**Depends on:** P-005-01, P-005-03, P-006-05

## Objective

Make workout audio cues usable in a noisy gym, audible through the iOS silent
switch when media volume is raised, and distinguish the start of work from the
start of rest without changing timer state when playback fails.

## Technical context

- Expo SDK 58 with `expo-audio` 58.0.10.
- Official API reference:
  <https://docs.expo.dev/versions/v58.0.0/sdk/audio/>.
- Expo Audio limits player volume to `0.0` through `1.0`; the implementation
  must use `1.0` and must not introduce clipping or an undocumented gain path.
- `playsInSilentMode: true` permits iOS playback through the silent switch. The
  device media-volume setting remains authoritative, so volume zero stays
  silent.

## Product decisions

- Countdown: `beep_v2.mp3`.
- Work start: `transition.wav`.
- Rest and between-set rest start: `completion.wav`.
- Workout completion: `bell.mp3`.
- Cue audio plays through the silent switch and mixes with other audio without
  ducking. Background playback remains disabled.
- Unused `countdown.wav` is removed after imports, tests, and provenance are
  updated. Other mapped assets remain.

## Acceptance criteria

- Countdown events use `beep_v2.mp3` and never load `countdown.wav`.
- Phase-start delivery selects distinct players for work versus rest and
  between-set rest; completion uses `bell.mp3`.
- Every player is explicitly set to Expo Audio's maximum supported volume.
- Global audio mode enables silent-switch playback, keeps background playback
  off, and preserves mix-with-others behavior.
- Playback failures remain isolated from timer state and cue dispatch.
- Audio provenance lists only retained assets and their assigned purpose.

## Verification

- Add focused service tests before implementation and observe them fail for the
  current mapping/mode.
- Run `npm.cmd test -- src/services/cues/device-sound-cue-service.test.ts`.
- Run all repository quality gates, Expo Doctor, and a web export.
- On a physical iPhone, verify silent switch on/off with media volume at zero,
  non-zero, and maximum; verify speaker and Bluetooth output and noisy-gym
  audibility.

## Boundaries

- Always preserve event idempotency and failure isolation.
- Do not add a dependency or native project.
- Do not amplify beyond the documented player range or modify owner-supplied
  recordings.
