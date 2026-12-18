# Jayanta benchmark

The Dawn guard in backend/static/avenue/dawn-jayanta.glb uses MakeHuman HM08 anatomy. The source files carry explicit CC0 releases in their headers. See [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).

The [MakeHuman source directory](https://github.com/makehumancommunity/makehuman/tree/master/makehuman/data) contains the following inputs under 3dobjs and targets/macrodetails. Data Collection AB, Joel Palmius and Jonas Hauquier are credited in the headers, with Manuel Bastioni credited for the original targets.

| Local input | Upstream file | SHA-256 |
| --- | --- | --- |
| base.obj | 3dobjs/base.obj | 8e761e6624b8f54536409135d1636da63b32486a90d4897f84e121d144f6fb4c |
| male.target | targets/macrodetails/caucasian-male-young.target | 70e228ba7164737dae664454394536fc5935fa48d333c1a97d77e2dc6eacc5f5 |
| male2.target | targets/macrodetails/asian-male-young.target | ed2e8c191cb6b87b4a2d97c80486acb2604fa549316c7aa2a738a5d5a14334dc |

The face.png texture in art/jayanta was generated using OpenAI image generation from the project's fictional [portrait](arrival.md). The Blender script authors the costume, rig, animation tracks, facial shape keys and UV fit. Cultural review remains pending.

The head wrap, scale pattern, armlets, shoulder cloth and pleated lower garment are original geometry in build.py. The front, greeting and profile renders are from this Blender scene. The [Dawn dialogue portrait](arrival.md) uses a render as a costume reference.
