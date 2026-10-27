# P-005-03 — Add licensed audio cues

**Status:** Done
**Parent:** [P-005](P-005-cues-and-keep-awake.md)  
**Depends on:** P-005-01

## Outcome

Preload short original or properly licensed sounds and play them under ADR-003 without replaying cues missed during suspension.

## Completed — 2026-10-26

Implemented short countdown and transition WAV cues plus a product-owner
supplied MP3 bell for workout completion, with documented provenance. The WAV
cues retain a reproducible generation script.

- `expo-audio` 58.0.10 and its required `expo-asset` peer are installed.
- The config plugins disable microphone access, recording, and background playback.
- Players load the bundled assets at module initialization and replay from the
  beginning for each mapped timer event.
- Runtime audio mode follows ADR-003: respect silent mode, mix without ducking,
  and do not play in the background.
- Pause and resume remain haptic-only; existing reconciliation and cue dispatch
  prevent stale and duplicate delivery while isolating playback failures.
- Service tests, the complete automated quality gates, Expo Doctor, and a web
  export pass. Physical audio behavior remains assigned to P-005-04.

