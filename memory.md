# TimerGratis — Project Memory

## Purpose of this document

This file is the durable project context for humans and coding agents. Read it before planning or changing the application. Keep it current when product requirements, architecture, tooling, or important constraints change.

Last updated: 2026-12-11

Implementation status: P-001, P-002, and P-003 are complete on Expo SDK 58 (`expo` 58.0.20), React 19.3, React Native 0.88, and TypeScript 6.0. P-006's functional preset work and selected-card label cleanup are implemented. P-004 recovery code is complete pending its physical-iPhone lifecycle checkpoint. P-005 now has independent haptic, keep-awake, and original audio cue implementations; its controlled physical-iPhone cue matrix remains. The app provides deterministic workout controls, confirmed reset and abandonment, editable and versioned local presets, last-selection restoration, direct Classic editing, immutable active configuration snapshots, timestamp-based recovery across foregrounding and relaunch, and failure-isolated workout cues. English/Spanish localization, the single-header presets layout, localized completion motivation, compact accessible language controls, and initial responsive UI constraints are implemented pending the remaining P-008 design approvals, browser audit, and physical-iPhone accessibility/layout checks. P-011 implements deterministic countdown replay, louder cues with an approved bell remaster, selected-workout editing, return-home selection, stable orange countdowns, and complete removal of workout-history UI and types. Repository checks and physical-device handoff are recorded in docs/testing/p011-verification.md; device and listening acceptance remain pending. Physical-iPhone UI, lifecycle, and cue checks remain assigned to P-009.

Physical-iPhone testing on 2026-10-29 produced six P-011 follow-ups:
countdown beeps can overlap, become uneven, or be reduced to two audible beeps;
all cues are too quiet in gym noise; Configure workout opens a new preset rather
than the selected workout; selecting a preset does not return home; the final
three seconds alternate yellow and orange instead of staying orange; and the
unused workout-history feature should be removed rather than repaired.

P-009-01 now has a pinned, least-privilege GitHub Actions workflow for an
unsigned standalone iOS Release IPA plus a Windows/Sideloadly runbook and
device evidence matrix. The first repository-side build passed in GitHub
Actions run 40669705829 on 2026-10-28. Its downloaded source SHA, IPA checksum,
and toolchain metadata were verified before signing; the computed IPA SHA-256
matches the workflow's checksum, and package inspection found the production
bundle and expected audio assets with no signature or provisioning profile.
The free-account path remains experimental: no Sideloadly install, seven-day
refresh, data preservation, or physical-iPhone result is accepted until
recorded. Builds use the settled `com.colles.timergratis` identifier;
EAS/TestFlight remains the supported fallback.

The 2026-10-28 P-010-01 product direction keeps the app free to download and
use, with ads eligible only during rest, between-set rest, and after durable
workout completion, plus an optional one-time Remove Ads purchase. A low-price
paid app is rejected. Ads and purchase state must never stop or alter the timer
or gate its completion experience. This direction does not yet approve
StoreKit, an ad SDK, tracking, or consent flows; those require separate product,
privacy, implementation, and physical-device verification tickets.

## Product vision

Build an iPhone-first Tabata and interval-training app for gym use. It should be faster and more reliable than a browser timer, remain readable at a distance, and provide unmistakable audio and haptic cues.

