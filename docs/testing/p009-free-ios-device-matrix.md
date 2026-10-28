# P-009-01 free iOS installation and device record

Do not mark a row passed without observed evidence from the target iPhone. Attach redacted logs/screenshots outside the repository if they contain device or account identifiers.

## Build identity

| Field                                  | Value                   |
| -------------------------------------- | ----------------------- |
| Test date/time and timezone            | Pending                 |
| Tester                                 | Pending                 |
| Git commit SHA                         | Pending                 |
| IPA SHA-256                            | Pending                 |
| GitHub Actions run URL                 | Pending                 |
| Repository visibility / billed minutes | Pending                 |
| Xcode / Node / npm / CocoaPods         | Pending                 |
| Sideloadly version / source URL        | Pending                 |
| iPhone model / iOS version             | Pending                 |
| Requested bundle identifier            | `com.colles.timergratis` |
| Effective signed identifier            | Pending                 |
| Entitlements before / after signing    | Pending                 |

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

Record expected/actual phase, remaining time, and duplicate/missed completion records for each row.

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

| Check                                              | Before/after evidence      | Result / owner |
| -------------------------------------------------- | -------------------------- | -------------- |
| Automatic refresh cycle 1                          | Pending                    | Pending        |
| Automatic refresh cycle 2                          | Pending                    | Pending        |
| Manual USB refresh recovery                        | Pending                    | Pending        |
| Refresh without another GitHub build               | Pending                    | Pending        |
| Preset survives refresh                            | Pending                    | Pending        |
| Language/settings survive refresh                  | Pending                    | Pending        |
| Active-session recovery survives refresh           | Pending                    | Pending        |
| Workout history survives refresh, once implemented | Not applicable until P-007 | Pending        |
| Missed refresh / expired-profile recovery          | Pending                    | Pending        |

## Final decision

- Free workflow accepted or rejected: Pending
- Residual risks explicitly accepted: Pending
- Failures and owning follow-up tickets: Pending
- Paid EAS/TestFlight fallback required: Pending
