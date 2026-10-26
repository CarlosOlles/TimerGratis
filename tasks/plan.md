# Implementation Plan: P-004 Lifecycle Recovery

## Overview

Recover active workouts after suspension or relaunch without relying on JavaScript timers. Build and verify the recovery schema first, then orchestration, lifecycle integration, and device handoff documentation.

## Architecture decisions

- Store a separate versioned active-session document through the established AsyncStorage adapter pattern.
- Persist absolute deadlines, paused milliseconds, configuration snapshot, session identity, and emitted event keys—never an interval callback.
- Reconcile through the pure `TimerMachine` before exposing restored state to UI or cue consumers.
- Treat corrupt or unsupported recovery data as unavailable and surface it safely.

## Task list

1. [x] `P-004-01` — Persist and validate versioned active-session snapshots.
2. [ ] `P-004-02` — Reconcile and restore running or paused sessions.
3. [ ] `P-004-03` — Integrate foreground/background lifecycle handling.
4. [ ] Checkpoint — automated gates, Expo Doctor, web export, and device checklist.

## Risks

- Frequent UI refreshes must not trigger unnecessary storage writes.
- Missed countdown events must not replay after a long suspension.
- Physical lock/background behavior cannot be proven on Windows and requires P-009 device validation.
