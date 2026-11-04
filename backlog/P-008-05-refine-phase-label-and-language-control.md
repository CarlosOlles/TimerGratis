# P-008-05 — Audit and refine the complete application UI/UX

**Status:** Blocked
**Parent:** [P-008](P-008-accessibility-localization-polish.md)
**Depends on:** P-003-01, P-006-01, P-006-03, P-008-03
**Blocks:** P-008 completion and P-009 physical-device UI validation

## Objective

Turn the current functional interface into a coherent, readable, and
low-friction iPhone-first experience across every route, timer state, overlay,
and system state. Preserve the reported `DESCANSO` and language-control fixes,
but evaluate them as part of the complete information architecture and visual
system instead of as isolated styling changes.

This ticket is design and implementation work. The analysis below is based on
the current route and component source as of 2026-10-27. Runtime behavior that
cannot be established from source remains a verification item, not an assumed
fact.

## User and success context

The primary user is exercising, may be several feet from the phone, and may
interact with sweaty hands while attention is divided. The interface must make
the next action obvious, keep the timer readable at a glance, prevent accidental
destructive actions, and remain usable with Dynamic Type and VoiceOver.

The user should be able to answer immediately:

1. Which workout is selected?
2. What phase and time remain?
3. Where am I in the workout?
4. What is the primary action now?
5. How do I configure, select, or review a workout without confusing those
   tasks with starting one?

## Audit scope: every page, window, and state

- Root stack and navigation headers: home, configure, and presets. P-011-02
  removes workout history.
- Home/timer: loading, load error, idle/ready, preparation, work, normal rest,
  between-set rest, paused, countdown emphasis, and completed states.
- Home secondary actions and the English/Spanish language control.
- Configuration: loading, load error, all fields, inline validation,
  keyboard-visible layout, save/navigation, create/edit context, and both
  locales.
- Presets: loading, load error, list, selected and unselected cards, Classic and
  user presets, edit mode, delete confirmation, and no-user-presets state.
- Native confirmation windows: reset workout, end workout, and delete preset.
- Narrow and wide layouts, portrait and supported landscape behavior, standard
  and accessibility text sizes, light/dark appearance, web keyboard use,
  VoiceOver, and reduced motion.

## Standards and measurable criteria

- Apple Human Interface Guidelines: visual hierarchy, safe areas, adaptable
  layout, localization, Dynamic Type, and a 44 × 44 pt practical minimum touch
  target for iPhone controls.
- WCAG 2.2 AA: 1.4.1 Use of Color; 1.4.3 Contrast (4.5:1 normal text, 3:1
  large text); 1.4.4 Resize Text; 1.4.10 Reflow; 1.4.11 Non-text Contrast;
  2.1.1 Keyboard; 2.4.7 Focus Visible; 2.4.11 Focus Not Obscured; and 2.5.8
  Target Size (Minimum).
- React Native accessibility: meaningful roles, labels, hints, selected and
  disabled states, logical reading order, focus handling, and restrained live
  announcements.
- Project rules: no scrolling during an active workout, phase meaning never
  conveyed only by color, large gym-distance timer information, protected
  destructive flows, English/Spanish expansion, and cross-platform behavior.

References:

- <https://developer.apple.com/design/human-interface-guidelines/layout>
- <https://www.w3.org/TR/WCAG22/>
- <https://reactnative.dev/docs/accessibility>

## Current UI organization and system analysis

### Information architecture

The app currently uses a three-route stack. Home combines the selected workout,
timer, language preference, and navigation to configuration and presets.
Configure edits the selected workout; Add preset explicitly creates a new one.
Presets combines selection, management, and inline editing. Starting a workout replaces
the home route's secondary actions with active timer controls.

This is functionally economical, but idle home has two competing jobs: start
the selected workout and act as the app menu. The language selector has the
visual weight of a primary action group, and the two destinations do not
communicate relative frequency or importance.

### Existing strengths

- A semantic color palette and spacing scale already exist.
- Active work/rest states use unmistakable full-screen backgrounds and text,
  so phase is not conveyed only by color.
- Major controls are 48–56 pt high; timer digits use tabular numerals.
- Selected presets expose programmatic selected state as well as visual change.
- Loading and error/retry states exist for preset and timer data.
- Forms use persistent visible labels instead of placeholders.

### Cross-cutting gaps

- Typography uses fixed pixel sizes instead of semantic roles, without a
  documented scaling, wrapping, or truncation strategy.
