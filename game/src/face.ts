import { Sculpt } from "./sculpt";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import { VertexData } from "@babylonjs/core/Meshes/mesh.vertexData";
import { Mesh } from "@babylonjs/core/Meshes/mesh";

// Work in millimetres. Rows define jaw, cheek and skull sections.
export function complexion(
  head: TransformNode,
  mat: StandardMaterial,
  gardener: boolean,
  skin: string,
) {
  const sections = [
    [-57, 2, 3, -68],
    [-52, 30, 33, -55],
    [-43, 46, 55, -44],
    [-27, gardener ? 60 : 68, 68, -31],
    [-12, gardener ? 72 : 79, 78, -21],
    [5, 84, 87, -15],
    [25, 91, 96, -7],
    [50, 101, 102, -1],
    [77, 105, 102, 0],
    [104, 108, 107, 0],
    [138, 109, 109, 0],
    [168, 105, 103, 0],
    [200, 89, 85, 0],
    [230, 1, 1, 0],
  ];
  const rows: Parameters<Sculpt["profile"]>[4] = [];
  for (let i = 1; i < sections.length; i++) {
    const from = sections[i - 1],
      to = sections[i],
      steps = Math.ceil((to[0] - from[0]) / 3);
    for (let j = 0; j < steps; j++) {
      const [h, w, d, z] = from.map(
        (v, k) => (v + ((to[k] - v) * j) / steps) / 1000,
      );
      rows.push([h, w, d, 0, z]);
    }
  }
  rows.push([0.23, 0, 0]);
  const model = new Sculpt();
  model.profile(0, 0, 0, skin, rows, 160);
  const mesh = model.build("complexion", head, mat);
  const data = VertexData.ExtractFromMesh(mesh, true, true);
  const points = data.positions!,
    colors = data.colors!;
  for (let i = 0; i < points.length; i += 3) {
    if (points[i + 2] >= 0) continue;
    const x = Math.abs(points[i]) * 1000,
      y = points[i + 1] * 1000;
    const bump = (u: number, v: number, w: number, h: number) =>
      Math.exp(-(((x - u) / w) ** 2 + ((y - v) / h) ** 2));
    const socket = bump(40, 78, 24, 14),
      cheek = bump(56, 51, 28, 19),
      brow = bump(38, 103, 31, 11);
    const bridge = bump(0, 61, 12, 38),
      tip = bump(0, 39, 13, 11),
      wing = bump(14, 36, 7, 7);
    const depth =
      6 * cheek +
      5 * brow -
      5 * socket +
      16 * bridge +
      (gardener ? 15 : 19) * tip +
      11 * wing +
      5 * bump(0, 7, 32, 17) +
      4 * bump(0, -36, 25, 9) -
      3 * bump(0, -15, 23, 7);
    points[i + 2] -= depth * 0.001;
    const shade =
      1 - 0.29 * socket - 0.17 * bump(0, 27, 22, 5) - 0.12 * bump(32, 6, 6, 8);
    const k = (i / 3) * 4;
    colors[k] *= shade * (1 + 0.13 * cheek);
    colors[k + 1] *= shade * (1 - 0.1 * cheek);
    colors[k + 2] *= shade;
  }
  VertexData.ComputeNormals(points, data.indices!, data.normals!);
  data.applyToMesh(mesh);
  textileUV(mesh, 6);
}

// Small overlapping arcs taper into each eye corner and follow the cheek.
export function expression(guard: boolean, gardener: boolean) {
  const lids = new Sculpt(),
    brows = new Sculpt(),
    lips = new Sculpt(),
    jaw = new Sculpt(),
    detail = new Sculpt();
  for (const side of [-1, 1]) {
    for (let i = -8; i <= 8; i++) {
      const t = i / 8,
        x = 40 + 21 * t,
        arch = 1 - t * t,
        z = -104 + x * x * 0.0047;
      const h = 7 * arch + 0.3;
      lids.oval(
        (side * x) / 1000,
        t * 0.001,
        z / 1000,
        0.003,
        h / 1000,
        0.006,
        "#f6e6cd",
        0,
        8,
      );
      lids.oval(
        (side * x) / 1000,
        (h + t) / 1000,
        (z - 5) / 1000,
        0.003,
        0.0017,
        0.002,
        "#381d1a",
        0,
        8,
      );
      const bx = 42 + 27 * t;
      brows.oval(
        (side * bx) / 1000,
        (104 + 6 * arch - 2 * t) / 1000,
        (-112 + bx * bx * 0.0046) / 1000,
        0.004,
        (1.5 + arch * (gardener ? 2 : 3)) / 1000,
        0.0035,
        "#2e1917",
        0,
        8,
      );
      if (guard) {
        const u = (t + 1) * 0.5;
        detail.oval(
          side * (0.003 + 0.045 * u),
          0.018 - 0.008 * u + 0.008 * u ** 8,
          -0.11 + 0.013 * u * u,
          0.005,
          0.003 + 0.006 * (1 - u * u),
          0.005,
          "#231317",
          0,
          10,
        );
      }
    }
    lids.oval(side * 0.039, 0, -0.103, 0.008, 0.0075, 0.004, "#572d1c");
    lids.oval(side * 0.039, 0, -0.107, 0.005, 0.005, 0.002, "#170f13");
    lids.oval(
      side * 0.039 - 0.002,
      0.002,
      -0.109,
      0.0017,
      0.0017,
      0.001,
      "#fffdea",
    );
    detail.oval(
      side * 0.011,
      0.031,
      -0.116,
      0.004,
      0.002,
      0.003,
      "#57241a",
      side * 0.18,
    );
  }
  for (let i = -10; i <= 10; i++) {
    const t = i / 10,
      x = t * 0.032,
      y = 0.007 * t * t,
      z = -0.108 + 0.009 * t * t;
    lips.oval(x, y, z, 0.003, 0.0018, 0.003, "#521719", t * 0.38, 8);
    lips.oval(
      x,
      y + 0.002 + 0.0015 * Math.sin(Math.abs(t) * 5),
      z,
      0.003,
      0.0027,
      0.003,
      "#943c35",
      t * 0.38,
      8,
    );
    jaw.oval(
      x,
      y - 0.003,
      z,
      0.003,
      0.001 + 0.003 * (1 - t * t),
      0.0035,
      "#c66153",
      t * 0.38,
      8,
    );
  }
  return { lids, brows, lips, jaw, detail };
}

/** Planar projection wraps around the sides using depth to maintain texel density. */
export function textileUV(mesh: Mesh, repeat: number) {
  const p = mesh.getVerticesData("position")!,
    uv = [];
  for (let i = 0; i < p.length; i += 3)
    uv.push(0.5 + repeat * (p[i] + 0.38 * p[i + 2]), repeat * p[i + 1]);
  mesh.setVerticesData("uv", uv);
}
