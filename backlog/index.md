# TimerGratis — Backlog

This backlog tracks high-level parent tickets derived from [`../memory.md`](../memory.md). These tickets define implementation outcomes and dependency boundaries; they are intentionally too large to implement directly. A later planning iteration should split each parent into small, independently verifiable implementation tickets.

Last reviewed: 2026-10-30

## Status legend

| Status | Meaning |
| --- | --- |
| Proposed | Scope captured but not yet approved for implementation |
| Ready | Dependencies and blocking decisions are resolved |
| In progress | At least one child implementation ticket is underway |
| Blocked | Work cannot proceed until the listed blocker is resolved |
| Superseded | A later explicit decision replaces this ticket; do not implement it |
| Done | All acceptance criteria and child tickets are complete |

## Parent tickets

| ID | Parent ticket | Status | Depends on | Enables |
| --- | --- | --- | --- | --- |
| P-001 | [Bootstrap the Expo application and quality foundation](P-001-bootstrap-application.md) | Done | — | P-002, P-003, P-004, P-005, P-006 |
| P-002 | [Build the deterministic timer domain](P-002-deterministic-timer-domain.md) | Done | P-001 | P-003, P-004, P-005 |
| P-003 | [Deliver the core workout timer experience](P-003-core-workout-experience.md) | Done | P-001, P-002 | P-004, P-005, P-008 |
| P-004 | [Recover active workouts across app lifecycle changes](P-004-lifecycle-recovery.md) | Done | P-002, P-003 | P-008, P-009 |
| P-005 | [Provide reliable audio, haptic, and keep-awake behavior](P-005-cues-and-keep-awake.md) | In progress | P-002, P-003 | P-008, P-009 |
| P-006 | [Support configuration editing and reusable presets](P-006-configuration-and-presets.md) | In progress | P-001, P-002 | P-003, P-008 |
| P-007 | [Persist workout history and session outcomes](P-007-workout-history.md) | Superseded | — | — |
| P-008 | [Complete accessibility, localization, and whole-app UI/UX polish](P-008-accessibility-localization-polish.md) | In progress | P-003, P-005, P-006 | P-009 |
| P-009 | [Establish and validate the iOS delivery pipeline](P-009-ios-delivery-pipeline.md) | Proposed | P-001, P-004, P-005, P-008, P-011 | P-010 |
| P-010 | [Prepare the first public release](P-010-public-release-readiness.md) | Proposed | P-009 | — |
| P-011 | [Address physical-iPhone workout test findings](P-011-address-physical-iphone-test-findings.md) | In progress | P-003, P-005, P-006 | P-009, P-010 |

## Dependency overview

```text
P-001 Application foundation
├── P-002 Deterministic timer domain
│   ├── P-003 Core workout experience
│   │   ├── P-004 Lifecycle recovery
│   │   └── P-005 Cues and keep-awake
│   └── P-006 Configuration and presets
└── P-008 Accessibility/localization/polish
    └── requires the user-facing feature parents P-003, P-005, and P-006

P-007 Workout history — superseded by the 2026-10-30 product decision
P-011 Physical-iPhone findings — requires P-003, P-005, and P-006

P-009 iOS delivery validation
└── requires the MVP behavior needed for meaningful physical-device testing
    └── P-010 Public release readiness
```

P-003 may begin with the Classic preset before P-006 is complete. Full configuration-driven acceptance for P-003 remains dependent on P-006.

### P-003 child tickets

1. [P-003-01 — Present the timer state](P-003-01-timer-presentation.md) — Done
2. [P-003-02 — Control the Classic workout](P-003-02-classic-timer-controls.md) — Done
3. [P-003-03 — Protect destructive actions and finish clearly](P-003-03-destructive-and-completed-flows.md) — Done

### P-006 child tickets

1. [P-006-01 — Edit and validate a configuration draft](P-006-01-configuration-editor.md) — Done
2. [P-006-02 — Persist presets with a versioned schema](P-006-02-versioned-preset-persistence.md) — Done
3. [P-006-03 — Manage and select presets](P-006-03-preset-management.md) — Done
4. [P-006-04 — Start workouts from selected snapshots](P-006-04-workout-snapshot-integration.md) — Done

### P-004 child tickets

1. [P-004-01 — Persist active-session recovery snapshots](P-004-01-recovery-snapshot.md) — Done
2. [P-004-02 — Reconcile restored sessions](P-004-02-recovery-reconciliation.md) — Done
3. [P-004-03 — Integrate app lifecycle recovery](P-004-03-app-lifecycle-adapter.md) — Done

