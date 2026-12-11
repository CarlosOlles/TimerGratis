# DEP-001 — Resolve npm audit findings

**Status:** Done
**Source:** `npm audit` on `0a524b7` (2026-12-11): 30 findings — 1 critical,
1 high, 28 moderate
**File ownership:** `package.json`, `package-lock.json`

## Findings

All affected packages are Node-side development and build tooling (Expo CLI,
Metro, React Native DevTools, Jest, ESLint, Terser); app code imports none of
them. Development happens on Windows, so the Windows-only `cross-spawn`
advisories apply to this team.

| Severity | Package (installed) | Advisories | Patched | Pulled in by |
| --- | --- | --- | --- | --- |
| Critical | `cross-spawn` 7.0.6 | [GHSA-ghv9-86vm-4v8m](https://github.com/advisories/GHSA-ghv9-86vm-4v8m), [GHSA-m6qr-m48x-3xhh](https://github.com/advisories/GHSA-m6qr-m48x-3xhh), [GHSA-w3gc-668g-rf8f](https://github.com/advisories/GHSA-w3gc-668g-rf8f) (Windows command/argument injection) | 7.1.1 | `eslint`, `@expo/spawn-async`, `@react-native/debugger-shell`, `foreground-child`, `execa` |
| High | `ws` 7.5.13 and 8.22.0 | [GHSA-37g9-w4hg-h9qr](https://github.com/advisories/GHSA-37g9-w4hg-h9qr) (memory exhaustion via pong responses) | 7.5.14 / 8.23.0 | `react-native` → `metro` 0.87.1 and `react-devtools-core`; `@expo/cli`, `@expo/ws-tunnel`, `jsdom` |
| Moderate | `terser` | [GHSA-6jpm-p5cq-9q44](https://github.com/advisories/GHSA-6jpm-p5cq-9q44) (sourcemap `sourcesContent` leak) | 5.51.3 | Metro minifier |
| Moderate | `minimatch` (7.x–11.0.7) | [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249), [GHSA-c859-jr93-m5j4](https://github.com/advisories/GHSA-c859-jr93-m5j4) | 11.0.8+ | `@expo/fingerprint` (→ `expo`), `@typescript-eslint/typescript-estree`, `glob`, `test-exclude` |
| Moderate | `glob` 10.5.0 | [GHSA-3g3m-2fjr-6pw4](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4), [GHSA-qxr8-q827-836c](https://github.com/advisories/GHSA-qxr8-q827-836c), [GHSA-c6wh-w8c3-cv3g](https://github.com/advisories/GHSA-c6wh-w8c3-cv3g) | 14.0.6+ | `test-exclude` → `babel-plugin-istanbul` → `babel-jest` / `jest` / `jest-expo` |

The other moderate entries (`expo`, `jest`, `jest-expo`, `@jest/*`, `jest-*`,
`babel-jest`, `@react-native/jest-preset`, `@typescript-eslint/*`) are
reported only because they depend on `minimatch` or `glob`.

## Approach

1. Apply the in-range fixes without forcing (`npm audit fix`, no `--force`):
   `cross-spawn`, `ws`, `terser`, and `@typescript-eslint/*` have patched
   versions that fit the existing ranges. Review the lockfile diff.
2. Do **not** run `npm audit fix --force`. For the `minimatch`/`glob` chain,
   npm proposes `expo@52.0.49`, `jest@30.4.2`, and `jest-expo@56.0.0`, which
   are downgrades that break the SDK 58 alignment.
3. For the remaining `minimatch`/`glob` findings, first check for newer SDK 58
   releases (`npx expo install --check`) and upstream fixes. Use npm
   `overrides` only after confirming the patched major is API-compatible with
   each dependent (`glob` 10 → 14 and `minimatch` 9/10 → 11 are major jumps).
   Otherwise record the residual findings and their reasoning in this ticket
   instead of forcing them.

## Acceptance criteria

- No critical or high findings remain in `npm audit`.
- Each remaining moderate finding is either fixed or listed here with its
  upstream blocker and why it is not exploitable in this project.
- No downgrade of `expo`, `jest`, `jest-expo`, or any SDK-coupled package;
  `npx expo install --check` still reports dependencies up to date.
- Any `overrides` entry is justified in this ticket (JSON allows no comments)
  and is removed once upstream ships the fix.
- `npm test`, `npm run typecheck`, `npm run lint`, `npm run format:check`,
  `npx expo-doctor`, and `npx expo export --platform web` pass.

## Verification

- Before/after `npm audit` summaries recorded in this ticket.
- `npm ls cross-spawn ws` shows only patched versions.
- Because Metro, `ws`, and the Expo CLI are involved, start `npx expo start`
  once and confirm the dev server and a web reload work.

## Resolution (2026-12-11)

### Changes

`npm audit fix` (no `--force`) changed only `package-lock.json`;
`package.json` is unchanged and no `overrides` entry was added. Every bump is
inside an existing semver range:

| Package | Before | After |
| --- | --- | --- |
| `cross-spawn` | 7.0.6 | 7.1.2 |
| `ws` (root) | 8.22.0 | 8.23.2 |
| `ws` (under `metro`, `react-native`, `react-devtools-core`) | 7.5.13 | 7.5.15 |
| `terser` | 5.51.2 | 5.51.4 |
| `@typescript-eslint/*` | 8.72.1 | 8.75.0 (nested `minimatch` 11.0.12) |
| `glob` (root, used by Jest) | 13.0.6 | 13.0.7 |
| `@react-native/js-polyfills` | 0.88.1 + nested 0.88.2 copies | 0.88.2 (deduplicated) |
| `@react-native/jest-preset` | 0.88.1 | 0.88.2 |
| `@isaacs/nonrecursive-glob-match` | absent | 1.1.0 (new dependency of `@typescript-eslint/typescript-estree`) |

`expo`, `jest`, `jest-expo`, `react-native`, and every SDK-coupled package
keep their versions.

### Audit summaries

- Before: 30 findings: 1 critical, 1 high, 28 moderate.
- After: 22 findings: 0 critical, 0 high, 22 moderate.

`npm ls cross-spawn ws` now resolves only `cross-spawn@7.1.2`, `ws@7.5.15`,
and `ws@8.23.2`.

### Residual moderate findings

Two root advisories remain. The other 20 entries (`expo`, `@expo/fingerprint`,
`jest`, `jest-expo`, `jest-cli`, `jest-config`, `jest-circus`, `jest-runner`,
`jest-runtime`, `jest-snapshot`, `jest-resolve-dependencies`, `@jest/core`,
`@jest/expect`, `@jest/globals`, `@jest/reporters`, `@jest/transform`,
`babel-jest`, `babel-plugin-istanbul`, `test-exclude`,
`@react-native/jest-preset`) are reported only because they depend on them.
npm's only proposed fix for them is the downgrade from step 2.

| Advisory | Vulnerable copy | Upstream blocker | Why it is not exploitable here |
| --- | --- | --- | --- |
| `minimatch` [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249) (globparts amplification DoS), [GHSA-c859-jr93-m5j4](https://github.com/advisories/GHSA-c859-jr93-m5j4) (`escape()` mismatch) | 10.2.6 (`@expo/fingerprint` → `expo`, `test-exclude`, `glob` 13), 9.0.9 (`glob` 10 under `test-exclude`) | Fixed only in `minimatch` 11.0.8+. The latest `@expo/fingerprint` (0.22.0 and `next` 0.23.0), `test-exclude` (7.0.2 and 8.0.0), and `glob` 13 all still require `^10`. | The tools apply only patterns written by developers in repository config (fingerprint ignore paths, Jest/coverage globs), never untrusted input. The worst case is a slow local tool run. None of these consumers calls `minimatch.escape()`. |
| `glob` [GHSA-3g3m-2fjr-6pw4](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4), [GHSA-qxr8-q827-836c](https://github.com/advisories/GHSA-qxr8-q827-836c), [GHSA-c6wh-w8c3-cv3g](https://github.com/advisories/GHSA-c6wh-w8c3-cv3g) | 10.5.0 (`test-exclude`), 13.0.7 (`jest-config`, `jest-runtime`, `@jest/reporters`) | Fixed only in `glob` 14.0.6+. The latest `jest-config`/`jest-runtime`/`@jest/reporters` (30.5.2) require `^13.0.6`. `babel-plugin-istanbul` 8.0.0 (latest) requires `test-exclude` `^7`, which requires `glob` `^10`. | Jest and coverage call `glob` with patterns from repository config, on the local checkout only. No consumer passes an `AbortSignal`, which GHSA-3g3m needs. The `ignore`-pattern issues can at most change which files coverage excludes, and the repository paths contain no braces. |

### Why no `overrides`

Step 3 allows overrides only if they are API-compatible, and these are not:

- `minimatch` 11 removes `makeRe()`, `Minimatch#regexp`, and `matchOne()`, and
  changes `Minimatch.set` entries from `RegExp` to `Matcher` objects. The
  installed `glob` 10 and 13 depend on those internals
  (`Pattern#isRegExp()`, `Processor#testRegExp()`). Overriding `minimatch`
  without also overriding `glob` would break Jest and coverage.
- `glob` 14 renames those methods, makes `walk()`/`walkSync()` return arrays,
  and changes how `ignore` patterns that start with `/` are anchored. Forcing it
  under Jest 30 (`^13.0.6`) and `test-exclude` 7 (`^10.4.1`) would run a combination
  that upstream has not tested.
- `minimatch` 11 also changes matching semantics: empty path portions, and
  Windows `..` with drive letters and UNC paths. Forcing it into
  `@expo/fingerprint` could change fingerprint hashes, against Expo's tested
  configuration.

Recheck when `@expo/fingerprint`, Jest, or `test-exclude`/`babel-plugin-istanbul`
release versions that depend on `minimatch` 11.0.8+ and `glob` 14.0.6+. Run
`npx expo install --check` and `npm audit` after each SDK 58 patch alignment.

### Validation

| Command | Result |
| --- | --- |
| `npx expo install --check` | Dependencies are up to date |
| `npm test` | 23 suites, 148 tests passed |
| `npm run typecheck` | Passed (exit 0) |
| `npm run lint` (also `npx expo lint --no-cache`) | Passed (exit 0) |
| `npm run format:check` | All matched files use Prettier code style |
| `npx expo-doctor` | 20/20 checks passed |
| `npx expo export --platform web` | Exported to ignored `dist/` (33 files) |
| `npx expo start --web --port 8099` (CI mode) | Metro started. `/status` returned `packager-status:running`. The client bundle `expo-router/entry.bundle?platform=web` returned 200 (4.4 MB JavaScript). The `ws` 8.23.2 client opened Metro's `/hot` WebSocket. |

Dev-server caveat: requesting the HTML route `/` returned HTTP 500 with
`Metro error: Audio is not defined`. `app.json` sets `web.output: "server"`, so
the dev server renders routes in Node. `src/services/cues/device-sound-cue-service.ts`
calls `createAudioPlayer` at module scope, and `expo-audio`'s web player
needs the browser `Audio` global. This change did not cause it: `expo-audio`,
`expo-router`, and `@expo/router-server` have the same versions in the
lockfile before and after. It is outside this ticket's file ownership and is
left as a follow-up; no backlog ticket tracks it yet. No real browser reload was done (none
was available to the worker), so the web-reload check is covered only by the
HTTP and WebSocket checks above.

`npm audit fix` also printed that `@parcel/watcher` and `unrs-resolver`
install scripts are blocked by npm's `allowScripts` policy. That is a warning
only, and lint, tests, and Metro work without them.
