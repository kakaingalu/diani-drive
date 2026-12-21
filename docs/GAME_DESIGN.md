# Game design

## Pitch
Drive Diani Beach Road and the murram side roads at sunset. Reach every checkpoint before the sun sets behind the palms to the west. Drive well, avoid traffic, and keep the coast alive around you.

## Pillars (check every decision against these)
1. It feels like Diani. Real layout, light, sea, palms, people.
2. The car feels good. Weight, braking, sound and camera matter more than map size.
3. Life on the road. Traffic, boda-bodas and people make the place busy.
4. Tension from the sun. The sunset clock is the pressure.

## Core loop (v1)
1. Start at the fixed start point at the north end of the square (D-024).
2. Drive to the next checkpoint before the run clock reaches zero.
3. Score for checkpoints, time left, and clean driving.
4. The run ends on a hard hit, at sunset, or after the last checkpoint (D-025).
5. Best run is saved. Restart is one key.

Run clock (starting value): 8 minutes of sun time, from 25 degrees elevation to sunset.

## Modes
- Free drive: no clock, no score. For testing and sightseeing. Built in M1.
- Checkpoint run: the core loop. Built in M2.
- Missions: later (delivery, rush hour). Not in v1.

## Out of scope for v1
Multiple towns or a full island, weather, night driving, playable motorbikes, multiplayer, on-foot play (D-026), realistic faces or crowd behaviour, fuel, damage model, music while driving.

## Open
Decided: all design items (D-018 to D-058). Prototype defaults in use: D-029 (HDRI), D-030 and D-021 (placeholder road limits, verify before release), D-031 and D-022 (provisional centre point). See docs/DECISIONS.md.
