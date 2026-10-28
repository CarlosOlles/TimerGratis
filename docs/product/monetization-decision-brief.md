# Cost-recovery monetization decision brief

**Reviewed:** 2026-10-28  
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
a forecast. Apple does not take an App Store commission from third-party ad
revenue, but provider adjustments, invalid traffic, tax, and exchange-rate
effects can reduce realized proceeds.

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
becomes eligible only after the timer domain has durably entered its completed
state and completion persistence does not depend on the ad request or result.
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

## Accessibility and failure requirements

The companion mockup in `rest-ad-mockup.md` covers the rest surface in
English/Spanish, standard and large text, VoiceOver order, and
loading/no-fill/failure states. A future implementation must extend that
specification to post-completion and Remove Ads states, pass a 320-pixel web
layout check, and pass a real-iPhone check. Animated creatives are incompatible
with the current reduced-motion posture unless the provider can guarantee an
acceptable static path.

## Primary sources

- Apple Developer Program enrollment and fee:
  https://developer.apple.com/help/account/membership/program-enrollment
- Apple program commissions:
  https://developer.apple.com/programs/whats-included/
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
