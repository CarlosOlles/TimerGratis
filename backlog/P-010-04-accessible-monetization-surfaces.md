# P-010-04 — Implement approved accessible localized monetization surfaces

**Status:** Blocked
**Parent:** [P-010](P-010-public-release-readiness.md)
**Depends on:** P-010-02, P-010-03; approved mockups and supported text-size policy

## Outcome

Implement approved rest/between-set/completion slots and idle/completed Remove Ads entry. Keep summary, Done and all active controls operable. Suppress slots before they compete for space; stable phase layout; safe-area and EN/ES support. No automatic purchase/consent sheets during a workout, no overlay/interstitial/audio creative. Handle every mockup state and focus restoration.

## Acceptance criteria

- Component tests prove ads are eligible only in approved rest/between-set states or after durable completion acknowledgment. Preparation, work, pause, configuration, destructive confirmations, unknown/owned entitlement and insufficient space suppress them.
- Rendered EN/ES checks at 320/375/390px and the approved standard/large text sizes show phase, remaining time, progress, primary/secondary controls and completion Done action unobscured and operable. Active timers require no scrolling at the approved supported sizes; omit the ad before reducing essential content.
- Loaded, loading, no-fill, malformed, failed and removed creatives keep the approved reserved layout stable for the phase, introduce no autoplay audio/overlay/focus grab, and cannot reappear from stale loads after eligibility ends.
- The implemented Remove Ads screen shows the App Store localized price and one-time product description, exposes Restore and Back, and covers pending/cancelled/error/owned/unavailable states in both catalogs. It does not open automatically during a workout.
- Keyboard/accessibility-tree checks establish meaningful roles, labels and state, logical reading order, visible/unobscured focus, no ad focus trap and restoration to the purchase entry on return. Loading/no-fill ads remain absent from the accessibility tree; purchase status is announced only on its settings screen.
- Required component tests, repository gates and web export pass; browser screenshots/results are linked and native safe-area/Dynamic Type/VoiceOver acceptance is handed to P-010-05. An approved mockup alone cannot satisfy this implementation ticket.

## Verification

Component tests cover locales, eligibility, unknown/owned entitlement, pending/error/restore and focus order. Browser checks cover narrow/large text/keyboard. Run repository gates and web export; hand off native VoiceOver/Dynamic Type to P-010-05.

## Blocking gate

This is a proposal split from P-010-01's accepted product direction on 2026-11-03.
It is not implementation authorization. The dependencies and approvals above
must be resolved before work starts; a request to complete the existing backlog
does not select a provider, privacy/data-flow policy, purchase price, or durable
completion architecture. Do not introduce a backend or workout-history store.
