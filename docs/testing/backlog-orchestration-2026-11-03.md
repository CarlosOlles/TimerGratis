# Backlog orchestration — 2026-11-03

## Commit verification — 2026-11-04

The product owner requested that the pending work be committed with its related
tickets. Repository tooling, P-008-06 icon integration, P-008 UI review,
P-010 monetization proposals, and the cross-ticket blocker handoff are grouped
into separate commits. Committing review artifacts does not approve their
designs or close the outstanding acceptance gates.

Fresh checks passed: `npm.cmd test` (23 suites, 148 tests),
`npm.cmd run typecheck`, `npm.cmd run lint`, `npm.cmd run format:check`,
`npx.cmd expo export --platform web`,
`node scripts/prepare-app-icons.cjs --check`, and `git diff --check`.
The three project skill files listed in the historical report below were
formatted before inclusion; the global formatting failure is resolved.

`npx.cmd expo-doctor` required a retry with registry access and passed 19/20
checks. The dependency-version check still fails: 15 installed packages differ
from current SDK recommendations, including `react-native-safe-area-context`
5.10.1 versus ~5.11.1 and `expo` 58.0.20 versus ~58.0.23. No dependency or
lockfile update is included in this commit cleanup. The table below records
the earlier November 3 recommendations rather than the November 4 output.
No new browser, physical-device, licensing, signing, or purchase acceptance
is claimed.

## Outcome

Three independent `backlog_worker` agents completed the remaining eligible
repository work for P-008-06, P-008-05, and P-010-01. The parent reviewed their
changes, requested stronger acceptance criteria for the monetization proposals,
ran integration checks, and refreshed the backlog.

No ticket was newly marked Done. All 25 remaining tickets (six parents and
19 children, including four new monetization proposals) are Blocked on the
specific prerequisites below. Done and Superseded work was preserved. There
are no Ready or In progress tickets left to delegate without those prerequisites.

The starting tree already contained changes to `memory.md`, `backlog/index.md`,
the P-008 parent, the new icon ticket/attachment, and untracked `.agents/` and
`.codex/` content. Those changes were preserved. Workers used exclusive file
ownership in the shared checkout; no commits, branch switches, remote pushes,
or generated native projects were needed. Production changes are limited to
icon configuration and assets; timer, persistence, and cue code is unchanged.

## Completed repository deliverables

| Ticket   | Deliverable                                                                                                                                                                                                                                                      | Acceptance still outstanding                                                                                        |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| P-008-06 | [Icon assets and preparation/provenance record](../../assets/images/APP-ICONS.md), deterministic [derivative/check script](../../scripts/prepare-app-icons.cjs), shared/iOS override, Android adaptive foreground, web favicon                                   | Distribution-rights evidence; Home Screen/App Library acceptance on a new installed iPhone binary                   |
| P-008-05 | [Source audit, calculated contrast, decision alternatives](../design/p008-review.md), [interactive bilingual mockups](../design/p008-mockups.html), updated draft `DESIGN.md`                                                                                    | Mockup/product decisions; approved implementation; rendered browser matrix and physical accessibility/layout checks |
| P-010-01 | [Refreshed primary-source decision brief](../product/monetization-decision-brief.md), [rest/completion/Remove Ads specification](../product/rest-ad-mockup.md), [interactive bilingual mockup](../product/monetization-mockup.html), gated P-010-02–05 proposals | Rendered narrow-viewport review and physical-iPhone accessibility/layout acceptance                                 |

Workers selected relevant skills per ticket: imagegen/source-driven/Git
workflow for icons; UI skills/frontend engineering/browser testing for the UI
audit; documentation/UI/accessibility skills for monetization research and
mockups. The parent used backlog-orchestrator and code-review-and-quality.

## Integration verification

