# Dev notes - read first

## Current state
- Milestone: M2 built (T-M2-01 to 05). M1 review (T-M1-05) is still open and needs a person to drive.
- Playable: checkpoint run on a flat test road. Countdown, six gates, traffic, boda-bodas, scrapes and hard hits, R to restart.
- Checks: `npm run build`, `npm test` (74 pass), `npm run lint`, `format:check` all clean.
- Not verified in a browser (no browser in the build sandbox). Logic is covered by tests; the Babylon side is untested.

## Next task
- T-M1-05 - review M1 and M2 by driving for 5 minutes (`npm run dev`). Report what feels wrong. Then M3 (real Diani road).

## Implementation choices (not in the spec, review later)
- Impact speed = the player's speed, not the closing speed.
- Scrape keeps 50 percent speed (COLLISION.scrapeSpeedRetained, PROVISIONAL).
- Traffic also despawns 300 m ahead (TRAFFIC.despawnAheadM), so the pool recycles.
- Road is straight along +z for M2. Lanes at x = -1.6 and +1.6. Real road in M3.
- Traffic speeds 60 to 100 km/h. The 50 km/h built-up limit (D-021) is not applied until M3.
- Run score is not floored at zero. Scrapes can push it negative.
- PlayerCar split: pure controller in vehicles/playerCar.ts, Babylon mesh in vehicles/playerCarView.ts. Keeps the run rules testable in Node.
- Strings and the HUD were built early (T-M7-07 partly). Full menus still M7.
- PROVISIONAL values from docs/GAP_REVIEW.md still pending approval: D-062 (reverse and handbrake), D-063 (phone character budget), D-067 (coin event removed; missions.ts still an empty file).

## Known issues
- Visual check not done. Run `npm run dev` and check the car, traffic, gates and HUD before trusting M2.
- Bundle about 7.3 MB (1.6 MB gzip), whole Babylon imported. Fine for 30 MB; trim before M7.
- Handbrake has no slide yet (M2 or later per car.md).
- Vitest excludes checkpoints, osmLoader and storage tests until M3 and M7.

## Handoff rule
At the end of every session, rewrite "Current state" and "Next task". Keep this file under 40 lines.
