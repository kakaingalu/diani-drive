# Assets

## Sources (free)
| Asset | Source | Licence | Notes |
|---|---|---|---|
| HDRI and PBR textures | Poly Haven | CC0 | First choice |
| PBR textures (backup) | ambientCG | CC0 | |
| Placeholder props and vehicles | Kenney.nl | CC0 | Placeholders only |
| Characters with animations | Quaternius | CC0 | NPC base |
| Characters (fallback) | Mixamo | Adobe free account | Check current terms before publishing |
| Detailed models | Sketchfab | CC0 or CC-BY | CC-BY needs credit in game |
| Sound | freesound.org | Per file | Check each file |
| Ground colour imagery | Copernicus Sentinel-2 | Free, credit | Ground colour only |
| Map data | OpenStreetMap | ODbL | Credit "© OpenStreetMap contributors" in game and README |

## Naming
category_name_variant_resolution_map.ext
Examples: tex_sand_white_1k_albedo.jpg, prop_palm_coconut_lod0.glb, hdri_sunset_coast_4k.hdr

## Licence record
Every file in assets/ has an entry in assets/licences/: file name, source URL, author, licence, date downloaded, required credit.

## Limits
- Ground textures 1024 px max. Props 512 px. Details 256 px.
- Palm models under 5,000 triangles. Car models under 50,000 triangles.
- Files over 50 MB go through Git LFS (set in .gitattributes).

## Process
1. Asset helper downloads and records the licence.
2. Asset helper checks size and name (tools/check-assets.py).
3. Builder imports through assets/manifest.json.

## Download budget (D-048)
First web load under 30 MB. Larger assets stream in after the Title screen.
