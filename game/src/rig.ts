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
    const node = (name: string) => {
      const n = assets.meshes.find((m) => m.name === name);
      if (!n) throw Error("Missing joint " + name);
      return n;
    };
    const head = node("head"),
      eyes = node("eyes"),
      mouth = node("mouth"),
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
      mouth.scaling.y =
        engaged && speaking && !reduced
          ? 1 + 1.6 * Math.abs(Math.sin(time * 14))
          : 1;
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
