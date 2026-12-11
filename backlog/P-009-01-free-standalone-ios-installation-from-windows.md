# P-009-01 — Implement Free Standalone iOS Installation and Deployment from Windows

**Status:** Blocked
**Parent:** [P-009](P-009-ios-delivery-pipeline.md)  
**Depends on:** P-001, P-004, P-005  

## Background and motivation

The app is developed on Windows and is intended to run as an independent,
personal-use app on a physical iPhone. The desired workflow must not require a
locally available Mac, Expo Go, Metro, an Internet connection during workouts,
a permanently connected Windows computer, or a paid Apple Developer Program
membership. The installed app must have its own home-screen icon and embed its
JavaScript bundle and assets so it launches normally while offline.

The current P-009 plan and `memory.md` assume EAS-signed builds, TestFlight, and
an active paid Apple Developer Program membership. This ticket investigates a
free personal-device alternative; it does not supersede that supported release
path unless the complete workflow is proven and the project decision is
updated explicitly.

The leading hypothesis is:

```text
Expo / React Native repository
  -> GitHub Actions macOS runner
  -> unsigned release IPA
  -> Sideloadly on Windows signs with a free Apple Account
  -> personal iPhone
  -> periodic local-network re-signing before the seven-day expiry
```

This is a feasibility hypothesis, not an accepted architecture. The complete
chain must be tested with this repository and the target iPhone before it is
described as working.

## Objectives

- Establish whether a reproducible, no-cost personal iOS installation path is
  technically and operationally viable for this Expo SDK 58 project.
- Produce a standalone release IPA on a GitHub-hosted macOS runner without
  committing generated `ios/` sources, credentials, or signing material.
- Install and renew the app from Windows with a free Apple Account while
  documenting Apple's limits and the user's recurring maintenance burden.
- Verify offline operation, persisted data, timer reconciliation, cues, and
  screen-lock/lifecycle behavior on the physical iPhone.
- Retain the paid EAS/TestFlight path as the fallback when the free workflow is
  unreliable, insecure, incompatible with required capabilities, or too
  burdensome.

## Current project facts

Record and re-check these observations when implementation begins:

- `package.json` currently uses Expo `~58.0.20`, React Native `0.88.0`, React
  `19.3.0`, Expo Router `~58.0.27`, and `expo-audio` `~58.0.10`.
- Expo SDK 58 targets iOS 16.4+ and requires an Xcode 26.4+ toolchain according
  to the versioned SDK reference. The selected GitHub runner image must contain
  a compatible Xcode version; do not rely on `macos-latest` remaining stable.
- `app.json` uses CNG and does not currently declare `ios.bundleIdentifier`.
- The project has no committed `.github/workflows` build workflow and
  intentionally ignores generated `ios/` and `android/` projects.
- The app already derives timer progress from absolute `phaseEndsAtMs`
  deadlines, persists versioned recovery state, and reconciles on foreground.
  Device behavior is not proven until P-004's physical-iPhone checkpoint passes.
- `expo-audio` is installed, but `enableBackgroundPlayback` is explicitly
  `false`. Current cues are short foreground sound effects. Enabling iOS audio
  background mode is a separate product/technical decision and must not be
  treated as a guarantee that JavaScript timers will continue executing.
- The app name is TimerGratis and its iOS bundle identifier is
  `com.colles.timergratis`. The icon configuration exists, but the final icon
  and minimum supported iOS version remain P-009 decisions.

## Functional and technical requirements

### Standalone build

- Produce a Release configuration whose JavaScript bundle and local assets are
  embedded in the application; launching must not attempt to connect to Metro.
- Generate native sources only as disposable CI output through Expo CNG. Never
  commit or hand-edit `ios/` or `android/`.
- Pin or deliberately select Node, npm, Ruby/CocoaPods where needed, the macOS
  runner image, Xcode, and workflow action versions sufficiently for a
  reproducible build.
- Add the minimum Expo configuration required for the iOS bundle identifier,
  icon, app name, native modules, and any approved capabilities.
- Prove that all current native modules and config plugins survive `expo
  prebuild` and unsigned Release compilation under Expo SDK 58.
- Upload only the intended IPA and useful non-secret diagnostics. Define short
  artifact retention and prevent source, credentials, provisioning profiles,
  or Apple session data from entering artifacts or logs.

### Installation from Windows