### P-005 child tickets

1. [P-005-01 — Dispatch timer cues safely](P-005-01-cue-dispatch.md) — Done
2. [P-005-02 — Add haptics and keep-awake behavior](P-005-02-haptics-and-keep-awake.md) — Done
3. [P-005-03 — Add licensed audio cues](P-005-03-audio-cues.md) — Done
4. [P-005-04 — Verify cues on a physical iPhone](P-005-04-device-cue-matrix.md) — Ready
5. [P-005-05 — Strengthen and differentiate audio cues](P-005-05-strengthen-audio-cues.md) — Done
6. [P-005-06 — Balance countdown cue volume](P-005-06-balance-countdown-volume.md) — Superseded by P-011-03

### P-006 follow-up tickets

5. [P-006-05 — Make workout cues mandatory](P-006-05-mandatory-cues.md) — Done
6. [P-006-06 — Select presets from the whole card](P-006-06-select-preset-card.md) — Done
7. [P-006-07 — Remove the redundant selected-preset label](P-006-07-remove-selected-preset-label.md) — In progress

### P-008 child tickets

1. [P-008-01 — Strengthen the active rest visual](P-008-01-strengthen-rest-visual.md) — Done
2. [P-008-02 — Fix the presets header and safe-area overlap](P-008-02-fix-presets-header-overlap.md) — In progress
3. [P-008-03 — Add English and Spanish language selection](P-008-03-add-english-spanish-language-control.md) — In progress
4. [P-008-04 — Show localized motivation after workout completion](P-008-04-show-localized-completion-motivation.md) — In progress
5. [P-008-05 — Audit and refine the complete application UI/UX](P-008-05-refine-phase-label-and-language-control.md) — In progress

### P-009 child tickets

1. [P-009-01 — Implement Free Standalone iOS Installation and Deployment from Windows](P-009-01-free-standalone-ios-installation-from-windows.md) — In progress

### P-010 child tickets

1. [P-010-01 — Investigate cost-recovery monetization](P-010-01-investigate-cost-recovery-monetization.md) — In progress

### P-011 child tickets

1. [P-011-01 — Make countdown beep playback deterministic](P-011-01-deterministic-countdown-beeps.md) — In progress (implemented; device verification pending)
2. [P-011-02 — Remove workout history](P-011-02-remove-workout-history.md) — In progress (implemented; device verification pending)
3. [P-011-03 — Increase workout cue loudness](P-011-03-increase-cue-loudness.md) — In progress (implemented; device verification pending)
4. [P-011-04 — Configure the selected workout](P-011-04-configure-selected-workout.md) — In progress (implemented; device verification pending)
5. [P-011-05 — Return home after workout selection](P-011-05-return-home-after-workout-selection.md) — In progress (implemented; device verification pending)
6. [P-011-06 — Use a stable orange countdown background](P-011-06-stable-orange-countdown-background.md) — In progress (implemented; device verification pending)

## Suggested delivery sequence

1. Foundation: P-001.
2. Core logic: P-002.
3. First usable vertical slice: P-003 with the built-in Classic preset.
4. Data entry and reuse: P-006.
5. Reliability capabilities: P-004 and P-005; these can progress in parallel after P-003.
6. Cross-cutting product quality: P-008.
7. Resolve physical-device findings: P-011.
8. Physical-device and cloud-build validation: P-009.
9. Store and operational readiness: P-010.

## Cross-cutting decisions to resolve

These decisions are recorded in the relevant parent ticket and should become dedicated decision or implementation tickets during decomposition:

- Persistence library and versioned schema approach (P-004, P-006).
- Skip-control placement (P-003).
- Final product name, bundle identifier, and minimum iOS version (P-009).
- HealthKit, Live Activities, analytics, crash reporting, monetization, privacy policy, and support-site decisions (P-010).

## Backlog maintenance rules

- Update this index whenever a ticket is added, removed, renamed, or changes status.
- Keep parent tickets outcome-oriented; add child implementation tickets in the next iteration.
- Child tickets should link to one parent and list concrete dependencies, acceptance criteria, and verification steps.
- Do not mark a parent `Done` until all of its acceptance criteria and child tickets are complete.
- Reflect settled product or architecture decisions in `memory.md` and, where expensive to reverse, in `docs/decisions/`.
