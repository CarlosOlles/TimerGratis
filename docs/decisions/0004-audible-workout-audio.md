# ADR-004: Audible workout audio

**Status:** Accepted
**Date:** 2026-10-27
**Supersedes:** [ADR-003](0003-non-intrusive-workout-audio.md)

## Decision

Workout cues play through the iOS silent switch while remaining governed by the
device media volume. They use the system-selected output route, including wired
or Bluetooth headphones, and mix with other audio without pausing or ducking
it.

Configure Expo Audio with:

- `playsInSilentMode: true`
- `interruptionMode: 'mixWithOthers'`
- `shouldPlayInBackground: false`

Set every cue player to Expo Audio's documented maximum volume of `1.0`. Do not
request lock-screen controls or sustained background playback. An interruption
or playback failure never changes timer state, and missed cues are not replayed.

## Rationale

Workout transitions must remain audible in a gym when the user has intentionally
raised media volume, even if the phone's silent switch is enabled. System media
volume and routing remain authoritative, so the app does not bypass a zero-volume
choice or force output away from headphones. Mixing avoids interrupting the
user's music.

## Consequences

- Silent-switch playback and routing still require the P-005-04 physical-iPhone
  matrix across speaker, Bluetooth, volume, interruption, and lock states.
- Foreground-only cues are best effort. Timestamp reconciliation remains the
  timer source of truth after suspension.
- Source recordings must provide sufficient loudness; software gain above `1.0`
  is unsupported and must not be used.

## References

- https://docs.expo.dev/versions/v58.0.0/sdk/audio/
