# Road and map

## Purpose
Turn Diani's real layout (OpenStreetMap) into drivable roads, junctions, buildings and coast.

## Look
- Diani Beach Road: tarmac, two lanes, dashed centre line, worn edges, no kerb in places.
- Side roads: murram, red-brown, ruts, gravel patches, no painted lines.
- Junctions: tarmac patches. White give-way lines on the main road only.
- Shoulders: sand and grass, with drains beside the tarmac in places.
- Buildings: OSM footprints extruded to the height tag, or 6 m by default. Whitewash or coral walls, corrugated roofs.
- Coast: sand from the road edge to the sea. The sea starts at the OSM coastline.

## Built with
OSM extract (JSON) in public/data/, parsed by osmLoader.ts. Road strips built along centrelines, width from the lanes tag (3.2 m per lane by default).

## Files
src/world/map/osmLoader.ts, roads.ts, buildings.ts, coast.ts, props.ts. tools/fetch-osm.py.

## Behaviour
- Roads are flat in v1.
- Junction corners are rounded with a 6 m radius, or the OSM radius if given.
- Props are placed with the seeded generator, never Math.random().
- Palms sit 6 to 15 m from the road edge, never on tarmac, never inside a building.
- Matatu stands come from public/data/matatu-stands.json (D-014), not from code.

## Starting values
- Map area: 3 km x 3 km for v1.
- Palm density: about 1 per 25 m2 of open ground near the road. Tune to look right.

## Done when
- A 1 km test area matches the OSM layout and the reference photos.
- No road surface sits inside a building footprint.
