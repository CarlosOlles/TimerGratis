# P-006-02 — Persist presets with a versioned schema

**Status:** Done
**Parent:** [P-006](P-006-configuration-and-presets.md)
**Depends on:** P-006-01

## Outcome

Provide a tested repository for preset CRUD and last-selected preset restoration, with migrations from schema version one onward.

## Decision

Use AsyncStorage 2.2.0 with a version-one JSON document, as recorded in [ADR-001](../docs/decisions/0001-async-storage-for-preset-state.md).

Completed 2026-10-26 with validated create/update/delete operations, last-selection restoration, schema-version checks, corrupt-data reporting, and an injectable storage adapter.

