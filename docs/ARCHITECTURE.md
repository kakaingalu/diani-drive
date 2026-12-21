# Architecture

## Stack
Babylon.js (rendering, PBR, post-processing) - TypeScript, strict mode - Vite (dev and build) - Cloudflare Pages (web) - Electron (desktop wrapper, M9).

## Layers (a higher layer may call a lower one; lower layers talk up only through events)
1. core/ - engine, loop, input, events, settings. Knows nothing about the game.
2. world/ - builds map, environment, traffic and NPC objects from data.
3. vehicles/ and characters/ - entities with behaviour.
4. gameplay/ - rules: state, collisions, scoring. Decides what happens.
5. ui/ and audio/ - show state and play sound. Never change rules.

## Loop
Physics and gameplay update at a fixed 60 steps per second. Rendering runs as fast as the device allows. Delta time is clamped so tab switches don't cause jumps.

## Events (examples)
car:crashed, checkpoint:reached, coin:collected, run:ended, sun:setting.

## Tuning
Designer-facing numbers live in src/core/settings.ts. Never hard-code a tuning value inside logic.

## Assets
Loaded through assets/manifest.json. Each model, texture, HDRI and sound has a short ID. Code asks for IDs, never file paths.

## Determinism
Props, palms and NPC placement use the seeded generator in utils/random.ts. The same seed gives the same map on every device. Never use Math.random() for world placement.

## Build outputs
npm run build writes dist/, which deploys to GitHub Pages. The desktop build wraps dist/ with Electron. Same code, no fork.
