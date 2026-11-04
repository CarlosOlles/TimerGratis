# P-010-01 — Investigate cost-recovery monetization

**Status:** Blocked
**Parent:** [P-010](P-010-public-release-readiness.md)  
**Depends on:** P-003

## Objective

Identify a proportionate way for the app to recover the mandatory €99 annual
Apple Developer Program fee without turning profit maximization into a product
goal or compromising the timer experience.

The selected direction to evaluate is keeping the app free to download and use,
showing ads only during rest, between-set rest, or after durable workout
completion, and offering a one-time in-app purchase that removes ads. An ad
must never pause, delay, obscure, reset, or otherwise affect the countdown or
completion experience. A low-price paid app is rejected because it conflicts
with free access.

## Investigation scope

- Estimate the usage and ad impressions required to recover approximately €99
  per year, including ad-network and App Store deductions where applicable.
- Evaluate rest-and-completion ads with a one-time Remove Ads purchase against
  less intrusive alternatives such as a tip jar, support-only purchase, or no
  monetization.
- Check current Apple App Review, privacy, consent, age-rating, and advertising
  requirements, and document the sources and the date reviewed.
- Assess candidate ad providers for Expo SDK 58 and CNG compatibility, native
  dependency and EAS-build impact, maintenance, privacy/data collection,
  consent requirements, geographic availability, minimum payout, and licensing.
- Prototype or mock the rest and post-completion placements closely enough to
  determine whether timer information, completion results, navigation, and
  controls remain continuously visible and accessible on the target iPhone.
- Define failure behavior for unavailable, slow, malformed, or blocked ads. The
  timer must continue normally and the layout must remain usable without an ad.
- Compare expected revenue with implementation, compliance, moderation,
  maintenance, accessibility, and user-experience costs.

## Acceptance criteria

- A dated decision brief compares rest-and-completion advertising with a
  one-time Remove Ads purchase against at least two alternatives and recommends
  adoption, a different model, or no monetization.
- Revenue estimates state their assumptions and show whether recovering the
  €99 annual fee is realistically achievable without designing for profit.
- The ad assessment defines a mandatory Definition of Done proving that ad
  loading, display, failure, and purchase state are isolated from timer state,
  deadlines, reconciliation, cues, completion persistence, and controls.
- The brief records applicable Apple and provider rules, privacy disclosures,
  consent needs, data flows, age-rating implications, and Expo/EAS integration
  constraints using current primary sources.
- Rest and completion mockups cover standard and large Dynamic Type, VoiceOver,
  narrow-iPhone layout, Remove Ads, failed/no-fill loading, and both English and
  Spanish.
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

## Optional implementation skills

- Use `ui-skills-root` to select only the UI-skills context needed for the rest
  and completion mockups.
- `improve-ui` may help assess the mockup against the existing timer hierarchy;
  `baseline-ui` may help refine spacing, typography, and placement without
  reducing countdown or control prominence.
- `fixing-accessibility` may support the mockup's large-text, VoiceOver,
  keyboard/web, contrast, focus, and no-fill/error-state review. Native React
  Native semantics and the required physical-iPhone handoff remain
  authoritative.
- `fixing-motion-performance` may be used if a candidate format includes
  motion, so ad animation cannot degrade timer rendering or conflict with
  reduced-motion behavior.
- `create-design-md` may capture an approved monetization-surface design
  contract if the investigation recommends implementation.
- `fixing-metadata` is relevant only to a separately approved public HTML
  support, privacy, or marketing surface; it does not expand this ticket's
  scope or authorize creating that surface.

These skills are optional aids. They do not authorize an ad SDK, tracking,
production monetization, or a decision that bypasses current Apple/provider
sources and explicit product-owner approval.

## Boundaries

- This ticket investigates and recommends; it does not authorize monetization
  implementation or adding an advertising SDK.
- Do not collect or share personal, health, workout, or device data merely to
  improve ad targeting. Contextual/non-personalized advertising is the default
  hypothesis if advertising remains viable.
- Do not show ads during preparation, work, pause, configuration, or destructive
  confirmation flows. Post-completion is eligible only after completion is
  durably recorded and results, controls, and navigation remain unobstructed.
- Do not let ad availability, rendering, or interaction influence timer-domain
  state or the absolute deadline used for the countdown.

## Deliverables

- Dated monetization decision brief with sources and revenue assumptions.
- Rest-state ad mockup and accessibility notes.
- Follow-up implementation, privacy, and device-verification tickets only if
  the product owner approves a monetization model.

**Estimated scope:** Small (research and product decision; no production code)

## Investigation result (2026-10-28)

The dated decision brief is in
`docs/product/monetization-decision-brief.md`; the rest-state concept and
accessibility/failure specification are in
`docs/product/rest-ad-mockup.md`. The selected direction is a free app with ads
limited to rest and post-completion surfaces plus a one-time Remove Ads
purchase. A low-price paid app is rejected. No SDK, StoreKit product, tracking,
consent flow, account, or production ad code was added.

This ticket remains In progress until completion and Remove Ads states are
added to the mockup/specification and it receives its
narrow-viewport/physical-iPhone review. Monetization implementation remains
blocked on separately reviewable product, compliance, implementation, and
verification tickets.

## Repository handoff (2026-11-03)

- Refreshed the brief against current Apple, Google and Invertase primary
  sources; added conservative low-volume/fill assumptions and the distinction
  between non-personalized advertising and no data collection.
- Added [the interactive review mockup](../docs/product/monetization-mockup.html)
  and extended [the specification](../docs/product/rest-ad-mockup.md) to rest,
  completion and Remove Ads in English/Spanish, standard/150% text, and loaded,
  pending, cancelled/no-fill, failed, restored and unknown-entitlement states.
- Split separately gated proposals into P-010-02 through P-010-05. These do not
  authorize a dependency, SDK, StoreKit product or privacy/data-flow choice.
- Identified a prerequisite: completion ads need an approved durable
  acknowledgment without recreating workout history. A pure completed domain
  transition alone does not satisfy durable recording.
- Static verification passed: JavaScript syntax, unique/referenced HTML IDs,
  absence of external mockup resources, local document links and revenue
  arithmetic. Prettier passed for the three product artifacts; backlog files
  are excluded by the repository formatter. The scoped diff whitespace check
  passed. No production code or dependencies changed, so Jest and native
  rebuilds were not required for this documentation-only ticket work.

Remaining acceptance is blocked on a working browser-control environment for
rendered narrow-viewport, keyboard/focus and accessibility-tree review, followed
by the handed-off physical-iPhone/Dynamic Type/VoiceOver matrix. The connected
browser host was unavailable during this batch; no screenshot, layout fit or
device pass is claimed. The text-scale option is a layout-pressure concept,
not a native Dynamic Type simulation. Restore browser access and run the
mockup's full state matrix at 320/375/390px, then record build/device-specific
native review before marking Done. Source/static checks cannot substitute for
these results.
