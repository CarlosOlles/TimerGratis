# TimerGratis

[![Quality Gate Status](https://sonarcloud.io/api/project_badges/measure?project=CarlosOlles_TimerGratis&metric=alert_status)](https://sonarcloud.io/summary/overall?id=CarlosOlles_TimerGratis&branch=master)

A free, iPhone-first Tabata and interval timer for the gym: readable at a
distance, with sound and haptic cues you cannot miss, and timing that does not
drift. Built with Expo, React Native, Expo Router, and strict TypeScript.

> **Status:** in development. Not yet on the App Store. Core features are
> implemented and covered by automated tests; physical-iPhone acceptance is
> still in progress (see [`backlog/index.md`](backlog/index.md)).

## Screenshots

<p align="center">
  <img src="docs/screenshots/home.webp" width="180" alt="Home screen ready to start the Classic Tabata workout" />
  <img src="docs/screenshots/prepare.webp" width="180" alt="Preparation phase with ten seconds remaining" />
  <img src="docs/screenshots/work.webp" width="180" alt="Work phase in green with round and set progress" />
  <img src="docs/screenshots/configure.webp" width="180" alt="Workout configuration form" />
  <img src="docs/screenshots/presets.webp" width="180" alt="Saved presets list with edit and delete actions" />
</p>

_Home, preparation, work, configuration, and presets, shown with the Spanish
interface on an iPhone._

## Features

- Configurable preparation, work, rest, rounds, sets, and rest between sets
- Full-screen phase colors (green work, red rest, orange final countdown) with
  text labels, so color is never the only signal
- Countdown beeps for the last three seconds, distinct work/rest/completion
  sounds, and haptics
- Saved, editable workout presets
- Recovers an active workout after the app is backgrounded or relaunched
- English and Spanish interface
- Keeps the screen awake during a workout
- No account, no backend, no analytics: all data stays on the device

## Installing on an iPhone

### Experimental free path (no developer account)

You only need a Windows PC or a Mac, a USB cable, and a free Apple Account.

1. Download **`timer-gratis-unsigned.ipa`** from the
   [latest release](https://github.com/CarlosOlles/TimerGratis/releases/latest).
2. Install [Sideloadly](https://sideloadly.io/). On Windows, also install the
   desktop (non-Microsoft Store) versions of iTunes and iCloud.
3. Connect the iPhone by USB, unlock it, and tap **Trust This Computer**.
4. Open Sideloadly, drag the IPA onto it, enter your Apple Account, and press
   **Start**. Leave the bundle ID, name, and icon unchanged.
5. On the iPhone, if asked, enable **Settings > Privacy & Security > Developer
   Mode**, restart, and trust the developer under **Settings > General > VPN &
   Device Management**.

A free Apple Account signature expires after **seven days**. Install the same
IPA again with the same Apple Account before then (or enable Sideloadly's
automatic refresh) to keep your presets. Uninstalling the app deletes its
data. Sideloadly is a third-party tool that handles your Apple Account
credentials; read its documentation before using it.

The [runbook](docs/ios-free-installation-runbook.md) covers checksum
verification, building the IPA yourself with the manual GitHub Actions
workflow, refresh, and troubleshooting.

### Supported path

EAS Build and TestFlight (requires an Apple Developer Program membership).

Never add Apple or Expo credentials to the repository or to GitHub Actions.

## Tech stack

| Area       | Choice                                                    |
| ---------- | --------------------------------------------------------- |
| Framework  | Expo SDK 58, React Native 0.88, React 19 (React Compiler) |
| Navigation | Expo Router with typed routes                             |
| Language   | TypeScript (strict)                                       |
| Storage    | AsyncStorage, versioned schemas                           |
| Cues       | `expo-audio`, `expo-haptics`, `expo-keep-awake`           |
| Tests      | Jest (`jest-expo`) and React Native Testing Library       |
| Quality    | ESLint, Prettier, SonarCloud                              |

## Getting started

**Prerequisites:** Node.js 22 LTS and npm. To try the app on a phone, install
[Expo Go](https://expo.dev/go) on the device.

```bash
npm install
npx expo start
```

Scan the QR code from the phone (same network). Press `w` to open the web
build. Windows cannot run the iOS Simulator, so iOS behavior is checked on a
physical iPhone.

> On Windows PowerShell with a restrictive execution policy, use `npm.cmd` and
> `npx.cmd` instead of `npm` and `npx`.

## Scripts

| Command                          | Purpose                               |
| -------------------------------- | ------------------------------------- |
| `npm start`                      | Start the Metro dev server            |
| `npm run web`                    | Open the web target                   |
| `npm test`                       | Run the Jest suite                    |
| `npm run typecheck`              | Strict TypeScript check               |
| `npm run lint`                   | ESLint (Expo config + Prettier rules) |
| `npm run format:check`           | Check formatting                      |
| `npm run format`                 | Format the repository                 |
| `npx expo-doctor`                | Check Expo config and dependencies    |
| `npx expo export --platform web` | Production web bundle in `dist/`      |
| `node scripts/sonar-issues.cjs`  | List open SonarCloud issues by file   |

`test`, `typecheck`, `lint`, and `format:check` must pass before a change is
merged.

## Project structure

```text
src/
  app/            Expo Router routes only (every file here becomes a route)
  domain/timer/   pure, deterministic timer engine, selectors, validation
  features/       timer, configuration, presets, and settings UI
  services/       persistence and audio/haptic cue adapters
  localization/   English and Spanish catalogs
  design/         shared design tokens
  __tests__/      screen-level tests
assets/           app icons and cue sounds, with provenance notes
docs/decisions/   architecture decision records
backlog/          delivery tickets and status index
scripts/          offline asset tooling and the SonarCloud helper
```

Native `ios/` and `android/` projects are generated (Continuous Native
Generation) and never committed. Native configuration lives in `app.json`.

## How the timer stays accurate

The timer engine in `src/domain/timer/` is plain TypeScript with no React,
Expo, storage, or clock dependencies. Each running phase stores an absolute
deadline, and remaining time is always computed from the current time rather
than by counting ticks. After a delay or app resume, the engine advances
through every phase that expired, so the display never drifts. See
[`memory.md`](memory.md) and [`docs/decisions/`](docs/decisions/) for the full
rules.

## Documentation

| File                                                       | Contents                                         |
| ---------------------------------------------------------- | ------------------------------------------------ |
| [`memory.md`](memory.md)                                   | Product context, architecture, and invariants    |
| [`backlog/index.md`](backlog/index.md)                     | Ticket status and dependencies                   |
| [`docs/decisions/`](docs/decisions/)                       | Architecture decision records                    |
| [`AGENTS.md`](AGENTS.md)                                   | Working rules for contributors and coding agents |
| [`assets/audio/README.md`](assets/audio/README.md)         | Sound provenance and processing                  |
| [`assets/images/APP-ICONS.md`](assets/images/APP-ICONS.md) | Icon provenance and preparation                  |

## Built with AI agents and skills

TimerGratis was built with coding agents (OpenAI Codex, then
[Claude Code](https://claude.com/claude-code)) working from the rules in
[`AGENTS.md`](AGENTS.md), which `CLAUDE.md` imports. Most of the agent skills
come from Addy Osmani's
[agent-skills](https://github.com/addyosmani/agent-skills) (MIT).

The repository records the use of these skills:

| Skill                                                                  | Source                                                                                                        | What it produced                                                                                  |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `reverse-engineer-anything`                                            | [REA](https://github.com/morluto/rea)                                                                         | Behavior analysis of the reference timer and the defects to avoid ([`memory.md`](memory.md))      |
| `spec-driven-development`                                              | [agent-skills](https://github.com/addyosmani/agent-skills)                                                    | [Capability map](CAPABILITY-MAP-audio-and-preset-polish.md) for cue and preset polish             |
| `planning-and-task-breakdown`                                          | [agent-skills](https://github.com/addyosmani/agent-skills)                                                    | [Implementation plan](tasks/plan.md) for the same initiative                                      |
| `backlog-orchestrator` with `backlog-worker` agents                    | Author's own                                                                                                  | Parallel delivery of backlog tickets ([report](docs/testing/backlog-orchestration-2026-11-03.md)) |
| `code-review-and-quality`                                              | [agent-skills](https://github.com/addyosmani/agent-skills)                                                    | Review of the workers' changes in that orchestration run                                          |
| `frontend-ui-engineering`, `ui-skills-root`                            | [agent-skills](https://github.com/addyosmani/agent-skills), [UI Skills](https://github.com/ibelick/ui-skills) | [UI audit and mockups](docs/design/p008-review.md)                                                |
| `imagegen`, `source-driven-development`, `git-workflow-and-versioning` | Codex built-in, [agent-skills](https://github.com/addyosmani/agent-skills)                                    | [App icon](assets/images/APP-ICONS.md) preparation and integration                                |

SonarCloud issues are listed with `scripts/sonar-issues.cjs` and can be fixed through
the same backlog workflow (`sonar-remediation` skill).

## License

Copyright 2026 Carlos Ollés. Licensed under the [Apache License 2.0](LICENSE).

You may use, modify, and redistribute this code, including commercially. Any
copy or derivative work must keep the copyright and license notices and include
the attribution in [`NOTICE`](NOTICE).
