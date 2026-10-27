# Capability Map: Gym Cue and Preset Polish

**Status:** Approved
**Requested:** 2026-10-27

This map records the requested behavior before implementation. The user approved
the module boundaries and asset mapping on 2026-10-27.

| Module id          | Responsibility                                                                                                                                                                                                                                                  | Depends on   |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ |
| `cue-policy`       | Make sound and haptic cues mandatory in saved configurations and active workout snapshots; remove their editor controls.                                                                                                                                        | —            |
| `audio-cues`       | Use `beep_v2.mp3` for countdowns, give rest starts a distinct sound, play through the iOS silent switch at the current media volume, set Expo Audio's player gain to its supported maximum, and remove audio files that no runtime or generation workflow uses. | `cue-policy` |
| `preset-selection` | Select a preset by pressing its card and remove the per-card Select button while keeping edit/delete actions independently operable and accessible.                                                                                                             | —            |
| `rest-visual`      | Replace the current muted rest background with a stronger red while retaining text contrast and non-color phase labels.                                                                                                                                         | —            |

Build order: `cue-policy` → `audio-cues`; `preset-selection` and `rest-visual`
may follow independently.

## Requested outcomes

- Countdown playback uses the supplied `assets/audio/beep_v2.mp3` instead of
  `countdown.wav`.
- A transition into `rest` or `betweenSets` has an audible identity distinct
  from a transition into `work`.
- Cues play on iOS when the silent switch is enabled, but remain inaudible when
  the user turns media volume all the way down.
- Every audio player uses Expo Audio's maximum supported gain (`1.0`). The app
  does not apply gain above that supported range or dynamically alter the
  supplied recordings, because the recordings are already peak-normalized and
  further digital gain would clip.
- Sound and haptic controls are absent from create/edit preset forms. Newly
  saved configurations and migrated/read configurations always enable both cue
  types.
- Pressing the non-action area of any preset card selects that preset. No
  `Select <name>` button is shown. Edit and Delete remain separate controls and
  must not also trigger selection.
- Rest and between-set rest use a more saturated, unmistakable red background.
- Unreferenced audio assets are deleted only after runtime imports, tests,
  provenance documentation, and any regeneration script are updated.

## Verification contract

- Service tests verify asset-to-event mapping, maximum player gain, silent-mode
  audio configuration, and distinct work/rest transition cues.
- Configuration, persistence, and recovery tests verify both cue flags are
  always enabled, including data previously saved with either flag disabled.
- Preset component tests verify whole-card selection, absence of Select buttons,
  and isolation of edit/delete presses.
- Timer component tests verify the stronger rest color for both normal and
  between-set rest without removing phase text.
- Required repository gates run after implementation: `npm.cmd test`,
  `npm.cmd run typecheck`, `npm.cmd run lint`, and
  `npm.cmd run format:check`.
- Because audio behavior is device-specific, verification is handed off on a
  physical iPhone for silent switch on/off, media volume zero/non-zero/max,
  speaker and Bluetooth routes, background/foreground, and noisy-gym
  audibility. Expo Doctor and a web export also run because Expo audio behavior
  and user-facing screens change.

## Compatibility constraints

- The project uses Expo SDK 58 and `expo-audio` 58.0.10.
- Expo SDK 58 documents `playsInSilentMode: true` for allowing playback in
  silent mode and documents player `volume` as a value from `0.0` through
  `1.0`; `1.0` is full volume.
- The existing decision that cues respect silent mode is superseded by this
  request once approved. The separate decision to mix with other audio remains
  unchanged unless explicitly revised.

Official reference:
<https://docs.expo.dev/versions/v58.0.0/sdk/audio/>

## Approved asset mapping

- `beep_v2.mp3`: countdown
- `transition.wav`: work start
- `completion.wav`: rest and between-set rest start
- `bell.mp3`: workout completion
- `countdown.wav`: remove after all references are replaced
