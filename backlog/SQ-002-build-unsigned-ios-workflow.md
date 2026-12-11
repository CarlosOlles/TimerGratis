# SQ-002 — Disable npm lifecycle scripts in the unsigned iOS workflow

**Status:** Done
**Source:** SonarCloud analysis of `f2689fc`
**File ownership:** `.github/workflows/build-unsigned-ios.yml`

## Issues

| Key | Rule | Severity | Line | Message |
| --- | --- | --- | --- | --- |
| [AaJkyYCcz9xY8QRRWfXK](https://sonarcloud.io/project/issues?id=CarlosOlles_TimerGratis&open=AaJkyYCcz9xY8QRRWfXK) | githubactions:S6505 | MAJOR | 68 | Omitting "--ignore-scripts" allows lifecycle scripts to run during package installation. |

## Context

The root `package.json` defines no install lifecycle scripts. In
`package-lock.json` only `@parcel/watcher`, `fsevents` (dev, optional), and
`unrs-resolver` declare install scripts; all ship prebuilt platform binaries
and serve Metro file watching or ESLint resolution, which the unsigned IPA
build (`expo install --check`, `expo prebuild`, `pod install`, `xcodebuild`)
does not depend on.

## Acceptance criteria

- The workflow installs dependencies with `npm ci --ignore-scripts`.
- Every other workflow step, pin, and permission is unchanged.
- A clean `npm ci --ignore-scripts` install still passes
  `npx expo prebuild --platform ios --clean --no-install`, and
  `npx expo install --check` gives the same result as an install that runs
  lifecycle scripts (no regression from `--ignore-scripts`).
- Amended 2026-12-11 by the orchestrator: the original criterion required
  `expo install --check` to pass, but it already fails on `f2689fc` because of
  outdated SDK 58 patch releases. Aligning dependencies is a separate product
  decision and out of scope for this file-owned ticket.
- No `NOSONAR`, rule exclusion, or analysis-scope change.
- All repository quality gates pass.

## Verification

- Local clean-install check of the commands above in a disposable worktree.
- Handoff: the workflow is manual and consumes macOS Actions quota, so the
  product owner runs one `workflow_dispatch` build to confirm the IPA still
  packages.

## Implementation handoff

- Change: line 68 of `.github/workflows/build-unsigned-ios.yml` now runs
  `npm ci --ignore-scripts`; no other workflow line changed.
- Install-script audit (`package-lock.json`, `hasInstallScript`): only
  `@parcel/watcher` 2.6.0 (`install` rebuilds from source only when
  `npm_config_build_from_source=true`; platform binaries come from optional
  dependencies), `fsevents` 2.3.3 (dev, optional, darwin; `install` is
  `node-gyp rebuild` over a shipped prebuilt `fsevents.node`), and
  `unrs-resolver` 1.12.2 (`postinstall` runs `napi-postinstall` to fetch a
  missing native binding). Their only dependents are `jest-haste-map`,
  `jest-resolve`, and `eslint-import-resolver-typescript`, none of which the
  IPA build runs. The root `package.json` has no lifecycle scripts.
- Clean `npm ci --ignore-scripts` in a disposable worktree of `f2689fc`:
  exit 0. `npx expo prebuild --platform ios --clean --no-install` (run under
  WSL Ubuntu with Node 22.23.2, since Expo skips iOS prebuild on Windows):
  exit 0, generated `ios/Podfile` and `ios/TimerGratis.xcodeproj`.
- `npx expo install --check` exits 1 with "Found outdated dependencies"
  (newer SDK 58 patch releases, for example `react-native` 0.88.2 and
  `expo-router` ~58.0.35). The main checkout, installed with lifecycle
  scripts, fails identically, so the failure predates this change and is
  unrelated to `--ignore-scripts`; the workflow will stop at that step until
  the dependencies are aligned in a separate ticket.
- Gates: `npm test` 23 suites / 148 tests passed; `npm run typecheck`, `npm
  run lint`, and Prettier on both changed files passed.
- Remaining manual check: the product owner runs one `workflow_dispatch`
  build on macOS to confirm the IPA still packages (after the outdated
  dependencies are aligned).
