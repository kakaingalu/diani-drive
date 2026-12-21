# Audio

## Purpose
Engine, road and town sound, so the drive feels real.

## Sound
- Engine: pitch and load follow speed and throttle. Idle, cruise and hard-acceleration layers.
- Tyres: tarmac hum, gravel crunch on murram.
- Wind: louder at speed.
- Ambience: sea waves (constant, louder near the beach), birds, distant voices, boda-boda engines. Optional distant mosque call to prayer at prayer times, low volume, with a toggle.
- Horn: short, on the horn key.
- Crash: short metal and glass impact.

## Built with
Babylon Sound (Web Audio). Files in assets/audio/ (ogg and mp3), each with a licence record.

## Files
src/audio/audio.ts.

## Behaviour
- Audio starts only after the first click (browser rule).
- Master and ambience volume are in settings.
- Traffic and NPC sounds are positional, with distance falloff.

## Done when
- Engine follows throttle. Ambience loops with no audible seam. The crash sound plays on the crash event.

## Music (D-046)
- None while driving.
- Title and pause may use one licensed ambient loop (CC0 or CC-BY), with a licence record.
