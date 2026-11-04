# P-009 — Establish and validate the iOS delivery pipeline

**Status:** Blocked
**Depends on:** P-001, P-004, P-005, P-008, P-011
**Enables:** P-010

## Outcome

Produce reproducible signed iOS development and preview builds from Windows, then validate the complete MVP on a physical iPhone under realistic lifecycle and audio conditions.

## Scope

- Configure EAS project, build profiles, credentials workflow, and documented Windows commands.
- Move from Expo Go to a custom development build when native capabilities require it.
- Produce development and preview/TestFlight-capable builds without committing secrets.
- Execute the physical-device test matrix for timing, lifecycle, audio, accessibility, and long sessions.
- Capture build-specific failures and feed fixes back to their owning parent tickets.

## Acceptance criteria

- A contributor following the documentation can request a signed development build from Windows.
- The build installs and launches on a registered physical iPhone.
- A preview/TestFlight candidate is produced through the documented EAS workflow.
- Physical-device checks from `memory.md` have recorded pass/fail evidence and owners for failures.
- Native dependencies and configuration are reproducible from version-controlled project files without tracked credentials.

## Verification

- Run EAS configuration validation and development/preview build commands.
- Install and exercise the build on a physical iPhone.
- Complete and retain the device matrix covering lifecycle, audio, accessibility, Low Power Mode, and drift.

## Child-ticket themes for the next iteration

- Expo/EAS project linkage and build profiles.
- Apple credentials and device-registration runbook.
- Custom development build.
- Preview/TestFlight build.
- Physical-device test matrix and evidence.
- Build-failure triage workflow.

## Blocking decisions and prerequisites

- Decide the final app name, bundle identifier, and minimum supported iOS version.
- Confirm Expo access, active Apple Developer Program membership, and availability of a physical iPhone.

## Orchestration checkpoint — 2026-11-03

The product name and bundle identifier are settled as TimerGratis and
`com.colles.timergratis`; the older decision list above is superseded for those
two facts by `memory.md`. Minimum supported iOS remains an explicit product
decision. The existing unsigned-build workflow does not prove signed EAS or
TestFlight acceptance. Unblock with the required account/project access,
signing and registered-device prerequisites, a candidate containing the current
assets/code, completed P-005/P-008/P-011 acceptance, and observed iPhone results.
No account login, signing, device test, or store upload is claimed in this run.
