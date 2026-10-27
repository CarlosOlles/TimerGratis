# ADR-003: Non-intrusive workout audio

**Status:** Superseded by [ADR-004](0004-audible-workout-audio.md)
**Date:** 2026-10-26

## Decision

Workout cues respect silent mode, use the system-selected output route (including connected wired or Bluetooth headphones), and mix with other audio without pausing or ducking it.

Configure Expo Audio with:

- `playsInSilentMode: false`
- `interruptionMode: 'mixWithOthers'`
- `shouldPlayInBackground: false`

Do not request lock-screen audio controls or sustained background playback. When an interruption prevents a cue, the timer continues unchanged and later cues may play normally; missed cues are never replayed.

## Rationale

Timer sounds are short feedback, not primary media. Respecting silent mode and existing music avoids surprising the user, while system routing naturally supports headphones. Timestamp reconciliation remains the source of truth when JavaScript or audio playback is suspended.

## Compatibility

Expo SDK 58 documents `mixWithOthers` as appropriate for short sound effects and states that audio stops automatically when headphones or Bluetooth audio devices disconnect. Device behavior still requires the P-009 physical-iPhone matrix.

## References

- https://docs.expo.dev/versions/v58.0.0/sdk/audio/
