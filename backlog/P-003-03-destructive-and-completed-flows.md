# P-003-03 — Protect destructive actions and finish clearly

**Status:** Done
**Parent:** [P-003](P-003-core-workout-experience.md)  
**Depends on:** P-003-02

## Outcome

Make reset, abandonment, and successful completion intentional and unambiguous.

## Acceptance criteria

- Reset or abandonment after progress requires confirmation.
- Reset and abandonment remain distinct user actions.
- Completed workouts show a clear terminal state and a deliberate path back to idle.

## Verification

- Component tests cover confirmation, cancellation, reset, abandonment, and completion.
- Run the required repository quality gates and perform the P-003 manual handoff checks.

Completed 2026-10-26. Reset and abandonment have separate confirmation flows, and completion has a deliberate return-to-ready action. Automated quality gates and web export pass. Physical-iPhone readability, touch-target, and no-scroll checks remain explicitly handed off under the P-003 parent.

