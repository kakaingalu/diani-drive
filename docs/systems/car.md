# Car (player vehicles)

## Purpose
The cars the player drives. They must feel heavy and predictable. The roster has two cars (D-019) that share one physics system.

## Roster (D-019, D-020)
| Car | Built | Top speed | 0 to 100 km/h | Look |
|---|---|---|---|---|
| Pickup | Physics in M1, model in M5 | 160 km/h | about 13 s | Hilux-style double cab, no badges |
| Saloon | Later (T-M5-04) | 180 km/h | about 10 s | Corolla-style saloon, no badges |

- Both cars use the same physics code. Only the numbers and the model change.
- The roster lives in src/core/settings.ts.
- These are starting values. Tune them in playtests.

## Look (both cars)
- Matte or clearcoat paint in silver, white or a dusty earth tone. Dust on lower panels. Dark glass.
- Left-hand drive. Four wheels as separate nodes so they can steer and spin.
- Headlights and tail lights are emissive. Brake lights brighten when braking.
- Badges, logos and grille emblems are removed from every model.
- Each model is one .glb under 50,000 triangles.
- M1 uses a box the size of the pickup.

## Built with
Babylon meshes and a simple custom vehicle model. No full physics engine in v1.

## Files
src/vehicles/playerCar.ts (visual and controller), src/vehicles/vehiclePhysics.ts (speed, steering, braking).

## Behaviour
- Throttle raises speed up to the car's top speed. Coasting slows the car slowly.
- Braking is much stronger than coasting.
- Steering angle is wider at low speed and narrower at high speed.
- Hard turning at speed reduces grip and causes a small slide (M2 or later).
- Contact with a kerb, barrier, car or pedestrian sends a contact event with its speed to docs/systems/collisions-and-scoring.md. The car never decides whether the run ends.
- Wheels stay on the road surface. Height follows the ground.
- The car can go faster than the road limit (D-020). Nothing stops it. A speeding penalty is a later feature.

## Shared starting values
- Steering: 30 degrees at low speed, 8 degrees at 120 km/h.
- Braking: 100 to 0 km/h in about 3.5 s on dry tarmac.
- Coasting deceleration: 1.5 km/h per second.

## Done when
- The pickup accelerates, brakes and steers at its values.
- The chase camera follows smoothly with no jitter.
