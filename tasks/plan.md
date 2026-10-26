# Implementation Plan: P-003 Core Workout Timer Experience

## Overview

Deliver the first usable Classic Tabata workout as three vertical slices: a tested timer presentation, deterministic UI orchestration and controls, then protected destructive and completed-state interactions. Child work is tracked in `backlog/` under P-003.

## Architecture decisions

- Keep the route file thin; timer UI and orchestration live under `src/features/timer/`.
- Use the existing pure `TimerMachine`; UI refresh callbacks provide `Date.now()` and never count interval ticks.
- Start with an immutable built-in Classic configuration, as P-003 explicitly permits before P-006.
- Keep Skip directly visible while a workout is active, per the recorded product decision.

## Task list

1. [x] `P-003-01` — Present every timer state accessibly.
2. [x] `P-003-02` — Drive the Classic workout with start, pause, resume, and skip.
3. [x] Checkpoint — full tests, typecheck, lint, formatting, and web export pass.
4. [x] `P-003-03` — Protect reset/abandonment and present completion.

## Risks

- JavaScript intervals can be delayed; the controller must always reconcile from absolute timestamps.
- Alert behavior differs by platform, so confirmation logic needs component tests and later physical-device verification.
- Final visual-distance and no-scroll checks require a physical phone and remain a manual handoff.
