import { Vector3, Quaternion } from "@babylonjs/core/Maths/math.vector";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import { FreeCamera } from "@babylonjs/core/Cameras/freeCamera";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import { State, goal } from "./game";
import { Sculpt, Palette } from "./sculpt";
import { palm } from "./resident";
import { contact } from "./space";

/** World-space tool travel keeps the arm within reach for distant helper actions. */
export function equipment(
  camera: FreeCamera,
  mat: StandardMaterial,
  p: Palette,
  s: State,
) {
  const scene = camera.getScene();
  const wrist = new TransformNode("wrist", scene);
  const hand = new Sculpt();
  palm(hand, p.skin, 1);
  hand.profile(0, 0, 0, p.sleeve, [
    [0, 0.033],
    [0.05, 0.044],
    [0.4, 0.074],
  ]);
  hand.oval(0, 0.035, 0, 0.047, 0.013, 0.047, p.trim);
  hand.build("hand", wrist, mat);
  const baskets = goal(s).orders.map((item, index) => {
    const m = new Sculpt();
    m.profile(
      0,
      0,
      0,
      "#b46425",
      [
        [0, 0],
        [0, 0.15],
        [0.18, 0.225],
        [0.19, 0.003],
      ],
      32,
    );
    for (let i = 0; i < 8; i++)
      m.oval(
        0,
        0.018 + i * 0.024,
        0,
        0.16 + i * 0.01,
        0.014,
        0.16 + i * 0.01,
        i % 2 ? "#d99643" : "#854323",
      );
    for (let i = 0; i < 12; i++)
      m.oval(
        Math.cos(i * 2.4) * 0.125,
        0.19 + 0.03 * Math.sin(i),
        Math.sin(i * 2.4) * 0.125,
        0.063,
        0.058,
        0.057,
        item === "mango" ? "#ffa424" : "#f9e9bc",
        i,
      );
    return m.build("order-" + index, new TransformNode("basket", scene), mat);
  });
  const pitcher = new Sculpt();
  pitcher.profile(0, 0, 0, "#b86732", [
    [-0.11, 0.005],
    [-0.1, 0.06],
    [-0.04, 0.097],
    [0.034, 0.084],
    [0.064, 0.042],
    [0.09, 0.053],
    [0.093, 0.034],
    [0.062, 0.029],
  ]);
  pitcher.oval(0, 0.025, 0, 0.086, 0.008, 0.086, p.trim);
  const jug = pitcher.build("pitcher", new TransformNode("tool", scene), mat);
  const drops = Array.from({ length: 10 }, () => {
    const d = new Sculpt();
    d.oval(0, 0, 0, 0.017, 0.039, 0.017, "#53c7ff");
    return d.build("water", wrist, mat);
  });
  drops.forEach((d) => (d.parent = null));
  let phase = 1,
    target = Vector3.Zero(),
    cmd = "",
    origin = Vector3.Zero();
  function play(command: string) {
    const point = command === "namaste" ? [0, 0, 0] : contact(s, command);
    if (!point) return;
    phase = 0;
    cmd = command;
    target = Vector3.FromArray(point);
    origin = Vector3.TransformCoordinates(
      new Vector3(0.18, -0.19, 0.5),
      camera.getWorldMatrix(),
    );
  }
  function tick(dt: number, reduced: boolean) {
    phase = reduced ? 1 : Math.min(1, phase + dt / 0.54);
    const held = !!(s.rice % 2);
    const carry = Vector3.TransformCoordinates(
      new Vector3(0.18, -0.32, 0.58),
      camera.getWorldMatrix(),
    );
    const shoulder = Vector3.TransformCoordinates(
      new Vector3(0.21, -0.27, 0.01),
      camera.getWorldMatrix(),
    );
    const rest = Vector3.TransformCoordinates(
      new Vector3(0.18, -0.47, 0.23),
      camera.getWorldMatrix(),
    );
    const extend = Math.sin(Math.PI * phase);
    const gesture = cmd === "namaste";
    const wave = Vector3.TransformCoordinates(
      new Vector3(0.16, 0.16, 0.4),
      camera.getWorldMatrix(),
    );
    const point = Vector3.Lerp(
      held ? carry : rest,
      gesture ? wave : target,
      extend,
    );
    const offset = point.subtract(shoulder);
    const length = offset.length();
    offset.normalize();
    wrist.position.copyFrom(
      shoulder.add(offset.scale(Math.max(0.04, Math.min(0.47, length - 0.11)))),
    );
    wrist.rotationQuaternion = Quaternion.FromUnitVectorsToRef(
      Vector3.Down(),
      offset,
      new Quaternion(),
    );
    wrist.setEnabled(phase < 1 || held);
    jug.setEnabled(phase < 1 && cmd === "water_tree()");
    jug.position.copyFrom(
      Vector3.TransformCoordinates(
        new Vector3(0.185, -0.37 + 0.22 * extend, 0.5),
        camera.getWorldMatrix(),
      ),
    );
    jug.rotation.z = 0.94 * extend;
    if (gesture && phase < 1)
      wrist.rotationQuaternion = Quaternion.FromEulerAngles(
        0.18,
        camera.rotation.y,
        Math.PI + 0.14 * Math.sin(phase * 13),
      );
    const travel = phase * phase * (3 - 2 * phase);
    baskets.forEach((mesh, i) => {
      const count = s.rice - i * 2;
      mesh.setEnabled(count >= 0);
      if (count < 0) return;
      if (count === 0) mesh.position.set(1.7, 0.54, 12);
      else if (count === 1)
        mesh.position.copyFrom(
          cmd.startsWith("pick_up")
            ? Vector3.Lerp(
                target.subtract(new Vector3(0, 0.22, 0)),
                carry,
                travel,
              )
            : carry,
        );
      else {
        const dest = Vector3.FromArray(
          contact({ ...s, rice: (i + 1) * 2 }, "deliver()")!,
        );
        dest.y -= 0.12;
        dest.z += (i % 2) * 0.49;
        mesh.position.copyFrom(
          count === 2 && cmd === "deliver()"
            ? Vector3.Lerp(origin, dest, travel)
            : dest,
        );
      }
    });
    drops.forEach((drop, i) => {
      const t = phase * 1.5 - i * 0.05;
      drop.setEnabled(cmd === "water_tree()" && t > 0 && t < 1);
      if (drop.isEnabled()) {
        drop.position.copyFrom(Vector3.Lerp(jug.position, target, t));
        drop.position.y += 1.8 * t * (1 - t);
      }
    });
  }
  function placement(slot: number, end: Vector3) {
    if (
      cmd.startsWith("place_flower") &&
      phase < 1 &&
      slot === s.bed.length - 1 &&
      !s.replay.length
    ) {
      const point = Vector3.Lerp(origin, end, phase);
      point.y += 0.35 * Math.sin(phase * Math.PI);
      return point;
    }
    return end;
  }
  return { play, tick, placement };
}
