# ADR-002: Store active-session recovery separately

## Status

Accepted

## Date

2026-10-26

## Context

Running and paused workouts must survive app suspension and process termination. Recovery must reconstruct deterministic timer state from absolute timestamps without persisting JavaScript interval callbacks. This state has a different lifecycle from saved presets: it is short-lived, replaced as the workout advances, and removed on reset, abandonment, or completion.

## Decision

Store one versioned active-session JSON document under `tabata-gym-timer:active-session-state` through the existing AsyncStorage adapter pattern.

Schema version 1 stores:

- A session UUID and ISO-8601 UTC start timestamp.
- The immutable configuration snapshot.
- The running phase and absolute deadline, or paused phase and exact remaining milliseconds.
- Emitted event keys needed to preserve cue and completion idempotency.

Validate the complete document at read and write boundaries. Only running and paused states are recoverable. Reject corrupt, incompatible, duplicate-key, or logically impossible data instead of manufacturing a session. Reconciliation remains a separate orchestration step through the pure timer machine.

## Alternatives considered

### Add recovery fields to preset storage

Rejected because presets are durable user data while recovery is ephemeral operational state. Combining them would make every timer write rewrite preset data and couple unrelated migrations.

### Persist only the selected preset and a start timestamp

Rejected because presets can be edited after workout start, paused precision would be lost, and current phase/progress could not be reconstructed safely without replaying the entire session.

### Depend on JavaScript timers continuing in background

Rejected because mobile operating systems suspend JavaScript execution. Absolute deadlines are the authoritative clock.

## Consequences

- Recovery storage can be cleared independently without affecting presets.
- Lifecycle orchestration must save after meaningful timer transitions and reconcile before rendering a restored session.
- Later schema changes require explicit migration from version 1.
- Physical-device background, lock-screen, and process-relaunch behavior still requires P-009 validation.
