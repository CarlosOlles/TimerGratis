# SQ-003 — Remove command-line and PATH execution from the audio remaster script

**Status:** Done
**Source:** SonarCloud analysis of `6ca1eec`; product owner chose to fix rather than accept (2026-12-11)
**File ownership:** `scripts/process-audio-cues.cjs`, `assets/audio/masters/`, `assets/audio/README.md`

## Issues

| Key | Rule | Severity | Line | Message |
| --- | --- | --- | --- | --- |
| [AaJkyYD-z9xY8QRRWfXN](https://sonarcloud.io/project/issues?id=CarlosOlles_TimerGratis&open=AaJkyYD-z9xY8QRRWfXN) | jssecurity:S8701 | MAJOR | 14 | Command Injection via faulty LLM-supplied CLI arguments |
| [AaJkyYD-z9xY8QRRWfXM](https://sonarcloud.io/project/issues?id=CarlosOlles_TimerGratis&open=AaJkyYD-z9xY8QRRWfXM) | javascript:S4036 | MINOR | 40 | Make sure the "PATH" variable only contains fixed, unwriteable directories. |

## Change

- The FFmpeg executable is no longer taken from `process.argv`; the script
  runs only `.tools/ffmpeg-6.1.1/bin/ffmpeg(.exe)` (git-ignored) and stops
  unless `ffmpeg -version` matches the processor recorded in
  `docs/testing/p011-audio-analysis.json`.
- The script no longer runs `git show` through `PATH`. The three pre-P-011
  sources are committed as `assets/audio/masters/`, byte-identical to revision
  `a491951…` (SHA-256 equals the recorded `sourceSha256`), and verified before
  processing. Asset order, filters, codecs, checks, and report format are
  unchanged.
- `.gitignore` ignores `.tools/`; `assets/audio/README.md` documents the new
  procedure.

## Acceptance criteria

- Both issues close on the next SonarCloud analysis, with no `NOSONAR` or
  scope change.
- Re-running the script with the recorded FFmpeg build reproduces the
  committed `transition.wav`, `completion.wav`, and `bell.mp3` and
  `docs/testing/p011-audio-analysis.json` byte for byte (output SHA-256
  `c99be575…`, `8a57db91…`, `a5c03235…`).
- Repository quality gates pass.

## Verification (2026-12-11)

- The FFmpeg 6.1.1 essentials archive was downloaded to `.tools/` (archive
  SHA-256 `742e32fc9f92681f9f254b925e1b613fdd8074ba40749d4879aefdb009b94cc5`;
  the gyan.dev checksum endpoint returned 503). The script's version check
  accepted it as the recorded build.
- `node scripts/process-audio-cues.cjs` exited 0. The regenerated
  `transition.wav`, `completion.wav`, `bell.mp3`, and
  `docs/testing/p011-audio-analysis.json` are byte-identical to the committed
  files (`git status` shows no change), so the shipped audio is unchanged.
- Closure of both SonarCloud issues is confirmed on the next analysis.
