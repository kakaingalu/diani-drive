# NPCs (people)

## Purpose
Make the streets feel lived in. Players see them, but they're not the focus. They should look and behave like people in Diani.

## Who is on the street
- Beach vendors (sarongs, bags, carvings) at the sand edge and road edge.
- Boda-boda riders waiting beside their motorbikes at junctions.
- Shopkeepers and stall workers.
- Tourists in beachwear and sun hats, walking on the shoulder.
- Residents in everyday clothes, some carrying shopping or school bags.
- Security guards at resort gates.

## Look
- Low-to-mid poly rigged characters. Quaternius first (CC0), Kenney as fallback.
- One skeleton type for all characters, so animations are shared.
- Mixed ages and body types. A full range of skin tones, including the darker skin tones common on the coast.
- Clothes: cotton shirts, kikoy and kanga cloth, sarongs, t-shirts, jeans, school uniforms, work overalls, shop aprons, sun hats.
- Clothing colours come from a palette: muted earth tones plus bright kanga prints. Make variants with material tints and print textures, not separate models.
- Hair: short, braided, or under headwear. Simple hair cards.
- No real logos on clothes or bags.

## Built with
Babylon skeletal animation with AnimationGroups. Shared clips: idle, walk, wave, look-at (head turn), vendor-stand, boda-wait.

## Files
src/characters/npc.ts (visual), npcBehaviour.ts (state), crowdSpawner.ts (placement, pooling, culling).

## Behaviour
- States: idle, walk, vendor-stand, boda-wait, wave.
- Walkers stay on sidewalks or the road shoulder, never in the middle of the road.
- Within 15 m of the car, some NPCs turn their head toward it.
- Waves are rare: about one per 30 s per NPC near the road.
- Beyond 50 m: hidden or switched to a static pose. Beyond 100 m: not spawned.
- Walk speed 1.2 to 1.5 m/s. Idle has small weight shifts and breathing only.
- Hittable: yes (D-004). Any contact ends the run (D-018). When the car comes within 8 m, the NPC steps back toward the kerb. A hit only happens with a bad line or high speed.

## Counts
- Visible: 20 on PC, 10 on phone.
- Pool and reuse NPC instances. Never create a skeleton per frame.

## Representation
Ordinary people doing ordinary things. No caricature, no stereotype, no jokes at anyone's expense. Before public release, ask people from Diani to review the crowd if possible.

## Done when
- Walk, idle and wave play with no foot sliding.
- Culling works at the set distances, and frame rate meets the phone target.
