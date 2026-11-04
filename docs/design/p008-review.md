# P-008-05 UI audit and review package

Reviewed 2026-11-04. Status: **revisions requested; visual design unapproved;
production UI implementation blocked**.

Open [the standalone mockup](p008-mockups.html) in a browser. Its controls show
English/Spanish, 320/375/390/768/1024/1440 CSS-pixel layouts, standard/135%
text, and System/Light/Dark appearance. System follows the current browser
preference and reacts to preference changes; explicit modes allow comparison.
All scenarios remain visible for comparison. The enlarged text is a layout
stress simulation, not a claim about an iOS Dynamic Type category. The mockup has
no network requests, persistent state, production timer, or external assets.

## Evidence and limits

This review inspected the current three routes and their feature components,
`src/design/tokens.ts`, localization catalogs, and component tests. Findings below
distinguish source facts, calculated contrast, and unexecuted runtime checks.
No screenshot comparison, browser accessibility-tree pass, VoiceOver pass,
keyboard pass, or physical-iPhone pass is claimed.

Local structural verification covers both explicit palettes and System mode
under light and dark preferences across locale, width, and text scale: 96
combinations, producing 23 state concepts each with no missing/undefined
content. Preference-change and explicit-override behavior are checked in the
minimal DOM fixture. Linked local paths exist;
Prettier checks and `git diff --check` passed for these changes. This checks
artifact structure only. No production code changed; repository integration
gates are run by the backlog orchestrator.

`browser-testing-with-devtools` was selected, but no Chrome DevTools MCP server
is configured. The CUA browser fallback failed with `The browser access host is
unavailable`. `npx.cmd ui-skills categories` also failed because the npm registry
request returned `EACCES`; the installed `ui-skills-root` and
`frontend-ui-engineering` instructions were read directly. No dependency or
machine configuration was changed to work around these failures. A single
availability retry on 2026-11-04 returned the same unavailable-host result.

## Source-backed findings

| Priority | Evidence                                                                                                                       | Consequence and proposed work after approval                                                                                                                                        |
| -------- | ------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P0       | `timer-screen.tsx` renders `#f7f8fa` text on preparation `#d69e2e` and countdown `#ef7d22`.                                    | Both fail even the 3:1 large-text threshold. Use dark ink for these two phases; preserve the settled phase backgrounds.                                                             |
| P0       | Active status uses 56-point text without a one-line fitting property. Only the remaining-time text has `adjustsFontSizeToFit`. | `DESCANSO` fit is unproven at narrow widths. Measure actual glyph bounds before deciding a responsive size; never abbreviate the label.                                             |
| P0       | The active screen has four stacked controls, 24-point outer padding, and no scroll container.                                  | Vertical fit, especially large Spanish text, is unproven. Compare the control/layout alternatives below before production changes.                                                  |
| P0       | Native `Alert.alert` owns reset, end, and delete confirmations.                                                                | Native focus, cancel behavior, and web behavior require runtime checks. Component alert mocks do not establish a working browser dialog.                                            |
| P1       | The default border is `#39434d`; inputs and quiet controls use it against dark backgrounds.                                    | Boundary contrast is below 3:1 where a boundary identifies the control. Trial a stronger neutral outline and an explicit focus ring.                                                |
| P1       | Preset cards are selectable `Pressable` parents containing Edit/Delete `Pressable` children.                                   | Independent focus and activation are unproven; separate sibling action targets in the candidate. Preserve whole-card selection where possible without nested interactive semantics. |
| P1       | Configuration inputs show translated error text, but their accessibility hints use raw `error.message`.                        | A Spanish screen-reader hint can remain English. An approved implementation should use one localized error formatter for both.                                                      |
| P1       | Configure always renders the catalog's `newConfiguration` heading, including selected-workout editing.                         | The edit task can be mislabeled as new. Candidate uses create/edit-specific context and a single route heading.                                                                     |
| P1       | The navigator follows the system theme; feature surfaces are fixed dark.                                                       | Appearance is inconsistent. Adaptive light/dark is now settled; apply it coherently after visual-design approval and resolution of the deferred text policy.                        |
| P2       | Form and preset content have a 720-point maximum width; timer content has no maximum width.                                    | Wide active layouts need measurement. Candidate constrains supporting content while retaining a dominant timer.                                                                     |
| P2       | Buttons specify static styles without explicit pressed/focused styles.                                                         | Feedback and visible web focus are unproven. Candidate includes hover, active, disabled, selected, and focus-visible states.                                                        |

