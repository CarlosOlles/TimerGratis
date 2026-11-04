# P-011-02 — Remove workout history

**Status:** Blocked
**Parent:** [P-011](P-011-address-physical-iphone-test-findings.md)  
**Depends on:** P-003, P-008-05

## Objective

Remove workout history from the product instead of implementing or repairing
completion persistence.

## Acceptance criteria

- The History route, home/menu entry, placeholder screen, localized history
  copy, route tests, and history-only UI documentation are removed.
- Completing or abandoning a workout does not create or promise a workout
  history record; timer completion, recovery, and reset/abandon behavior remain
  otherwise unchanged.
- P-007 and all P-007 dependencies, future-state requirements, testing rows,
  and persistence guidance are removed or explicitly marked superseded.
- Navigation remains valid on iOS, Android, and web, with no broken typed-route
  references or stale history links.

## Verification

- Update navigation and home-screen tests to prove no history entry or route is
  exposed.
- Search the repository for stale product-facing history requirements and
  review any remaining technical use of the word `history` for relevance.
- Run all quality gates and the web export; manually verify the home/menu and
  workout completion flows on a physical iPhone.

## Boundaries

- Do not replace history with analytics, cloud sync, achievements, or another
  session log.
- Preserve active-session recovery and preset persistence.

## Implementation handoff (2026-10-30)

Repository implementation is complete. Automated results, compatibility evidence,
and the remaining physical-iPhone/listening checklist are recorded in
[`p011-verification.md`](../docs/testing/p011-verification.md).
Status is Blocked until the required device acceptance is observed. The
2026-11-03 orchestration review confirms the next action is the documented
physical-iPhone retest against an identified build, not another implementation.
