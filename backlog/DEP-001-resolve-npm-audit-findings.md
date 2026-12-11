# DEP-001 — Resolve npm audit findings

**Status:** Ready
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
