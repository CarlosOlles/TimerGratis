# P-004-01 — Persist active-session recovery snapshots

**Status:** Done
**Parent:** [P-004](P-004-lifecycle-recovery.md)
**Depends on:** P-002, ADR-001

## Outcome

Store and restore the complete reconstructable timer session through a versioned, validated persistence boundary.

## Acceptance criteria

- Running and paused sessions round-trip with configuration snapshots, exact timing, progress, session UUID, start timestamp, and emitted event keys.
- Invalid, corrupt, duplicate-key, or unsupported-version data fails explicitly without inventing state.
- Completed, abandoned, or reset orchestration can clear the recovery document.

## Verification

- Repository tests cover round trips, schema version, exact milliseconds, corrupt data, and clearing.
- Run the required repository quality gates.

Completed 2026-10-26 with a separate version-one active-session document, strict runtime validation, exact running/paused round trips, explicit corruption errors, and independent clearing. See ADR-002.

