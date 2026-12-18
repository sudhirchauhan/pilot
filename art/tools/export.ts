/** Bake independent rigid-node glTF rigs and clips from original profiles. */
import {
  NullEngine,
  Scene,
  TransformNode,
  StandardMaterial,
  Animation,
  AnimationGroup,
  Quaternion,
  Color3,
} from "@babylonjs/core";
import { GLTF2Export } from "@babylonjs/serializers/glTF";
import { writeFileSync } from "node:fs";
import { resident } from "../../game/src/resident";
import { palette } from "../../game/src/sculpt";
for (const pack of ["dawn", "lotus"])
  for (const i of [0, 1]) {
    if (pack === "dawn" && i === 0) continue; // Built by art/jayanta/build.py
    const scene = new Scene(new NullEngine());
    const material = new StandardMaterial("cloth", scene);
    material.specularColor = Color3.Black();
    material.specularPower = 2;
    const root = new TransformNode("resident", scene);
    resident(root, material, palette(pack), i);
    for (const clip of ["greet", "offer", "idle"]) {
      const group = new AnimationGroup(clip, scene);
      for (const side of [-1, 1])
        for (const arm of ["shoulder", "elbow"]) {
          const node = scene.getMeshByName(arm + side)!;
          const track = new Animation(
            arm + side,
            "rotationQuaternion",
            24,
            Animation.ANIMATIONTYPE_QUATERNION,
          );
          const keys = [];
          for (let frame = 0; frame <= 72; frame += 3) {
            const t = frame / 24;
            const w = side === 1 ? Math.min(1, t * 2, (3 - t) * 2) : 0;
            const wave = clip === "greet" ? w : 0,
              offer = clip === "offer" ? w : 0;
            const x =
              arm === "shoulder"
                ? 0.06 + 0.63 * wave + 0.88 * offer
                : 0.19 + 2.17 * wave + 0.46 * offer;
            const z =
              arm === "shoulder"
                ? side * 0.115 + 0.44 * wave - 0.24 * offer
                : wave * (0.14 * Math.sin(t * 7) + 0.19);
            keys.push({ frame, value: Quaternion.FromEulerAngles(x, 0, z) });
          }
          track.setKeys(keys);
          group.addTargetedAnimation(track, node);
        }
    }
    const name = pack + "-" + (i ? "malati" : "jayanta");
    const glb = await GLTF2Export.GLBAsync(scene, name, {
      exportWithoutWaitingForScene: true,
      exportUnusedUVs: true,
    });
    const bytes = new Uint8Array(
      await glb.glTFFiles[name + ".glb"].arrayBuffer(),
    );
    writeFileSync("backend/static/avenue/" + name + ".glb", bytes);
    scene.dispose();
  }
