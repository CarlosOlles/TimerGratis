# P-010-02 — Resolve provider, privacy, and completion acknowledgment gates

**Status:** Blocked
**Parent:** [P-010](P-010-public-release-readiness.md)
**Depends on:** P-010-01; explicit product/privacy approval

## Outcome

Record the chosen provider and pinned bridge/SDK, country/payment eligibility, licenses, data-flow inventory, consent/ATT position, age-rating/ad-reporting controls, privacy/support URLs, and approved purchase price/product. Define the minimum durable completion acknowledgment without workout history, including retention, schema migration, and idempotency. Approve EN/ES mockups and suppression rules; no ad during work/preparation/pause/configuration/confirmations.

## Acceptance criteria

- A dated product-owner-approved record identifies the provider, pinned bridge/SDK candidate, purchase product/type and price, allowed placements, and applicable countries; unresolved items prevent completion.
- A written approved data-flow/privacy assessment identifies every provider, consent and store endpoint, transmitted fields, retention, consent/ATT position, disclosures, age-rating controls, targeting-information access and inappropriate-ad reporting. It explicitly excludes workout and health data from ad requests.
- An accepted decision record defines the minimum durable completion acknowledgment, schema/version, retention, migration, idempotency and failure behavior without adding workout history; completion ads remain disabled until its implementation is verified.
- Approved EN/ES rest, completion and purchase mockups specify safe-area/layout budgets, supported text categories, slot suppression, failure states and focus behavior. Provider dimensions must fit those budgets.
- The dependency/license assessment records Expo 58/CNG prerequisites, native build and bundle/performance measurements required by P-010-03/05, country/payment eligibility and current primary-source references.
- Approval is recorded with owner and date for each decision. This decision-only ticket adds no production SDK, StoreKit product, tracking, data collection or consent flow; approval does not mark P-010-03/04/05 complete.

## Verification

Review current primary policies, signed-off decisions and data flows; check the approved completion design against domain/persistence invariants. No SDK or production code belongs in this decision ticket.

## Blocking gate

This is a proposal split from P-010-01's accepted product direction on 2026-11-03.
It is not implementation authorization. The dependencies and approvals above
must be resolved before work starts; a request to complete the existing backlog
does not select a provider, privacy/data-flow policy, purchase price, or durable
completion architecture. Do not introduce a backend or workout-history store.
