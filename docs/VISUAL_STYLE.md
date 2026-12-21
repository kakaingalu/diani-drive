# Visual style

## Target
Grounded, warm, photo-leaning coastal look at sunset. Not cartoon. If a screenshot could pass for a photo of a Kenyan coast road from a distance, it's on target.

## Lighting
- Sky: one sunset HDRI from Poly Haven, used for lighting, reflections and the sky. The same HDRI for the whole game in v1.
- Sun: one directional light that matches the HDRI sun. Soft cascaded shadows. The sun's elevation follows the run clock (environment.md).
- Post-processing: ACES tone mapping, subtle bloom on glints and lights, warm grade (shadows slightly cool, highlights warm), light haze with distance.
- Ambient occlusion: High preset only.

## Palette (starting values, tune against screenshots)
| Use | Hex |
|---|---|
| White-beige sand | #E6D7B8 |
| Red-brown murram | #A65A3A |
| Tarmac | #3A3D40 |
| Coral stone walls | #D9C3A0 |
| Whitewash | #EFEAE0 |
| Weathered corrugated roof | #7A7F82 |
| Dry grass | #9C9A5C |
| Shallow sea | #1F8A8C |
| Deep sea | #0E4D64 |
| Sunset horizon | #F4B183 |
| Sky top | #5B6F9A |

## Materials
All PBR (albedo, normal, roughness). Sources in docs/ASSETS.md.
- Road: tarmac with wear. Murram with ruts and gravel.
- Sand: fine grain, soft ripples, darker wet band at the shoreline.
- Buildings: whitewash, coral stone, corrugated iron, timber doors. Signs are generic. No real brand logos.
- Cars: clearcoat or matte paint, dust on lower panels, dark glass.
- Vegetation: coconut palms and one second palm species, mango, bougainvillea (colour accent), grass and scrub.

## Rules
- One style. Realistic textures, realistic lighting, real-proportion models. No cartoon models.
- No real logos, brand names or copyrighted art in the scene.
- No pure black shadows. Keep ambient light on.
- Sun is warm, shadows are cool.

## Look check (required before any visual task is done)
- Same camera spot, screenshot before and after.
- Horizon has haze, not a hard line.
- Shadows are soft and point the same way as the sun.
- Sea reflects the sky.
- Nothing floats or clips into the road.
