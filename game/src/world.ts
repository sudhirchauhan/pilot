import "@babylonjs/core/Materials/standardMaterial";
import { CreateCylinder } from "@babylonjs/core/Meshes/Builders/cylinderBuilder";
import { CreateSphere } from "@babylonjs/core/Meshes/Builders/sphereBuilder";
import { CreateBox } from "@babylonjs/core/Meshes/Builders/boxBuilder";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import { DirectionalLight } from "@babylonjs/core/Lights/directionalLight";
import { HemisphericLight } from "@babylonjs/core/Lights/hemisphericLight";
import { Color3, Color4 } from "@babylonjs/core/Maths/math.color";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { FreeCamera } from "@babylonjs/core/Cameras/freeCamera";
import { Scene } from "@babylonjs/core/scene";
import { Engine } from "@babylonjs/core/Engines/engine";
import places from "../content/places.json";
import { State, goal, order } from "./game";

export function world(
  canvas: HTMLCanvasElement,
  s: State,
  update: (dt: number) => void,
) {
  const engine = new Engine(canvas, true);
  const scene = new Scene(engine);
  scene.clearColor = new Color4(0.57, 0.8, 0.88, 1);
  scene.fogMode = Scene.FOGMODE_EXP2;
  scene.fogDensity = 0.031;
  scene.fogColor = new Color3(1, 0.86, 0.68);
  const camera = new FreeCamera("eyes", new Vector3(0, 1.62, -7), scene);
  camera.minZ = 0.05;
  camera.fov = 1.12;
  new HemisphericLight("sky", new Vector3(0, 1, 0), scene).intensity = 0.78;
  new DirectionalLight("sun", new Vector3(-0.8, -1, 0.5), scene).intensity =
    0.94;
  const sandstone = "#cc7149",
    cream = "#ffcc85",
    gold = "#f9ab2d",
    dark = "#753c34",
    green = "#327457",
    blue = "#19737d";
  const mats = new Map<string, StandardMaterial>();
  function shape(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: string,
    round = 0,
    parent?: TransformNode,
  ) {
    const m =
      round === 1
        ? CreateSphere("fruit", { segments: 6 }, scene)
        : round === 2
          ? CreateCylinder("pillar", { tessellation: 12 }, scene)
          : CreateBox("stone", {}, scene);
    m.scaling.set(w, h, d);
    m.position.set(x, y, z);
    if (!mats.has(c)) {
      const mat = new StandardMaterial(c, scene);
      mat.diffuseColor = Color3.FromHexString(c);
      mat.specularColor = Color3.Black();
      mats.set(c, mat);
    }
    m.material = mats.get(c)!;
    if (parent) m.parent = parent;
    return m;
  }
  shape(0, -0.12, 16, 40, 0.22, 62, "#adad66");
  shape(0, -0.05, 16, 7, 0.1, 60, "#e4b77d");
  for (let z = -10; z < 43; z += 2)
    shape(0, 0.002, z, 7, 0.004, 0.025, "#c19262");
  function tower(x: number, z: number, h: number) {
    shape(x, h / 2, z, 3, h, 3, sandstone);
    for (const y of [0.3, h - 0.55, h]) shape(x, y, z, 3.45, 0.22, 3.45, cream);
    shape(x, h + 0.2, z, 3.65, 0.16, 3.65, dark);
    shape(x, h + 0.3, z, 2.8, 3.2, 2.8, cream, 1);
    shape(x, h + 2, z, 0.32, 0.85, 0.32, gold, 2);
    for (const dx of [-1, 0, 1]) {
      shape(x + dx, h - 1.65, z - 1.51, 0.52, 1.12, 0.05, dark);
      shape(x + dx, h - 1.1, z - 1.51, 0.52, 0.6, 0.05, dark, 1);
    }
  }
  for (const a of [-1, 1]) {
    tower(a * 4, 0, 6);
    shape(a * 9, 2, 0, 7, 4, 1, sandstone);
    for (const z of [5, 11, 17, 24, 30, 36, 42]) {
      let x = a * 6;
      shape(x, 1.7, z, 4, 3.4, 5.7, z % 2 ? cream : sandstone);
      shape(x, 3.5, z, 4.8, 0.28, 6, dark);
      shape(a * 3.99, 1.2, z, 0.08, 2.4, 1.4, dark);
      for (const dz of [-2, 2])
        shape(a * 3.65, 1.65, z + dz, 0.27, 3.3, 0.27, cream, 2);
      if (z % 2) {
        shape(a * 3, 1.6, z + 1, 0.34, 3.2, 0.34, dark, 2);
        shape(a * 3, 3.5, z + 1, 3, 3, 3, green, 1);
      }
    }
  }
  tower(0, 44, 7);
  shape(0, 5, 0, 6, 1.6, 2.8, sandstone);
  for (const y of [4.25, 5.7, 6]) shape(0, y, 0, 6, 0.17, 3.3, cream);
  for (let i = -6; i <= 6; i++) {
    shape(i * 0.39, 4.8 + 0.018 * i * i, -1.51, 0.2, 0.3, 0.22, gold, 1);
    shape(i * 0.38, 6.35, 0, 0.55, 0.7, 1, cream);
  }
  for (const a of [-1, 1])
    for (let i = 0; i < 6; i++)
      shape(a * (2.45 - 0.12 * i), 3 + i * 0.23, 0, 0.5, 0.24, 2.7, cream);
  if (s.visit)
    for (let n = 0; n < 3; n++)
      shape(
        1.45 + n * 0.34,
        0.34,
        -1.5,
        0.35,
        0.68,
        0.35,
        s.visit === 1 ? gold : sandstone,
        s.visit === 1 ? 2 : 1,
      );
  const actors: TransformNode[] = [];
  for (const i of [0, 1, 3, 7]) {
    const [, , x, z] = places[i];
    const root = new TransformNode("resident", scene);
    root.position.set(+x, 0, +z);
    actors.push(root);
    const skin = "#a75a37",
      cloth = [blue, "#bb3651", "", gold, "", "", "", cream][i];
    const part = (
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
      c: string,
      r = 1,
    ) => shape(x, y, z, w, h, d, c, r, root);
    part(0, 0.55, 0, 0.5, 1, 0.46, cream, 2);
    part(0, 1, 0, 0.62, 0.83, 0.45, cloth);
    part(0, 1.52, 0, 0.45, 0.56, 0.45, skin);
    part(0, 1.77, 0, 0.54, 0.27, 0.52, i === 7 ? dark : cloth);
    for (const a of [-1, 1]) {
      part(a * 0.09, 1.55, -0.21, 0.05, 0.04, 0.03, "#221923");
      part(a * 0.34, 1, 0, 0.16, 0.66, 0.19, skin);
      part(a * 0.13, 0.075, -0.04, 0.2, 0.15, 0.33, dark);
    }
    part(0, 1.43, -0.21, 0.1, 0.025, 0.02, dark);
  }
  const barrier = shape(0.88, 0.6, 20.4, 1.1, 1.2, 0.25, dark);
  const counter = shape(-2.7, 0.3, 16, 2, 0.6, 2, dark);
  const canopy = shape(-2.7, 2.5, 16, 2, 0.18, 2, blue);
  shape(-1.7, 0.25, 5.9, 2, 0.5, 0.8, dark);
  const blooms = Array.from({ length: goal(s).flowers }, (_, i) =>
    ["#ffcc10", "#da3031", "#ffffff"].map((c) =>
      shape(
        -2.4 + (i * 1.6) / (goal(s).flowers - 1),
        0.62,
        5.9,
        0.41,
        0.4,
        0.41,
        c,
        1,
      ),
    ),
  );
  const rice = shape(1.7, 0.45, 12, 0.9, 0.9, 0.9, cream, 2);
  const trees = Array.from({ length: goal(s).trees }, (_, i) => {
    shape(
      2.5,
      0.6,
      20 + (i * 2) / (goal(s).trees - 1),
      0.15,
      1.2,
      0.15,
      dark,
      2,
    );
    return shape(
      2.5,
      1.3,
      20 + (i * 2) / (goal(s).trees - 1),
      0.9,
      1,
      0.9,
      green,
      1,
    );
  });
  for (const i of [5, 6, 8])
    shape(+places[i][2], 0.45, +places[i][3], 1, 0.9, 1, sandstone);
  const lamp = shape(1.7, 1.15, 30, 0.22, 0.55, 0.22, gold, 1);
  engine.runRenderLoop(() => {
    update(Math.min(engine.getDeltaTime() / 1000, 0.08));
    camera.position.set(s.x, 1.62, s.z);
    camera.rotation.y = s.yaw;
    camera.rotation.x = s.pitch;
    const direction = s.changed.includes(3) ? 1 : -1;
    actors[2].position.x = direction * 1.7;
    canopy.position.x = counter.position.x = direction * 2.7;
    barrier.setEnabled(s.changed.includes(4));
    for (const a of actors) {
      const close = Math.hypot(a.position.x - s.x, a.position.z - s.z) < 3.5;
      const angle = close
        ? Math.atan2(a.position.x - s.x, a.position.z - s.z) +
          [0, 0.32, 0.95][s.gaze]
        : 0;
      a.rotation.y += Math.max(
        -0.05,
        Math.min(0.05, Math.sin(angle - a.rotation.y)),
      );
    }
    blooms.forEach((row, i) =>
      row.forEach((m, j) =>
        m.setEnabled(s.bed[i] === ["yellow", "red", "white"][j]),
      ),
    );
    rice.setEnabled(s.rice % 2 === 0);
    rice.material = mats.get(order(s) === "mango" ? gold : cream)!;
    rice.position.z = !order(s) ? 16 : 12;
    rice.position.x = !order(s) ? direction * 2.65 : 1.7;
    trees.forEach((m, i) => (m.scaling.y = i < s.water ? 1.8 : 1));
    lamp.setEnabled(s.lamp);
    scene.render();
  });
  window.addEventListener("resize", () => engine.resize());
}
