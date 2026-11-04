# P-008-06 — Set the neon stopwatch artwork as the app icon

**Status:** Blocked
**Parent:** [P-008](P-008-accessibility-localization-polish.md)
**Depends on:** P-001 (Done)

## Objective

Replace the starter app icon with the neon blue/orange stopwatch artwork
selected by the product owner on 2026-10-30, so TimerGratis is recognizable
on the iPhone Home Screen and in the app library.

## Source artwork

- User-supplied file: `Neon Interval Stopwatch Icon.png`.
- Unmodified repository copy: [selected artwork](attachments/P-008-06-neon-interval-stopwatch.png).
- Preserve the stopwatch, blue/orange lighting, and overall composition when
  preparing platform assets. This is an asset integration task, not a redesign.
- Record provenance and distribution rights before shipping; the attachment
  establishes the selected artwork but does not establish its license.

## Scope and acceptance criteria

- Prepare app-icon assets from the supplied image using the installed Expo
  SDK's supported format and dimensions. Inspect the baked-in rounded corners
  and white corner areas; ensure platform masking does not leave an unintended
  white border, double rounding, or clipped stopwatch details.
- Update `app.json` and repository assets so iOS uses the selected artwork.
  The current configuration has both `expo.icon` pointing to
  `assets/images/icon.png` and a separate `expo.ios.icon` pointing to
  `assets/expo.icon`; replacing only the shared PNG is insufficient scope.
- Align the Android adaptive icon and web favicon with the same artwork,
  using platform-appropriate derivatives and checking small-size legibility.
- Keep native configuration reproducible through Expo configuration and assets;
  do not create or hand-edit tracked `ios/` or `android/` projects.
- Document source provenance, derivative preparation, and any outstanding
  distribution-rights confirmation alongside the assets.
- Verify the icon in a newly built and installed iPhone app, including Home
  Screen and App Library, and record build/device details. Expo Go is not the
  acceptance environment for the installed app icon.
- Preserve the app name, bundle identifier, splash screen, and in-app UI.

## Verification

1. Read the installed Expo major in `package.json`, then follow the repository's
   Expo documentation protocol for that SDK's app-icon configuration before
   implementation. Resolve the existing iOS icon override explicitly.
2. Inspect asset dimensions, transparency, platform masks, and small-size
   previews; verify every configured asset path exists.
3. Run `npm.cmd test`, `npm.cmd run typecheck`, `npm.cmd run lint`,
   `npm.cmd run format:check`, `npx.cmd expo-doctor`, and
   `npx.cmd expo export --platform web` after implementation.
4. Rebuild through the documented iOS delivery workflow and verify on a
   physical iPhone. Inspect Android adaptive-icon previews and the exported web
   favicon. Record results or explicitly hand off outstanding device checks to
   P-009; do not claim device verification from configuration checks alone.

## Boundaries

- This ticket records the requested future implementation; adding it does not
  change the active app icon.
- Broader branding and splash-screen design remain separate work.

## Repository implementation and blockers (2026-11-03)

Repository-side integration is implemented. `app.json` now points both the shared
and iOS-specific icon to the opaque 1024 × 1024 neon stopwatch derivative,
explicitly replacing the starter `.icon` override. Android uses a transparent
safe-zone foreground over a dark background; web uses a matching 48px favicon.
The original attachment is preserved. No splash, product-name, bundle-ID, or
application UI changes were made.

Asset provenance, imagegen preparation prompts, source hashes, deterministic
resizing/check commands, SDK 58 compatibility sources, visual previews, and
the P-009 device handoff are recorded in
[`assets/images/APP-ICONS.md`](../assets/images/APP-ICONS.md).
`node scripts/prepare-app-icons.cjs --check` passes opacity, dimensions,
configured-path, Android safe-circle, and deterministic-derivative checks.

This ticket remains Blocked until the product owner supplies ownership or
distribution-license evidence for the selected artwork and P-009 records Home
Screen/App Library acceptance from a newly built and installed physical-iPhone
binary, including build/device details and screenshots. No device acceptance
or distribution permission is inferred from local configuration or asset previews.