- Document the supported Sideloadly Windows version and its prerequisites,
  including the vendor-documented non-Microsoft-Store iTunes/iCloud requirement,
  USB pairing, device trust, Developer Mode if iOS requests it, and local Wi-Fi
  discovery requirements.
- Sign and install the unsigned IPA with a free Apple Account on the target
  device. Prefer an app-specific password or other vendor-supported credential
  flow when available; never place Apple credentials in GitHub Actions or the
  repository.
- Record the actual bundle identifier and entitlement/profile transformations
  performed by Sideloadly and verify that no required capability is stripped or
  invalidated.
- Verify a distinct home-screen icon, cold launch, relaunch, and operation while
  Windows is off and the iPhone is offline.

### Seven-day provisioning renewal

- Treat Apple's free Personal Team limits as hard constraints: provisioning
  profiles expire after seven days, with documented limits on App IDs, devices,
  and simultaneously installed apps.
- Configure Sideloadly's automatic refresh daemon and Wi-Fi sideloading only
  after the first trusted USB installation. Record whether Windows must be
  logged in, awake, and running the daemon; whether iTunes Wi-Fi sync/Bonjour
  is required; whether both devices must share the same network; and what
  happens after a missed refresh window.
- Demonstrate that the same IPA can be re-signed and refreshed without a new CI
  build when application code and native configuration are unchanged.
- Verify with before/after evidence whether AsyncStorage presets, preferences,
  and active-session recovery state survive refresh.
  Data preservation is not accepted from vendor claims or assumptions alone.
- Document a manual USB refresh and recovery procedure when automatic refresh
  fails. The workflow is not “automatic” unless it is observed across at least
  two renewal cycles.

### Offline timer, lifecycle, and cues

- Run a complete workout in airplane mode after a cold launch with Metro and
  the Windows computer unavailable.
- Verify deadline-based timing and restoration across foreground/background,
  lock/unlock, brief and multi-phase suspension, process termination/relaunch,
  an exact phase deadline, and a large elapsed-time jump. Do not add a
  tick-counting timer or assume `setInterval` continues in the background.
- Reconcile from persisted timestamps before rendering resumed state or
  emitting cues, and do not replay all missed countdown cues after suspension.
- Validate preparation, countdown, work/rest transition, completion, and
  interruption behavior with the screen awake, locked, and after foregrounding;
  include silent mode, media volume, wired/Bluetooth route changes, phone/audio
  interruptions, and Low Power Mode where applicable.
- Investigate `expo-audio` background playback against the SDK 58 documentation
  and Apple's background-mode rules. Enabling `UIBackgroundModes=audio` is
  acceptable only if the app genuinely provides continuous audible content and
  the behavior is appropriate for the product; it must not be used merely to
  keep JavaScript alive. Short transition sounds while suspended may require a
  different supported design, such as appropriately scheduled local
  notifications, and must be separately approved and tested.
- Record iOS limitations honestly. Timer state accuracy after resume is
  mandatory; uninterrupted, exactly timed alerts while the app is suspended
  are a feasibility result, not an assumption.

## Proposed architecture and build workflow

1. Trigger a manually dispatched workflow for an explicit commit SHA.
2. Check out this repository with the default least-privilege `GITHUB_TOKEN`;
   do not introduce a cross-repository token unless a separate builder
   repository is justified.
3. Restore only reviewed dependency caches, run `npm ci`, validate Expo
   dependencies, and generate a clean disposable iOS project with Expo CNG.
4. Select an SDK-58-compatible Xcode toolchain, install Pods from the generated
   lock state, and compile the Release archive with code signing disabled.
5. Confirm the Release product contains the embedded JS bundle and required
   assets, package the `.app` payload as an unsigned IPA, and upload it with
   hashes, source commit, toolchain versions, and bounded retention.
6. Download the artifact to Windows, verify its hash, and use Sideloadly to
   apply free-account signing and install it on the paired iPhone.
7. Enable and observe local-network refresh, while retaining documented manual
   refresh steps and the paid EAS/TestFlight fallback.