| Command or check                                           | Result                                                                                                                                                        |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm.cmd test`                                             | Passed: 23 suites, 148 tests                                                                                                                                  |
| `npm.cmd run typecheck`                                    | Passed                                                                                                                                                        |
| `npm.cmd run lint`                                         | Passed                                                                                                                                                        |
| `npm.cmd run format:check`                                 | Failed only on three pre-existing user-added skill files, listed below                                                                                        |
| Focused Prettier check on changed, formatter-managed files | Passed                                                                                                                                                        |
| `npx.cmd expo export --platform web`                       | Passed; retained routes and matching `dist/client/favicon.ico` emitted                                                                                        |
| `npx.cmd expo-doctor`                                      | Executed after retry with registry/cache access: 19/20 checks passed; existing dependency-version check failed                                                |
| `node scripts/prepare-app-icons.cjs --check`               | Passed: deterministic bytes, opacity, dimensions, Android safe circle, configured paths                                                                       |
| `npx.cmd eslint scripts/prepare-app-icons.cjs`             | Passed                                                                                                                                                        |
| `npx.cmd expo config --type public --json`                 | Resolved intended SDK 58 icon configuration                                                                                                                   |
| Worker mockup checks                                       | UI: 24 locale/width/text combinations × 23 states structurally generated; monetization: script syntax, IDs, local links/resources, revenue arithmetic checked |
| Diff review                                                | No dependency/lockfile, generated native project, credential, timer-domain, persistence, or production monetization changes                                   |

Global formatting failures are confined to these pre-existing files:

- `.agents/skills/apple-design-skill/SKILL.md`
- `.agents/skills/backlog-orchestrator/SKILL.md`
- `.agents/skills/frontend-design-skill/SKILL.md`

They were left unchanged; no ignore rule or quality threshold was weakened.
`backlog/`, `memory.md`, `assets/`, and `scripts/` are already excluded by the
repository's `.prettierignore`; their edits received direct whitespace review.

Expo Doctor reported these installed → expected patch versions:

| Package                | Installed | Expected |
| ---------------------- | --------- | -------- |
| `@expo/ui`             | 58.0.24   | ~58.0.26 |
| `expo`                 | 58.0.20   | ~58.0.22 |
| `expo-asset`           | 58.0.18   | ~58.0.19 |
| `expo-audio`           | 58.0.10   | ~58.0.11 |
| `expo-constants`       | 58.0.13   | ~58.0.14 |
| `expo-font`            | 58.0.10   | ~58.0.11 |
| `expo-image`           | 58.0.17   | ~58.0.18 |
| `expo-linking`         | 58.0.14   | ~58.0.15 |
| `expo-router`          | 58.0.27   | ~58.0.29 |
| `expo-splash-screen`   | 58.0.11   | ~58.0.12 |
| `expo-system-ui`       | 58.0.6    | ~58.0.7  |
| `react-native`         | 0.88.0    | 0.88.1   |
| `react-native-screens` | 4.30.0    | ~4.30.1  |
| `jest-expo`            | 58.0.12   | ~58.0.13 |

No dependency changes were made. Patch alignment requires its own reviewed
compatibility change; this batch does not claim a fully green quality gate.

## Blockers and next eligible actions

| Tickets               | Unblock action                                                                                                                                                                                                                                                             |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P-005, P-005-04       | Install an identified signed candidate and record the [physical cue/keep-awake matrix](p005-device-cue-matrix.md), including silent mode, routes, interruptions, music and Low Power Mode                                                                                  |
| P-006, P-006-07       | Record selected-card, Edit/Delete, standard/large-text and accessibility results on an identified iPhone build                                                                                                                                                             |
| P-008-02/03/04        | Record native transparent-header regression, language/VoiceOver, completion/Unicode and large-text results; existing component assertions are not native-layout evidence                                                                                                   |
| P-008, P-008-05       | Approve review artifacts and explicit Skip, appearance, extreme Dynamic Type and language-location decisions; implement approved changes; complete production browser and iPhone matrices                                                                                  |
| P-008-06              | Supply ownership/distribution-license evidence; build/install current icon configuration; record Home Screen/App Library and mask results, build/device details and screenshots                                                                                            |
| P-009, P-009-01       | Resolve minimum supported iOS and account/build prerequisites; record signing, installation, offline/lifecycle/cue results, billing and required renewal/data-preservation cycles in the [delivery matrix](p009-free-ios-device-matrix.md); retain EAS/TestFlight fallback |
| P-010                 | Complete P-009; explicitly decide optional features/telemetry, privacy/support hosting and licensing; prepare signed candidate/store records after prerequisites                                                                                                           |
| P-010-01              | Render/review narrow bilingual mockups; execute specified physical-iPhone accessibility checks                                                                                                                                                                             |
| P-010-02–05           | Approve provider/privacy/purchase and durable-completion architecture before SDK work, then implement/test isolated adapters and accessible surfaces, then record signed-device/store-sandbox evidence                                                                     |
| P-011 and P-011-01–06 | Execute the existing [six-finding physical-iPhone/listening retest](p011-verification.md) against current code/assets; record results in P-009 matrix                                                                                                                      |

Chrome DevTools MCP is not configured. The available computer-use browser
fallback failed with `The browser access host is unavailable`. Structural
mockup generation and static token calculations do not replace actual browser
rendering, screenshots, keyboard/focus, accessibility-tree, or console checks.
There is no physical-iPhone execution surface in this session. No browser,
VoiceOver, installed-icon, listening, signing, renewal, or store pass is claimed.

## Source-of-truth conflicts resolved without new product decisions

- Older tickets/`DESIGN.md` said the name or bundle identifier was open;
  `memory.md` already settles TimerGratis and `com.colles.timergratis`.
- P-005's older optional-cue/respect-silent wording is superseded by mandatory
  cues and ADR-004's audible-in-silent-mode policy. Existing code is preserved.
- Persistence and editable Classic are settled in ADR-001/002 and memory;
  stale parent decision prompts do not reopen them.
- The monetization direction is accepted, but does not approve an SDK,
  StoreKit, tracking, consent, or new persistence. Durable completion
  acknowledgment must be separately designed without restoring workout history.
- The UI ticket's approval-before-coding requirement remains in effect.
  Decisions were requested against concrete artifacts; no default selection or
  elapsed time is treated as approval.

Resume delegation after a listed blocker is resolved. Rebuild current native
assets before installed-icon/device acceptance; the previously inspected IPA
does not contain this batch's icon configuration.
