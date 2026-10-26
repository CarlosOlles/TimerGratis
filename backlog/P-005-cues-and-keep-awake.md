# P-005 — Provide reliable audio, haptic, and keep-awake behavior

**Status:** Proposed  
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

## Blocking product decision

Define expected behavior in silent mode, through headphones, alongside music, and during audio interruptions before release acceptance is finalized.
