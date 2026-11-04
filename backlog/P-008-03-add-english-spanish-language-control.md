# P-008-03 — Add English and Spanish language selection

**Status:** Blocked
**Parent:** [P-008](P-008-accessibility-localization-polish.md)
**Depends on:** P-001, P-003, P-006

## Objective

Let users explicitly choose English or Spanish and make every user-facing app
string follow that choice.

## UX decision

Add a clearly labeled `Language` / `Idioma` setting to the idle timer's
settings/navigation area. Present English and Español as a two-option segmented
or radio-style single-choice control, not as an ambiguous icon or a language
toggle. Expose the current selection in text and to assistive technology.

On first launch, use the device language when it is English or Spanish and
otherwise fall back to English. A user's explicit choice overrides the device
language and persists across relaunches.

## Acceptance criteria

- Users can find the language control from the idle app UI without starting a
  workout and choose either English or Español.
- The control exposes a group label, option labels, and selected state to
  screen readers; both options meet the app's touch-target requirements.
- All visible copy, navigation titles, buttons, validation/errors, alerts,
  accessibility labels/hints, timer phases, preset summaries, and empty/loading
  states come from centralized English and Spanish catalogs.
- Changing language updates the current UI immediately without resetting a
  timer, mutating an active configuration snapshot, or losing presets.
- The explicit choice is versioned and persisted. Missing keys fail automated
  validation and safely fall back to English at runtime.
- User-authored preset names are never translated.
- English and Spanish layouts retain access to critical content at supported
  Dynamic Type sizes.

## Technical notes

- Keep locale state outside route files and expose it through a small app-level
  provider suitable for read-heavy, write-rare state.
- If device-locale detection requires an Expo package, verify the SDK 58 API
  through the repository's Expo documentation protocol and install it with
  `npx.cmd expo install`.

## Verification

- Add catalog parity tests and tests for device-locale initialization, English
  fallback, persisted override, immediate switching, and relaunch restoration.
- Update affected component tests to exercise representative core flows in
  both languages and verify translated accessibility semantics.
- Run all repository quality gates, Expo Doctor if dependencies/configuration
  change, and the web export.
- Manually check both languages, narrow iPhone layout, large text, and VoiceOver.

## Boundaries

- Support only English and Spanish in this ticket.
- Do not translate user-created content or couple localization to timer-domain
  logic.

## Implementation note

Implemented with `expo-localization`, centralized typed catalogs, and a version-one AsyncStorage preference on 2026-10-27. Narrow-iPhone, large-text, and VoiceOver checks remain required before marking this ticket Done.

2026-11-03 orchestration review: no remaining repository implementation was
identified. Unblock by recording both languages, narrow-iPhone layout,
large-text, and VoiceOver results against an identified physical build.

