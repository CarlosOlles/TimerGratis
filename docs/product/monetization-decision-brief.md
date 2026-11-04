# Cost-recovery monetization decision brief

**Reviewed:** 2026-11-03 (primary-source refresh; not implementation approval)

**Ticket:** P-010-01  
**Decision:** Keep the app free to download and use. Investigate an ad-supported
version with ads limited to eligible rest and post-completion surfaces, plus an
optional one-time in-app purchase that removes ads. Reject a low-price paid app
because charging before download conflicts with the product's free-access goal.
This decision selects a product direction; it does not yet approve an ad SDK,
StoreKit implementation, tracking, or consent flow.

## Cost and calculation assumptions

Apple currently lists the Developer Program at USD 99 per membership year, in
local currency where available. This brief uses the ticket's approximately
EUR 99 annual target; the actual renewal invoice is authoritative.

Advertising revenue is estimated as:

`required impressions = 99 / eCPM * 1,000`

Because no provider promises an eCPM, the table is a sensitivity analysis, not
a forecast. The eCPM assumption represents publisher proceeds after the ad
network's share, before tax, currency conversion, and later adjustments; do not
subtract an App Store purchase commission from this advertising calculation.

| Assumed publisher eCPM | Annual impressions for EUR 99 | Monthly Classic workouts at 7 rest + 1 completion impression |
| ---------------------: | ----------------------------: | -----------------------------------------------------------: |
|               EUR 0.50 |                       198,000 |                                                        2,063 |
|               EUR 2.00 |                        49,500 |                                                          516 |
|               EUR 5.00 |                        19,800 |                                                          207 |

The workout column assumes one eligible impression in each of Classic's seven
normal rests and one after completion, perfect fill, no blocked/failed loads,
and no frequency limit. Those assumptions are deliberately optimistic. AdMob's
EUR payment threshold is EUR 70, so even revenue that eventually covers the fee
may remain unpaid for most of a low-volume year.

