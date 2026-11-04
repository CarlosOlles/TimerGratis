# P-010-05 — Validate monetization safety and release evidence

**Status:** Blocked
**Parent:** [P-010](P-010-public-release-readiness.md)
**Depends on:** P-010-02, P-010-03, P-010-04, P-009; signed installable build and store/provider test setup

## Outcome

Record device/build-specific full-workout evidence across test-ad success/slow/failure/no-fill, rest→work, interruptions, low power, VoiceOver, EN/ES, large text, purchase cancellation/pending/restoration and relaunch. Prove durable completion precedes ad eligibility without storing workout history. Reconcile actual SDK disclosures, privacy manifest, age rating, ad reporting and App Privacy with approved policy.

## Acceptance criteria

- A physical-iPhone evidence matrix records source SHA, signed build/profile, device/iOS, locale, text category, audio route and pass/fail observations for every approved scenario; neither an authored checklist nor browser results count as device execution.
- Full workouts with successful/slow/failed/no-fill test ads cover rest-to-work, background/foreground, interruption and Low Power Mode. Recorded timer deadlines/progress, cues, controls and completion behavior match the no-ad baseline without visible drift or ad interference.
- EN/ES standard/large Dynamic Type and VoiceOver runs confirm safe areas, reading/focus order, reachable controls, slot suppression and completion summary/Done visibility. Ad reporting/targeting-information access and reduced-motion behavior are exercised on the installed build.
- Store sandbox evidence covers buy, pending, cancellation, failure, verified restoration, offline relaunch and the approved refund/revocation behavior. Known-owned/unknown states cause no ad initialization/request, and no timer capability becomes purchase-gated.
- Observed storage/event evidence proves completion acknowledgment precedes any completion-ad request and duplicate/relaunch processing stays idempotent without workout-history persistence.
- The shipped dependency/SDK data-flow inventory, privacy manifest, App Privacy answers, privacy policy, age-rating/ad controls and purchase metadata are checked against the actual signed binary/configuration and approved decisions; discrepancies are resolved before acceptance.
- Release IPA size and launch/render-performance deltas against the no-ad baseline are measured and reviewed against approved budgets. Every failed matrix row has an owner and reproduction/follow-up; timer isolation, accessibility or privacy failures remain release blockers until retested successfully.
- All required automated gates and the [mandatory isolation Definition of Done](../docs/product/monetization-decision-brief.md) have linked evidence. Plans, approvals or unexecuted handoffs alone cannot mark this verification ticket Done.

## Verification

Run the approved matrix on a physical iPhone; record failures with owners and follow-up tickets. Verify sandbox purchases/restore and measured IPA/performance deltas; no production ad IDs or credentials in repository. Any timer isolation/accessibility/privacy failure blocks release.

## Blocking gate

This is a proposal split from P-010-01's accepted product direction on 2026-11-03.
It is not implementation authorization. The dependencies and approvals above
must be resolved before work starts; a request to complete the existing backlog
does not select a provider, privacy/data-flow policy, purchase price, or durable
completion architecture. Do not introduce a backend or workout-history store.
