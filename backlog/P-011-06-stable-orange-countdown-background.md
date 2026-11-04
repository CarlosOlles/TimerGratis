# P-011-06 — Use a stable orange countdown background

**Status:** Blocked
**Parent:** [P-011](P-011-address-physical-iphone-test-findings.md)  
**Depends on:** P-003-01

## Objective

Use one stable orange background throughout the final three seconds instead of
alternating yellow and orange.

## Acceptance criteria

- Preparation, work, and rest/between-set-rest countdown emphasis uses the
  shared orange token at 3, 2, and 1 seconds with no color alternation.
- Remaining time and phase text continue to communicate countdown state, so
  color is not the only indicator.
- Normal phase colors, paused/completed presentation, reduced-motion behavior,
  contrast, and timer-domain events remain unchanged.

## Verification

- Update timer-screen tests to assert the same orange background for 3, 2, and
  1 seconds across affected phases and the normal background outside countdown.
- Run all quality gates and the web export.
- Verify the full countdown on a physical iPhone with standard and increased
  text sizes and record contrast evidence.

## Boundaries

- Do not add flashing, animation, or another alternating visual treatment.

## Implementation handoff (2026-10-30)

Repository implementation is complete. Automated results, compatibility evidence,
and the remaining physical-iPhone/listening checklist are recorded in
[`p011-verification.md`](../docs/testing/p011-verification.md).
Status is Blocked until the required device acceptance is observed. The
2026-11-03 orchestration review confirms the next action is the documented
physical-iPhone retest against an identified build; P-008-05 separately owns
the existing countdown contrast failure.
