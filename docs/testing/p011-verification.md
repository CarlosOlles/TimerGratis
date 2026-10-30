# P-011 implementation and device handoff

Implementation date: 2026-10-30. Repository implementation covers all six
children; physical-iPhone acceptance and listening remain pending. Do not mark
P-011 Done until those results are recorded in the
[P-009 device matrix](p009-free-ios-device-matrix.md).

## Implemented behavior and automated evidence

| Ticket   | Implementation                                                                                                                 | Focused evidence                                                                                                                      |
| -------- | ------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------- |
| P-011-01 | Pause before countdown replay; serialize native seeks; invalidate stale requests at the next beep or phase/pause boundary      | `restartable-sound.test.ts`, `device-sound-cue-service.test.ts`, unchanged domain countdown and dispatcher tests                      |
| P-011-02 | Delete History route, home entry, placeholder, catalogs, and unused session-history type; supersede remaining storage guidance | Home navigation, real Router integration, existing completion/abandon/recovery tests; repository text audit                           |
| P-011-03 | Every player at 1.0; WAV gain 1.2; approved bell remaster with peak control                                                    | Player tests; [processing report](p011-audio-analysis.json); [reproduction/provenance](../../assets/audio/README.md)                  |
| P-011-04 | Configure edits the selected UUID, including Classic override; atomic selected update rejects missing/changed selection        | Editor tests for all fields, save, cancel, localized retry, deletion, and immutable snapshot; repository concurrency/corruption tests |
| P-011-05 | Persist selection before `dismissTo('/')`; failures remain on the list; existing home reloads selection                        | Preset selection integration and real Router back-stack tests, including Start; separate Add preset route retained                    |
| P-011-06 | Shared orange at every half-second sample during 3/2/1 for preparation, work, rest, between sets                               | Timer-screen tests also retain normal phase colors and paused/completed behavior                                                      |

## Compatibility

Installed Expo is 58.0.20. Checked the
[SDK 58 reference](https://docs.expo.dev/versions/v58.0.0/) and
[Expo documentation index](https://docs.expo.dev/llms.txt), then the
[SDK 58 Audio API](https://docs.expo.dev/versions/v58.0.0/sdk/audio/) and
[SDK 58 Router API](https://docs.expo.dev/versions/v58.0.0/sdk/router/).
Audio volume is bounded at 1.0. `pause` and `play` are synchronous commands;
`seekTo` returns a promise, with zero tolerances used for the countdown restart.
Seeks are serialized because a superseded native seek must not rewind a newer
beep. Obsolete requests are dropped, not accumulated. No timer deadline is
adjusted for audio latency, and suspended countdowns remain unreplayed.
`dismissTo` unwinds an existing home route or replaces the current route when
opened directly; it does not push another home.

No Expo/native package or configuration changes were needed. Existing CNG and
development-build workflows apply. Create/install a fresh standalone build
using the [Windows/iOS runbook](../ios-free-installation-runbook.md) so the new
audio assets are included; record the source SHA and IPA checksum before testing.

## Physical-iPhone checklist — not yet run

Record iPhone model, iOS, build/source SHA, locale, media-volume setting, output
route, silent mode, Low Power Mode, text size, and observed result. An existing
exploratory observation is not a pass for this implementation.

1. Repeat at least ten full 3/2/1 sequences in every phase. Hear three equal,
   evenly spaced beeps, with no overlap or two-beep sequence. Repeat pause/resume,
   rapid skip, background/foreground and lock/unlock; no delayed countdown may
   start after its phase is gone. Confirm haptics and a long session without drift.
2. At one unchanged media-volume setting, compare before/after work, rest and
   completion cues through speaker and Bluetooth in representative gym noise.
   Listen for bell character, pumping, distortion, truncation and tails. Repeat
   silent mode, music mixing, interruption and Low Power Mode. Objective peak
   checks cannot substitute for these listening/route checks.
3. Confirm no History entry or screen; complete and abandon workouts, then
   relaunch. Completion still presents motivation; recovery clears appropriately,
   and no outcome log or promise of one appears.
4. In English and Spanish, edit Classic and a selected user preset. Check all
   fields, same identity/selection after save, and unchanged data after Cancel.
   Verify an existing active recovery snapshot retains its original configuration.
5. Select an unselected preset: arrive home with its name/values; Start uses it.
   Back must not return to the old list or a duplicate home. Edit/Delete must
   not select or navigate. Exercise a storage failure and retry on the list.
6. Watch full countdowns with standard/increased text, VoiceOver and reduced
   motion. At 3, 2 and 1 use only orange; time and phase remain visible.

Broader appearance, Dynamic Type and contrast remediation remains owned by
P-008. P-011 preserves the existing orange and text tokens; it does not assert
whole-app accessibility conformance.

Source-token contrast evidence: `#f7f8fa` text on `#ef7d22` orange measures
2.59:1 using WCAG relative luminance. This is an existing contrast failure
(below 3:1 even for large text), not a new palette change. P-008 owns its
remediation; physical readability and VoiceOver acceptance remain unverified.

## Quality-gate results

- `npm.cmd test`: 23 suites / 148 tests passed.
- `npm.cmd run typecheck`: passed.
- `npm.cmd run lint`: passed.
- `npm.cmd run format:check`: passed.
- `npx.cmd expo export --platform web`: passed; exported the three application
  routes and updated audio assets without a History route.
- `npx.cmd expo-doctor`: 19/20 checks passed. The package-version check reports
  12 pre-existing patch mismatches: `@expo/ui` 58.0.24 → 58.0.25, `expo`
  58.0.20 → 58.0.21, `expo-asset` 58.0.18 → 58.0.19, `expo-constants`
  58.0.13 → 58.0.14, `expo-font` 58.0.10 → 58.0.11, `expo-image`
  58.0.17 → 58.0.18, `expo-linking` 58.0.14 → 58.0.15, `expo-router`
  58.0.27 → 58.0.28, `expo-splash-screen` 58.0.11 → 58.0.12,
  `expo-system-ui` 58.0.6 → 58.0.7, `react-native` 0.88.0 → 0.88.1,
  and `jest-expo` 58.0.12 → 58.0.13. No dependency changes were made in P-011;
  SDK patch alignment is a separate follow-up.