The community [adro0303/ipa-builder](https://github.com/adro0303/ipa-builder)
may be used as a readable reference, not copied or trusted wholesale. At the
2026-10-28 review it was MIT-licensed but small (four commits, seven stars, and
no releases shown). Its workflow uses cross-repository checkout, `expo
prebuild`, CocoaPods, unsigned `xcodebuild`, and artifact upload. Review every
action SHA/version, shell command, permission, token scope, Xcode assumption,
and packaging step, then adapt only the minimum necessary logic into this
repository if the approach proves compatible.

## Research and feasibility validation

Before implementation, produce a dated feasibility note that distinguishes
officially documented facts, third-party vendor claims, and device observations.
It must answer:

- Does the reference workflow build this exact Expo SDK 58 dependency graph on
  a runner with Xcode 26.4+ without patching generated native projects?
- Does the unsigned Release IPA include a production JS bundle and all local
  audio/image/font assets, and can Sideloadly successfully re-sign every
  executable/framework in it?
- Which current app entitlements and native modules work under a free Personal
  Team profile? Which future capabilities (for example HealthKit, Live
  Activities, push notifications, or associated domains) would invalidate the
  approach?
- Does the repository's public/private visibility make standard macOS runners
  free, and if private, how many metered minutes does one clean build consume?
  GitHub currently documents free standard runners for public repositories and
  a monthly quota for private GitHub Free accounts; record the account-specific
  quota and current macOS billing multiplier/rate rather than copying the
  community project's claim.
- What code and secrets are exposed to third-party actions and build scripts?
  Can all actions be pinned to immutable commit SHAs and permissions reduced to
  `contents: read` plus artifact upload?
- Does Sideloadly accept the generated IPA on the current Windows/iOS versions,
  and what Apple Account data does it handle or transmit? Review its privacy and
  security model before entering credentials.
- Under precisely what daemon, network, power, login, pairing, and device state
  does automatic refresh occur? Does it preserve the app's data container?
- What timer and cue behavior is actually achievable while foregrounded,
  backgrounded, locked, suspended, terminated, interrupted, and offline?

## Implementation plan

### Phase 1 — Research and feasibility

- Audit the reference builder, current official Expo/Apple/GitHub guidance, and
  Sideloadly's documentation and privacy model.
- Select a pinned compatible macOS/Xcode environment and create a throwaway
  proof build from an explicit repository commit without changing production
  behavior.
- Stop and document the fallback if unsigned compilation or free-account
  re-signing is incompatible with Expo SDK 58 or required app capabilities.

### Phase 2 — iOS build automation

- Add the approved bundle identifier/configuration and an in-repository,
  least-privilege manual GitHub Actions workflow.
- Produce, inspect, hash, and download a standalone unsigned Release IPA.
- Add contributor documentation for triggering, diagnosing, and securely
  handling artifacts; do not commit generated native projects.

### Phase 3 — Device installation

- Prepare Windows and pair/trust the target iPhone.
- Sign and install the IPA with Sideloadly and a free Apple Account.
- Verify independent launch, icon, offline assets, entitlement compatibility,
  and initial data persistence on the physical device.

### Phase 4 — Signature renewal

- Configure Wi-Fi discovery and Sideloadly automatic refresh.
- Observe at least two renewal cycles, including one automatic and one manual
  recovery path, without rebuilding the IPA.
- Capture before/after application-data evidence and document all required
  Windows/iPhone/network conditions.

### Phase 5 — Offline and background validation

- Execute the physical-device lifecycle, cue, accessibility, Low Power Mode,
  and long-session drift matrix already required by P-009.
- Record supported behavior and iOS-imposed limitations, then create narrowly
  scoped follow-up tickets for any approved audio, notification, lifecycle, or
  configuration change.
- Update `memory.md`, P-009, and any expensive-to-reverse ADR only after the
  evidence supports a decision between this workflow and the paid fallback.

## Alternatives considered

- **Expo Go:** free and convenient for Windows-based development, but it is not
  this app's standalone binary, relies on Expo Go's bundled native modules, and
  commonly uses a development server. Retain it for development, not personal
  standalone installation.
- **Progressive Web App:** can be home-screen installed and cached for offline
  use without Apple membership, but iOS background execution, screen-lock
  behavior, and reliable native audio/cue behavior make it a weaker fit for the
  workout-timer requirements.
- **Paid Apple Developer Program with EAS/TestFlight:** the supported release
  path, broader entitlement path, and simpler long-lived distribution model,
  but it introduces the annual fee this personal-use workflow is intended to
  avoid. It remains the fallback and is still required for a normal public App
  Store release.

## Technical risks and limitations

- Apple's seven-day Personal Team provisioning period is unavoidable; expiry
  makes the app unavailable until it is refreshed/reinstalled.
- Free accounts have App ID, device, app-count, and entitlement limitations.
  Apple's official wording says an expired free profile requires rebuilding and
  reinstalling; Sideloadly's ability to refresh the same IPA must be proven as a
  third-party workflow rather than presented as Apple-supported distribution.
- Sideloadly is third-party software that handles Apple credentials and signing.
  Its auto-refresh and data-preservation claims require security review and
  empirical validation.
- GitHub runner images, Xcode versions, CocoaPods resolution, action versions,
  and Expo prebuild output can change. Pinning reduces but does not eliminate
  maintenance.
- A private repository consumes metered macOS runner minutes and artifact
  storage; a public repository exposes source. Neither trade-off may be assumed.
- Unsigned archives, nested frameworks, entitlements, extensions, or future
  native capabilities may not survive Sideloadly re-signing.
- iOS normally suspends background apps. Absolute deadlines preserve elapsed
  time accuracy after resume but do not guarantee that JavaScript or short audio
  cues execute while suspended or the screen is locked.
- Declaring background audio solely to keep the app alive may be technically
  unreliable and inconsistent with Apple's intended use of the capability.
- App data may be lost if a refresh changes the effective application
  identifier, removes the app, or replaces its container. Backup/recovery and
  data preservation must be observed, not inferred.
- This personal sideloading workflow is not an App Store distribution solution
  and may stop working after changes to Apple, GitHub, Expo, Xcode, Windows, or
  Sideloadly.

## Acceptance criteria

- [ ] A dated feasibility note records tool versions, source links, verified
      observations, assumptions, and a go/no-go recommendation.
- [x] An IPA is generated from an explicit repository commit on a GitHub-hosted
      macOS runner without a locally available Mac or committed native projects.
- [x] The reproducible workflow uses an SDK-58-compatible Xcode version, pinned
      actions, least-privilege permissions, `npm ci`, and secret-safe logs and
      artifacts.
- [ ] The IPA contains the Release JS bundle and all required local assets and
      launches without Expo Go, Metro, or another development server.
- [ ] Sideloadly on Windows signs and installs the IPA on the personal iPhone
      using a free Apple Account and no paid Apple Developer membership.
- [ ] The installed app has its configured home-screen name and icon and
      cold-launches while the iPhone is offline and the Windows computer is off.
- [ ] A complete workout succeeds without Internet access, with no remote asset
      or service dependency.
- [ ] Timer accuracy and state restoration are recorded across foreground,
      background, lock/unlock, suspension, process relaunch, exact deadlines,
      and multi-phase elapsed-time jumps.
- [ ] Audio transitions, interruptions, routes, silent mode, Low Power Mode, and
      screen-lock behavior are tested on the target iPhone; unsupported behavior
      is documented without claiming background JavaScript guarantees.
- [ ] The same unchanged IPA is renewed without another GitHub build.
- [ ] Sideloadly automatic refresh is observed successfully across at least two
      renewal cycles, or its exact limitations and required manual refresh steps
      are documented and accepted.
- [ ] Presets, language/settings, and recovery state survive a signature
      refresh, with before/after evidence.
- [ ] Installation, renewal, expiry recovery, build failure, signing failure,
      device-trust, Developer Mode, and Wi-Fi discovery troubleshooting are
      documented for Windows.
- [ ] GitHub Actions usage, artifact retention, third-party action supply-chain
      exposure, Sideloadly credential handling, and Apple Account security are
      reviewed and accepted.
- [ ] `npm.cmd test`, `npm.cmd run typecheck`, `npm.cmd run lint`,
      `npm.cmd run format:check`, `npx.cmd expo-doctor`, and an appropriate
      production bundle/export check pass for the implementation change.
- [ ] The physical-iPhone verification record includes device/iOS versions,
      build commit/hash, pass/fail evidence, owners for failures, and the final
      decision between the free workflow and the paid P-009 fallback.

## Verification and deliverables

- Dated feasibility and security note with a source/claim/evidence table.
- Version-controlled workflow and Expo configuration only after Phase 1 passes.
- Unsigned IPA hash, CI run reference, toolchain inventory, and artifact
  inspection record; do not commit the IPA itself.
- Windows installation, automatic/manual renewal, and troubleshooting runbook.
- Physical-iPhone offline/lifecycle/audio test matrix and data-preservation
  evidence.
- Follow-up tickets for any newly approved background audio, notification,
  entitlement, persistence, or architecture work.

## Implementation record

On 2026-10-28, the repository-side portion entered device validation:

- `.github/workflows/build-unsigned-ios.yml` implements a least-privilege,
  manually dispatched unsigned Release build for an explicit commit SHA. It
  pins Node 22.23.2, Xcode 26.4.1, CocoaPods 1.17.0, and GitHub actions by full
  commit SHA; validates the embedded bundle and audio assets; and retains only
  the IPA, checksum, and non-secret metadata for three days.
- `app.json` records TimerGratis and the settled `com.colles.timergratis`
  identifier; the workflow verifies and uses that identifier.
- `docs/ios-free-installation-feasibility.md` records the dated source,
  security, and conditional go/no-go assessment.
- `docs/ios-free-installation-runbook.md` covers build, installation, refresh,
  expiry recovery, and troubleshooting from Windows.
- `docs/testing/p009-free-ios-device-matrix.md` is the evidence record for the
  GitHub build, Sideloadly signing, offline operation, lifecycle/cues, and two
  renewal cycles.

The first GitHub-hosted build passed on 2026-10-28 in [Actions run
40669705829](https://github.com/CarlosOlles/TimerGratis/actions/runs/40669705829),
as confirmed by the product owner. This proves the repository-side workflow can
generate and inspect its unsigned Release IPA on the selected runner. The
downloaded artifact for commit
`a491951abb26fba2250c092f2f2f24975c7ad6ff` was independently inspected on
Windows: its computed SHA-256
`3b06afc801c6d90d07df72d489d864dfed952d91820457038a3260cb3e9144d9`
matches the supplied checksum, its metadata matches the pinned toolchain, and
it contains the production JavaScript bundle and four expected audio assets
without a development launcher, code signature, or provisioning profile.
Account-specific Actions usage remains unrecorded. No Sideloadly signing,
installation, refresh, data-preservation, or physical-iPhone result is claimed.
The ticket is blocked until those external acceptance criteria are observed.

2026-11-03 orchestration review: repository build automation, artifact
inspection, feasibility note, runbook, and matrix already exist. Remaining
work requires the account-specific billing record, Windows/Sideloadly signing
and installation, physical-iPhone offline/lifecycle/cue results, and observed
renewal/data-preservation evidence across the specified cycles. An old
successful IPA does not verify later code or icon changes; build a new explicit
source commit before testing those changes. No additional build or device
result is claimed.

2026-12-11: SQ-002 changed the workflow install step to
`npm ci --ignore-scripts`, so dependency lifecycle scripts no longer run in CI.
The next step, `npx expo install --check`, was failing on `master` because
newer SDK 58 patch releases were available. The same day, `expo install --fix`
aligned them (`expo` ~58.1.2, `react-native` 0.88.2, and 18 others), and the
check passes again. This changes native modules, so no earlier IPA verifies it;
the next `workflow_dispatch` build and physical-iPhone pass must use a commit
that includes the alignment.

## References and relevant documentation

- [Expo SDK 58 reference](https://docs.expo.dev/versions/v58.0.0/)
- [Expo local app compilation and Release configuration](https://docs.expo.dev/guides/local-app-development/)
- [Expo development builds FAQ: production apps embed the JS bundle](https://docs.expo.dev/develop/development-builds/faq/)
- [Expo SDK 58 `expo-audio` background playback](https://docs.expo.dev/versions/v58.0.0/sdk/audio/#playing-audio-in-the-background)
- [Expo Continuous Native Generation](https://docs.expo.dev/workflow/continuous-native-generation/)
- [Apple: free Personal Team limits and seven-day profiles](https://developer.apple.com/help/account/basics/about-your-developer-account)
- [Apple: configuring background execution modes](https://developer.apple.com/documentation/xcode/configuring-background-execution-modes)
- [GitHub Actions billing and included usage](https://docs.github.com/en/billing/concepts/product-billing/github-actions)
- [GitHub-hosted runner images](https://docs.github.com/en/actions/reference/runners/github-hosted-runners)
- [Sideloadly features, prerequisites, and FAQ](https://sideloadly.io/)
- [Community reference: `adro0303/ipa-builder`](https://github.com/adro0303/ipa-builder)

**Estimated scope:** Large (cross-service build/signing workflow plus repeated
physical-device validation; split approved implementation fixes into small
follow-up tickets rather than expanding this ticket further)
