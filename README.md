# TimerGratis

An iPhone-first interval timer built with Expo, React Native, Expo Router, and strict TypeScript. Development is supported on Windows; iOS builds are produced with EAS and exercised on a physical iPhone.

## Prerequisites

- Current Node.js LTS
- npm (installed with Node.js)
- Expo Go for the initial JavaScript-only shell, or an Expo development build after native modules are added
- An Expo account and Apple Developer Program membership before signed iOS builds

PowerShell may block the `npm.ps1` shim under a restrictive execution policy. The commands below use the equivalent Windows `.cmd` launchers and do not require changing that policy.

## Install and run

```powershell
npm.cmd install
npx.cmd expo start
```

Scan the QR code with a supported development client on the same network. Windows cannot run the iOS Simulator; use a physical iPhone for iOS behavior.

## Quality commands

```powershell
npm.cmd test
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run format:check
npx.cmd expo-doctor
```

Create a local production-style web bundle with `npx.cmd expo export --platform web`. The generated `dist/` directory is ignored by Git.

## Experimental free personal iOS installation

P-009-01 includes a manually dispatched GitHub Actions proof workflow that
builds an unsigned standalone iOS IPA for later signing on Windows. This is an
experimental personal-device path with seven-day free-profile expiry, not the
supported App Store pipeline. Follow
[`docs/ios-free-installation-runbook.md`](docs/ios-free-installation-runbook.md)
and record results in
[`docs/testing/p009-free-ios-device-matrix.md`](docs/testing/p009-free-ios-device-matrix.md).
Never add Apple credentials to GitHub Actions or the repository.

## Project layout

- `src/app/` — Expo Router routes only
- `src/domain/timer/` — platform-independent timer engine, selectors, and validation
- `src/features/` — timer, configuration, presets, and settings UI
- `src/services/` — persistence and audio/haptic cue adapters
- `src/localization/` — English and Spanish catalogs
- `src/components/`, `src/design/` — shared presentation components and tokens
- `backlog/` — outcome-oriented delivery backlog
- `docs/decisions/` — architecture decision records
- `memory.md` — durable product, architecture, and testing context
- `AGENTS.md` — working rules for contributors and coding agents (Claude Code and Codex)

Do not put tests or non-route modules in `src/app/`; Expo Router treats every file there as a route. Keep timer logic free of React Native, navigation, storage, cues, and wall-clock implementations.

## Dependency policy

Use `npx.cmd expo install <package>` for SDK-aware package versions. Do not commit `.env` files, credentials, signing certificates, provisioning profiles, generated native projects, or build output. Native dependencies require an Expo development build and physical-device validation.

## Official references

- [Create an Expo app](https://docs.expo.dev/tutorial/create-your-first-app/)
- [Expo Router](https://docs.expo.dev/router/introduction/)
- [Unit testing with Jest](https://docs.expo.dev/develop/unit-testing/)
- [ESLint and Prettier](https://docs.expo.dev/guides/using-eslint/)
- [Developing iOS apps on Windows](https://docs.expo.dev/faq/)
