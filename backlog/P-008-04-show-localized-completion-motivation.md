# P-008-04 — Show localized motivation after workout completion

**Status:** Blocked
**Parent:** [P-008](P-008-accessibility-localization-polish.md)
**Depends on:** P-003-03, P-008-03

## Objective

Show one motivational message in the completed-workout state, localized to the
active app language and easy for the product owner to edit later.

## Initial content

The initial catalogs intentionally contain only these test messages:

| Language | Messages |
| --- | --- |
| English | `yihaa`; `finished as expected` |
| Spanish | `enhorabuena`; `terminado` |

## Acceptance criteria

- When a workout reaches the completed state, exactly one motivational message
  is displayed alongside the existing completion status and Done action.
- The message is selected only from the active language's catalog; English and
  Spanish messages are never mixed.
- Selection occurs once per completed workout presentation and remains stable
  across re-renders, ticks, and unrelated state updates.
- The quote catalogs are plain UTF-8 data, kept separate from rendering logic,
  and are straightforward to edit without changing component behavior.
- Catalog entries accept arbitrary Unicode strings, including emoji and
  multi-code-point emoji sequences, without truncation or unsafe indexing.
- Empty or malformed catalogs degrade safely to the normal completed state
  without affecting timer state, completion events, persistence, or the Done
  action.
- The message is announced/read in a sensible order and wraps at supported
  Dynamic Type sizes without pushing the essential completion action off-screen.

## Testing design

- Inject or isolate the message-selection function so tests are deterministic;
  tests must not assert against uncontrolled randomness.
- Add unit tests for locale isolation, stable selection, empty-catalog fallback,
  and emoji-preserving Unicode handling.
- Add completed-screen tests for one English and one Spanish message, layout
  presence, accessibility reading order, and unchanged Done behavior.

## Verification

- Run the focused selection and timer-screen tests, all repository quality
  gates, and the web export.
- Manually verify English, Spanish, emoji content, large text, and the completed
  state on a physical iPhone.

## Boundaries

- Do not fetch quotes remotely, add analytics, persist a quote history, or
  change timer-domain completion semantics.
- This ticket ships only the four supplied placeholder messages; broader copy
  curation is a later content task.

## Implementation note

Implemented and covered by deterministic English, Spanish, stability, fallback, and Unicode tests on 2026-10-27. Physical-iPhone checks for both languages, emoji, large text, and completed-state layout remain required before marking this ticket Done.

2026-11-03 orchestration review: no remaining repository implementation was
identified. Unblock by recording the specified completion, accessibility,
Unicode, and Done-action checks on an identified physical-iPhone build.