Existing strengths remain: mandatory original cues, timestamp-based timer state,
immutable snapshots, explicit phase labels, versioned language preference,
selected-state accessibility metadata, localized visible errors, destructive
confirmation requests, and automatic iOS header/keyboard inset properties.

## Measured source-color contrast

Calculated from the literal sRGB tokens using WCAG relative luminance and
`(lighter + 0.05) / (darker + 0.05)`. Ratios are rounded only for display.
These are color-pair calculations, not rendered-component conformance results.
WCAG AA requires 4.5:1 for normal text, 3:1 for qualifying large text, and 3:1
for required non-text component indicators.

| Source pair                             |   Ratio | Assessment                                            |
| --------------------------------------- | ------: | ----------------------------------------------------- |
| Text / background                       | 18.21:1 | Pass normal text                                      |
| Muted text / background                 | 10.50:1 | Pass normal text                                      |
| Text / preparation                      |  2.25:1 | Fail normal and large text                            |
| Text / countdown orange                 |  2.59:1 | Fail normal and large text                            |
| Text / work                             |  3.19:1 | Pass large text only; smaller normal text must change |
| Text / rest                             |  5.30:1 | Pass normal text                                      |
| Text / paused                           |  4.69:1 | Pass normal text                                      |
| Text / completed                        |  5.39:1 | Pass normal text                                      |
| Border / background                     |  1.92:1 | Insufficient where boundary conveys the control       |
| Border / selected surface               |  1.19:1 | Insufficient as an identifying outline                |
| Selected work border / selected surface |  3.55:1 | Pass non-text threshold                               |
| Danger border / background              |  2.89:1 | Insufficient as the sole identifying boundary         |
| Danger border / rest                    |  1.19:1 | Insufficient as the sole identifying boundary         |
| Proposed dark ink / preparation         |  8.10:1 | Pass normal text                                      |
| Proposed dark ink / countdown orange    |  7.03:1 | Pass normal text                                      |
| Proposed dark ink / work                |  5.70:1 | Pass normal text                                      |

Candidate controls use independent themed surfaces and labels rather than
depending on phase-colored boundaries. Light mode uses pale neutral surfaces,
dark ink, and a deep green accent; dark mode retains dark neutral surfaces,
light ink, and a pale green accent. Preparation, work, rest, countdown, paused,
and completion backgrounds remain identical between appearances, with explicit
dark ink on preparation/work/countdown and light ink on rest/paused/completion.
Proposed colors still need rendered state measurements after review.

## Candidate contract for review

- Keep 4/8/16/24/32 spacing and the settled green work, red rest, and stable
  orange final-three-second backgrounds. Use phase text plus time/progress so
  meaning never depends on color.
- Use tabular timer digits, a semantic page title, a distinct phase/status
  role, and readable round/set progress. Keep full `DESCANSO`.
- Treat remaining time, phase, progress, primary control, then secondary and
  destructive controls as the reading and visual order.
- Minimum targets remain 44 points; primary workout controls remain at least
  56 points. Secondary controls can wrap their labels without losing action
  meaning. The mockup's 320-pixel surface is a stress case, not an approved
  minimum device declaration.
- Keep active screens without scrolling at standard text on the approved
  target iPhone. Other routes scroll vertically below a single header; form
  fields and save remain reachable when the keyboard is open.
- Give forms persistent labels, explicit seconds/count units, localized error
  messages, an error summary/first-invalid-field focus destination, and a
  create/edit-specific task title. Never mutate the active timer snapshot.
- Preserve the compact EN/ES control with full language names, group label,
  explicit selected state, and an independent focus ring. Its current idle
  location is retained in this draft; relocation requires review.
- Selected presets have a stronger outline plus textual/checkmark evidence in
  the mockup. The checkmark's accessible description must not duplicate the
  selected-state announcement. Edit/Delete remain independent targets.
- Loading communicates progress without a compulsory animation. Errors have
  a retry action. A Classic-only list explains that more presets may be added;
  it never pretends no usable preset exists.
- Destructive dialogs state consequence, keep a safe cancel action, move focus
  into the dialog, contain keyboard focus, allow safe dismissal, then restore
  focus to the initiating control. Native behavior must be verified separately.
- Do not announce timer ticks. Review a once-per-phase transition announcement
  and a once-per-completion announcement on VoiceOver before adopting it.
- No nonessential motion. Keep countdown orange stable; honor reduced motion
  for any subsequent navigation or state transition.
