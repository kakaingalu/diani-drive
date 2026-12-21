# Collisions and scoring

## Collisions
- Overlap is checked every frame for every pair that could touch: car vs traffic, car vs barrier, car vs kerb, car vs pedestrian.
- Cars use oriented boxes, not a centre point.
- Only objects within 20 m of the player are checked.
- Contact sends an event with its speed. The rules in this file decide what it means.

## Contact rules
| Contact | Under 15 km/h | 15 km/h and over |
|---|---|---|
| Kerb | Scrape, -20 points | Scrape, -20 points. Kerbs never end the run |
| Traffic car | Scrape, -20 points | Hard hit: run ends |
| Barrier | Scrape, -20 points | Hard hit: run ends |
| Pedestrian | Run ends (D-018). Short stumble reaction, no gore | Run ends (D-018) |
| Animal (D-044) | Scrape, -20 points, animal runs off | Scrape, -20 points. Never ends the run |

## Scoring
- Checkpoint reached: +100 points, plus 5 points per second left on the clock.
- Clean driving: +1 point per second with no hits.
- Distance: 1 point per 10 m (display only).
- Best run saved per device (localStorage on web).

## Run end
- Hard hit, sunset (clock reaches zero), or the last checkpoint is reached (D-025). Points from checkpoints reached are kept.
- Run-over screen shows time, score, distance and best.

## Run length
8 minutes of sun time (starting value).

## Later (not in v1)
Speeding penalty when over the posted limit. Needs D-013 first.

## Files
src/gameplay/collisions.ts, scoring.ts, gameState.ts.

## Done when
- Tests in tests/ pass for overlap, scoring and run end.
- Overlap is checked every frame, with no single-frame sampling.
