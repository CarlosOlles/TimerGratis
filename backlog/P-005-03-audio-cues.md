# P-005-03 — Add licensed audio cues

**Status:** In progress
**Parent:** [P-005](P-005-cues-and-keep-awake.md)  
**Depends on:** P-005-01

## Outcome

Preload short original or properly licensed sounds and play them under ADR-003 without replaying cues missed during suspension.

## Paused checkpoint — 2026-10-26

Implementation stopped at the user's request immediately after starting this slice.

- `expo-audio` 58.0.10 is installed in the working tree and its config plugin was added automatically.
- The plugin still needs minimum-permission configuration: disable microphone access and recording because the app only plays cues.
- A failing-first sound-service test exists at `src/services/cues/sound-cue-service.test.ts`; its implementation does not yet exist.
- Original cue assets, asset provenance, the device audio adapter, timer integration, and verification remain undone.
- The last committed checkpoint is `2bdc3aa` (`feat: add workout haptics and keep awake`).

