# World life: props, animals and details

## Purpose
Everything that makes the road feel lived in, beyond cars and people.

## Solid or visual?
- Solid objects act like barriers. Contact at 15 km/h or more is a hard hit and ends the run. Under 15 km/h is a scrape (-20 points).
- Visual objects have no collision.

## Props
| Item | Solid | Starting density | Placement |
|---|---|---|---|
| Coconut and second palm species | Yes | about 1 per 25 m2 near the road | 6 to 15 m from the edge |
| Bushes, grass, scrub | No | dense | Shoulders and plots |
| Bougainvillea hedges | No | along some walls | Resort edges |
| Coral and whitewash walls | Yes | along resort footprints | OSM and hand-placed |
| Shops and stalls | Yes (footprint) | from OSM buildings | OSM |
| Parked boda-boda bikes | Yes | 2 to 4 per stand | Junctions |
| Matatu stand shelter and sign | No | one per entry in matatu-stands.json | Stand positions (D-014) |
| Road sign poles | Yes | at junctions | Hand-placed |
| Potholes and repair patches | No (visual only) | a few per side road | Murram and tarmac edges |
| Rubbish and plastic bags | No | sparse | Shoulders |

- Potholes give a small camera bump on contact. They have no other physics effect (D-045).
- Solid props are placed so they never block the whole road.

## Animals (D-044)
- Goats and chickens on murram roads, dogs near shops.
- They step aside when the car is within 8 m and never block a lane for more than 3 s.
- Contact is a scrape (-20 points), the animal runs off, and the run continues.
- No animal is shown being harmed (D-052).
- 4 to 8 on screen, pooled.

## Signs
- Speed signs: round, red ring, numbers 50 and 100 as placeholders (D-030).
- Give-way sign at junctions.
- Place sign at the start point: "Diani Beach Road". No real business names.

## Budgets
Follow PERFORMANCE.md. Props are instanced. Animals and NPCs share the same pooling approach.
