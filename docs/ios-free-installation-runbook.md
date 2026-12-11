# Build, install, and renew the personal iOS app from Windows

This runbook is an experimental personal-device workflow, not App Store distribution. A free Apple Account profile expires after seven days. Keep the paid EAS/TestFlight workflow as the fallback.

## 1. Build the unsigned IPA

1. Push the exact commit to GitHub and copy its full 40-character SHA with `git rev-parse HEAD`.
2. In GitHub, open **Actions > Build unsigned iOS IPA > Run workflow**.
3. Confirm the workflow uses the settled `com.colles.timergratis` bundle identifier.
4. Confirm the run used the requested commit and passed the toolchain, dependency, CNG, Release-build, bundle, and asset checks.
5. Download the `unsigned-ios-<commit>` artifact before its three-day expiry.
6. From PowerShell, compare its checksum:

   ```powershell
   Get-FileHash .\timer-gratis-unsigned.ipa -Algorithm SHA256
   Get-Content .\timer-gratis-unsigned.ipa.sha256
   ```

The workflow intentionally contains no Apple or Expo credentials. Do not add them.

## 2. Prepare Windows and the iPhone

1. Download the current Windows build from [Sideloadly](https://sideloadly.io/) and record its version. This runbook was researched against vendor version 0.71.0 on 2026-10-28; re-check the vendor FAQ before use.
2. Install the vendor-required desktop versions of iTunes and iCloud. Sideloadly's troubleshooting guidance may require the Apple-download versions instead of Microsoft Store packages.
3. Connect the iPhone by USB, unlock it, accept **Trust This Computer**, and complete pairing in iTunes.
4. If iOS requests Developer Mode after installation, enable it under **Settings > Privacy & Security > Developer Mode**, restart, and confirm the prompt.
5. Decide whether to accept Sideloadly's credential-processing risk. An app-specific password is not a supported assumption for this free-account path. Never store Apple credentials in the repository, GitHub, logs, or screenshots.

## 3. Sign and install

1. Open Sideloadly and select the paired iPhone.
2. Load the verified unsigned IPA.
3. Use the same Apple Account and bundle identifier on every install/refresh. Do not use Sideloadly's name, icon, bundle-ID, extension-removal, or tweak-injection features.
4. Enable automatic refresh enrollment only if you intend to test it.
5. Install over USB. Save a redacted installation log and record Sideloadly's effective application identifier.
6. On the iPhone, approve the developer identity if iOS requests it.
7. Confirm the configured icon and name, cold launch, relaunch, and airplane-mode launch while Windows is shut down. Confirm no Metro or Expo Go connection is requested.

## 4. Configure and observe refresh

Sideloadly describes refresh as a vendor feature, not an Apple-supported distribution channel.

1. With USB connected, open iTunes, select the device, enable **Sync with this iPhone over Wi-Fi**, then sync.
2. Put Windows and the iPhone on the same local network. If discovery fails, unlock the iPhone, keep its screen on temporarily, and open iTunes.
3. Confirm the Sideloadly daemon is running and the app is enrolled. Windows must be powered on and able to run the daemon; the device must be discoverable over Wi-Fi or USB when the daemon attempts a near-expiry refresh.
4. Before refresh, create a uniquely named preset, select a non-default language, and capture active-session recovery evidence.
5. Observe at least two automatic renewal cycles. Record timestamps, remaining profile lifetime, Windows login/power state, daemon state, network, device lock state, app identifier, and before/after data.
6. Do not claim automatic refresh or data preservation until those observations pass.

The same unchanged IPA can be re-signed without a new GitHub build as a vendor hypothesis. Prove it by matching the saved IPA SHA-256 before refresh.

## 5. Manual refresh and expiry recovery

If automatic refresh fails before expiry:

1. Connect and trust the iPhone over USB.
2. Open Sideloadly, load the same checksum-verified IPA, use the same Apple Account/effective identifier, keep refresh enrollment enabled, and install again.
3. Verify presets, language, and recovery state before deleting any previous installation.

If the profile has expired, reconnect by USB and repeat the same process. Do not uninstall first: uninstalling normally removes the app container and its data. If Sideloadly changes the effective identifier or replaces rather than updates the app, stop and record the data-loss risk.

## Troubleshooting

- **GitHub job will not start:** `macos-26` availability and private-repository macOS minutes are account-specific. Check Actions billing/usage and runner availability.
- **Toolchain check fails:** GitHub changed the mutable runner image. Review the official image inventory and update the pinned Xcode path deliberately; do not silently fall back to `macos-latest`.
- **Dependency check fails:** run `npx.cmd expo-doctor` and `npx.cmd expo install --check` locally. Review changes before using `expo install --fix`. As of 2026-12-11 this step fails on `master` because newer SDK 58 patch releases are available; builds stop there until the dependencies are aligned in a separate change.
- **CocoaPods/build fails:** retain the GitHub log, source SHA, tool versions, generated `Podfile.lock` details visible in the log, and failing target. Never commit or hand-edit the generated `ios/` directory.
- **No device appears:** reconnect USB, unlock and trust the iPhone, open iTunes, confirm Apple Mobile Device support, and retry. For Wi-Fi, confirm the same network and iTunes Wi-Fi sync.
- **Developer Mode prompt:** enable it only through iOS settings, restart, and retry launch.
- **Signing fails:** confirm the free-account App ID/device/app limits, exact identifier reuse, account authentication, and profile expiry. Redact account data from shared logs.
- **App will not launch after seven days:** refresh/re-sign it over USB. This is expected free-profile behavior.
- **Data disappears:** stop. Record the prior/new effective identifiers and whether the app was removed. Do not claim in-place refresh compatibility.
- **Locked/background cues are missing:** this may be normal suspension behavior. Verify state reconciliation on foreground; do not enable background audio merely to keep JavaScript alive.

Use [the physical-device record](testing/p009-free-ios-device-matrix.md) for acceptance evidence.
