# Dev notes - read first

## Current state
- Milestone: M4 in progress. Code done: sun path, shadows, sky (HDRI if present), haze, post-processing, presets, placeholder beach and sea.
- Not done: the HDRI bake-off (T-M4-00) and the look check (T-M4-04). Both need you and screenshots.
- Checks: build, 99 tests, lint and format clean. Not run in a browser, so nothing about the look is verified.

## Next task
- T-M4-00 (you): download three 2K sunset HDRIs from Poly Haven (CC0), put the one you like at public/hdri/sunset_2k.hdr, run `npm run dev`, and tell me which looked best. Log the choice as D-015.
- Then T-M4-04: screenshot the same spot with and without the HDRI and compare to VISUAL_STYLE.md.
- Still open: M1 and M2 driving review, M3 real road run (tools/fetch-osm.py), and the gap-review decisions.

## Implementation choices (not in the spec)
- Sun elevation is linear in the run clock (25 to 0 degrees over 8 minutes). That is a time-lapse; the real drop takes about 1.8 hours (see D-059, still pending).
- Ambient light: 0.45 to 0.7, cooling at dusk. Sun intensity 1.0 to 0.35.
- The sky dome follows the camera and is not lit or fogged.
- HDRI path is public/hdri/sunset_2k.hdr (not assets/). A build step to copy it from assets/ comes later.
- Fog: exponential squared, density 0.0009, warm colour. Tuned in the look check.
- The shoreline is a fixed offset, not OSM coastline. Water is a plain PBR surface with no reflections until an HDRI is present.

## Known issues
- Nothing has been seen rendered. The HDRI load path, shadows, post-processing and SSAO are unverified on screen. Each post-processing stage is wrapped so a failure logs and the game still runs.
- Bundle about 7.4 MB (1.6 MB gzip). Whole Babylon imported. Trim before M7.
- Junctions, dashed centre line, matatu stops and potholes still not built (M3 open items).

## Handoff rule
At the end of every session, rewrite "Current state" and "Next task". Keep this file under 40 lines.
