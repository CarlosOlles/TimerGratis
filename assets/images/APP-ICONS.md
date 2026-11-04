# TimerGratis app icons

Prepared 2026-11-03 for [P-008-06](../../backlog/P-008-06-set-neon-stopwatch-app-icon.md).

## Provenance and distribution gate

The product owner supplied `Neon Interval Stopwatch Icon.png` and selected it
on 2026-10-30. Its unmodified repository copy remains
[`backlog/attachments/P-008-06-neon-interval-stopwatch.png`](../../backlog/attachments/P-008-06-neon-interval-stopwatch.png).
SHA-256: `94ADC51C6A5D4669491622D7A8884E645C1473049FEB1FF3FA4B6E1E6D854795`.

The attachment and product selection establish provenance, but no creator,
copyright ownership, or distribution license has been supplied. **Public
distribution is blocked until the product owner records ownership or a license
permitting app-store distribution and these derivatives.** No license is inferred
from possession of the image or from the generation of derivatives.

The two committed master derivatives were prepared using the built-in imagegen
tool on 2026-11-03. No image API credentials or runtime dependency were added.
The masters are retained because generative edits are not bit-for-bit reproducible;
platform resizing from these masters is deterministic.

| File                        | Purpose                                | SHA-256                                                            |
| --------------------------- | -------------------------------------- | ------------------------------------------------------------------ |
| `neon-stopwatch-master.png` | 1254 × 1254 opaque full-bleed master   | `295D1B966325470DA824E615B2B9EB1D92D7736BCA34DFC3C52C55352BEDDCB5` |
| `neon-stopwatch-cutout.png` | 1254 × 1254 transparent Android source | `CA0791468454450612865614B286161AD2A31ED5C3AB4817AEB01F1908228413` |

The full-bleed edit prompt requested only replacement of the baked-in rounded
perimeter and white corner wedges with adjacent dark blue/black background,
preserving the stopwatch, hand position, metallic details, blue/orange lighting,
proportions, and composition. It prohibited new objects, text, logos, or cropping.

The Android extraction prompt requested only the complete stopwatch with the same
silhouette, top crown ring, side buttons, face, hand position, and highlights on
genuine transparency; it removed surrounding fire, smoke, ground, and arcs.
No unselected visual redesign was requested.

## Configured assets and reproduction

Run from the repository root after installing the locked npm dependencies:

```powershell
node scripts/prepare-app-icons.cjs
node scripts/prepare-app-icons.cjs --check
```

The script uses `jimp-compact` 0.16.1 already locked through Expo's
`@expo/image-utils`; no package or lockfile change is needed. It produces:

- `neon-stopwatch-icon.png`: opaque 1024 × 1024 PNG, bicubic resize of the
  full-bleed master. Both `expo.icon` and `expo.ios.icon` point here. The old
  starter `assets/expo.icon` override is no longer referenced. No baked-in mask
  is applied; iOS generates sizes and applies its own corner treatment.
- `neon-stopwatch-android-foreground.png`: transparent 1024 × 1024 layer,
  centered over configured solid `#030D18`. Extraction residue with alpha ≤8
  (under 4% opacity) is removed before sizing. Every remaining visible pixel
  fits inside Android's guaranteed central 66/108 safe circle, using a 64/108
  target diameter to leave interpolation margin. The starter background and
  monochrome layers are no longer configured. A dedicated themed monochrome
  derivative is not supplied; supported launchers use their normal fallback.
- `neon-stopwatch-favicon.png`: 48 × 48 opaque PNG from the full-bleed master.
- `neon-stopwatch-previews.png`: left-to-right, an approximate iOS superellipse,
  Android circle and squircle, and favicon samples at 48, 32, and 16 pixels.
  Android samples show the central 72/108 launcher viewport. These are asset
  inspection aids, not native screenshots or exact platform-mask guarantees.

`--check` compares all derivatives against freshly computed bytes, validates
master opacity, Android safe-circle containment, and configured paths. It makes
no file changes. The original supplied attachment, app name, bundle identifier,
splash screen, and application UI are unchanged.

## Compatibility evidence

Installed Expo is SDK 58 (`expo ~58.0.20`). Reviewed on 2026-11-03:

- [SDK 58 reference root](https://docs.expo.dev/versions/v58.0.0/) and
  [Expo documentation index](https://docs.expo.dev/llms.txt).
- [SDK 58 app configuration](https://docs.expo.dev/versions/v58.0.0/config/app/):
  1024 × 1024 PNG is supported; `ios.icon` overrides the shared icon; adaptive
  `foregroundImage` overrides Android/shared icons; `backgroundColor` supplies
  the separate adaptive layer; `web.favicon` accepts an image path.
- [Expo app-icon workflow](https://docs.expo.dev/develop/user-interface/splash-screen-and-app-icon/).
- [Android adaptive-icon requirements](https://developer.android.com/develop/ui/compose/system/icon_design_adaptive):
  108dp layers, central 66dp safe zone, platform masking, optional monochrome layer.

Configuration changes require a new native build. Expo Go and an OTA JavaScript
update cannot verify the installed app icon. Do not generate or hand-edit native
projects for this asset change.

## Verification and physical-device handoff

Asset inspection and `node scripts/prepare-app-icons.cjs --check` passed on
2026-11-03. The master is opaque with dark full-bleed corners. The stopwatch is
recognizable in the mask sheet and the 16/32/48px samples; fine face markings
naturally disappear at favicon sizes. Android foreground transparency and
safe-circle containment passed numerical checks.

Repository quality-gate results are recorded by the orchestrator after integrating
all concurrent ticket changes. Required commands are `npm.cmd test`,
`npm.cmd run typecheck`, `npm.cmd run lint`, `npm.cmd run format:check`,
`npx.cmd expo-doctor`, and `npx.cmd expo export --platform web`.

P-009 must record the following before P-008-06 can become Done:

1. Build a new iOS binary using the existing [iOS installation runbook](../../docs/ios-free-installation-runbook.md)
   or the documented EAS delivery path. Record source SHA, build/run ID, binary
   checksum, device model, iOS version, install method, and result.
2. Install it as `com.colles.timergratis`. Inspect Home Screen and App Library,
   including small/large icon display and supported appearance modes. Verify
   no Expo starter icon, white corners, doubled rounding, or clipped stopwatch.
3. Verify app name, launch/splash screen, and in-app UI remain unchanged.
4. Attach screenshots and pass/fail evidence to the P-009 matrix. Record any
   icon-mask failure with a reproduction note and owner.
5. Inspect an actual Android launcher if available; the committed mask preview
   checks geometry but does not replace launcher validation.
6. Inspect the exported `dist/client/favicon.ico` in a browser to check
   legibility and cache refresh after deployment.

Physical-iPhone acceptance and distribution-rights confirmation remain pending.