- Follow the settled adaptive light/dark policy across page chrome, controls,
  forms, selected cards, errors, loading states, and dialogs. Product appearance
  follows the system consistently. System preference is the preview default;
  explicit Light/Dark controls are review tools, not a new product setting.
  Preserve settled phase colors in both appearances.

## Decisions needed before production changes

| Decision          | Reviewable alternatives                                                                                   | Current status                                                                                |
| ----------------- | --------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Skip placement    | Retain a visible secondary Skip; or move it to an accessible More menu while keeping Pause/Resume direct. | Open. Mockup retains a visible action as a comparison baseline, not approval.                 |
| Appearance        | Adaptive light and dark feature/navigation surfaces.                                                      | Settled 2026-11-04. Revised palette treatments are draft and unapproved.                      |
| Extreme text      | Reflow compact controls with full phase meaning; or a separately approved accessible alternate layout.    | Explicitly deferred 2026-11-04; keep UI implementation blocked. 135% is a stress sample only. |
| Language location | Retain current idle control; or move to a clearly named idle settings destination.                        | Existing location retained pending review.                                                    |

The name **TimerGratis** and `com.colles.timergratis` are already settled in
`memory.md`. P-008-05's older statement that the name remains unapproved is
stale and must not reopen that decision.

On 2026-11-04 the product owner chose **Revise before implementation**, not
mockup approval, and selected **Adaptive light and dark appearance**. The
product owner also chose **Defer this policy and keep UI implementation
blocked** for the all-Dynamic-Type/alternate-layout decision. These explicit
answers settle the appearance direction but authorize no production UI work.
Skip and language placement remain unapproved.

## Verification matrix and device handoff

The HTML includes idle, preparation, work, rest, between-set rest, countdown,
paused, completed, configuration/edit, configuration errors, preset list,
preset edit, Classic-only state, loading, error/retry, and reset/end/delete
confirmation concepts. Each can be compared in both locales, text scales, and
appearances, including system-following preview behavior.
Disabled and selected controls are included. It is a design fixture, not
automated evidence about the production implementation.

| Check                                                  | Evidence now                                                          | Remaining execution                                             |
| ------------------------------------------------------ | --------------------------------------------------------------------- | --------------------------------------------------------------- |
| Six widths × two locales × standard/large × light/dark | Controls and fixtures authored; structural checks include System mode | Browser render, screenshots, clipping/scroll measurements       |
| All three production routes and timer states           | Source audit and existing test inspection                             | Browser/AX/console checks against production web export         |
| Keyboard and visible focus                             | Candidate states defined                                              | Tab/Shift+Tab/Enter/Space/Escape, dialog focus and restoration  |
| Color contrast                                         | Source token calculations above                                       | Candidate and production computed colors in every control state |
| iOS safe area and keyboard                             | Inset properties present in source                                    | Installed iPhone, EN/ES, standard/large text, form keyboard     |
| VoiceOver and motion                                   | Reading/focus/announcement policy proposed                            | Physical VoiceOver, reduced motion, phase changes and dialogs   |
| Complete user flow                                     | Existing automated assertions remain intact                           | Workout plus create/edit/select/delete, both locales            |

P-009 owns the physical run. Record build SHA/profile, iPhone model, iOS version,
orientation, locale, text category, appearance, reduced-motion state, observed
result, and screenshot/reproduction for each failure. The existing P-006-07,
P-008-02/03/04 device gates remain open; this source audit cannot close them.

Production UI work remains blocked while the Dynamic Type policy is deferred
and visual revisions are unapproved. After those blockers resolve, split
implementation by coherent P0/P1/P2 outcomes and run the
repository's full quality gates and web export. Do not mark P-008-05 Done until
approved mockups, production fixes, browser evidence, and the device handoff
criteria in the ticket are satisfied.

## Primary references checked

- [WCAG 2.2](https://www.w3.org/TR/WCAG22/): contrast, reflow, keyboard, focus,
  and target-size criteria.
- [React Native 0.88 accessibility](https://reactnative.dev/docs/accessibility):
  native labels, roles, state, and platform differences.
- [Apple layout guidance](https://developer.apple.com/design/human-interface-guidelines/layout):
  reference URL verified; content was unavailable to the text reader, so this
  report does not attribute new Apple-specific claims to an unread page.
- [Expo SDK 58 reference](https://docs.expo.dev/versions/v58.0.0/) and
  [documentation index](https://docs.expo.dev/llms.txt) were opened. No Expo or
  React Native production APIs were changed in this review package.
