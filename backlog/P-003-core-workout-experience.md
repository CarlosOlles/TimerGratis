# P-003 — Deliver the core workout timer experience

**Status:** In progress
**Depends on:** P-001, P-002; full configuration-driven acceptance also needs P-006  
**Enables:** P-004, P-005, P-008

## Outcome

Deliver the primary gym workflow: a user can start a workout, understand its state from several feet away, and control it with minimal precision.

## Scope

- Build the active timer screen around the deterministic timer domain.
- Display remaining time, phase, round progress, and set progress with clear non-color cues.
- Provide start, pause, resume, skip, reset, and finish/abandon interactions.
- Represent preparation, work, rest, between-set, paused, and completed states.
- Protect destructive actions when workout progress exists.
- Begin with the built-in Classic preset, then accept configuration snapshots from P-006.

## Acceptance criteria

- A user can complete the Classic workout flow using the visible controls.
- The displayed phase, time, round, and set match domain selectors in every state.
- Primary controls are large, unambiguous, and usable without scrolling during a workout.
- Reset or abandonment with progress requires an intentional confirmation.
- Changing settings outside the workout cannot mutate the active configuration snapshot.

## Verification

- Component tests cover labels, controls, disabled states, and confirmations for every timer state.
- Integration tests drive a complete workout using a fake clock.
- Manual checks confirm readable hierarchy and large touch targets at typical gym distance.

## Child-ticket themes for the next iteration

- Timer screen layout and phase presentation.
- Domain-to-UI controller integration.
- Primary and secondary controls.
- Reset/abandon confirmation flow.
- Completed-state experience.
- Component and vertical-flow tests.

## Product decision

Decide whether skip remains directly visible while running or moves into an overflow control.
User decision: skip remains directly visible while running.

## Child tickets

- [P-003-01 — Present the timer state](P-003-01-timer-presentation.md)
- [P-003-02 — Control the Classic workout](P-003-02-classic-timer-controls.md)
- [P-003-03 — Protect destructive actions and finish clearly](P-003-03-destructive-and-completed-flows.md)

All three initial Classic-workout child tickets were completed on 2026-10-26. The parent remains in progress until P-006 supplies editable configuration snapshots and the screen receives its physical-iPhone readability, touch-target, and no-scroll checks.
