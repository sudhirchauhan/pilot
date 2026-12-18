# Original procedural artwork · avenue-original

| Source | Contents |
| --- | --- |
| art/packs/avenue.json | Dawn and Lotus colour schemes |
| game/src/sculpt.ts | Original profile and surface generator |
| game/src/resident.ts | Original resident and hand geometry and motion |
| game/src/face.ts | Continuous face profiles, facial contours, texture coordinates and expression controls |
| game/src/gate.ts | Original architectural reliefs, foliage, paving and lamps |
| game/src/world.ts | Original street layout and base solids |
| game/src/bazaar.ts | Original woven baskets, produce, stall valance and marigold pots |

These files were authored directly for this project from numeric profiles and mathematical functions. No third-party models, textures, likenesses or animation clips were imported. Babylon.js is the rendering dependency under Apache-2.0. This record describes provenance only. External publication and cultural review remain pending.

The two Lotus rigid-joint GLBs in [the playtest register](../provenance/playtest.json) are original exports of the profiles above via art/tools/export.ts. Their rigid joints and idle, greet and offer tracks use manually defined transforms. The basket, water and hand motion in game/src/interaction.ts also use original geometry. See [surface rights](surfaces.md) for separately sourced architectural textures.

The Jayanta and Malati PNGs in art/review are browser captures of the Dawn visit using the assets above and [generated textures](arrival.md). They are review evidence outside the game bundle.

The Dawn models, their screenshots and Blender renders are covered by the [Jayanta](jayanta.md) and [Malati](malati.md) registers.
