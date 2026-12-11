# AGENTS.md

This is the operating guide for people and coding agents working in this repository. It applies repository-wide unless a more specific `AGENTS.md` exists below the file being changed.

## Project at a glance

Tabata Gym Timer is an iPhone-first interval timer built with Expo SDK 58, React Native 0.88, React 19, Expo Router, and strict TypeScript. Development happens on Windows; iOS builds run through EAS and device-specific behavior is validated on a physical iPhone. Keep the app cross-platform unless a ticket explicitly requires platform-specific behavior.

Current implementation state:

- `src/app/` contains the Router layout and the home (timer), configure, and presets routes.
- `src/domain/timer/` contains the implemented deterministic timer state machine.
- `src/features/` and `src/services/` implement the timer UI, preset editing, language settings, AsyncStorage persistence, active-session recovery, and audio/haptic cues.
- `backlog/` defines delivery order, acceptance criteria, and unresolved decisions; `backlog/index.md` records which tickets are blocked on device, approval, or licensing gates.
- `memory.md` is the durable source for product constraints, architecture, domain rules, and testing expectations.

Before starting a change, read `memory.md`, `backlog/index.md`, and the relevant backlog ticket. Do not silently resolve an item those documents identify as an open product decision.

## Source-of-truth order

When documentation conflicts, use this order and call out the conflict:

1. The user's current request and explicit decisions.
2. This `AGENTS.md` for repository working rules.
3. Accepted decisions in `docs/decisions/`.
4. Settled decisions and invariants in `memory.md`.
5. The relevant backlog ticket and `backlog/index.md`.
6. Existing implementation and tests.
7. `README.md` for contributor-facing setup instructions.

Code and tests show current behavior but do not automatically override a documented product invariant.

## Expo documentation protocol

Expo changes across SDK releases. Do not rely on remembered Expo, EAS, Expo Router, or React Native APIs.

Before writing code that touches one of those APIs:

1. Read the installed `expo` major in `package.json` (currently SDK 58).
2. Open the matching reference root: <https://docs.expo.dev/versions/v58.0.0/>.
3. Open <https://docs.expo.dev/llms.txt>, then follow its link to the specific guide or API page needed for the change.
4. Prefer the SDK 58 page when a versioned API reference exists. Use unversioned guides only for workflows that are not SDK-specific.
5. Record important compatibility constraints in the relevant code, ticket, or decision record.

Do not use removed concepts such as `expo eject`, the global `expo-cli`, or the old “managed versus bare” workflow distinction. This project uses Continuous Native Generation (CNG) and local Expo CLI commands.

## Package manager and commands

This repository has `package-lock.json` and no `bun.lock`, so npm is the package manager. On Windows PowerShell, use the `.cmd` launchers to avoid execution-policy failures.

```powershell
npm.cmd install                         # install the locked dependency graph
npx.cmd expo start                     # start Metro
npm.cmd run android                    # open the Android target
npm.cmd run ios                        # no iOS Simulator is available on Windows
npm.cmd run web                        # open the web target
npm.cmd test                           # run Jest serially
npm.cmd run typecheck                  # strict TypeScript check
npm.cmd run lint                       # Expo ESLint flat config + Prettier rules
npm.cmd run format:check               # check formatting without modifying files
npm.cmd run format                     # format the repository intentionally
npx.cmd expo-doctor                    # diagnose Expo config and dependency compatibility
npx.cmd expo export --platform web     # production-style web export to ignored dist/
```

If a Bun lockfile is introduced deliberately, replace `npx` examples with `bunx` and update this file and `README.md` in the same change.

## Dependencies

- Install Expo and React Native packages with `npx.cmd expo install <package>`; do not use `npm install` for SDK-coupled packages.
- Use `npx.cmd expo install --fix` to align incompatible package versions after reviewing the proposed changes.
- Prefer Expo-supported modules and verify support in the SDK 58 documentation before adding a third-party package.
- Explain why a dependency is needed and check bundle, maintenance, platform, privacy, permission, and licensing impact.
- Do not add a backend, account system, cloud sync, analytics, crash reporting, HealthKit, or Live Activities without an approved requirement.
- A package with native code requires a development build and physical-device validation; Expo Go is insufficient unless that module is bundled into Expo Go.

## Native projects, configuration, and EAS

`ios/` and `android/` are intentionally absent and ignored. They are generated native projects:

- Never create, commit, or hand-edit them.
- Express native configuration through `app.json`/`app.config.*` and config plugins.
- Use `npx.cmd expo prebuild` only when a task explicitly needs a disposable local native project.
- Use EAS for cloud builds, signing, submission, and over-the-air updates.
- Run EAS as `npx.cmd eas-cli@latest <command>`; do not rely on a global `eas` binary.
- Never commit Expo tokens, Apple credentials, certificates, provisioning profiles, keystores, `.env*.local`, or other secrets.

