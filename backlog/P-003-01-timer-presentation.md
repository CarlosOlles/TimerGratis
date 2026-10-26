# P-003-01 — Present the timer state

**Status:** Done  
**Parent:** [P-003](P-003-core-workout-experience.md)  
**Depends on:** P-002

## Outcome

Render the Classic workout's idle, active, paused, and completed states with a gym-readable hierarchy and explicit non-color labels.

## Acceptance criteria

- Remaining time, phase, round progress, and set progress come from the timer state and configuration.
- Preparation, work, rest, between-set, paused, idle, and completed states have explicit accessible text.
- The active screen uses large type and touch targets without requiring scrolling.

## Verification

- Component tests cover every presentation state and accessibility labels.
- Run `npm.cmd test`, `npm.cmd run typecheck`, `npm.cmd run lint`, and `npm.cmd run format:check`.

Completed 2026-10-26 with seven component scenarios covering idle, preparation, work, rest, between-set, paused, and completed presentation. All repository quality gates pass.

