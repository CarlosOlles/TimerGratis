# P-008-02 — Fix the presets header and safe-area overlap

**Status:** In progress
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

## Implementation note

Implemented with the Expo Router header and covered by automated tests on 2026-10-27. The listed physical-iPhone safe-area, back-navigation, language, and Dynamic Type checks remain required before marking this ticket Done.

