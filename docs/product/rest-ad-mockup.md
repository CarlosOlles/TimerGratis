# Rest-only ad placement mockup (investigation only)

**Reviewed:** 2026-10-27  
**Status:** Rejected concept retained as evidence; no production UI or SDK.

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
