# P-010-01 — Investigate cost-recovery monetization

**Status:** Proposed  
**Parent:** [P-010](P-010-public-release-readiness.md)  
**Depends on:** P-003

## Objective

Identify a proportionate way for the app to recover the mandatory €99 annual
Apple Developer Program fee without turning profit maximization into a product
goal or compromising the timer experience.

The preferred hypothesis to evaluate first is showing ads only while the timer
is in a rest or between-set-rest phase. An ad must never pause, delay, obscure,
reset, or otherwise affect the countdown.

## Investigation scope

- Estimate the usage and ad impressions required to recover approximately €99
  per year, including ad-network and App Store deductions where applicable.
- Evaluate rest-only ads against less intrusive alternatives such as a tip jar,
  optional one-time support purchase, or another cost-recovery model.
- Check current Apple App Review, privacy, consent, age-rating, and advertising
  requirements, and document the sources and the date reviewed.
- Assess candidate ad providers for Expo SDK 58 and CNG compatibility, native
  dependency and EAS-build impact, maintenance, privacy/data collection,
  consent requirements, geographic availability, minimum payout, and licensing.
- Prototype or mock the rest-state placement closely enough to determine
  whether the timer, phase label, progress, and controls remain continuously
  visible and accessible on the target iPhone.
- Define failure behavior for unavailable, slow, malformed, or blocked ads. The
  timer must continue normally and the layout must remain usable without an ad.
- Compare expected revenue with implementation, compliance, moderation,
  maintenance, accessibility, and user-experience costs.

## Acceptance criteria

- A dated decision brief compares rest-only advertising with at least two less
  intrusive cost-recovery options and recommends adoption, a different model,
  or no monetization.
- Revenue estimates state their assumptions and show whether recovering the
  €99 annual fee is realistically achievable without designing for profit.
- The rest-only ad assessment proves that ad loading and display are isolated
  from timer state, deadlines, reconciliation, cues, and controls.
- The brief records applicable Apple and provider rules, privacy disclosures,
  consent needs, data flows, age-rating implications, and Expo/EAS integration
  constraints using current primary sources.
- A rest-screen mockup covers standard and large Dynamic Type, VoiceOver,
  narrow-iPhone layout, failed/no-fill loading, and both English and Spanish.
- Any recommended implementation is split into separately reviewable backlog
  tickets and remains blocked until the product owner approves the model.

## Verification

- Review calculations and assumptions against current provider documentation
  and realistic low-volume usage scenarios.
- Review the decision brief against current Apple documentation and App Store
  Review Guidelines before accepting its recommendation.
- Validate the mockup on a narrow viewport and hand off a physical-iPhone check
  for readability, uninterrupted countdown visibility, and control access.
- Confirm that this investigation introduces no SDK, tracking, consent flow,
  account system, or production ad code.

## Boundaries

- This ticket investigates and recommends; it does not authorize monetization
  implementation or adding an advertising SDK.
- Do not collect or share personal, health, workout, or device data merely to
  improve ad targeting. Contextual/non-personalized advertising is the default
  hypothesis if advertising remains viable.
- Do not show ads during preparation, work, pause, completion, configuration,
  or destructive confirmation flows without a later explicit product decision.
- Do not let ad availability, rendering, or interaction influence timer-domain
  state or the absolute deadline used for the countdown.

## Deliverables

- Dated monetization decision brief with sources and revenue assumptions.
- Rest-state ad mockup and accessibility notes.
- Follow-up implementation, privacy, and device-verification tickets only if
  the product owner approves a monetization model.

**Estimated scope:** Small (research and product decision; no production code)
