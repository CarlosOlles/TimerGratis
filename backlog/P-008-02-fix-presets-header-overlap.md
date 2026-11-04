# P-008-02 — Fix the presets header and safe-area overlap

**Status:** Blocked
**Parent:** [P-008](P-008-accessibility-localization-polish.md)
**Depends on:** P-006-03

## Objective

Make the presets screen's title and primary action fully visible and operable
below the iOS status/navigation area.

## Evidence and diagnosis

The supplied iPhone screenshot shows the native `← Timer` back control covering
the upper custom content. The screen currently combines two competing headers:
Expo Router renders a stack header titled `Presets`, while `PresetManager`
renders another `Presets` title and `Add preset` action at the top of a
`ScrollView`. The content does not establish its own safe-area/header offset,
so the custom header begins beneath the native navigation layer and is clipped
or obscured. The settings-shaped development overlay visible at the upper
right is not part of the required production layout.

## UX decision

Use the Expo Router stack header as the single authoritative page header. Put
`Add preset` in the trailing header-action position on native platforms, with a
clearly labeled, accessible in-content action where a platform cannot expose a
usable header action. Do not solve the collision with device-specific magic
padding or a second page title.

## Acceptance criteria

- Exactly one visible `Presets` page title is rendered.
- The back control, title, and `Add preset` action never overlap one another or
  the status bar/safe area.
- `Add preset` remains visible without scrolling when the screen first opens
  and has an explicit accessible button name.
- The first preset card begins below the header/action region with spacing from
  the shared design scale.
- The layout remains usable on a narrow iPhone, web, and with supported Dynamic
  Type sizes, including longer Spanish labels.
- Opening Add preset and returning/back navigation preserve existing behavior.

## Verification

- Add component or route-level coverage for the single title, accessible Add
  action, and unchanged create flow.
- Run the affected tests, all repository quality gates, and the web export.
- On a physical iPhone, verify portrait layout, back navigation, safe areas,
  standard/large text, English, and Spanish.

## Boundaries

- Do not hand-edit native projects or add arbitrary per-device offsets.
- Do not redesign preset cards or change preset persistence in this ticket.

## Optional implementation skills

- Use `ui-skills-root` to select the smallest relevant UI-skills context before
  implementation.
- `baseline-ui` may help refine header hierarchy, spacing, and the first-card
  offset after the Expo Router and safe-area behavior is correct.
- `fixing-accessibility` may help audit the Add action's accessible name,
  focus/keyboard behavior on web, target size, and large-text usability. Apply
  its HTML-specific guidance only to the web export; React Native semantics and
  the physical-iPhone checks remain authoritative for native behavior.
- `improve-ui` may be used for a focused comparison against the ticket's
  screenshot evidence and acceptance criteria. These skills are optional aids
  and do not replace Expo SDK 58 documentation or the required verification.

## Implementation note

An attempted fix was implemented with the Expo Router header and covered by
automated tests on 2026-10-27, but physical-iPhone verification showed that the
ticket remains unresolved. In the Spanish configuration screen, the native
`← Temporizador` back button overlaps the first form label, `Nombre del
entrenamiento`, making the label partially obscured beneath the navigation
header. The screen title, `Configurar`, and the settings control occupy the same
upper region, so the form content still does not begin below the complete
header/safe-area region.

Treat the supplied physical-iPhone screenshot as regression evidence. The next
implementation must reproduce and eliminate this overlap in Spanish while
preserving back navigation, then repeat the listed safe-area, language, and
Dynamic Type checks before this ticket can be marked Done. Existing automated
coverage is insufficient because it did not detect the device layout failure.

On 2026-10-28, both affected root scroll views were updated to use Expo SDK
58's documented automatic content-inset adjustment for the transparent iOS 26
Stack header, with regression coverage for the required property. Physical
iPhone verification in English and Spanish at standard and large text sizes is
still required before changing this ticket to Done.

2026-11-03 orchestration review: the inset fix and regression coverage are
present. Unblock by reproducing the original Spanish header/form scenario on
an identified physical-iPhone build, then recording English/Spanish,
standard/large-text, back-navigation, and safe-area results. Browser or source
inspection cannot establish the native transparent-header result.

