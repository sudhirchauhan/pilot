import { skinnedResident } from "./skinnedResident";
import { Texture } from "@babylonjs/core/Materials/Textures/texture";
import { PBRMaterial } from "@babylonjs/core/Materials/PBR/pbrMaterial";
import { Color3 } from "@babylonjs/core/Maths/math.color";
import { HemisphericLight } from "@babylonjs/core/Lights/hemisphericLight";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import "@babylonjs/loaders/glTF";
import "@babylonjs/core/Animations/animatable";
import { LoadAssetContainerAsync } from "@babylonjs/core/Loading/sceneLoader";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import { State } from "./game";
import type { resident } from "./resident";

/** Load into an isolated container. Never replace the working model with a partial rig. */
export async function rig(
  root: TransformNode,
  file: string,
  role: number,
): Promise<ReturnType<typeof resident>> {
  const assets = await LoadAssetContainerAsync(
    "/static/avenue/" + file,
    root.getScene(),
  );
  try {
    if (file.startsWith("dawn-")) return skinnedResident(root, assets, role);
    const node = (name: string) => {
      const n = assets.meshes.find((m) => m.name === name);
      if (!n) throw Error("Missing joint " + name);
      return n;
    };
    const head = node("head"),
      eyes = node("eyes"),
      mouth = node("mouth"),
      brows = node("brows"),
      lower = node("lowerLip"),
      face = node("complexion"),
      cloth = [node("brocade"), node("sleeve1"), node("sleeve-1")],
      body = node("costume");
    for (const side of [-1, 1])
      for (const joint of ["palm", "elbow", "shoulder"]) node(joint + side);
    if (Math.abs(head.position.y - 1.48) > 0.05)
      throw Error("Incompatible eye height");
    const clips = new Map(assets.animationGroups.map((g) => [g.name, g]));
    for (const name of ["idle", "greet", "offer"])
      if (clips.get(name)?.targetedAnimations.length !== 4)
        throw Error("Missing motion " + name);
    assets.animationGroups.forEach((g) => g.stop());
    const scene = root.getScene();
    const material = (name: string, roughness: number, tint: Color3) => {
      const m = new PBRMaterial(name, scene);
      m.metallic = 0;
      m.roughness = roughness;
      m.albedoColor = tint;
      m.albedoTexture = new Texture("/static/avenue/" + name + ".png", scene);
      m.albedoTexture.anisotropicFilteringLevel = 4;
      return m;
    };
    face.material = material("skin", 0.65, new Color3(1.06, 2.34, 3.65));
    const weave = material("brocade", 0.82, new Color3(1.06, 1.16, 1.35));
    for (const mesh of cloth) mesh.material = weave;
    const bounce = new HemisphericLight(
      "portrait fill",
      new Vector3(-0.4, 0.6, -1),
      scene,
    );
    bounce.intensity = 0.48;
    bounce.groundColor = new Color3(0.48, 0.33, 0.27);
    bounce.includedOnlyMeshes = assets.meshes.slice();
    assets.rootNodes[0].parent = root;
    assets.addAllToScene();
    head.rotationQuaternion = null;
    let near = false,
      time = 0,
      current = "",
      cooldown = 0,
      gesture = 0;
    return (s, dt, reduced, speaking) => {
      const dx = root.position.x - s.x,
        dz = root.position.z - s.z,
        distance = Math.hypot(dx, dz);
      const engaged =
        document.querySelector<HTMLDialogElement>("#conversation")?.open &&
        distance < 2.6;
      time += dt;
      cooldown = Math.max(0, cooldown - dt);
      if (distance > 4) near = false;
      if (distance < 3.4 && !near) {
        near = true;
        if (!cooldown) {
          gesture = time + 3;
          cooldown = 9;
        }
      }
      const angle = near ? Math.atan2(dx, dz) + [0, 0.35, 1][s.gaze] : 0;
      const delta = angle - root.rotation.y;
      root.rotation.y +=
        Math.min(1, dt * 4) * Math.atan2(Math.sin(delta), Math.cos(delta));
      const glance = near && !engaged && !reduced && time % 6 > 5.3;
      head.rotation.y = Math.max(-0.55, Math.min(0.55, Math.sin(delta) * 0.65));
      const nod = !reduced && near ? Math.max(0, gesture - time - 1.75) : 0;
      head.rotation.z = reduced || !engaged ? 0 : 0.045 * Math.sin(time * 2);
      const aim = glance
        ? -0.32
        : near && s.gaze === 0
          ? Math.atan2(0.06, distance)
          : 0;
      head.rotation.x +=
        (Math.min(0.36, aim - 0.12 * Math.sin((Math.PI * nod) / 1.25) ** 2) -
          head.rotation.x) *
        Math.min(1, dt * 5);
      eyes.scaling.y = reduced
        ? 1
        : Math.min(1, 0.04 + Math.abs(((time + role * 0.51) % 3.8) - 2) * 15);
      const talking = engaged && speaking && !reduced;
      const opening = talking
        ? Math.abs(Math.sin(time * 13)) * (0.65 + 0.35 * Math.sin(time * 5))
        : 0;
      const lift = reduced ? 0 : Math.sin((nod * Math.PI) / 1.25);
      brows.position.y = 0.005 * lift + 0.002 * opening;
      lower.position.y = 0.004 - 0.009 * opening;
      mouth.position.y = 0.004 - 0.003 * opening;
      mouth.scaling.y = 1 + opening;
      mouth.scaling.x = lower.scaling.x = 1 + 0.055 * lift - 0.12 * opening;
      body.position.y = reduced ? 0 : 0.003 * Math.sin(time * 3);
      const next =
        reduced || !near
          ? "idle"
          : engaged
            ? "offer"
            : time < gesture
              ? "greet"
              : "idle";
      if (next !== current) {
        clips.get(current)?.stop();
        current = next;
        clips.get(next)!.start(next === "idle");
      }
    };
  } catch (e) {
    assets.dispose();
    throw e;
  }
}
