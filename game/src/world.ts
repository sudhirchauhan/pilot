import { bazaar } from "./bazaar";
import { CreatePlane } from "@babylonjs/core/Meshes/Builders/planeBuilder";
import { avenueArt } from "./arrival";
import "@babylonjs/core/Lights/Shadows/shadowGeneratorSceneComponent";
import { ShadowGenerator } from "@babylonjs/core/Lights/Shadows/shadowGenerator";
import { speaking } from "./voice";
import "@babylonjs/core/Culling/ray";
import { equipment } from "./interaction";
import { flowerX, treeZ, siteX } from "./space";
import { Texture } from "@babylonjs/core/Materials/Textures/texture";
import { rig } from "./rig";
import { gate } from "./gate";
import { resident } from "./resident";
import { Sculpt, palette } from "./sculpt";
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
import { State, goal } from "./game";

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
  const sky = new HemisphericLight("sky", new Vector3(0, 1, 0), scene);
  sky.intensity = 0.77;
  sky.groundColor = new Color3(0.39, 0.32, 0.31);
  const sun = new DirectionalLight("sun", new Vector3(-0.6, -1, 0.48), scene);
  sun.position.set(12, 20, -7);
  sun.diffuse = new Color3(1, 0.89, 0.73);
  sun.intensity = 1.03;
  const tree = avenueArt(scene);
  const sandstone = "#cc7149",
    cream = "#ffcc85",
    gold = "#f9ab2d",
    dark = "#753c34",
    green = "#327457",
    blue = "#19737d";
  const materials = new Map<string, StandardMaterial>();
  function finish(name: string, u: number, v: number, tint: string) {
    const key = [name, u, v, tint].join(":");
    if (!materials.has(key)) {
      const mat = new StandardMaterial(key, scene);
      const map = new Texture("/static/avenue/" + name + ".jpg", scene);
      map.uScale = u;
      map.vScale = v;
      mat.diffuseTexture = map;
      mat.diffuseColor = Color3.FromHexString(tint).scale(1.3);
      mat.specularColor = Color3.Black();
      materials.set(key, mat);
    }
    return materials.get(key)!;
  }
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
    if (c === sandstone)
      m.material = finish(
        "sandstone_blocks_05",
        Math.max(1, w / 2),
        Math.max(0.4, h / 2),
        "#ffba8c",
      );
    if (c === cream && round !== 1)
      m.material = finish(
        "clay_plaster",
        Math.max(1, w / 3),
        Math.max(1, h / 3),
        "#ffe0a8",
      );
    if (c === dark && round === 2)
      m.material = finish("bark_brown_01", 1, 2, "#ffddbb");
    if (parent) m.parent = parent;
    return m;
  }
  shape(0, -0.12, 16, 40, 0.22, 62, "#866042");
  const road = shape(0, -0.05, 16, 7, 0.1, 60, "#e4b77d");
  road.receiveShadows = true;
  road.material = finish("patterned_paving", 17, 2, "#ffdaae");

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
  const shop = new StandardMaterial("carved storefront", scene);
  shop.diffuseTexture = new Texture("/static/avenue/facade.png", scene);
  shop.specularColor = Color3.Black();
  for (const a of [-1, 1]) {
    tower(a * 4, 0, 6);
    shape(a * 6.6, 1.9, 22, 3.4, 3.8, 42, sandstone);
    shape(a * 3.75, 1.55, -5, 0.43, 3.1, 0.43, dark, 2);
    tree(a * 3.75, -5);
    shape(a * 9, 2, 0, 7, 4, 1, sandstone);
    for (const z of [5, 11, 17, 24, 30, 36, 42]) {
      let x = a * 6;
      shape(x, 1.7, z, 4, 3.4, 5.7, z % 2 ? cream : sandstone);
      shape(x, 3.5, z, 4.8, 0.28, 6, dark);
      const wall = CreatePlane("shopfront", { width: 5.7, height: 3.4 }, scene);
      wall.material = shop;
      wall.position.set(a * 3.99, 1.7, z);
      wall.rotation.y = (a * Math.PI) / 2;
      wall.freezeWorldMatrix();
      shape(a * 3.65, 3.27, z, 0.31, 0.13, 5.95, gold);
      for (const dz of [-2, 2]) {
        shape(a * 3.65, 3.13, z + dz, 0.52, 0.18, 0.52, sandstone);
        shape(a * 3.65, 0.21, z + dz, 0.46, 0.42, 0.46, sandstone);
      }
      for (const dz of [-2, 2])
        shape(a * 3.65, 1.65, z + dz, 0.27, 3.3, 0.27, cream, 2);
      if (z % 2) {
        shape(a * 3, 1.6, z + 1, 0.34, 3.2, 0.34, dark, 2);
        tree(a * 3, z + 1);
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
  const pack = palette(new URLSearchParams(location.search).get("pack"));
  const surface = new StandardMaterial("sculpted", scene);
  surface.specularColor = Color3.Black();
  const swing = gate(new TransformNode("avenue", scene), surface, pack);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  // Only fixed scenery casts into this map. Rebuild after alpha textures load.
  const shade = new ShadowGenerator(2048, sun);
  shade.setDarkness(0.18);
  shade.bias = 0.0004;
  shade.usePercentageCloserFiltering = engine.webGLVersion > 1;
  shade.transparencyShadow = true;
  for (const mesh of scene.meshes)
    if (mesh !== road && mesh.position.y > 1 && mesh.position.z < 25)
      shade.addShadowCaster(mesh);
  scene.executeWhenReady(() => {
    const map = shade.getShadowMap();
    if (map) map.refreshRate = 0;
  });
  const actorsUpdate: ReturnType<typeof resident>[] = [];
  const shadows: ReturnType<typeof shape>[] = [];
  const actors: TransformNode[] = [];
  for (const i of [0, 1, 3, 7]) {
    const [, , x, z] = places[i];
    const root = new TransformNode("resident", scene);
    root.position.set(+x, 0, +z);
    actors.push(root);
    const fallback = new TransformNode("standby", scene);
    fallback.parent = root;
    const slot = actorsUpdate.length;
    const placeholder = resident(fallback, surface, pack, i);
    actorsUpdate.push((state, dt, reduced, speaking) =>
      placeholder(
        {
          ...state,
          x: state.x - root.position.x,
          z: state.z - root.position.z,
        },
        dt,
        reduced,
        speaking,
      ),
    );
    if (i < 2)
      void rig(root, pack.models[i], i)
        .then((animate) => {
          fallback.dispose();
          root.setEnabled(true);
          actorsUpdate[slot] = animate;
          canvas.dataset["rig" + i] = pack.models[i];
        })
        .catch(() => {
          canvas.dataset["rig" + i] = "fallback";
        });
    shadows.push(shape(+x, 0.019, +z, 0.82, 0.012, 0.55, "#a07151", 1));
  }
  const tools = equipment(camera, surface, pack, s);
  shape(1.7, 0.27, 12, 0.74, 0.54, 0.74, dark);
  const barrier = shape(0.88, 0.6, 20.4, 1.1, 1.2, 0.25, dark);
  const stall = new TransformNode("market", scene);
  stall.position.z = 16;
  bazaar(stall, surface);
  shape(0, 0.3, 0, 1.42, 0.6, 2, dark, 0, stall);
  shape(0, 0.57, 0, 1.46, 0.07, 2.04, sandstone, 0, stall);
  shape(0, 2.5, 0, 2, 0.18, 2, blue, 0, stall);
  for (const y of [0.08, 0.45])
    shape(-1.7, y, 5.9, 2.05, 0.074, 0.84, sandstone);
  shape(-1.7, 0.505, 5.9, 1.94, 0.02, 0.73, "#4c301e");
  shape(-1.7, 0.25, 5.9, 2, 0.5, 0.8, dark);
  const blooms = Array.from({ length: goal(s).flowers }, (_, i) =>
    ["#ffcc10", "#da3031", "#ffffff"].map((c) => {
      const bloom = new Sculpt();
      for (let n = 0; n < 9; n++) {
        const a = (n * Math.PI * 2) / 9;
        bloom.oval(
          0.081 * Math.cos(a),
          0.01,
          0.081 * Math.sin(a),
          0.055,
          0.058,
          0.055,
          c,
        );
      }
      bloom.oval(0, 0.04, 0, 0.065, 0.055, 0.065, "#df7921");
      bloom.profile(0, 0, 0, green, [
        [-0.18, 0.011],
        [0, 0.011],
      ]);
      return bloom.build(
        "bloom",
        new TransformNode("flower", scene),
        surface,
        flowerX(s, i),
        0.69,
        5.9,
      );
    }),
  );
  const trees = Array.from({ length: goal(s).trees }, (_, i) => {
    shape(2.5, 0.6, treeZ(s, i), 0.15, 1.2, 0.15, dark, 2);
    return shape(2.5, 1.3, treeZ(s, i), 0.9, 1, 0.9, green, 1);
  });
  for (const i of [5, 6, 8])
    shape(+places[i][2], 0.45, +places[i][3], 1, 0.9, 1, sandstone);
  const lamp = shape(1.7, 1.15, 30, 0.22, 0.55, 0.22, gold, 1);
  const profile = new URLSearchParams(location.search).has("profile");
  let frames = 0,
    started = performance.now(),
    clock = 0;
  engine.runRenderLoop(() => {
    update(Math.min(engine.getDeltaTime() / 1000, 0.08));
    camera.position.set(s.x, 1.62, s.z);
    camera.rotation.y = s.yaw;
    camera.rotation.x = s.pitch;
    shadows[2].position.x = s.changed.includes(3) ? 1.7 : -1.7;
    const direction = s.changed.includes(3) ? 1 : -1;
    actors[2].position.x = direction * 1.7;
    stall.position.x = direction * 2.7;
    barrier.setEnabled(s.changed.includes(4));
    const dt = Math.min(0.08, engine.getDeltaTime() / 1000);
    if (!reduced.matches) {
      clock += dt;
      swing(clock);
    }
    for (const animate of actorsUpdate)
      animate(s, dt, reduced.matches, speaking());
    tools.tick(dt, reduced.matches);
    blooms.forEach((row, i) =>
      row.forEach((m, j) => {
        const visible = s.bed[i] === ["yellow", "red", "white"][j];
        m.setEnabled(visible);
        if (visible)
          m.position.copyFrom(
            tools.placement(i, new Vector3(flowerX(s, i), 0.69, 5.9)),
          );
      }),
    );
    trees.forEach((m, i) => (m.scaling.y = i < s.water ? 1.8 : 1));
    lamp.setEnabled(s.lamp);
    scene.render();
    frames++;
    const now = performance.now();
    if (now - started >= 2000) {
      const fps = (frames * 1000) / (now - started);
      if (profile) {
        canvas.dataset.fps = fps.toFixed(1);
        canvas.dataset.renderSize =
          engine.getRenderWidth() + "x" + engine.getRenderHeight();
      }
      // Lower only the 3D buffer on slow GPUs. HTML controls retain full resolution.
      if (
        !document.hidden &&
        fps < 25 &&
        engine.getHardwareScalingLevel() < 1.5 &&
        engine.getRenderWidth() > 700
      ) {
        engine.setHardwareScalingLevel(engine.getHardwareScalingLevel() + 0.25);
      }
      frames = 0;
      started = now;
    }
  });
  window.addEventListener("resize", () => engine.resize());
  return {
    play: tools.play,
    hit: (x: number, y: number, i: number) => {
      if (i < 0) return false;
      const pick = scene.pick(x, y);
      const point = pick.pickedPoint;
      if (!point || pick.distance > 3.25 || point.y < 0.05) return false;
      const [, , , z] = places[i];
      const within = (cx: number, cz: number, r: number) =>
        Math.hypot(point.x - cx, point.z - cz) < r;
      if (i === 1 && within(-1.7, 5.9, 1.1)) return true;
      if (i === 4) return point.x > 1.95 && Math.abs(point.z - 21) < 1.6;
      return within(siteX(s, i), +z, 0.78);
    },
  };
}