- Buttons, headings, inputs, loading/error panels, and surfaces are separately
  styled, producing inconsistent hierarchy and maintenance drift.
- The navigator follows system appearance while page content is always dark,
  which can create a mixed light/dark interface.
- Pressed, focus-visible, disabled, selected, and destructive states are not
  consistently specified.
- There is no maximum content width for web/tablet forms and lists.
- Contrast is unmeasured for preparation, work, rest, countdown, completed,
  danger, borders, focus rings, and muted text combinations.
  P-011 measured the unchanged countdown text/orange pair at 2.59:1, below
  the large-text minimum. Remediation remains in this ticket; see
  [`p011-verification.md`](../docs/testing/p011-verification.md).
- Reduced-motion support is required but has no defined treatment or test.

## Page-by-page findings and actions

### 1. Root navigation and headers

Current organization:

- Home hides the native header; other routes use stack headers.
- Configure can show a native title plus a different in-content
  heading, creating redundant hierarchy.
- Presets customizes the header action and hides its in-content title.

Actions:

- Define one header rule per route: one programmatic page heading, one visible
  title, consistent back behavior, and no duplicated title.
- Keep the active timer immersive; give idle home a deliberate safe-area top
  region containing only app-level controls.
- Test localized titles and Spanish `Añadir preajuste` at narrow widths and
  large text. Use an icon with a full accessible name only if text cannot fit.
- Add a centered maximum content width for web/tablet while preserving the
  timer's full-screen phase background.

### 2. Home and idle timer

Current organization:

- Workout name, status, time, progress, Start, language, and three equally
  styled destinations are stacked in one screen.
- The selected workout is identified only by name, without a compact summary.
- Language is a full labeled row with two equal-width buttons.

Risks and actions:

- Start competes with four secondary groups. Establish a clear hierarchy:
  selected workout/summary, ready/time preview, primary Start, then secondary
  navigation.
- Clarify whether the idle value represents preparation or work when
  preparation is zero.
- Make the selected-workout summary a clear path to selection or editing without
  duplicating ambiguous actions.
- Relocate language choice to a quiet app-level location approved in mockups.
  Use visible `EN`/`ES`, full localized accessible names, selected state beyond
  color, 44 × 44 pt targets, focus styling, and immediate persistence.
- Define wrapping/flex rules for long preset names and large text, including
  what may scroll only while idle.
- Provide visible pressed/focused states and logical VoiceOver/keyboard order.

### 3. Active, paused, countdown, and completed timer

Current organization:

- A five-part vertical distribution holds workout name, phase/time, progress,
  controls, and safe-area padding.
- Active phase labels jump from 32 to 64 px. Spanish `DESCANSO` is reported to
  wrap on the target iPhone.
- Pause/Resume, Skip, Reset, and End use similar full-width treatments.
- The final three seconds use stable orange (P-011-06); no alternation remains.

Risks and actions:

- Create width-aware semantic roles for workout name, phase, timer, progress,
  and controls. Keep `DESCANSO` whole and on one line at standard text size on
  the target narrow iPhone; never abbreviate, hyphenate, or truncate it.
- At accessibility sizes, preserve full phase meaning and the primary action,
  even if secondary metadata reflows or condenses. Approve breakpoints first.
- Separate primary, secondary, and destructive actions. Evaluate a compact row
  or disclosure pattern, but do not silently settle the open Skip-placement
  decision.
- Make Reset and End visually and semantically distinct and avoid adjacent
  destructive targets while retaining confirmation.
- Verify the stable, motion-free countdown treatment and that text, color,
  sound, and haptics provide redundant information.
- Replace a potentially high-frequency live timer announcement with a deliberate
  VoiceOver policy: announce phase transitions and meaningful intervals while
  keeping the current value manually discoverable.
- Measure every foreground/background contrast pair.
- Confirm no active standard-text state scrolls on the smallest supported
  portrait device.

### 4. Configure/new-preset form

Current organization:

- Seven equally weighted fields appear in one vertical form with Save at end.
- Numeric fields show raw values without persistent units/ranges.
- Validation appears after submit. Accessibility hints can expose the domain's
  English error string before the localized visible error.

Risks and actions:

- Group fields into identity, interval timing, and workout structure sections.
- Show units and valid ranges; explain zero-duration optional phases.
- Use context-correct create/edit titles and save labels, with one page heading.
- Localize accessible validation, announce a concise summary, and focus the
  first invalid field where practical.
