# Audio cue provenance

The WAV cues in this directory are original project assets generated from simple
sine waves by `scripts/generate-audio-cues.cjs`. They were created for Tabata
Gym Timer on 2026-10-26 and contain no third-party recordings or samples.

`beep_v2.mp3` and `bell.mp3` were supplied by the product owner for use in
Tabata Gym Timer on 2026-10-27.

The WAV synthesis sources may be regenerated with:

```powershell
node scripts/generate-audio-cues.cjs
```

This generates the original WAV levels. Before shipping, reproduce the P-011
gain processing below; do not ship the unprocessed generator output.

| File | Purpose | Composition |
| --- | --- | --- |
| `beep_v2.mp3` | Three-, two-, and one-second warning | Product-owner supplied beep recording |
| `transition.wav` | Work phase start | 660 Hz then 990 Hz |
| `completion.wav` | Rest and between-set rest start | C5, E5, and G5 sequence |
| `bell.mp3` | Workout completion | Product-owner supplied bell recording |

## P-011 loudness processing (2026-10-30)

All players now use SDK 58's maximum `volume = 1`; system media volume is not
modified. The countdown asset is unchanged (its former player level was 0.6).
The two WAVs receive 1.2 linear gain (+1.5836 dB). The bell already peaked at
-0.0018 dBFS, so the product owner approved a remaster with peak control rather
than an unrestricted boost. Its 1.2 gain feeds a 5 ms lookahead / 50 ms release
limiter at 0.9 with auto-level disabled and latency compensation enabled.
The bell retains stereo, 44.1 kHz, 320 kbps MP3 and its decoded sample count.
The WAVs retain mono 44.1 kHz 16-bit PCM and their original sample counts.

Processor: FFmpeg 6.1.1 essentials build (Gyan), acquired with the offline
`ffmpeg-static@5.3.0` tool. Neither the processor nor a new runtime dependency
ships with the app. Original provenance/usage authorization above is unchanged;
no external samples were added.

Reproduce from repository root with the FFmpeg executable path:

```powershell
node scripts/process-audio-cues.cjs C:/tools/ffmpeg/bin/ffmpeg.exe
```

The script reads original assets from Git revision
`a491951abb26fba2250c092f2f2f24975c7ad6ff`, so repeated runs do not compound gain.
It records exact FFmpeg commands, source/output SHA-256, decoded peaks/RMS,
4x-oversampled peaks and sample counts in
[`docs/testing/p011-audio-analysis.json`](../../docs/testing/p011-audio-analysis.json).
It refuses to publish candidates with clipped samples, oversampled peaks at
full scale, or changed sample counts. Use the recorded processor build for
identical encoded checksums.

| Asset | Before peak dBFS | After peak dBFS | After RMS dBFS |
| --- | ---: | ---: | ---: |
| transition.wav | -9.8976 | -8.3140 | -12.8168 |
| completion.wav | -9.3705 | -7.7870 | -11.7663 |
| bell.mp3 | -0.0018 | -0.9132 | -11.5992 |

All three outputs have zero clipped decoded samples; the bell's oversampled
peak is -0.8915 dBFS. These checks establish headroom and unchanged duration,
not perceived quality. Listening for distortion/character preservation and
speaker/Bluetooth comparisons in gym noise remain in the
[P-011 device handoff](../../docs/testing/p011-verification.md).
