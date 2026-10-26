# Implementation Plan: P-006 Configuration and Presets

## Overview

Deliver configuration and preset support in dependency order. Begin with the storage-independent editor and domain validation presentation. Persistence, built-in preset behavior, preset management, and timer integration remain gated by the recorded product decisions.

## Architecture decisions

- Keep form drafts in the configuration feature and convert them to domain configurations only at validation/submission boundaries.
- Reuse `validateConfiguration`; do not duplicate numeric limits in UI code.
- Treat `src/domain/timer/validation.ts` as the single source of truth for the Classic defaults.
- Keep persistence behind a repository interface so migrations and storage implementation can be tested independently.

## Task list

1. [x] `P-006-01` — Edit and validate a configuration draft accessibly.
2. [-] Decision checkpoint — AsyncStorage selected; built-in Classic editing policy remains open.
3. [x] `P-006-02` — Implement versioned preset persistence.
4. [ ] `P-006-03` — Manage and select presets.
5. [ ] `P-006-04` — Start workouts from immutable selected snapshots.

## Risks

- Numeric inputs must preserve invalid intermediate text without weakening domain types.
- Persistence and Classic-edit behavior are explicit open decisions and cannot be inferred.
- Configuration screens may scroll, but the active timer must remain non-scrolling.