- Specify number-pad Next/Done behavior, keyboard-safe scrolling, numeric input
  constraints, web focus rings, and a reachable save action.
- Consider a derived duration summary only during mockup review and only if it
  adds clarity without clutter.

### 5. Presets list, selection, editing, and deletion

Current organization:

- A selectable card contains name, dense one-line summary, Edit, and sometimes
  Delete. The whole card selects while nested buttons do different actions.
- Editing replaces the list with the form and adds a separate cancel bar.

Risks and actions:

- Redesign selection/edit/delete as unambiguous targets without nested
  interactive semantics. Preserve whole-card selection only if event and
  accessibility behavior is deterministic.
- Add a concise non-color selected indicator without restoring the redundant
  selected label removed by P-006-07 (for example, checkmark plus selected
  accessibility state).
- Structure summaries as stable label/value groups that compare and wrap well
  in English, Spanish, and large text.
- Standardize add/edit/cancel navigation and protect unsaved changes.
- Keep Delete secondary until invoked; localize confirmation and restore focus
  logically after it closes.
- Provide empty guidance when no user presets exist while retaining Classic.

### 6. Confirmation windows and transient states

- Audit reset, end-workout, and delete-preset dialogs for localized copy,
  destructive/cancel ordering, clear consequence, VoiceOver focus, and web
  keyboard dismissal.
- Standardize loading/error layouts, retry prominence, and announcements across
  timer selection, preset creation, and preset management.
- Define save/selection feedback only where navigation/state change is not
  self-evident; avoid unnecessary toast noise.

## Required design-first workflow

Before production UI changes, use `frontend-ui-engineering` to create a small
design contract and narrow-iPhone mockups. Define:

- Semantic typography and responsive/Dynamic Type behavior.
- Spacing, safe-area, content-width, and active no-scroll rules.
- Primary, secondary, quiet, and destructive buttons with pressed, focused,
  disabled, and selected states.
- Input, card, header, loading, error, empty, dialog, and status patterns.
- Phase palette with measured contrast and non-color indicators.
- The settled adaptive light/dark appearance policy, implemented coherently
  after visual-design approval and resolution of the deferred text policy.
- Reduced-motion countdown and navigation behavior.
- VoiceOver order, focus transitions, and announcement policy.

Mockup matrix:

| Page/state | English | Spanish | Standard text | Large text | Narrow iPhone |
| --- | --- | --- | --- | --- | --- |
| Idle home | Yes | Yes | Yes | Yes | Yes |
| Active work/rest (`DESCANSO`) | Yes | Yes | Yes | Yes | Yes |
| Paused/completed | Yes | Yes | Yes | Yes | Yes |
| Configure form + errors | Yes | Yes | Yes | Yes | Yes |
| Presets list + edit/delete | Yes | Yes | Yes | Yes | Yes |

Review and approve the mockups before coding. Record approved decisions here or
in a linked artifact. Adaptive light/dark appearance is settled on 2026-11-04.
Do not silently choose language location, Skip placement, or the large-text
fallback. The product owner explicitly deferred the text policy and instructed
that production UI implementation remain blocked.

## Optional implementation skills

- Start with `ui-skills-root` to choose the smallest relevant UI-skills context
  for each audit or implementation slice.
- `improve-ui` may support the source- and evidence-based whole-app audit;
  `baseline-ui` may support implementation of the approved typography,
  spacing, hierarchy, and layout refinements.
- `fixing-accessibility` may support accessibility review of the web export and
  provide a checklist for labels, focus, keyboard use, contrast, and errors.
  Translate its findings to React Native deliberately and retain the native
  VoiceOver and physical-iPhone verification in this ticket.
- `fixing-motion-performance` may support the countdown/reduced-motion audit
  and web animation checks.
- `create-design-md` may be used to record the approved design system and
  interface rules in `DESIGN.md` when that artifact is useful to subsequent
  implementation slices.
- `fixing-metadata` is relevant only if this work introduces or audits an HTML
  document surface with metadata; it is not a native-screen requirement.

These skills do not authorize unapproved product decisions, replace
`frontend-ui-engineering` or `browser-testing-with-devtools`, or weaken the
measurable criteria and verification matrix below.

## Prioritized actionable items

### P0 — accessibility and core workout usability