The product is inspired by the behavior of [timertabata.com](https://timertabata.com/), but it is not intended to reproduce the site's branding, source code, artwork, affiliate content, analytics, or implementation defects.

Product name: **TimerGratis**. The iOS bundle identifier is
`com.colles.timergratis`. On 2026-10-30 the product owner selected the supplied
neon blue/orange stopwatch artwork as the app icon. Integration is tracked in
[P-008-06](backlog/P-008-06-set-neon-stopwatch-app-icon.md), with the original
image preserved alongside the ticket. Platform assets and provenance/preparation
documentation are implemented in `assets/images/APP-ICONS.md`; shared/iOS,
Android adaptive, and web configuration now use its derivatives. Distribution
rights and a newly installed iPhone's Home Screen/App Library acceptance remain
unverified; the broader brand system remains open.

The 2026-11-03 backlog orchestration completed eligible P-008-05 UI audit/mockup
and P-010-01 monetization research/mockup work. Both remain draft review
artifacts; no production UI redesign, ad SDK, StoreKit, or tracking was added.
P-010-02 through P-010-05 are gated proposals, including a required durable
completion acknowledgment decision that must not restore workout history.
All remaining tickets are Blocked on explicit decisions, runtime/device
acceptance, licensing, or delivery prerequisites. Current verification and
unblock actions are in `docs/testing/backlog-orchestration-2026-11-03.md`.

## Primary user and context

The primary user is exercising in a gym and may:

- Put the phone several feet away.
- Look at the display only briefly.
- Wear headphones or have the device muted.
- Lock the screen or move the app to the background.
- Pause because equipment is occupied or a set is interrupted.
- Want to repeat a saved routine without configuring it again.

This context makes visibility, reliable timing, background recovery, and redundant cues more important than dense settings or decorative animation.

## Development constraint: Windows and VS Code

The primary development machine is Windows, and VS Code is the editor.

Apple's native iOS build and simulator toolchain depends on macOS and Xcode. Therefore, a purely local SwiftUI/Xcode workflow is not available on the primary machine. The initial implementation will use **React Native, Expo, and TypeScript**, with **Expo Application Services (EAS)** performing iOS builds in the cloud.

The expected workflow is:

1. Write and test TypeScript on Windows in VS Code.
2. Run the Metro development server on Windows.
3. Test UI and JavaScript behavior on a physical iPhone.
4. Begin with Expo Go only for early, dependency-compatible prototypes.
5. Move to a custom Expo development build once native capabilities are added.
6. Produce signed iOS builds with EAS Build.
7. Distribute test releases through internal distribution or TestFlight.
8. Submit with EAS Submit from Windows.

An active Apple Developer Program membership is required for signed development builds on a physical iPhone and App Store distribution. An Expo account is required for EAS. An actual iPhone is strongly recommended because an iOS Simulator cannot run locally on Windows.

Official references:

- [Expo FAQ: developing iOS apps on Windows](https://docs.expo.dev/faq/)
- [Expo development build setup](https://docs.expo.dev/get-started/set-up-your-environment/?device=physical&mode=development-build&platform=ios)
- [EAS iOS development builds](https://docs.expo.dev/tutorial/eas/ios-development-build-for-devices/)
- [EAS Submit for iOS](https://docs.expo.dev/submit/ios/)

## Initial technical decision

### Chosen stack

- React Native through Expo
- TypeScript with strict type checking
- Expo Router for navigation
- EAS Build and EAS Submit for the iOS pipeline
- Physical iPhone for device testing
- Jest for domain/unit tests
- React Native Testing Library for component behavior
- AsyncStorage 2.2.0 with a versioned JSON document for settings and presets (ADR-001)

Use the current stable Expo SDK selected by `create-expo-app`; do not copy a stale version number from this file. Install Expo-compatible packages with `npx expo install` so package versions match the selected SDK.

### Why this stack

- It supports daily development from Windows and VS Code.
- EAS can compile and sign iOS builds without a locally owned Mac.
- TypeScript is sufficient for a deterministic timer domain model.
- React Native provides a path to Android later without making Android part of the first release.
- Expo development builds allow native modules when the app outgrows Expo Go.

### Consequences

- Native-only features such as HealthKit, ActivityKit/Live Activities, and specialized audio behavior may require an Expo config plugin, a custom native module, or generated native projects.
- Such changes cannot be fully diagnosed locally on Windows; they require EAS logs, a physical device, and occasionally access to a Mac/Xcode for difficult native debugging.
- The timer domain must not depend on React rendering, navigation, or a one-second interval being perfectly scheduled.
- Cloud-build latency means native dependencies should be added deliberately and in batches.

### Revisit this decision if

- ActivityKit or HealthKit becomes the central product feature and available Expo modules cannot meet requirements.
- Native debugging turnaround becomes unacceptable.
- A reliable remote or physical Mac becomes available and the project deliberately moves to SwiftUI.

## Reference application findings

REA inspected the public production site and its JavaScript bundle.

Observed defaults:

| Setting | Value |
| --- | ---: |
| Preparation | 10 seconds, fixed |
| Work | 20 seconds |
| Rest | 10 seconds |
| Rounds | 8 |
| Tabata sets | 1 |
| Sound | Enabled |

Observed state flow:

```text
Idle
  -> 10-second preparation
  -> Work 1
  -> Rest 1
  -> Work 2
  -> ...
  -> Work N
  -> next Tabata set, if configured
  -> Finished
```

Observed controls and capabilities:

- Start, pause, and reset
- Configurable work duration, rest duration, rounds, and Tabata sets
- Audible warnings during the last three seconds
- Transition and completion sounds
- Full-screen display
- Progress background associated with the active phase
- Spanish interface labels

Relevant REA evidence:

- Controlled browser replay: `ev_13270934106a10baea61063856316287fefb73e4ad868f9b3403c1a2a22c85ee`
- Static JavaScript parent evidence: `ev_8e50b7bd449bda4a7cb23a680530bd077846d5a8ce867ac0a0c77535d387db87`
- Static summary view: `ev_3a76352aa53c7543ed18497770a5272cd17f79e3eeab6edb61c8a5ce4012f0ea`

The static semantic pass exhausted its configured heap while parsing the minified bundle. Exact timer transitions were subsequently checked directly in a locally formatted copy of the bundle; that third-party file is not redistributed in this repository. Treat the REA whole-bundle graph as partial, not as proof of complete source coverage.

## Problems in the reference implementation to avoid

- It subtracts one from state each second, which can drift when callbacks are delayed.
- Multiple Boolean flags encode the phase and permit invalid combinations.
- Preparation is fixed rather than configured.
- Numeric configuration is not adequately validated.
- Audio objects are created during render.
- Preparation progress and the displayed primary time appear to use different values.
- It has no durable presets, workout history, background recovery, or health integration.
- Its analytics and affiliate requests have no place in the initial app.

## MVP scope

### Required for the first usable release

- Create and edit a Tabata configuration.
- Configurable preparation, work, rest, rounds, and sets.
- Classic preset: 10-second preparation, 20-second work, 10-second rest, 8 rounds, 1 set.
- Start, pause, resume, skip phase, reset, and finish.
- Large remaining-time display.
- Clear phase name, current round, total rounds, current set, and total sets.
- Distinct preparation, work, rest, paused, and completed visual states.
- Always-enabled audio and haptic cues.
- Three-second countdown cues before a phase transition.
- Correct recovery after the app is backgrounded or the screen is locked.
- Save reusable presets locally.
- Keep active-session recovery; do not record completed or abandoned workouts.
- Accessible labels, sufficient contrast, and Dynamic Type behavior where practical.
- English and Spanish localization from the beginning.

### Desirable after the core is reliable

- Exercise name for each interval or round.
- Voice cues.
- Live Activity and Dynamic Island display.
- HealthKit workout recording.
- Apple Watch companion.
- Import/export of presets.
- Statistics such as total sessions, active time, and completion rate.

### Explicitly out of scope for the first release

- Accounts or cloud synchronization
- Social features
- Affiliate links
- Advertising and the Remove Ads purchase, until the gated P-010 tickets are
  approved (the free-app/Remove Ads direction itself is settled; see above)
- Subscription billing
- Android release
- Web application
- Remote workout marketplace

## Domain model

Durations are stored as whole seconds. Identifiers are UUID strings. Timestamps are ISO-8601 UTC strings at persistence boundaries.

```ts
type TabataConfiguration = {
  id: string;
  name: string;
  preparationSeconds: number;
  workSeconds: number;
  restSeconds: number;
  roundsPerSet: number;
  setCount: number;
  restBetweenSetsSeconds: number;
  soundEnabled: boolean;
  hapticsEnabled: boolean;
};

type ActivePhase =
  | { kind: 'preparation' }
  | { kind: 'work'; round: number; set: number }
  | { kind: 'rest'; round: number; set: number }
  | { kind: 'betweenSets'; completedSet: number };

type TimerState =
  | { status: 'idle' }
  | { status: 'running'; phase: ActivePhase; phaseEndsAtMs: number }
  | { status: 'paused'; phase: ActivePhase; remainingMs: number }
  | { status: 'completed'; completedAtMs: number };

```

No normal rest occurs after the final work round of a set. A non-final set transitions only to its optional configurable between-set rest; the final set completes immediately. This decision was confirmed on 2026-10-26 and is enforced by the timer-domain tests.

## Timer-engine rules

The timer engine is pure domain logic. It must not import React, React Native, navigation, audio, haptics, storage, or wall-clock APIs directly.

Rules:

1. Represent the current phase with a discriminated union, not independent Boolean flags.
2. When running, store an absolute phase deadline.
3. Derive remaining time from `phaseEndsAtMs - nowMs`.
4. Use UI ticks only to refresh the display; never treat tick count as elapsed time.
5. Advance through every expired phase when the app resumes after a long delay.
6. Pause by capturing exact remaining milliseconds.
7. Resume by creating a new deadline from the captured remaining duration.
8. Keep configuration immutable during an active workout. Use a snapshot.
9. Emit domain events for cues and persistence; do not play sounds inside the reducer.
10. Make reset and abandon separate concepts with distinct confirmation copy. Both clear active recovery; neither persists an outcome record.
11. Prevent duplicate transitions and duplicate completion events.

Expected events include:

```ts
type TimerEvent =
  | { type: 'phaseStarted'; phase: ActivePhase }
  | { type: 'countdown'; secondsRemaining: 3 | 2 | 1 }
  | { type: 'paused' }
  | { type: 'resumed' }
  | { type: 'workoutCompleted' };
```

## Validation rules

Initial proposed limits:

| Field | Minimum | Maximum |
| --- | ---: | ---: |
| Preparation | 0 s | 300 s |
| Work | 1 s | 3,600 s |
| Rest | 0 s | 3,600 s |
| Rounds per set | 1 | 100 |
| Sets | 1 | 20 |
| Rest between sets | 0 s | 3,600 s |

These are product decisions, not facts inherited from the reference site. Revisit them after real gym use.

## Application structure

```text
src/
  app/                      # Expo Router routes only
    _layout.tsx
    index.tsx               # Timer/home screen
    configure.tsx
    presets.tsx
  __tests__/                # screen-level component tests
  domain/timer/             # model, engine, selectors, validation + tests
  features/
    timer/                  # timer screen, recovery reconciliation, keep-awake
    configuration/          # preset editors
    presets/
    settings/               # language selector
  services/
    cues/                   # sound/haptic cue services and dispatcher
    persistence/            # preset and active-session repositories
  components/ui/
  design/tokens.ts
  localization/
assets/
  audio/                    # cue sounds; provenance in assets/audio/README.md
  images/                   # icons; provenance in assets/images/APP-ICONS.md
docs/
  decisions/                # ADR-001 to ADR-004
  testing/
```

Keep domain code platform-independent so it can be tested on Windows without an emulator or device.

## User interface direction

The active timer screen should prioritize, in order:

1. Remaining time
2. Phase: Prepare, Work, Rest, Paused, or Complete
3. Round and set progress
4. Primary control
5. Secondary controls

Design principles:

- Operable with sweaty hands and minimal precision.
- Large touch targets and minimal controls while running.
- Do not use color as the only phase indicator.
- Keep the screen awake during an active workout when the platform permits it.
- Avoid scrolling on the active timer screen.
- Confirm destructive reset or abandonment when progress exists.
- Use adaptive light and dark appearance across navigation and feature surfaces.
  This product policy was selected on 2026-11-04; the revised mockups remain
  unapproved and production UI implementation remains blocked.
- Respect reduced-motion settings.

Proposed phase colors are a design starting point, not a fixed brand decision:

- Preparation: amber
- Work: green
- Rest: blue
- Paused: neutral gray
- Completion: purple or celebratory accent

Physical-device feedback on 2026-10-26 settled the active-timer treatment: work uses a full-screen green background, rest and between-set rest use red, and the final three seconds receive countdown emphasis. Follow-up testing on 2026-10-29 settled that emphasis as a stable orange background at 3, 2, and 1 seconds; yellow/orange alternation is rejected. Active phase labels use large uppercase text, and the selected preset uses a distinct surface treatment. The original observation was made on an iPhone 16e running iOS 26.6.1 through Expo Go; device/build details for the follow-up run were not recorded.

On 2026-11-04, the product owner requested revision of the P-008-05 mockups
before implementation and selected adaptive light/dark appearance. The largest
supported Dynamic Type category and extreme-size layout policy were explicitly
deferred, with UI implementation to remain blocked. Visible Skip and idle EN/ES
placement were not approved by the revision response and remain open. Revise
the review artifacts for the settled appearance policy without changing
production UI or inferring approval of other design decisions.

## Audio, haptics, and background behavior

- Preload sound assets before the first workout.
- Use short, original or properly licensed sounds. Do not copy the reference site's bundled audio.
- Sound and haptic cues are mandatory and are not exposed as preset settings.
  Their persisted Boolean fields remain temporarily for version-one schema and
  recovery compatibility, but application load and creation paths normalize
  both values to enabled.
- A cue failure must not stop or alter the timer state.
- Audio cues play through the iOS silent switch, remain governed by media
  volume, follow the system output route, and mix with other audio without
  ducking. Interruptions may suppress a cue but never affect or rewind the
  timer. This 2026-10-27 product decision is recorded in ADR-004, which
  supersedes ADR-003's earlier respect-silent-mode behavior.
- Cue asset mapping is countdown `beep_v2.mp3`, work start `transition.wav`,
  rest/between-set-rest start `completion.wav`, and workout completion
  `bell.mp3`. Every player uses Expo Audio's documented maximum volume. Assets
  already played at maximum receive a reproducible 20% source-gain increase
  after clipping/distortion checks; this 2026-10-30 decision supersedes the
  earlier countdown-player value of `0.6`.
- The supplied bell lacked headroom for unrestricted 20% gain. On 2026-10-30
  the product owner approved remastering it with peak control while preserving
  its character. The offline processor uses 1.2 input gain and a lookahead
  limiter; no runtime dependency or system-volume change is introduced.
  Objective peak/sample-count checks pass; listening acceptance remains pending.
- Each 3, 2, and 1 countdown event must stop any still-playing or delayed
  countdown beep before restarting the same asset from the beginning. Audio
  latency must not accumulate across the sequence or alter timer deadlines.
- Test lock-screen and background behavior on a real iPhone.
- Schedule platform notifications only if needed for long background intervals; do not assume JavaScript timers will run continuously in the background.
- On foreground/resume, reconcile state from timestamps before rendering or emitting new cues.
- Do not replay every missed countdown sound after a long suspension.
- An exploratory Expo Go run on an iPhone 16e (iOS 26.6.1) produced countdown haptics but no audible countdown cue. This is not yet a controlled cue-matrix result because silent mode, output route, and cue settings were not recorded. English and Spanish countdown/WORK/REST audio assets are expected from the product owner and must retain documented provenance.

Live Activities and HealthKit are separate milestones because they introduce native capabilities, entitlements, privacy text, and additional cloud builds.

## Persistence

Preset persistence uses AsyncStorage behind an injectable repository adapter. Schema version 1 stores validated user-owned presets and the last selected preset UUID in one JSON document. Corrupt or unsupported data fails explicitly rather than being silently reset. Workout history is not a product feature and must not introduce another persistence store; see [`docs/decisions/0001-async-storage-for-preset-state.md`](docs/decisions/0001-async-storage-for-preset-state.md).

The app supports English and Spanish through centralized, type-checked catalogs. A version-one AsyncStorage preference records an explicit language choice; first launch uses `expo-localization` device language for English or Spanish and otherwise falls back to English. Runtime catalog fallback is English, and user-authored preset names are never translated.

Active-session recovery uses a separate version-one AsyncStorage document containing the session UUID, UTC start timestamp, immutable configuration snapshot, running deadline or paused remaining milliseconds, progress, and emitted event keys. Only running and paused states are recoverable; see [`docs/decisions/0002-versioned-active-session-recovery.md`](docs/decisions/0002-versioned-active-session-recovery.md).

The built-in Classic preset has a stable UUID and is directly editable, including its name. An edited Classic configuration is stored as an override with that same identifier. Classic cannot be deleted, ensuring a preset is always available. User-created presets are editable and removable.

Persist:

- User preferences
- Saved presets
- Last selected preset
- Active-session recovery snapshot

Do not persist a running `setInterval` concept. Persist enough state to reconstruct the session from its phase, deadline, configuration snapshot, and progress indices.

Version stored data from the first implementation. Migrations must preserve
supported user preferences, presets, and active-session recovery state or
explicitly document why a destructive development-only reset is safe.

No cloud storage or personal account is required for the MVP. Health data must never be collected before the user explicitly enables the relevant integration.

## Testing strategy

### Domain tests required before UI polish

- Classic 20/10 × 8 flow completes correctly.
- Zero-second preparation starts work immediately.
- Zero-second rest skips directly to the next work phase.
- Multiple sets transition correctly.
- No unwanted rest follows the final work interval.
- Pause and resume preserve remaining time.
- Skip advances exactly one phase.
- Reset returns to a clean idle state.
- Large time jumps advance across multiple phases.
- Relaunch recovery derives the same state as uninterrupted execution.
- Completion is emitted once.
- Countdown events occur once for 3, 2, and 1 seconds.
- Invalid configuration is rejected.

Use a fake clock. Tests must not wait in real time.

### Component and integration tests

- Correct labels and controls for every timer state.
- Disabled and confirmation states.
- English and Spanish strings fit key layouts.
- Settings change subsequent workouts but not the active configuration snapshot.
- Persistence round trips and schema migration.

### Physical iPhone checks

- Screen lock and unlock
- Background and foreground
- Silent mode
- Bluetooth headphones
- Incoming audio interruption
- Rotation policy
- Low Power Mode
- Dynamic Type and VoiceOver
- Long session without visible drift
- Development, preview/TestFlight, and production builds

## Quality gates

Before merging a change:

- TypeScript passes with no errors.
- Linting and formatting pass.
- Domain unit tests pass.
- New behavior has tests at the lowest practical layer.
- No secrets, Apple credentials, certificates, or provisioning profiles are committed.
- Native dependency changes are verified in an EAS development build.
- Documentation is updated when a decision or invariant changes.

Before the first public release:

- Timer accuracy and lifecycle recovery pass physical-device testing.
- Audio and haptic behavior is documented and tested.
- Privacy manifest and App Store privacy answers are reviewed.
- All sound, icon, font, and image licenses are recorded.
- Crash reporting and analytics are either deliberately configured with disclosure or deliberately absent.
- TestFlight feedback has been incorporated.
- App Store screenshots, description, support URL, and privacy policy exist.

## Bootstrap plan

The bootstrap is complete (P-001). The steps below are kept as historical
context. Use `README.md` and `AGENTS.md` for current commands.

Prerequisites on Windows:

- Current Node.js LTS
- Git
- VS Code
- A physical iPhone for meaningful iOS testing
- Expo account
- Apple Developer Program membership before signed device builds

Suggested initialization:

```powershell
npx create-expo-app@latest .
npx expo install expo-dev-client expo-haptics expo-keep-awake
npx eas-cli@latest login
npx eas-cli@latest build:configure
```

Then:

```powershell
npm test
npx expo start
```

For a custom iOS development build:

```powershell
npx eas-cli@latest device:create
npx eas-cli@latest build --platform ios --profile development
```

Production/TestFlight pipeline:

```powershell
npx eas-cli@latest build --platform ios --profile production
npx eas-cli@latest submit --platform ios
```

Prefer `npx eas-cli@latest` over a global installation so developer machines do not silently use different global CLI versions. Commit the lockfile created by the selected package manager.

## Implementation order

1. Bootstrap Expo/TypeScript and establish formatting, linting, and tests.
2. Implement the pure configuration model, validation, timer state machine, and fake-clock tests.
3. Build the active timer screen with temporary cues.
4. Add lifecycle reconciliation and active-session recovery.
5. Add audio, haptics, and keep-awake behavior.
6. Add configuration editing and local presets.
7. Complete accessibility, localization, and visual polish.
8. Resolve recorded physical-iPhone findings.
9. Produce and test an EAS iOS development build on a physical iPhone.
10. Decide whether Live Activities and HealthKit belong before or after the first public release.

## Open decisions

Resolve these with explicit product decisions rather than silently guessing:

- App name and bundle identifier are settled as TimerGratis and `com.colles.timergratis`.
- Minimum supported iOS version
- Whether the first public release includes HealthKit
- Whether the first public release includes Live Activities
- Whether skip is always visible or placed in an overflow control
- Whether exercise names are part of the MVP
- Analytics and crash-reporting policy
- Privacy policy and support-site location
- Monetization provider, privacy/consent/data flows, purchase product/price, and implementation approval; the free-app/Remove Ads direction is settled.

## Working agreements for future agents

- Read this file before changing architecture or timer behavior.
- Distinguish observed reference-site behavior from product choices.
- Do not copy proprietary branding, assets, text, or audio from the reference site.
- Do not introduce a backend unless a requirement demands it.
- Do not encode phase state as multiple independent Boolean flags.
- Do not implement elapsed time by counting interval callbacks.
- Do not add native dependencies casually; each one increases EAS build and Windows debugging cost.
- Keep the timer engine deterministic and independently testable.
- Record expensive-to-reverse decisions under `docs/decisions/` once that directory exists.
- Update this file when constraints, scope, or settled decisions change.

