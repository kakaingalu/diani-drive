# Dev notes - read first

## Current state
- Milestone: M1 in progress. T-M1-01, 02, 03, 04 and 06 done. Only T-M1-05 (review) is left.
- Playable in code: a box car on a flat grey ground with a chase camera, keyboard driving, fixed 60 Hz physics.
- Checks: `npm run build`, `npm test` (23 pass), `npm run lint` and `format:check` clean.
- Not verified: the game was not opened in a real browser. The builder sandbox could not install a browser. The dev server serves the page and the bundle compiles.

## Next task
- T-M1-05 - review M1 against the spec. Needs you: run `npm install`, then `npm run dev`, drive for 5 minutes, and report what feels wrong. The reviewer then checks the car against car.md.

## Prototype defaults in use (replace later with real values)
- D-062 PROVISIONAL (not yet approved): reverse 15 km/h, reverse accel 2 m/s2, handbrake decel 5 m/s2. Set in src/core/settings.ts.
- D-029 HDRI default (bake-off, T-M4-00)
- D-030 and D-021 road limits 50 and 100 km/h (verify, T-REL-01)
- D-031 and D-022 centre point, provisional (exact pin, T-REL-02)

## Known issues
- Bundle is about 7.3 MB (1.6 MB gzip) because Babylon is imported whole. Fine for the 30 MB budget. Switch to subpath imports before M7 (T-M7-06).
- Handbrake has no slide yet (car.md: slide is M2 or later).
- Speed readout is temporary (remove in M7).
- Placeholder tests excluded in vitest.config.ts: checkpoints, collisions, scoring, osmLoader, storage.
- Gap review proposals D-059 to D-067 are awaiting approval (docs/GAP_REVIEW.md).

## Handoff rule
At the end of every session, rewrite "Current state" and "Next task". Keep this file under 40 lines.
