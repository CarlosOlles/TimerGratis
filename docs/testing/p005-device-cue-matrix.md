# P-005 physical-iPhone cue matrix

Use this checklist to verify the P-005 audio, haptic, and keep-awake behavior on a physical iPhone. Record observed evidence; do not infer a pass from automated tests or Expo Go behavior.

## Test record

| Field                         | Value                                       |
| ----------------------------- | ------------------------------------------- |
| Date and tester               | 2026-10-26, product owner (exploratory run) |
| Git commit                    | Not run                                     |
| Build profile and build ID    | Expo Go; no EAS build ID                    |
| App version                   | Not run                                     |
| iPhone model                  | iPhone 16e                                  |
| iOS version                   | iOS 26.6.1                                  |
| Bluetooth device and firmware | Not run                                     |
| Music source                  | Not run                                     |

## Test configurations

Create or select these short configurations so each check can be repeated quickly.

| Name           | Preparation | Work | Rest | Rounds | Sets | Between sets | Sound | Haptics |
| -------------- | ----------: | ---: | ---: | -----: | ---: | -----------: | ----- | ------- |
| Mandatory cues |         4 s |  4 s |  4 s |      2 |    2 |          4 s | On    | On      |

For every timer run, verify that the displayed phase, remaining time, round, and set continue correctly even if a cue is inaudible or interrupted.

## Audio and haptic checks

Record `Pass`, `Fail`, or `Blocked` and add a concise observation or evidence reference. A pass requires the timer to remain correct as well as the expected cue behavior.

| ID     | Setup and action                                                                                 | Expected result                                                                                                                                          | Result  | Observation or evidence |
| ------ | ------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- | ----------------------- |
| CUE-01 | Ring mode, built-in speaker, media volume at maximum. Complete a workout.                        | Countdown plays once at 3, 2, and 1; distinct work, rest, and completion cues play once; corresponding haptics occur.                                    | Not run |                         |
| CUE-02 | Silent mode, built-in speaker, media volume at a non-zero level. Complete a workout.             | Audio remains audible through the silent switch; haptics occur when iOS permits; timer behavior is unchanged.                                            | Not run |                         |
| CUE-03 | Silent mode, built-in speaker, media volume at zero. Complete a workout.                         | Audio remains silent because system media volume is authoritative; haptics occur when iOS permits; timer behavior is unchanged.                          | Not run |                         |
| CUE-04 | Ring mode, built-in speaker, repeat at low, medium, and maximum media volume.                    | Cue loudness follows media volume; maximum uses the loudest supported app setting without clipping or timer changes.                                     | Not run |                         |
| CUE-05 | Compare work start, rest start, between-set rest, and workout completion.                        | Work, rest, and completion are audibly distinguishable; rest and between-set rest intentionally share one cue.                                           | Not run |                         |
| CUE-06 | Connect Bluetooth headphones and complete a workout.                                             | Audio uses the system-selected Bluetooth route; no duplicate speaker playback occurs; haptics follow normal device behavior.                             | Not run |                         |
| CUE-07 | During a Bluetooth run, disconnect the headphones before a cue.                                  | Playback follows iOS routing/interruption behavior; the timer neither pauses nor replays a missed cue.                                                   | Not run |                         |
| CUE-08 | Start music in another app, return to the timer, and complete a workout.                         | Music continues without pausing or ducking; timer cues mix with it and remain single-delivery.                                                           | Not run |                         |
| CUE-09 | During a run, trigger an incoming-call or equivalent audio interruption, then return to the app. | The interruption may suppress a cue; timer state remains timestamp-correct and missed cues are not replayed.                                             | Not run |                         |
| CUE-10 | Pause and resume once.                                                                           | Pause and resume produce haptic-only feedback; no countdown, transition, or completion sound is substituted.                                             | Not run |                         |
| CUE-11 | Background across at least one countdown boundary, then foreground.                              | Reconciliation shows the current timestamp-derived state; missed countdown cues are not replayed.                                                        | Not run |                         |
| CUE-12 | Repeat CUE-01 with Low Power Mode enabled.                                                       | Timer remains correct; record whether iOS delivers or suppresses each haptic. Audio behavior remains consistent with the selected route and silent mode. | Not run |                         |

## Keep-awake checks

Use a short Auto-Lock setting that makes the observation practical. Restore the tester's original Auto-Lock setting after the run.

| ID       | Setup and action                                                        | Expected result                                                                                          | Result  | Observation or evidence |
| -------- | ----------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- | ------- | ----------------------- |
| AWAKE-01 | Leave the timer idle longer than Auto-Lock.                             | The app does not prevent normal Auto-Lock while idle.                                                    | Not run |                         |
| AWAKE-02 | Start a workout and leave it running longer than Auto-Lock.             | The display remains awake while the workout is running.                                                  | Not run |                         |
| AWAKE-03 | Pause a workout and wait longer than Auto-Lock.                         | The display remains awake while the workout is paused.                                                   | Not run |                         |
| AWAKE-04 | Complete a workout, then wait longer than Auto-Lock.                    | Keep-awake is released and normal Auto-Lock resumes.                                                     | Not run |                         |
| AWAKE-05 | Reset a workout, confirm the action, then wait longer than Auto-Lock.   | Keep-awake is released and normal Auto-Lock resumes.                                                     | Not run |                         |
| AWAKE-06 | Abandon a workout, confirm the action, then wait longer than Auto-Lock. | Keep-awake is released and normal Auto-Lock resumes.                                                     | Not run |                         |
| AWAKE-07 | Background and foreground a running or paused workout.                  | Keep-awake is reacquired only while the restored workout is running or paused and is released afterward. | Not run |                         |

## Failure log

Add one row per failed or blocked check. Implementation defects belong to P-005; build, signing, installation, or environment defects belong to P-009.

| Check ID     | Reproduction and evidence                                                                                                                                                                                                   | Owner | Follow-up ticket                                                                                                                     | Status |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- | ------------------------------------------------------------------------------------------------------------------------------------ | ------ |
| None         |                                                                                                                                                                                                                             |       |                                                                                                                                      |        |
| AUDIO-OBS-01 | During an Expo Go run, countdown haptics were detected in the final three seconds but no audio was audible. Ring/silent state, output route, and configuration were not recorded, so CUE-01 through CUE-12 remain unscored. | P-005 | Diagnose during the controlled device cue matrix; replace provisional sounds when product-owner English/Spanish assets are supplied. | Open   |

## Completion

P-005-04 may be marked `Done` only after every matrix row has a recorded result and every failure has an owner. P-005 may be marked `Done` when this ticket is done and the parent acceptance criteria remain satisfied.
