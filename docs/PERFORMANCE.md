# Performance

Targets are for the people who will play the game: a mid-range PC and a mid-range Android phone. Test on both before any release.

## Frame rate
| Device | Preset | Target |
|---|---|---|
| Mid-range PC | High | 60 FPS |
| Mid-range PC | Medium | 60 FPS |
| Mid-range phone | Low | 30 FPS |

## Budgets (on screen)
| Item | PC | Phone |
|---|---|---|
| Draw calls | under 600 | under 250 |
| Visible triangles | under 300k | under 120k |
| Animated characters | 30 | 12 |
| Traffic cars | 10 | 6 |
| Texture memory | under 512 MB | under 200 MB |

## Required techniques
- Instance repeated props (palms, bushes, posts, rumble strips). Never one mesh per palm.
- Share materials. Never create a new material per object.
- Pool traffic cars and NPCs. Don't create and destroy them every spawn.
- Level of detail: simpler models beyond 60 m (palms, buildings).
- Cull NPCs beyond 50 m and traffic beyond 200 m.
- At most 2 point lights in the whole scene. Headlights count as spot lights.
- Texture sizes: 1024 px ground and road, 512 px props, 256 px details.

## Quality presets
- Low: no AO, no bloom, shadow map 1024, 2 cascades.
- Medium: bloom, shadow map 2048, 3 cascades.
- High: AO, bloom, shadow map 2048, 4 cascades, full prop density.

## Reporting
Each milestone's DEV_NOTES entry records measured FPS and draw calls on the test device.
