# P-010 — Prepare the first public release

**Status:** Proposed  
**Depends on:** P-009  
**Enables:** None

## Outcome

Turn the validated MVP into a supportable, privacy-reviewed, legally distributable App Store release candidate with complete product metadata and explicit scope decisions.

## Scope

- Resolve which native extensions, telemetry, and monetization choices belong in the first release.
- Review privacy manifest, permission text, data practices, and App Store privacy answers.
- Record licenses for every sound, icon, font, and image.
- Prepare production build configuration, App Store metadata, screenshots, support URL, and privacy policy.
- Incorporate TestFlight feedback and define release-blocking severity.
- Submit the approved production candidate through EAS Submit.

## Acceptance criteria

- HealthKit, Live Activities, analytics, crash reporting, and monetization are each explicitly included or deferred with documented rationale.
- Privacy disclosures and asset-license records match the actual production build.
- Required App Store metadata, screenshots, support URL, and privacy policy are complete.
- Release-blocking TestFlight findings are resolved and regression checks pass.
- An approved production build is ready for, or has completed, App Store submission.

## Verification

- Audit the binary configuration and user flows against privacy and permission disclosures.
- Run the full quality gate and physical-device regression suite on the production candidate.
- Validate App Store Connect metadata and complete an EAS Submit dry run or submission as appropriate.

## Child-ticket themes for the next iteration

- Optional native-feature scope decisions.
- Analytics/crash policy and privacy review.
- Asset licensing inventory.
- Brand assets and store metadata.
- Privacy policy and support site.
- TestFlight feedback triage.
- Production build and submission checklist.

## Blocking product decisions

Settle HealthKit, Live Activities, analytics, crash reporting, monetization, final branding, privacy-policy hosting, and support-site ownership before release sign-off.

## Child tickets

- [P-010-01 — Investigate cost-recovery monetization](P-010-01-investigate-cost-recovery-monetization.md)
