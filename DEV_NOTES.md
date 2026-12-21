# Dev notes - read first

## Current state
- Milestone: M3 in progress. Code done for the route model, road builder, gates on the route, traffic on the route and the stands draft. Potholes (T-M3-07) and junctions are not done.
- The real road needs data: run `python3 tools/fetch-osm.py` on your machine. Until public/data/diani-osm.json exists, the game uses the flat test road.
- Checks: build, 92 tests, lint and format all clean. Not run in a browser, and not run on real OSM data (the sandbox cannot reach Overpass).

## Next task
- T-M3-01 (you): run tools/fetch-osm.py, then `npm run dev` and check that Diani Beach Road appears and the start is at the north end. Send any errors or a screenshot.
- Then T-M3-05 (you): review public/data/matatu-stands.draft.json.
- Then T-M3-07 potholes, and T-M3-03 junctions, in the builder.
- Still open: M1 review (T-M1-05) and the gap review decisions (docs/GAP_REVIEW.md).

## Implementation choices (not in the spec)
- Route = the longest chain of ways named "Diani Beach Road" that share nodes, oriented north to south. Needs at least 1000 m. Otherwise the flat road is used.
- Traffic runs on the route by arc length; cars spawn 150 to 200 m ahead of the player and are dropped at the route ends.
- The OSM centre is the provisional D-022 point. The exact pin (T-REL-02) changes the projection, so re-run the script when it arrives.
- Lane offset 1.6 m to the left of travel on both sides of the road. Oncoming cars are placed by reversing the direction of travel.
- Murram: surface tag in a set of unpaved types, or highway=track with no surface.
- Stand heading and dwell are placeholders in the draft (heading 0, dwell 4 s).
- The flat fallback is 3400 m with gates every 500 m.

## Known issues
- Not tested on real OSM data or in a browser.
- No junction rounding or give-way lines. No dashed centre line.
- Matatu stops are not in traffic yet (stands are extracted only).
- Potholes not built. Handbrake has no slide yet.
- Speed limit of 50 km/h built-up (D-021) not applied to traffic. Traffic runs 60 to 100 km/h.
- Bundle about 7.3 MB (1.6 MB gzip), whole Babylon imported. Trim before M7.

## Handoff rule
At the end of every session, rewrite "Current state" and "Next task". Keep this file under 40 lines.
