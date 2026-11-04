# P-010-03 — Implement approved isolated ad and purchase adapters

**Status:** Blocked
**Parent:** [P-010](P-010-public-release-readiness.md)
**Depends on:** P-010-02; explicit SDK/StoreKit implementation approval

## Outcome

Implement only the approved provider/CNG configuration and one-time non-consumable entitlement/restore flow outside the timer domain. Resolve entitlement before ad initialization; unknown or purchased suppresses ad requests. Ad/purchase/consent failures cannot change deadlines, snapshots, reconciliation, cues, or completion. Add approved durable acknowledgment without history and version all new persisted data.

## Acceptance criteria

- The approved pinned native integration is implemented behind injectable provider/store ports outside `src/domain/timer/`, expressed through CNG/config plugins, and compiles in a signed development build. No generated native project is tracked.
- Automated tests compare complete timer event/deadline traces against an ad-free baseline for successful, delayed, thrown, no-fill, consent-denied, malformed and stale callbacks; phase deadlines, reconciliation, cue events, configuration snapshots and completion idempotency are unchanged.
- Verified purchase, cancellation, pending, failure, refund/revocation and restoration states follow the approved entitlement policy. Tests prove unknown or purchased entitlement suppresses ad initialization/requests, duplicate callbacks do not grant duplicate actions, and an offline relaunch does not silently treat unknown ownership as unpaid.
- Every new persisted document has a versioned validated schema and tests for round trips, supported migrations, corrupt/unsupported input and interrupted writes. Existing presets and active-session recovery remain preserved.
- The approved durable completion acknowledgment is implemented and tested for write success/failure, duplicate completion and relaunch. Completion ad eligibility cannot precede acknowledged storage; no workout-history store is introduced.
- Late loads are invalidated on ineligible phase changes, purchase or disposal; adapter errors are isolated and cannot dispatch timer commands. The implementation meets the [mandatory isolation Definition of Done](../docs/product/monetization-decision-brief.md).
- Repository gates, Expo Doctor and web export pass, signed-build evidence is linked, and remaining physical-device scenarios are explicitly handed to P-010-05. Product approval alone cannot satisfy implementation acceptance.

## Verification

Use fake provider/store ports to prove identical timer event/deadline traces across success, delay, throw, no-fill, consent denied, purchase pending/cancelled/restored and malformed data. Run all repository gates, Expo Doctor, web export and a signed EAS development build.

## Blocking gate

This is a proposal split from P-010-01's accepted product direction on 2026-11-03.
It is not implementation authorization. The dependencies and approvals above
must be resolved before work starts; a request to complete the existing backlog
does not select a provider, privacy/data-flow policy, purchase price, or durable
completion architecture. Do not introduce a backend or workout-history store.
