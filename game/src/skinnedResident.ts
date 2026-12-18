import type { AssetContainer } from "@babylonjs/core/assetContainer";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import type { resident } from "./resident";
import { HemisphericLight } from "@babylonjs/core/Lights/hemisphericLight";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";

/** Blender's skinned resident uses named animation groups and facial blend shapes. */
export function skinnedResident(
  root: TransformNode,
  assets: AssetContainer,
  role: number,
): ReturnType<typeof resident> {
  const groups = new Map(assets.animationGroups.map((a) => [a.name, a]));
  for (const name of ["idle", "greet", "offer", "talk", "walk"])
    if (!groups.get(name)?.targetedAnimations.length)
      throw Error("Missing resident action " + name);
  if (role === 1 && !groups.get("tend")?.targetedAnimations.length)
    throw Error("Missing garden action");
  const face = assets.meshes.find((m) => m.name === "Face")?.morphTargetManager;
  const blink = face?.getTargetByName("Blink"),
    smile = face?.getTargetByName("Smile"),
    speak = face?.getTargetByName("Speak");
  if (!blink || !smile || !speak || !assets.skeletons.length)
    throw Error("Incomplete resident rig");
  for (const group of groups.values()) group.stop();
  const facing = new TransformNode("resident facing", root.getScene());
  facing.parent = root;
  facing.rotation.y = Math.PI;
  assets.rootNodes[0].parent = facing;
  assets.addAllToScene();
  const fill = new HemisphericLight(
    "resident fill",
    new Vector3(-0.4, 0.6, -1),
    root.getScene(),
  );
  fill.includedOnlyMeshes = assets.meshes.slice();
  fill.intensity = 0.55;
  let t = 0,
    near = false,
    greeting = 0,
    current = "";
  let planted: number | undefined,
    tendUntil = 0;
  const dialog = document.querySelector<HTMLDialogElement>("#conversation")!;
  return (s, dt, reduced, voice) => {
    t += dt;
    const x = root.position.x - s.x,
      z = root.position.z - s.z,
      distance = Math.hypot(x, z);
    if (distance > 4) near = false;
    if (!near && distance < 3.4) {
      near = true;
      greeting = t + 3;
    }
    const count = s.bed.length + (s.replay?.length ?? 0);
    if (
      role === 1 &&
      planted !== undefined &&
      count !== planted &&
      distance < 3.4 &&
      !reduced
    )
      tendUntil = t + 3;
    planted = count;
    const tending = !reduced && !dialog.open && t < tendUntil;
    const target =
      (near && !tending ? Math.atan2(x, z) + [0, 0.35, 1][s.gaze] : 0) -
      root.rotation.y;
    root.rotation.y +=
      Math.atan2(Math.sin(target), Math.cos(target)) * Math.min(1, dt * 5);
    const engaged = dialog.open && distance < 2.6;
    const next = reduced
      ? "still"
      : engaged
        ? voice
          ? "talk"
          : "offer"
        : tending
          ? "tend"
          : near && t < greeting
            ? "greet"
            : "idle";
    if (next !== current) {
      groups.get(current === "still" ? "idle" : current)?.stop();
      const group = groups.get(next === "still" ? "idle" : next)!;
      group.start(next === "idle" || next === "talk");
      if (reduced) {
        group.goToFrame(group.from);
        group.pause();
      }
      current = next;
    }
    blink.influence = reduced ? 0 : Math.max(0, 1 - Math.abs((t % 4) - 2) * 11);
    smile.influence = near ? 0.7 : 0;
    speak.influence =
      next === "talk"
        ? Math.abs(Math.sin(t * 13)) * (0.65 + 0.35 * Math.sin(t * 5))
        : 0;
  };
}
