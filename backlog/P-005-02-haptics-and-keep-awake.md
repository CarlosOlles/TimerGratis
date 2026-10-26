# P-005-02 — Add haptics and keep-awake behavior

**Status:** Done
**Parent:** [P-005](P-005-cues-and-keep-awake.md)  
**Depends on:** P-005-01

## Outcome

Provide system haptic feedback for timer cues and prevent screen sleep only while a workout is running or paused.

## Verification

- Countdown, phase, pause/resume, and completion events map to distinct system feedback.
- The keep-awake hook is mounted only for running and paused workouts and cleans up when that subtree unmounts.
- Expo SDK 58-compatible `expo-haptics` and `expo-keep-awake` versions are installed.

