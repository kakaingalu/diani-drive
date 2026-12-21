# Traffic

## Purpose
Other cars that make the road busy and dangerous.

## Look
- Kenyan road mix: hatchbacks, saloons, pickups, trucks, and matatus (minibus taxis).
- Matatus have bright painted livery bands with generic route text. No real operator logos.
- Dust and mud on lower panels. Varied paint wear.
- 6 to 8 CC0 models. Vary colour with material tints, not separate models.

## Built with
Pooled Babylon instances of shared models, each with its own colour.

## Files
src/vehicles/trafficCar.ts, src/vehicles/trafficSpawner.ts.

## Behaviour
- Drives on the left, centred in its lane.
- Each car has its own target speed between 60 and 100 km/h. Matatus are faster and move in lane more.
- Spawns 150 to 200 m ahead of the player, outside the view. Despawns 100 m behind.
- Matatus stop at the stands listed in public/data/matatu-stands.json (D-014), for 3 to 6 s, then continue. No stand is placed in code.
- Keeps at least 20 m gap to the car in front. No spawn on top of another car.
- Brake lights come on when slowing.

## Starting values
- Active cars: 10 on PC, 6 on phone.
- Matatu share: 15 percent.

## Done when
- Traffic keeps left, nothing overlaps at spawn, and cars are reused from the pool (no new meshes per spawn).

## Stand data (public/data/matatu-stands.json)
Each stand is one entry:
{ "id": "example-01", "name": "Example stand", "lat": 0.0, "lon": 0.0, "heading_deg": 180, "dwell_s": 4 }
- The entry above is an example only. Replace it with real stands.
- dwell_s must be between 3 and 6.
- Names are local place names. Never operator logos.
- An empty list means no matatu stops. Traffic still runs.

## Boda-boda and weaving (D-042, D-043)
- Boda-boda motorbikes: 3 on screen, same contact rules as cars.
- Boda-bodas filter between lanes past slow traffic and keep left.
- Matatus may move one lane over to pass slow cars, then move back.
- Traffic obeys road limits and gives way at junctions. No traffic lights in v1.
