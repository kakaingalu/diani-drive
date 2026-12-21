# Environment

## Purpose
Sky, sun, shadows, sea and post-processing. Makes the place look like a real coast at sunset.

## Look
- Sky: sunset HDRI. Warm orange at the horizon, cooler blue above.
- Sun: low in the west-south-west, setting over the land behind the palms (D-027). Warm white at the start, orange as it sets. The sea to the east catches the sunset glow in pink and blue.
- Shadows: long and soft, falling away from the sun. Cascaded.
- Sea: reflects the sky. Turquoise near the shore, deep blue further out, a thin foam line at the reef.
- Haze: thickens with distance and has a warm tint.

## Built with
Babylon HDR environment texture (Evening Environment HDRI 001, 1K, public/hdri/evening_1k.hdr, looked up by ID; see D-070), a DirectionalLight with cascaded shadow maps using percentage-closer filtering, one hemispheric ambient light, a PBR sea, and a default rendering pipeline for bloom, tone mapping and grading. SSAO on High only. All values live in settings.ts (ENVIRONMENT).

## Files
src/world/environment/sky.ts (sky and fallback dome), sun.ts (sun path, pure), ambient.ts (ambient level, pure), lighting.ts (sun, ambient, shadows), water.ts (sea and foam), coast.ts (beach), postfx.ts (haze, grade, bloom, AO). Asset lookup: src/core/assets.ts.

## Behaviour
- The sun's elevation falls from 25 degrees at run start to 0 degrees at timer zero (sunset).
- As the sun falls, its colour warms and its intensity drops.
- Sun azimuth is fixed at about 245 degrees (west-south-west) for the December date in the game (D-027). Shadows fall east, toward the sea. Check the value with a sun-position tool once the date is set.
- The HDRI is fixed. Its built-in sun sits near the run start (25 degrees). The moving directional light carries the sunset. Reflections and fill light from the HDRI change little, so the mismatch is accepted (D-017).
- Shadow direction always matches the sun.

## Starting values
- Shadow distance: 150 m.
- Bloom threshold high enough that only sun glints and lights bloom.
- Haze density: light, tuned in screenshots.

## Done when
- The look check in VISUAL_STYLE.md passes.
- The sun moves across the run clock and shadows follow it.