Adding native behavior must include the relevant config/plugin change, development-build instructions, and a physical-device verification plan.

## Repository structure and boundaries

```text
src/
  app/                  Expo Router routes and navigator layouts only
  components/           reusable presentation components
  domain/timer/         pure timer model, validation, selectors, and engine
  features/             feature-specific UI and orchestration (add as needed)
  services/             platform adapters for persistence, cues, lifecycle, etc. (add as needed)
  design/               shared tokens/theme primitives (add as needed)
  localization/         translation resources and helpers (add as needed)
assets/                 committed images and later licensed audio/font assets
backlog/                outcome tickets and dependency/status index
docs/decisions/         architecture decision records (ADR-001 to ADR-004)
```

Screen-level component tests live in `src/__tests__/`; other tests sit beside the module they cover.

Every file in `src/app/` becomes part of the route graph. Keep components, hooks, tests, domain code, services, and utilities outside it. Use the `@/` alias for modules below `src/` and `@/assets/` for assets.

Use Expo Router for navigation. Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`; define navigators in `_layout.tsx`; keep route params typed and serializable. The project enables typed routes in `app.json`.

## Timer-domain contract

The timer engine is pure, deterministic domain logic. Code in `src/domain/timer/` must not import React, React Native, Expo, navigation, storage, audio, haptics, or wall-clock implementations.

Preserve these invariants:

- Durations are whole seconds; active calculations use milliseconds.
- Persisted identifiers are UUID strings and persisted timestamps are ISO-8601 UTC strings.
- State and phase variants are discriminated unions, not sets of Boolean flags.
- Running phases store an absolute `phaseEndsAtMs`; remaining time is derived from `phaseEndsAtMs - nowMs`.
- UI interval callbacks only trigger refreshes. Never calculate elapsed time by counting ticks.
- Reconciliation advances through every expired phase after a delay or app resume.
- Pause captures exact remaining milliseconds; resume creates a new absolute deadline.
- The active configuration is an immutable snapshot.
- Domain transitions emit events; platform services consume them. Cue failures must never alter timer state.
- Event delivery and completion persistence must be idempotent.
- Skip advances exactly one phase. Reset and abandon are distinct operations.
- No normal rest follows the final work round of a set. A non-final set transitions to its optional between-set rest; the final set completes immediately.
- Zero-duration preparation, rest, and between-set phases are valid and must reconcile immediately.

Keep the validation limits in `src/domain/timer/validation.ts`, `memory.md`, and their tests consistent.

## React Native and UI conventions

- Design mobile-first and iPhone-first, but preserve Android and web compatibility where practical.
- Use React function components and TypeScript. Avoid `any`; model states and props explicitly.
- Keep render work small, avoid unnecessary state duplication, and derive display data from domain selectors.
- Respect safe areas. The active timer screen must not require scrolling.
- Prioritize remaining time, phase, round/set progress, primary control, then secondary controls.
- Controls must be large enough for low-precision gym use and have explicit accessibility labels/roles where visible text is insufficient.
- Never use color as the only state indicator. Support Dynamic Type, screen readers, reduced motion, and system light/dark appearance.
- Use `StyleSheet.create` and shared tokens when styles repeat. Do not introduce a styling dependency without an architectural reason.
- Keep English and Spanish layout expansion in mind even before localization is implemented.
- Protect destructive reset or abandonment when progress exists.

The React Compiler experiment is enabled. Keep components and hooks pure, obey the Rules of Hooks, and do not add manual memoization unless measurement demonstrates a need.

## Persistence, lifecycle, and cues

These capabilities are implemented (see ADR-001, ADR-002, and ADR-004 in `docs/decisions/`), but their physical-iPhone acceptance is still pending. When changing them:

- Version stored data from the first schema and test migrations.
- Persist reconstructable state (phase, deadline, progress, and configuration snapshot), never an interval callback.
- Reconcile from timestamps before rendering resumed state or emitting new cues.
- Do not replay every missed countdown cue after a long suspension.
- Sound and haptic cues are mandatory, not user settings (see `memory.md`). Keep their services independent so a failure in one never suppresses the other or alters timer state. Preload short, original or properly licensed sounds.
- Silent-mode, output-route, music-mixing, and interruption behavior is settled in ADR-004. Change it only through a new decision record.
- Do not assume JavaScript timers continue in the background. Validate lock-screen and lifecycle behavior on a physical iPhone.

## Testing strategy

Add tests at the lowest practical layer for every behavior change.

- Domain tests live beside domain code as `*.test.ts` and use explicit timestamps or a fake clock. They must never wait in real time.
- Component/integration tests use React Native Testing Library and assert user-visible behavior and accessibility semantics, not implementation details.
- Keep non-route tests outside `src/app/`; the Router treats files there as routes.
- Cover exact deadlines, zero-duration phases, large time jumps, pause/resume precision, duplicate-event prevention, and invalid boundaries for timer changes.
- For UI changes, cover each affected timer state, control availability, confirmation flows, and configuration snapshot behavior.
- Update tests when behavior intentionally changes; do not weaken assertions merely to make a failure pass.

Manual verification is required when automation cannot cover the risk. Native, lifecycle, and cue changes require a real-iPhone checklist covering background/foreground, lock/unlock, silent mode, audio interruption, Bluetooth, Low Power Mode, Dynamic Type, VoiceOver, and a long session without visible drift, as applicable.

## Change procedure

1. Inspect `git status` and preserve unrelated user changes. Never discard or rewrite them.
2. Read the relevant product context and ticket; identify open decisions before implementation.
3. For Expo/React Native work, follow the documentation protocol above.
4. Make the smallest coherent change. Keep domain, UI, and platform adapters separated.
5. Add or update tests with the behavior.
6. Run focused tests while iterating, then the required quality gates.
7. Review the diff for generated files, secrets, unrelated formatting, and stale documentation.
8. Update `memory.md`, backlog files, README, or a decision record when their facts or decisions changed.

Do not refactor unrelated code as part of a feature or fix. Do not use destructive Git commands against work you did not create.

## Required quality gates

Before declaring a code task complete, run:

```powershell
npm.cmd test
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run format:check
```

Also run `npx.cmd expo-doctor` after dependency, Expo config, native module, or SDK changes. Run `npx.cmd expo export --platform web` after routing, bundling, or web-affecting configuration changes. If a command cannot run, report exactly which command was skipped or failed and why.

A documentation-only change does not require the Jest suite, but it still requires a diff review, formatting check where applicable, and verification of every documented command and path against the repository.

## Documentation and backlog procedure

- `memory.md` holds durable product context, architectural boundaries, invariants, and settled decisions; keep it concise and current.
- `backlog/index.md` is the status/dependency index. Update it whenever a ticket is added, removed, renamed, or changes status.
- Parent tickets remain outcome-oriented. Child tickets must link to one parent and state dependencies, acceptance criteria, and verification.
- Mark a parent `Done` only when all acceptance criteria and child work are complete.
- Create an ADR under `docs/decisions/` for decisions expensive to reverse, such as persistence technology, schema strategy, native integration architecture, or analytics policy. Do not delete superseded ADRs; supersede them explicitly.
- Document why a decision exists, not what obvious code already does.
- Update `README.md` when install, run, build, or contributor workflows change.
- Distinguish observed behavior of any reference app from this product's choices. Never copy proprietary branding, assets, text, or audio.

## Security, privacy, and licensing

- Never log, commit, or expose credentials, signing material, personal data, or health data.
- Request the minimum platform permissions and add user-facing permission text only for approved features.
- Treat analytics, crash reports, health integrations, and cloud storage as privacy-impacting product decisions.
- Record licenses for every shipped sound, icon, font, and image. Use original or properly licensed assets.
- Validate and version all data crossing persistence or external-service boundaries.

## Definition of done

A change is complete only when:

- The requested behavior and relevant acceptance criteria are satisfied.
- Architecture and timer invariants remain intact.
- Tests cover the change and required automated gates pass.
- Required device/manual checks are completed or explicitly handed off.
- Expo/native compatibility was verified against the correct documentation.
- No secrets, generated native projects, build output, or unrelated edits entered the diff.
- Relevant documentation, backlog status, and decision records are current.
- The handoff states what changed, what was verified, and any remaining risk or follow-up.

## Agent configuration

This file holds the repository rules for every coding agent. Agent-specific configuration lives beside it and must stay equivalent:

| Purpose              | Claude Code                        | Codex                               |
| -------------------- | ---------------------------------- | ----------------------------------- |
| Entry point          | `CLAUDE.md` (imports this file)    | this file                           |
| Single-ticket worker | `.claude/agents/backlog-worker.md` | `.codex/agents/backlog-worker.toml` |
| Project skills       | `.claude/skills/`                  | `.agents/skills/`                   |
| Settings             | `.claude/settings.json`            | `.codex/config.toml`                |

The backlog orchestrator runs at most three workers at once. Change a skill or agent's behavior in both sets in the same change.

## Official references

- Expo SDK 58: <https://docs.expo.dev/versions/v58.0.0/>
- Expo documentation index for agents: <https://docs.expo.dev/llms.txt>
- Expo Router: <https://docs.expo.dev/router/introduction/>
- Continuous Native Generation: <https://docs.expo.dev/workflow/continuous-native-generation/>
- Unit testing with Jest: <https://docs.expo.dev/develop/unit-testing/>
- ESLint and Prettier: <https://docs.expo.dev/guides/using-eslint/>
- EAS: <https://docs.expo.dev/eas/>