- Keep `DESCANSO` and every phase label readable in full.
- Fit active timer on the target narrow iPhone without scrolling.
- Establish safe contrast, reduced motion, and a screen-reader timer policy.
- Separate primary, secondary, and destructive active-workout actions.
- Preserve essential access at large text sizes and safe-area boundaries.

### P1 — hierarchy and task-flow improvements

- Reorganize idle home and compact/relocate `EN`/`ES`.
- Create shared type, button, surface, form, and state primitives/tokens.
- Group and clarify configuration fields, units, validation, and keyboard flow.
- Remove ambiguous preset-card interactions and improve selection cues.
- Normalize headers and eliminate duplicated headings.

### P2 — polish and future-proofing

- Add web/tablet maximum widths and responsive layouts.
- Remove history from this ticket's UI contract; P-011-02 owns deletion.
- Standardize feedback, focus restoration, loading/error, and transient states.
- Complete coherent light/dark behavior after policy approval.

If one coherent implementation would be difficult to review, split P0/P1/P2
into child tickets before coding and update `backlog/index.md`. Do not partially
mark this ticket Done.

## Acceptance criteria

- Approved mockups and a design contract cover every route and critical state
  in the matrix.
- Every screen makes current state and primary action apparent, with secondary
  and destructive actions subordinate.
- `DESCANSO` is fully visible on one line on the target iPhone in portrait at
  standard text size without clipping or overlap.
- Accessibility text sizes preserve full phase meaning, primary actions,
  navigation, and form completion without loss of functionality.
- Compact `EN`/`ES` exposes full localized names, current selection, 44 × 44 pt
  targets, visible keyboard focus, and immediate persisted switching without
  resetting timer state or presets.
- Active timer states do not scroll at standard text size; other screens reflow
  or scroll predictably at narrow widths and large text.
- Measured text and component-state contrast meets WCAG 2.2 AA; phase,
  selection, and destructive meaning never depends only on color.
- VoiceOver order, names, roles, state, focus transitions, dialogs, and timer
  announcements are intentional and verified.
- Keyboard users can operate every web control with visible focus, no traps,
  and no ambiguous nested actions.
- English and Spanish fit/reflow for headers, cards, summaries, validation, and
  confirmation dialogs.
- Loading, error/retry, empty, populated, pressed, focused, disabled, selected,
  and destructive states are defined where applicable.
- Timer accuracy, immutable snapshots, language/preset persistence, and
  confirmation behavior remain unchanged.

## Verification

### Automated

- Cover every affected timer and route state.
- Cover Spanish `DESCANSO`, long names, large-text layout behavior, `EN`/`ES`
  visible/accessibility labels, selected state, and immediate switching.
- Cover localized validation, roles/names/states, destructive confirmations,
  loading/error/empty states, and preset interaction boundaries.
- Run:

```powershell
npm.cmd test
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run format:check
npx.cmd expo export --platform web
```

### Browser/runtime

Use `browser-testing-with-devtools` against the production-style web export:

- Check 320, 375, 390, 768, 1024, and 1440 CSS-pixel widths in both locales.
- Inspect output, accessibility tree, heading hierarchy, focus order/visibility,
  keyboard operation, console warnings, and contrast.
- Exercise all routes plus loading, error, empty, selected, edit, confirmation,
  running, paused, and completed fixtures.
- Capture screenshots against approved mockups.

### Physical iPhone

- Verify portrait and supported landscape, safe areas, and keyboard avoidance.
- Test standard and accessibility text sizes in English and Spanish.
- Test normal and between-set rest with full `DESCANSO`.
- Check gym-distance readability, low-precision targets, VoiceOver, reduced
  motion, appearance policy, and destructive confirmations.
- Complete a workout plus create, edit, select, and delete preset flows.

Record device, iOS version, text size, appearance, locale, and result. P-009 may
own final device execution, but incomplete checks must be explicitly handed off.

## Boundaries and open decisions

- Do not change timer-domain behavior or abbreviate phase names.
- Do not weaken language accessibility to make its control smaller.
- Do not add a styling/design dependency solely for this work.
- Do not implement or refine workout history; P-011-02 owns removal.
- Preserve the settled adaptive light/dark policy. Do not silently settle Skip
  placement, language placement, or the largest supported Dynamic Type
  category/fallback; the text policy is explicitly deferred and production UI
  implementation remains blocked.
- Do not copy another timer's proprietary layout, branding, text, or assets.

