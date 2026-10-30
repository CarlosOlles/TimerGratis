# ADR-001: Use AsyncStorage for preset state

## Status

Accepted

2026-10-30 scope update: P-011-02 removes workout history. Historical references
below to a future history store or SQLite decision are superseded; no history
schema, persistence, migration, or query work is planned. The preset decision
remains accepted.

## Date

2026-10-26

## Context

The app must persist a small collection of user-owned Tabata presets and the identifier of the last selected preset. This data is local, non-sensitive, naturally represented as one document, and must work on iOS, Android, and web. Workout history may later require indexed queries and is a separate decision.

Stored data must be versioned from its first schema, validated when read, and migration-ready. Corrupt or unsupported data must not be silently discarded.

## Decision

Use `@react-native-async-storage/async-storage` 2.2.0, installed through Expo SDK 58's `expo install` compatibility resolution, for preset state.

Store one JSON document under `tabata-gym-timer:preset-state`:

- `schemaVersion`: currently `1`.
- `presets`: validated saved `TabataConfiguration` values. It may contain an edited override for the built-in Classic preset under Classic's stable UUID.
- `lastSelectedPresetId`: a UUID or `null`; it may identify the built-in Classic preset whether or not an override has been stored.

Keep the repository independent of AsyncStorage through a two-method storage adapter. The device adapter supplies AsyncStorage; tests supply in-memory storage. Validate UUIDs, field types, configuration limits, uniqueness, and the schema version at the persistence boundary. Later schema changes must add explicit migrations from version 1 rather than overwriting stored data.

## Alternatives considered

### Expo SQLite

SQLite supports structured queries and is a likely candidate for workout history. It adds schema/table management and extra web configuration that are unnecessary for a small preset document. Combining presets and history now would couple two independently evolving storage concerns.

### Expo SecureStore

SecureStore is intended for small secrets such as tokens and keys. Presets are not sensitive, and storing a collection as secure key-value entries would add constraints without improving the product's privacy posture.

### File storage

A JSON file could hold the same document, but it would require more filesystem and atomic-write handling while providing no advantage over AsyncStorage for this data size.

## Consequences

- Presets and last selection remain unencrypted local app data; sensitive or health data must not be added to this document.
- Reads and writes are asynchronous.
- The entire small document is rewritten for each mutation, which is acceptable for the bounded preset collection but unsuitable for growing workout history.
- A future storage change must preserve the repository contract and migrate the versioned payload deliberately.
