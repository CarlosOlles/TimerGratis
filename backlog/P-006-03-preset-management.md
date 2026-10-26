# P-006-03 — Manage and select presets

**Status:** Done
**Parent:** [P-006](P-006-configuration-and-presets.md)
**Depends on:** P-006-01, P-006-02, built-in Classic editing-policy decision

## Outcome

Allow users to create, rename, edit, select, and remove user-owned presets while preserving the chosen policy for the built-in Classic preset.

## Product decision

Confirmed 2026-10-26: Classic is directly editable and saved permanently, including its name. It retains a stable identifier and remains non-deletable so the required built-in preset is always available. User-created preset names and settings are also editable.

Completed 2026-10-26 with accessible create, edit, select, and confirmed-delete flows. Selection is restored from versioned persistence; Classic edits are stored under its stable UUID.

