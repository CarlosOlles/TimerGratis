# TimerGratis design contract

Last reviewed: 2026-11-04

This contract records the implemented, non-controversial interface rules for
P-008. It does not settle the open product decisions listed in
`backlog/P-008-05-refine-phase-label-and-language-control.md`.

The current [P-008-05 review package](docs/design/p008-review.md) and linked
bilingual mockups are draft proposals awaiting product review. They do not
replace these implemented rules or approve any open design decision.
On 2026-11-04 the product owner requested revisions before implementation and
settled adaptive light and dark appearance. The revised palettes and layouts
remain unapproved; production UI implementation remains blocked.

## Priorities

1. Remaining time and current phase.
2. Round and set progress.
3. The primary action for the current state.
4. Secondary actions, followed by destructive actions.

The active timer remains a non-scrolling screen at standard text size. Other
screens may scroll vertically and use a centered maximum content width of 720
points on wide surfaces.

## Visual system

- Use the semantic colors and 4/8/16/24/32 spacing scale in
  `src/design/tokens.ts`.
- Phase meaning is always written in text; color is redundant emphasis.
- Selected presets expose selected accessibility state and use both a border
  and a surface change.
- Primary controls use the work accent. Destructive controls retain explicit
  localized text and a danger border.
- Timer digits use tabular figures. Critical one-line timer/phase content may
  scale down to fit rather than truncate.

## Interaction and accessibility

- Visible touch controls have a minimum 44-point dimension; primary workout
  controls use 56 points.
- Controls use native `Pressable`, `TextInput`, and Expo Router link/header
  behavior with explicit roles and accessible names where visible text is not
  sufficient.
- The language selector shows compact `EN`/`ES` labels but announces the full
  localized language name, exposes radio state, switches immediately, and does
  not recreate timer or preset state.
- Countdown text has timer semantics but is not a live region that announces
  every render tick. Phase changes and completion remain visible textual state;
  physical VoiceOver testing must confirm the final announcement policy.
- Loading, errors, selection, validation, and destructive confirmation remain
  explicit states rather than color-only changes.
- No non-essential animation is introduced. P-011-06 uses the same orange
  background throughout the final three seconds, including reduced-motion use.

## Responsive and localization rules

- Narrow iPhone layouts are authoritative. Web checks begin at 320 CSS pixels.
- `DESCANSO` and other phase names are never abbreviated. Critical one-line
  text uses fit-to-width behavior where necessary.
- English and Spanish strings come from `src/localization/catalogs.ts`; do not
  add user-facing literals to feature components.
- Form, preset, and empty-state content reflows within the available width and
  is capped at 720 points on tablet/web.

## Open decisions

The product name is settled as **TimerGratis** in `memory.md`. Adaptive light
and dark appearance is settled by the 2026-11-04 product decision and must be
coherent across navigation, feature surfaces, controls, and states. The preview
follows the system by default, matching the product policy, and offers explicit
light/dark comparison; these
preview controls do not approve an in-app appearance setting.

Permanent Skip placement and language-control placement remain unapproved.
The product owner explicitly deferred the supported Dynamic Type ceiling and
alternate-layout policy and instructed that UI implementation stay blocked.
The 135% preview remains a stress sample only. Physical iPhone and VoiceOver
results are release gates, not assumptions this document can close.
