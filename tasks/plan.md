# Implementation Plan: Gym Cue and Preset Polish

## Overview

Implement the four approved modules from
`CAPABILITY-MAP-audio-and-preset-polish.md` in test-first, independently
verifiable slices. Existing uncommitted user changes are preserved and treated
as the starting point; each touched diff is reviewed before modification.

Tasks are tracked in the repository backlog rather than a duplicate
`tasks/todo.md` checklist:

1. `P-006-05` — mandatory cues
2. `P-005-05` — stronger and differentiated audio
3. `P-006-06` — whole-card preset selection
4. `P-008-01` — stronger rest visual

## Architecture decisions

- Retain `soundEnabled` and `hapticsEnabled` in persisted version-one shapes for
  compatibility, while normalizing both to `true` at application-owned creation
  and load boundaries.
- Supersede ADR-003 rather than editing its history. The replacement keeps
  system routing, mix-with-others, foreground-only playback, and failure
  isolation, but enables playback through the iOS silent switch.
- Use only Expo Audio's documented maximum player volume of `1.0`; do not add a
  dependency or unsupported digital amplification.
- Make the preset card the accessible selection control while keeping nested
  Edit/Delete controls isolated from selection.
- Keep rest semantics visible in text and strengthen only the shared rest color
  token.

## Dependency graph

```text
Mandatory cue policy
├── editor always emits enabled flags
└── persisted/recovered configurations normalize enabled flags
    └── audio service may assume cues are enabled

Audio policy ADR
└── audio mapping, mode, volume, and asset cleanup

Preset-card selection ── independent
Rest visual ───────────── independent
```

## Task list

### Phase 1: Mandatory cue contract

#### Task 1: Remove cue switches and force enabled editor output

**Acceptance criteria:**

- Editor renders no sound/haptic controls.
- Every valid submission returns both flags as `true`.
- Existing numeric and name validation remains unchanged.

**Verification:**

- RED then GREEN:
  `npm.cmd test -- src/features/configuration/configuration-editor.test.tsx`

**Files likely touched:**

- `src/features/configuration/configuration-editor.test.tsx`
- `src/features/configuration/configuration-editor.tsx`

#### Task 2: Normalize loaded and recovered cue flags

**Acceptance criteria:**

- Built-in, stored, selected, and recovered configurations expose both flags as
  enabled.
- Existing version-one documents containing `false` remain readable.
- No persistence schema or timer-transition behavior changes.

**Verification:**

- RED then GREEN focused repository and recovery tests.
- Checkpoint: all tests pass before audio work begins.

**Files likely touched:**

- `src/services/persistence/device-preset-repository.ts`
- `src/services/persistence/preset-repository.test.ts`
- `src/services/persistence/device-active-session-repository.ts`
- `src/services/persistence/active-session-repository.test.ts`
- relevant selection/recovery integration test if boundary coverage requires it

**Dependencies:** Task 1

### Phase 2: Audio behavior

#### Task 3: Supersede the silent-mode decision

**Acceptance criteria:**

- A new accepted ADR explicitly supersedes ADR-003.
- The decision records silent-switch playback, media-volume authority,
  foreground-only playback, system routing, and mix-with-others behavior.

**Verification:**

- Diff review and documentation formatting check.

**Files likely touched:**

- `docs/decisions/0003-non-intrusive-workout-audio.md`
- `docs/decisions/0004-audible-workout-audio.md`

#### Task 4: Map, maximize, and clean audio cues

**Acceptance criteria:**

- Countdown, work start, rest start, between-set rest, and completion use the
  approved assets.
- All players use volume `1.0`; audio mode uses
  `playsInSilentMode: true`, `mixWithOthers`, and no background playback.
- `countdown.wav` and all stale references are removed; retained provenance is
  accurate.
- Playback errors remain isolated.

**Verification:**

- RED then GREEN:
  `npm.cmd test -- src/services/cues/device-sound-cue-service.test.ts`
- Checkpoint: cue service and dispatcher tests pass.

**Files likely touched:**

- `src/services/cues/device-sound-cue-service.test.ts`
- `src/services/cues/device-sound-cue-service.ts`
- `assets/audio/README.md`
- `assets/audio/countdown.wav` (delete)

**Dependencies:** Tasks 2 and 3

### Phase 3: Interaction and visual polish

#### Task 5: Select presets from their cards

**Acceptance criteria:**

- Card presses select and persist presets; Select buttons are absent.
- Edit/Delete controls do not trigger selection.
- Selected semantics and visible styling remain accessible.

**Verification:**

- RED then GREEN:
  `npm.cmd test -- src/features/presets/preset-manager.test.tsx`

**Files likely touched:**

- `src/features/presets/preset-manager.test.tsx`
- `src/features/presets/preset-manager.tsx`

#### Task 6: Strengthen rest red

**Acceptance criteria:**

- Rest and between-set rest use the approved stronger red.
- REST text remains visible; other phase colors do not regress.

**Verification:**

- RED then GREEN:
  `npm.cmd test -- src/features/timer/timer-screen.test.tsx`

**Files likely touched:**

- `src/design/tokens.ts`
- `src/features/timer/timer-screen.test.tsx`
- `src/features/timer/timer-screen.tsx` only if current phase mapping is
  incomplete

### Phase 4: Completion and documentation

#### Task 7: Close implementation records and run gates

**Acceptance criteria:**

- Implemented backlog tickets are marked Done and parent statuses are accurate.
- `memory.md` and audio provenance match shipped behavior.
- No unrelated changes, generated native projects, build output, or secrets are
  introduced.

**Verification:**

- `npm.cmd test`
- `npm.cmd run typecheck`
- `npm.cmd run lint`
- `npm.cmd run format:check`
- `npx.cmd expo-doctor`
- `npx.cmd expo export --platform web`
- Review `git diff`, `git diff --check`, and `git status --short`.
- Hand off the physical-iPhone checks from the approved tickets.

**Dependencies:** Tasks 1–6

## Risks and mitigations

| Risk                                                                                  | Impact | Mitigation                                                                                                                                   |
| ------------------------------------------------------------------------------------- | ------ | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Existing uncommitted work overlaps every UI/audio slice.                              | High   | Inspect and preserve each existing hunk; never reset or replace whole source files.                                                          |
| Normalizing recovery data too late could allow a recovered snapshot to suppress cues. | High   | Test the repository/recovery boundary with stored `false` flags before implementation.                                                       |
| Nested presses may bubble and select while editing/deleting.                          | Medium | Add explicit interaction tests before changing card structure.                                                                               |
| Maximum digital volume may still be insufficient in a noisy gym.                      | Medium | Use documented gain `1.0` and require physical-device/noisy-environment validation; do not claim software can exceed hardware/source limits. |
| Silent-switch behavior differs by device/session state.                               | Medium | Use documented SDK 58 mode and retain the physical-iPhone cue matrix.                                                                        |

## Open questions

None. Product behavior and sound mapping were approved on 2026-10-27.