## Files likely touched

- `src/app/_layout.tsx`
- `src/app/index.tsx`
- `src/app/configure.tsx`
- `src/app/presets.tsx`
- `src/design/tokens.ts`
- `src/features/settings/language-selector.tsx`
- `src/features/timer/timer-screen.tsx`
- `src/features/timer/selected-timer-experience.tsx`
- `src/features/configuration/configuration-editor.tsx`
- `src/features/configuration/new-preset-editor.tsx`
- `src/features/presets/preset-manager.tsx`
- Corresponding route, component, localization, and integration tests

**Estimated scope:** Large; split into approved P0/P1/P2 child tickets before
implementation if one change would be difficult to review or verify.

## Implementation note (2026-10-27)

The repository now has a design contract in `DESIGN.md`; compact `EN`/`ES`
labels retain full localized radio names and selected state; timer text uses
fit-to-width behavior for critical one-line content; and long-form screens use
a centered web/tablet content width. The Expo Router header remains the single
presets page header. Focused automated tests cover the language and timer
behavior.

The product name is settled as TimerGratis in `memory.md`; the earlier
product-name approval blocker is superseded. At the 2026-11-03 review, Skip
placement, appearance, and extreme Dynamic Type behavior still required
explicit decisions. The 2026-11-04 decisions below supersede that historical
appearance blocker.

## Review package and blockers (2026-11-03)

The [source-backed audit and candidate contract](../docs/design/p008-review.md)
records prioritized findings, calculated source-token contrast, decision
alternatives, and the browser/device matrix. The
[standalone bilingual mockup](../docs/design/p008-mockups.html) contains all
critical state concepts with six widths and standard/135% text controls.
These are unapproved design fixtures, not production UI or an iOS text-size
conformance result. Production components and timer behavior were unchanged.

Calculated current-token failures include text on preparation (2.25:1), text
on countdown orange (2.59:1), and identifying default/danger outlines in several
contexts. The report proposes preserving the approved phase backgrounds while
changing foreground treatment after mockup review. The active phase label
currently lacks fit-to-width properties; only the timer digits have them, so
the earlier broad claim about one-line fitting did not establish `DESCANSO` fit.

At the 2026-11-03 handoff, eligible source-audit and review-artifact work was
complete. The remaining runtime/device actions still apply; the design action
below incorporates the 2026-11-04 responses. Unblock by:

1. Completing the requested mockup revisions and obtaining visual-design
   approval; resolving Skip/language placement and the explicitly deferred
   supported Dynamic Type ceiling/fallback. Appearance direction is settled
   as adaptive light/dark. Keep production UI implementation blocked while
   the text policy is deferred and visuals remain unapproved.
2. Restoring a browser automation host, then running the production web export
   through the full width/locale/state, keyboard/focus, accessibility-tree,
   console, screenshot, and computed-contrast matrix. Chrome DevTools MCP is
   unconfigured; the attempted CUA fallback returned `The browser access host
   is unavailable`. No browser pass is claimed.
3. Executing the physical-iPhone/VoiceOver checklist through P-009 and recording
   build, device, iOS, locale, text size, appearance, and observed results.

The UI-skills category CLI also failed with registry `EACCES`; installed skill
instructions were read directly. No dependencies, native configuration, or
timer-domain rules were changed by this review.

## Requested revision and settled direction (2026-11-04)

The product owner selected **Revise before implementation**; the mockups are
not approved. **Adaptive light and dark appearance** is the settled policy.
For the supported-Dynamic-Type/alternate-layout decision, the product owner
selected **Defer this policy and keep UI implementation blocked**. Skip and
language-control placement remain unapproved.

The revised standalone mockup offers System, Light, and Dark review modes.
System follows browser preference changes. Both palettes cover all 23 state
concepts while preserving settled phase backgrounds and explicit readable
phase foregrounds. The 135% preview remains a stress sample, not a supported
text-category ceiling or approved fallback. These controls are review tools;
they do not authorize a new in-app appearance preference.

Structural verification covers 96 mode/system-preference/locale/width/text
combinations, plus system preference changes and explicit-override behavior.
Formatting and whitespace checks apply to the owned artifacts. A single CUA
availability retry still reported the browser access host unavailable, so no
rendered, keyboard, accessibility-tree, VoiceOver, or physical-device pass is
claimed. No production source, native configuration, or dependencies changed.
This ticket remains **Blocked**.
