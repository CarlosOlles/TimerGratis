# P-009-01 free iOS installation and device record

Do not mark a row passed without observed evidence from the target iPhone. Attach redacted logs/screenshots outside the repository if they contain device or account identifiers.

## Build identity

| Field                                  | Value                                                                                                                                     |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Test date/time and timezone            | 2026-10-28, Europe/Madrid (exact run time not recorded)                                                                                   |
| Tester                                 | Product owner (GitHub run); Codex (downloaded artifact inspection)                                                                        |
| Git commit SHA                         | `a491951abb26fba2250c092f2f2f24975c7ad6ff`                                                                                                |
| IPA SHA-256                            | `3b06afc801c6d90d07df72d489d864dfed952d91820457038a3260cb3e9144d9` â€” matches artifact checksum                                          |
| GitHub Actions run URL                 | [Run 40669705829](https://github.com/CarlosOlles/TimerGratis/actions/runs/40669705829) — passed, confirmed by product owner on 2026-10-28 |
| Repository visibility / billed minutes | Pending                                                                                                                                   |
| Xcode / Node / npm / CocoaPods         | Xcode 26.4.1 (17E202) / Node 22.23.2 / npm 10.9.8 / CocoaPods 1.17.0                                                                      |
| Sideloadly version / source URL        | Pending                                                                                                                                   |
| iPhone model / iOS version             | Pending                                                                                                                                   |
| Requested bundle identifier            | `com.colles.timergratis`                                                                                                                   |
| Effective signed identifier            | Pending                                                                                                                                   |
| Entitlements before / after signing    | Pending                                                                                                                                   |

The downloaded artifact was inspected under
`build/unsigned-ios-a491951abb26fba2250c092f2f2f24975c7ad6ff/`. Its computed
IPA SHA-256 matches the workflow checksum. The IPA contains a 2,656,437-byte
`main.jsbundle`, the four expected audio assets, `TimerGratis.app`, and the
configured `com.colles.timergratis` identifier. It contains neither
`EXDevLauncher.framework`, `_CodeSignature`, nor `embedded.mobileprovision`, as
expected before Sideloadly signing. The extracted `inspection/` directory is
local diagnostic output and must not be committed.

## Physical workout test findings — 2026-10-29

The product owner exercised the app on a physical iPhone on 2026-10-29
(Europe/Madrid). The exact test time, app build/commit, iPhone model, iOS
version, silent-mode state, media-volume level, and audio route were not
recorded, so these observations are failures to reproduce and resolve rather
than passes for the controlled matrix below.

| Observed finding                                                                                                                                                 | Result        | Owning follow-up                                                          |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- | ------------------------------------------------------------------------- |
| The 3-2-1 beeps were sometimes uneven, interrupted one another, or produced only two audible beeps; delayed sound start may be accumulating across the sequence. | Fail          | [P-011-01](../../backlog/P-011-01-deterministic-countdown-beeps.md)       |
| Workout sounds were barely audible in gym noise.                                                                                                                 | Fail          | [P-011-03](../../backlog/P-011-03-increase-cue-loudness.md)               |
| **Configure workout** opened a new preset instead of loading the selected workout.                                                                               | Fail          | [P-011-04](../../backlog/P-011-04-configure-selected-workout.md)          |
| Selecting a workout did not return to the main training screen.                                                                                                  | Fail          | [P-011-05](../../backlog/P-011-05-return-home-after-workout-selection.md) |
| The final three countdown seconds alternated yellow and orange instead of remaining orange.                                                                      | Fail          | [P-011-06](../../backlog/P-011-06-stable-orange-countdown-background.md)  |
| Workout history did not store finished workouts; the product decision is to remove the feature rather than repair it.                                            | Scope removed | [P-011-02](../../backlog/P-011-02-remove-workout-history.md)              |

## Installation and offline operation

| Check                                               | Evidence | Result / owner |
| --------------------------------------------------- | -------- | -------------- |
| USB pairing, trust, and Developer Mode if requested | Pending  | Pending        |
| Configured name and distinct home-screen icon       | Pending  | Pending        |
| Cold launch and relaunch without Expo Go or Metro   | Pending  | Pending        |
| Launch in airplane mode with Windows powered off    | Pending  | Pending        |
| Complete workout in airplane mode                   | Pending  | Pending        |
| Local audio/image/font assets available             | Pending  | Pending        |

## Lifecycle and timer accuracy

Record expected/actual phase, remaining time, and duplicate/missed completion events for each row.

| Check                                         | Evidence | Result / owner |
| --------------------------------------------- | -------- | -------------- |
| Foreground long session without visible drift | Pending  | Pending        |
| Brief background then foreground              | Pending  | Pending        |
| Lock then unlock within one phase             | Pending  | Pending        |
| Suspension across several phases              | Pending  | Pending        |
| Exact phase deadline while inactive           | Pending  | Pending        |
| Large elapsed-time jump to completion         | Pending  | Pending        |
| Force-quit and relaunch active session        | Pending  | Pending        |
| No replay of every missed countdown cue       | Pending  | Pending        |

## Cues and device conditions

| Condition                                    | Preparation/countdown/transitions/completion evidence | Result / owner |
| -------------------------------------------- | ----------------------------------------------------- | -------------- |
| Screen awake, silent mode off/on             | Pending                                               | Pending        |
| Screen locked and after foregrounding        | Pending                                               | Pending        |
| Media volume low/high                        | Pending                                               | Pending        |
| Speaker, wired route if available, Bluetooth | Pending                                               | Pending        |
| Phone/audio interruption                     | Pending                                               | Pending        |
| Low Power Mode                               | Pending                                               | Pending        |
| Haptics enabled/disabled at system level     | Pending                                               | Pending        |

## Refresh and data preservation

Use the exact same IPA SHA and effective identifier. Record whether Windows was awake/logged in, daemon state, USB/Wi-Fi, network, iPhone lock/screen state, and profile expiry before/after.

| Check                                                   | Before/after evidence   | Result / owner |
| ------------------------------------------------------- | ----------------------- | -------------- |
| Automatic refresh cycle 1                               | Pending                 | Pending        |
| Automatic refresh cycle 2                               | Pending                 | Pending        |
| Manual USB refresh recovery                             | Pending                 | Pending        |
| Refresh without another GitHub build                    | Pending                 | Pending        |
| Preset survives refresh                                 | Pending                 | Pending        |
| Language/settings survive refresh                       | Pending                 | Pending        |
| Active-session recovery survives refresh                | Pending                 | Pending        |
| No workout-history UI or storage remains after P-011-02 | Product feature removed | Pending        |
| Missed refresh / expired-profile recovery               | Pending                 | Pending        |

## Final decision

- Free workflow accepted or rejected: Pending
- Residual risks explicitly accepted: Pending
- Failures and owning follow-up tickets: P-011-01 through P-011-06; repeat the
  controlled device checks after implementation
- Paid EAS/TestFlight fallback required: Pending

## P-011 implementation retest

All six fixes are implemented. Use the [P-011 handoff](p011-verification.md)
for automated evidence, audio analysis, and the exact physical-device scenarios.
All retest results remain Pending; no physical-iPhone or listening pass was
observed during repository implementation.
