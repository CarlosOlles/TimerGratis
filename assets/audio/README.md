# Audio cue provenance

The three WAV cues in this directory are original project assets generated from
simple sine waves by `scripts/generate-audio-cues.cjs`. They were created for
Tabata Gym Timer on 2026-10-26 and contain no third-party recordings or samples.

They may be regenerated with:

```powershell
node scripts/generate-audio-cues.cjs
```

| File | Purpose | Composition |
| --- | --- | --- |
| `countdown.wav` | Three-, two-, and one-second warning | 880 Hz short tone |
| `transition.wav` | Phase transition | 660 Hz then 990 Hz |
| `completion.wav` | Workout completion | C5, E5, and G5 sequence |
