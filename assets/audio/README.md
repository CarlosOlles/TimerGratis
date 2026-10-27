# Audio cue provenance

The WAV cues in this directory are original project assets generated from simple
sine waves by `scripts/generate-audio-cues.cjs`. They were created for Tabata
Gym Timer on 2026-10-26 and contain no third-party recordings or samples.

`beep_v2.mp3` and `bell.mp3` were supplied by the product owner for use in
Tabata Gym Timer on 2026-10-27.

They may be regenerated with:

```powershell
node scripts/generate-audio-cues.cjs
```

| File | Purpose | Composition |
| --- | --- | --- |
| `beep_v2.mp3` | Three-, two-, and one-second warning | Product-owner supplied beep recording |
| `transition.wav` | Work phase start | 660 Hz then 990 Hz |
| `completion.wav` | Rest and between-set rest start | C5, E5, and G5 sequence |
| `bell.mp3` | Workout completion | Product-owner supplied bell recording |
