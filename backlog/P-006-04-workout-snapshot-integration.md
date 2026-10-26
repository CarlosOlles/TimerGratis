# P-006-04 — Start workouts from selected snapshots

**Status:** Done
**Parent:** [P-006](P-006-configuration-and-presets.md)
**Depends on:** P-006-02, P-006-03

## Outcome

Start each workout from an immutable copy of the selected configuration and prove later preset edits cannot affect it.

Completed 2026-10-26. Home restores the last selected preset (including an edited Classic override), refreshes selection when the route regains focus, and snapshots the configuration on Start. Creating a configuration saves and selects it before returning home. Integration tests prove later configuration changes cannot mutate a running workout.