A more conservative planning case allows four eligible opportunities per
workout and 50% fill, yielding two impressions per completed workout. At EUR
2 eCPM, 100 monthly workouts produce EUR 4.80 annually; 500 produce EUR 24;
about 2,063 monthly workouts would be needed to cover EUR 99. Consent refusal,
large-text suppression, purchases, short rests, and frequency limits reduce
delivery further. These are scenario inputs, not measured fill or revenue.
One rest is not automatically one payable impression: provider visibility and
refresh rules still apply. Google documents refresh only while its banner is
visible; never force a request per phase to manufacture inventory.
[Google banner guidance](https://developers.google.com/admob/ios/banner).

For a voluntary in-app support purchase, Apple's published commission is 30%,
or 15% for eligible Small Business Program participants. Ignoring VAT, price
tier rounding, refunds, and currency conversion, EUR 99 net requires about EUR
141.43 gross at 30% or EUR 116.47 at 15%. At a nominal EUR 1.99 this is roughly
72 or 59 purchases; at EUR 4.99 it is roughly 29 or 24 purchases. App Store
Connect proceeds must replace these planning figures before implementation.

## Options

| Model                                                       | Cost-recovery potential                                                                                                                         | Product/privacy cost                                                                                                                                                             | Assessment                                                                                                                                                                        |
| ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Free, ad-supported use with one-time Remove Ads purchase    | Rest and completion impressions contribute ad revenue; purchases provide a privacy-friendlier path for users who prefer no ads                  | Native ad SDK and StoreKit, development builds, consent/privacy UI, purchase restoration, ad reporting, age-rating review, no-fill handling, accessibility, and distraction risk | Preferred direction to assess. All timer functionality remains free; payment removes ads only. Ads must never affect timer behavior or access to completion results and controls. |
| Rest-and-completion contextual ads without a removal option | Requires roughly 19,800-198,000 annual impressions in the sensitivity range, with completion adding at most one impression per finished workout | Same advertising obligations, without a paid escape hatch for users who object to ads                                                                                            | Viable only as a fallback. Inferior to offering Remove Ads because the product can remain free while respecting user preference.                                                  |
| Optional one-time support purchase with no ads              | Tens of supporters could cover the fee                                                                                                          | StoreKit product, purchase state/error handling, App Review configuration, and localized disclosure; no ad profiling                                                             | Lowest-privacy-cost monetized option, but relies entirely on voluntary support and does not implement the requested free/ad-supported model.                                      |
| Low paid-app price                                          | Predictable proceeds per download                                                                                                               | Adds acquisition friction before trust is established; price/localization/store administration                                                                                   | Rejected. Up-front payment conflicts with the requirement that the app be free to obtain and use.                                                                                 |
| No monetization                                             | No direct recovery                                                                                                                              | Owner absorbs the annual fee                                                                                                                                                     | Remains the operational fallback if advertising cannot satisfy the mandatory timer-safety, privacy, accessibility, or review requirements.                                        |

## Rest-and-completion ad architecture assessment

If advertising is approved later, it must live in a platform adapter and a
presentation component outside `src/domain/timer/`. Timer state determines only
whether an ad slot is eligible to be visible; ad load, consent, render, click,
failure, and dismissal events must never dispatch timer transitions or change
`phaseEndsAtMs`. The slot reserves its full layout height before a request. A
timeout, no-fill, malformed creative, offline state, or blocked request leaves a
neutral empty surface and the timer continues unchanged.

Only normal rest, between-set rest, and post-completion are eligible. Completion
becomes eligible only after an approved durable completion acknowledgment, and
completion persistence must not depend on the ad request or result. A pure
domain transition is not durable storage. Workout history has been removed and
must stay removed: defining the minimum acknowledgment, retention, idempotency,
and migration behavior is a prerequisite of P-010-02, not permission to add a
workout-history store. Until that gate is resolved, completion ads stay disabled.
The completed summary, repeat/new-workout actions, and navigation remain
immediately visible and operable; an ad must not gate, delay, replace, or cover
them. Preparation, work, pause, configuration, and confirmation states are not
eligible. During rests, countdown, phase, progress, primary control, Skip,
reset, and end controls remain continuously visible and operable. No
interstitial or rewarded format is acceptable because it could obscure,
interrupt, or condition access to the timer or its outcome.

Completion was excluded from the earlier rest-only proposal as a conservative
boundary around the workout flow, not because completion inherently needs an
active deadline. It is eligible when completion has already been recorded and
the ad is a non-blocking companion surface. This also avoids the greater timing
risk of relying only on active-rest impressions.

### Mandatory Definition of Done for any ad implementation

- Ad loading, rendering, failure, dismissal, purchase state, and consent state
  never pause, delay, skip, reset, reconcile, or otherwise transition the timer.
- Ads never change `phaseEndsAtMs`, remaining-time calculations, cue delivery,
  active-configuration snapshots, completion persistence, or event idempotency.
- The timer and completion experience behave identically when the network is
  offline, an ad is slow or malformed, consent is unavailable, inventory has no
  fill, the ad SDK throws, or the user has purchased Remove Ads.
- Timer information and controls remain visible, responsive, and accessible;
  ads never block interaction, take focus unexpectedly, cause layout shift, or
  require dismissal to continue or leave a workout.
- The Remove Ads purchase changes ad eligibility only. It does not unlock timer
  features, improve timing behavior, or create a separate paid app binary.
- Automated tests prove domain and orchestration isolation, and physical-iPhone
  checks cover an entire workout with successful, slow, failed, and absent ads.
  Any failure of these conditions blocks release.

The leading Expo candidate is `react-native-google-mobile-ads`, which documents
an Expo config plugin and therefore introduces native code, CNG configuration,
EAS development builds, physical-device validation, an AdMob account, app IDs,
and consent handling. It is not bundled in Expo Go. No package or SDK is added
by this investigation.

### Candidate assessment and release gates

| Candidate                                          | Compatibility / operational assessment                                                                                                                                                                                                                                                                                                                                                                                 | Outcome                                                                                  |
| -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| AdMob via Invertase React Native Google Mobile Ads | Maintainer documents a config plugin and development builds; current prerequisites include RN 0.86+, New Architecture and iOS 15.1+. The project's RN 0.88 meets the listed RN floor, but this is not proof of Expo 58 compatibility. A pinned-version CNG/EAS spike, license/SDK-terms inventory and device tests are required. EUR payout threshold is EUR 70; account eligibility depends on country and sanctions. | Leading candidate for a separately approved spike, not an approved dependency.           |
| Direct Google Mobile Ads iOS SDK                   | Official native iOS SDK; requires a maintained Expo-compatible native adapter/config plugin and cross-platform fallback. Avoiding a community bridge transfers maintenance, privacy manifest and native upgrade work to this project.                                                                                                                                                                                  | Excessive integration ownership for the small target unless the maintained bridge fails. |
| No advertising provider                            | No native ad code, payout threshold, consent infrastructure, creative moderation, or provider SDK data flows. Owner funds renewal or separately approves a support-only IAP.                                                                                                                                                                                                                                           | Operational fallback if any safety, privacy or accessible-layout gate fails.             |

The bridge is Apache-2.0 licensed; Google's SDK terms are separate. Pin and
record both before shipping. Verify the owner's account country against
Google's availability list (Spain is listed), sanctioned-market restrictions,
payment verification and tax requirements; availability does not promise fill.
The reviewed maintainer docs demonstrate active documentation, not a support
SLA or guaranteed future maintenance. No precise bundle-size claim is made:
measure the signed release IPA delta and launch/render performance in the spike.
[Prerequisites](https://docs.page/invertase/react-native-google-mobile-ads/prerequisites),
[Expo installation](https://docs.page/invertase/react-native-google-mobile-ads/installation/expo),
[bridge license](https://github.com/invertase/react-native-google-mobile-ads/blob/main/LICENSE),
[AdMob availability](https://support.google.com/admob/answer/16451422),
[country restrictions](https://support.google.com/admob/answer/6163675).

Installed `expo` is `~58.0.20`; the [SDK 58 reference](https://docs.expo.dev/versions/v58.0.0/)
and [Expo agent index](https://docs.expo.dev/llms.txt) were checked before the
compatibility assessment. The index's
[development-build guide](https://docs.expo.dev/develop/development-builds/introduction/)
confirms that native capabilities need a rebuilt development client. The
future integration must use CNG/config plugins and cloud builds, with no
hand-edited generated native projects in this repository.

## Privacy, consent, age rating, and review

- Apple guideline 2.5.18 requires ads to match the app age rating, disclose
  targeting information, avoid targeting based on sensitive health data, offer
  reporting for inappropriate ads, and make interrupting ads clearly
  dismissible. This proposal avoids interrupting formats and prohibits workout
  or health data from ad requests.
- Apple guideline 5.1.1 requires an accessible in-app privacy policy and App
  Store metadata explaining collection, use, sharing, retention/deletion, and
  consent. Any ad SDK data practice must also be declared in App Privacy.
- The age-rating questionnaire is mandatory. Adding third-party advertising
  requires re-answering it based on the final provider/creative controls. The
  app must not enter the Kids category with ordinary third-party ads.
- Personalized advertising or IDFA access requires App Tracking Transparency.
  A contextual/non-personalized design should avoid requesting ATT, but the
  chosen SDK configuration and data flows must be verified before release.
- For EEA users, Google's UMP guidance requires consent information to be
  refreshed at launch, any required form shown, privacy options made available
  when required, and `canRequestAds` checked before requesting ads.
- The one-time Remove Ads product uses Apple's In-App Purchase mechanism and
  requires restoration support. It removes ads only; it buys no timer
  capability, priority, or workout content.

Non-personalized is not synonymous with no data collection or no consent.
Google's disclosure guide lists network/device and diagnostic data, advertising
interactions, and identifiers among SDK data practices. The privacy review
must trace device → provider/consent endpoints and device → App Store purchase
services separately, inventory any optional mediation, prohibit workout names,
durations, health data and session identifiers in ad requests, and reconcile
actual SDK configuration with App Privacy and the privacy policy. Do not
initialize an ad SDK merely to discover that the user already owns Remove Ads.
Resolve entitlement first; unknown state suppresses requests while timer access
remains free. Consent forms and purchase sheets must not open during a workout.
[Google data disclosure](https://developers.google.com/admob/ios/privacy/data-disclosure).

## Accessibility and failure requirements

The [companion specification](rest-ad-mockup.md) and
[interactive review mockup](monetization-mockup.html) cover rest, completion and
Remove Ads in English/Spanish, standard/large text and loading/no-fill/failure
states. They describe VoiceOver order; browser semantics cannot establish a
native VoiceOver pass. The physical-iPhone review remains required. Animated
creatives are excluded from this concept; a provider that cannot guarantee the
approved non-disruptive behavior is unsuitable.

## Primary sources

- Apple Developer Program enrollment and fee:
  https://developer.apple.com/help/account/membership/program-enrollment
- Apple program commissions:
  https://developer.apple.com/programs/whats-included/
- Apple Small Business Program:
  https://developer.apple.com/app-store/small-business-program/
- Apple App Review Guidelines (2.5.18, 3.1.1, 5.1.1):
  https://developer.apple.com/app-store/review/guidelines/
- Apple age-rating setup:
  https://developer.apple.com/help/app-store-connect/manage-app-information/set-an-app-age-rating/
- Google AdMob payment thresholds:
  https://support.google.com/admob/answer/2772208
- Google UMP consent setup for iOS:
  https://developers.google.com/admob/ios/privacy
- Google Mobile Ads privacy strategies:
  https://developers.google.com/admob/ios/privacy/strategies
- React Native Google Mobile Ads Expo integration:
  https://docs.page/invertase/react-native-google-mobile-ads

## Approval gate

The product direction is free, ad-supported access with an optional one-time
Remove Ads purchase, subject to the mandatory Definition of Done above. Before
adding a dependency, create separate product, privacy/compliance,
StoreKit/ad-adapter, UI, localization, automated-test, EAS-build, and
physical-device verification tickets. Implementation remains blocked until
those tickets define the provider, consent/data flows, purchase price and
restoration behavior, eligible layouts, and release verification.

The bounded proposals are P-010-02 (provider/privacy and durable-completion
gate), P-010-03 (isolated ad/purchase adapters), P-010-04 (accessible localized
surfaces), and P-010-05 (release/device evidence). All remain Blocked by their
explicit approval or dependency gates. P-010-01 research and mockups do not
authorize implementing those proposals.
