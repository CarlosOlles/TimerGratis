# Rest, completion, and Remove Ads mockups (investigation only)

**Reviewed:** 2026-11-03

**Status:** Review artifact; no production UI, SDK or purchase implementation.

Open [the interactive mockup](monetization-mockup.html) in a browser. Select
English/Español, rest/completion/Remove Ads, standard/150% text, and each
ad/purchase state. Query parameters also support reproducible views, for
example `?locale=es&screen=complete&scale=large&state=failed`. All assets and
copy are local. Buttons show placement and focus only; they never start a
workout, show a real ad, or contact the App Store.

## Proposed design contract

Use the existing background, surface, text and 4/8/16/24/32 spacing direction.
Protect phase, time, progress and controls before allocating ad space. A
creative is a labeled, static companion with a fixed reserved area; no overlay,
interstitial, animation, countdown replacement, or sound. Layout decides
whether a slot fits before the phase starts and stays stable for that phase.
The mockup's 84px slot is a conceptual budget, not an approved provider banner
size. If the provider's required size does not fit, omit it. Rest/complete
navigation must remain usable even when the slot never loads.

| Presentation                     | Standard text                                                                              | Large text / constrained height                                                            | Reading order                                                                    |
| -------------------------------- | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------- |
| Rest and between-set rest        | Workout, REST/DESCANSO, time, progress, optional slot, Pause, Skip, Reset, End             | Omit the ad first. Keep every timer control; no purchase prompt during the workout.        | Name → phase → time → progress → labeled creative if present → controls.         |
| Complete                         | Workout, COMPLETE/COMPLETADO, elapsed summary, motivation, optional slot, Done, Remove Ads | Omit the ad. Summary and Done remain before the optional purchase entry.                   | Name → outcome → summary → motivation → creative if present → Done → Remove Ads. |
| Remove Ads (idle/completed only) | One-time explanation, App Store supplied localized price, buy, Restore purchases, Back     | Wrap all content; this non-active settings screen may scroll. No timer control is blocked. | Heading → explanation → price/status → buy → restore → back.                     |

The purchase mock shows `View App Store price` / `Ver precio del App Store`
because neither price nor product identifier is approved. Production must show
the actual localized StoreKit price before confirmation, identify a one-time
non-consumable purchase, and never claim success until verified. The mock's
fixed `04:00` completion time is sample content, not a domain calculation.

## State and failure specification

| State                                   | Ad surface                                                                       | Purchase surface                                                        |
| --------------------------------------- | -------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| Loaded / available                      | Static labeled creative inside reserved bounds. No autoplay audio or focus grab. | Offer and actual localized price; purchase remains optional.            |
| Loading / pending                       | Empty reserved space, excluded from accessibility tree; no spinner/announcement. | Localized pending status; no duplicate buy, Back remains available.     |
| No fill / cancelled                     | Same reserved footprint; no retry affordance during a workout.                   | No entitlement change, clear cancellation state, safe retry later.      |
| Failed / restore failed                 | Same footprint; offline, blocked and malformed responses behave identically.     | Localized inline failure, retained navigation, retry restoration later. |
| Removed / restored                      | No ad requests or SDK initialization for known purchased entitlement.            | Restored/owned status; prevent another purchase.                        |
| Unknown entitlement / store unavailable | Suppress ad initialization/requests while resolving ownership; timer stays free. | Explain unavailability; never infer unpaid from a network failure.      |

Purchase state changes ad eligibility only; they cannot affect timer deadlines,
events, cues, configuration snapshots, or completion. An ad's final load must
not resurrect it after entering work/pause, a confirmation window, or after
purchase. No consent/purchase sheet opens automatically from an active phase.
Completion ad eligibility also requires the durable acknowledgment gate in
P-010-02; the mock does not imply that the existing app already provides it.

## Accessibility and device handoff

The review has native HTML buttons/selects, visible focus, textual state and
44px minimum controls. It models English/Spanish wrapping and 150% text. This
does not establish a supported native Dynamic Type ceiling, native safe areas,
or VoiceOver behavior. Those remain product/device gates under P-008/P-009.
The concept omits ads at large text or short heights; a future runtime must
measure available space with safe areas before requesting inventory.

In native implementation, focus should remain on the user's control after ad
arrival/removal; no ad-loading announcements. Purchase status is announced
politely only on that settings screen. Returning from purchase restores focus
to its entry control. Require a provider-accessible inappropriate-ad reporting
path and targeting disclosure; this static placeholder does not certify a
provider creative's semantics or policy tools.

Physical-iPhone reviewer: record build SHA, device/iOS, locale, text category,
VoiceOver/reduced-motion setting, screenshots and pass/fail for each rest,
between-set, completion and purchase state. Exercise offline/no-fill, failed
restore, restored entitlement after relaunch, rest→work, pause and confirmation
while an ad is loading. Verify time/cues/controls continuously and confirm no
inadvertent ad interaction with low-precision taps. Real ads use provider test
IDs; purchases use a StoreKit sandbox. No such device result is claimed here.

## Earlier rest-only concept (superseded)

The following sketch is retained as evidence of the earlier rest-only scope.
It is superseded by the rest-and-completion direction above.

The reserved slot sits after progress and before controls. It never displaces
the timer, phase, progress, or controls after the phase begins.

```text
┌───────────────────────────────────────┐
│ Classic Tabata                         │
│                                       │
│              REST / DESCANSO          │
│                  00:08                │
│                                       │
│ Round/Ronda 3 of/de 8 · Set/Serie 1/1 │
│ ┌───────────────────────────────────┐ │
│ │ Advertisement / Anuncio          │ │
│ │ Reserved static banner area       │ │
│ └───────────────────────────────────┘ │
│ [ Pause / Pausar ]                    │
│ [ Skip / Saltar ]                     │
│ [ Reset / Reiniciar ] [ End / Terminar]│
└───────────────────────────────────────┘
```

At large text sizes the slot is removed before any timer content or control is
removed. The no-ad result is the same reserved surface without an accessibility
element; loading is not announced because it has no bearing on the workout.
Provider failure is likewise silent. If a creative is present, VoiceOver order
is workout name, phase, remaining time, progress, a single localized
"Advertisement" container, then controls. Ad subcontent must not trap focus.

The slot is never an overlay. It has no loading spinner, layout animation, auto
focus, timer callback, cue callback, or retry control. A future physical-iPhone
test must cover standard and accessibility text sizes, English and Spanish,
VoiceOver, no-fill, offline, malformed creative, and a rest-to-work transition.
