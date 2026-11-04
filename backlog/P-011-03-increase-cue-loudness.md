# P-011-03 — Increase workout cue loudness

**Status:** Blocked
**Parent:** [P-011](P-011-address-physical-iphone-test-findings.md)  
**Depends on:** P-005-03, P-005-05

## Objective

Make every workout sound clearly audible in representative gym noise by using
maximum supported player volume and increasing source gain where maximum
playback volume is still insufficient.

### Approved remaster exception (2026-10-30)

The supplied bell peaks at -0.0018 dBFS; unrestricted 20% gain would peak at
+1.5818 dBFS. The product owner explicitly approved: "Remaster the bell with
peak control; preserve its character and check the result." The bell therefore
uses 1.2 input gain followed by a lookahead limiter with auto-level disabled.
This supersedes the stop-for-decision boundary for this asset only. Listening
and device acceptance remain pending; objective analysis is recorded in
[`p011-audio-analysis.json`](../docs/testing/p011-audio-analysis.json).

## Product decision

Set every cue player to Expo Audio's maximum supported volume. For any cue
asset already played at maximum, use a documented CLI audio processor to
increase the source asset gain by 20%, subject to clipping and distortion
checks. This supersedes P-005-06's countdown-volume value of `0.6`.

## Acceptance criteria

- Countdown, work, rest/between-set-rest, and completion players use the
  documented maximum volume without attempting to change system media volume.
- Assets that were already at maximum player volume receive a reproducible 20%
  linear gain increase (approximately +1.58 dB) through a documented CLI
  command; processed files retain their required formats and provenance.
- Waveform/peak inspection and listening checks find no unacceptable clipping,
  distortion, truncation, or route-specific failure.
- Cue mapping, deterministic dispatch, silent-mode policy, mixing/routing,
  haptics, and failure isolation remain unchanged.

## Verification

- Update cue-service tests to assert maximum player volume for every cue.
- Record the processor name/version, exact commands, before/after peak levels,
  checksums, and licensing/provenance impact for modified assets.
- Run all quality gates, Expo Doctor, and the web export.
- Compare every cue through the iPhone speaker and available Bluetooth route at
  one unchanged system media-volume setting in representative gym noise.

## Boundaries

- Do not programmatically modify system media volume or add an audio dependency
  to the shipped application solely for offline asset processing.
- If a 20% gain clips or audibly distorts an asset, record the evidence and stop
  for a replacement/remaster decision rather than silently applying limiting.

## Implementation handoff (2026-10-30)

Repository implementation is complete. Automated results, compatibility evidence,
and the remaining physical-iPhone/listening checklist are recorded in
[`p011-verification.md`](../docs/testing/p011-verification.md).
Status is Blocked until the required device acceptance is observed. The
2026-11-03 orchestration review confirms the next action is the documented
physical-iPhone/listening retest against an identified build. Objective gain
and peak checks do not establish audible acceptance in gym noise.
