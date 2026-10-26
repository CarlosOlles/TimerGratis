# P-006-01 — Edit and validate a configuration draft

**Status:** Done
**Parent:** [P-006](P-006-configuration-and-presets.md)
**Depends on:** P-002

## Outcome

Provide an accessible form for every Tabata configuration field and surface the existing domain validation results at field level.

## Acceptance criteria

- Name, all six numeric values, sound, and haptics are editable through labelled controls.
- Invalid or incomplete values cannot submit and receive actionable field-level errors.
- A valid submission returns a new configuration value without mutating the input configuration.

## Verification

- Component tests cover valid submission, empty input, numeric boundaries, non-integers, and both cue toggles.
- Run all required repository quality gates and a production web export.

Completed 2026-10-26. The configuration route now hosts an accessible editor backed by the domain validator, with field-level errors and independent cue toggles. Forty tests, all repository quality gates, and a production web export pass.

