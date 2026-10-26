# Implementation Plan: P-005 Cues and Keep Awake

## Overview

Deliver cue behavior in isolated, testable slices. Start with a platform-neutral dispatcher, then add haptics and keep-awake, then audio assets and the Expo Audio adapter.

## Architecture decisions

- Respect silent mode and mix with existing audio without ducking (ADR-003).
- Keep sound and haptics independently controlled by the active configuration snapshot.
- Isolate every platform cue failure from timer state.

## Task list

1. [x] `P-005-01` — Dispatch timer events safely with independent preferences.
2. [x] `P-005-02` — Add Expo Haptics and active-workout keep-awake behavior.
3. [ ] `P-005-03` — Add original/licensed audio assets and non-intrusive playback.
4. [ ] `P-005-04` — Complete the physical-iPhone cue matrix under P-009.

## Risks

- Cue failures must never alter timer state.
- Lifecycle reconciliation must not replay stale countdowns or phase transitions.
- Sound asset provenance must be recorded before shipping.
- iOS silent-mode, routing, interruption, and Low Power Mode behavior require a physical device.
