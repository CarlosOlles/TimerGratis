# P-005 — Provide reliable audio, haptic, and keep-awake behavior

**Status:** Blocked
**Depends on:** P-002, P-003  
**Enables:** P-008, P-009

## Outcome

Make phase changes unmistakable in gym conditions through independent audio and haptic cues while keeping cue failures isolated from timer correctness.

## Scope

- Preload original or properly licensed cue assets before a workout.
- Map countdown, transition, pause/resume where appropriate, and completion events to cue services.
- Allow sound and haptics to be enabled independently.
- Keep the screen awake during active workouts where supported.
- Define and implement interruption, silent-mode, headphones, and concurrent-music behavior.
- Prevent stale or duplicate cues after lifecycle reconciliation.

## Acceptance criteria

- Countdown cues occur once at 3, 2, and 1 seconds and transition/completion cues occur once.
- Sound and haptic preferences operate independently and persist appropriately.
- Failure or denial in a cue service never changes timer state or stops a workout.
- The display remains awake during an active workout and releases that behavior afterward.
- All shipped assets have documented ownership or license provenance.

## Verification

- Service and integration tests verify event mapping, preference combinations, and failure isolation.
- Physical-iPhone tests cover silent mode, speakers, Bluetooth headphones, other playing audio, and interruptions.
- Device checks confirm keep-awake activation and cleanup.

## Child-ticket themes for the next iteration

- Cue asset selection and license record.
- Audio service and preload lifecycle.
- Haptic service.
- Event-to-cue orchestration and deduplication.
- Keep-awake integration.
- Physical-device audio matrix.

## Product decision

Cues respect silent mode, use the system-selected output route including connected headphones, and mix with other audio without ducking. Interruptions may suppress a cue but never affect timer state or cause replay. See [ADR-003](../docs/decisions/0003-non-intrusive-workout-audio.md).

## Child tickets

- [P-005-01 — Dispatch timer cues safely](P-005-01-cue-dispatch.md)
- [P-005-02 — Add haptics and keep-awake behavior](P-005-02-haptics-and-keep-awake.md)
- [P-005-03 — Add licensed audio cues](P-005-03-audio-cues.md)
- [P-005-04 — Verify cues on a physical iPhone](P-005-04-device-cue-matrix.md)
- [P-005-05 — Strengthen and differentiate audio cues](P-005-05-strengthen-audio-cues.md)
- [P-005-06 — Balance countdown cue volume](P-005-06-balance-countdown-volume.md)

## Orchestration checkpoint — 2026-11-03

All eligible repository implementation is present. P-005-04 requires observed
physical-iPhone cue/keep-awake evidence before this parent can complete.
The earlier optional-cue and respect-silent-mode wording is superseded by
mandatory cues (P-006-05) and audible-in-silent-mode playback (ADR-004 and
`memory.md`); do not restore the older behavior during verification.
