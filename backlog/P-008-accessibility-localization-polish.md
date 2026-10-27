# P-008 — Complete accessibility, localization, and visual polish

**Status:** In progress
**Depends on:** P-003, P-005, P-006, P-007  
**Enables:** P-009

## Outcome

Make the complete MVP understandable and operable in English and Spanish across supported accessibility settings and realistic gym conditions.

## Scope

- Centralize and translate all user-facing strings in English and Spanish.
- Add meaningful accessibility roles, names, values, hints, and focus behavior.
- Verify sufficient contrast, Dynamic Type behavior, touch targets, and non-color state indicators.
- Respect reduced-motion settings and avoid unnecessary active-timer animation.
- Apply a consistent dark, gym-friendly design system and supported appearance behavior.
- Resolve overflow and layout issues in key screens and states.

## Acceptance criteria

- Every MVP screen and state is usable in English and Spanish without clipped critical content.
- Core flows are operable with VoiceOver and expose current timer status meaningfully.
- Phase meaning never relies on color alone, and contrast meets the chosen accessibility standard.
- Supported Dynamic Type sizes preserve access to essential information and controls.
- Reduced-motion preferences are honored and the active timer requires no scrolling.

## Verification

- Automated tests detect missing translation keys and cover essential accessibility labels/states.
- Manual checks cover both languages, large text, reduced motion, light/dark behavior, and contrast.
- Physical-iPhone checks cover VoiceOver and readability at a typical gym viewing distance.

## Child-ticket themes for the next iteration

- Localization foundation and English/Spanish catalogs.
- Accessible semantics and announcements.
- Dynamic Type and responsive layout.
- Contrast and non-color phase treatment.
- Reduced-motion behavior.
- Cross-screen visual-system polish.

## Product decision

Settle the final product name before the release localization pass; temporary working-name strings must remain centralized.

## Child tickets

- [P-008-01 — Strengthen the active rest visual](P-008-01-strengthen-rest-visual.md)
- [P-008-02 — Fix the presets header and safe-area overlap](P-008-02-fix-presets-header-overlap.md)
- [P-008-03 — Add English and Spanish language selection](P-008-03-add-english-spanish-language-control.md)
- [P-008-04 — Show localized motivation after workout completion](P-008-04-show-localized-completion-motivation.md)
