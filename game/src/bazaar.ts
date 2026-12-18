import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import { Sculpt } from "./sculpt";

function basket(
  model: Sculpt,
  x: number,
  z: number,
  y: number,
  produce: string,
) {
  model.profile(
    x,
    y,
    z,
    "#99532a",
    [
      [0, 0],
      [0, 0.15],
      [0.19, 0.24],
      [0.2, 0],
    ],
    24,
  );
  for (let j = 1; j <= 7; j++) {
    const r = 0.16 + j * 0.012;
    model.profile(
      x,
      y + j * 0.026,
      z,
      j % 3 ? "#ce8c45" : "#754022",
      [
        [0, r],
        [0.013, r + 0.004],
      ],
      24,
    );
  }
  model.oval(x, y + 0.2, z, 0.222, 0.075, 0.222, produce);
  for (let i = 0; i < 22; i++) {
    const r = Math.sqrt(i) * 0.041;
    model.oval(
      x + r * Math.sin(i * 2.4),
      y + 0.276 - 0.002 * i,
      z + r * Math.cos(i * 2.4),
      0.041,
      0.039,
      0.043,
      produce,
      0,
      8,
    );
  }
}

export function bazaar(parent: TransformNode, mat: StandardMaterial) {
  const goods = new Sculpt();
  for (const side of [-1, 1]) {
    for (const end of [-1, 1]) {
      goods.profile(side * 0.91, 0, end * 0.91, "#75391e", [
        [0, 0.082],
        [0.68, 0.082],
        [0.74, 0.06],
        [2.31, 0.047],
        [2.46, 0.087],
      ]);
      goods.oval(side * 0.91, 2.3, end * 0.91, 0.074, 0.035, 0.074, "#eda645");
    }
    for (let n = -5; n <= 5; n++) {
      const c = n % 2 ? "#17829b" : "#144267";
      goods.oval(side * 0.99, 2.411, n * 0.18, 0.043, 0.145, 0.128, c);
      goods.oval(n * 0.18, 2.411, side * 0.99, 0.128, 0.145, 0.043, c);
    }
  }
  ["#aa2431", "#fb9a1c", "#789028"].forEach((c, i) =>
    basket(goods, 0, (i - 1) * 0.58, 0.61, c),
  );
  goods.build("fruit stall", parent, mat);
  const street = new TransformNode("street goods", parent.getScene());
  const details = new Sculpt();
  basket(details, 1.7, 12, 0.54, "#fff0cc");
  for (const z of [4.85, 7.85]) {
    const x = -2.31;
    details.profile(x, 0, z, "#b34e29", [
      [0, 0.15],
      [0.22, 0.29],
      [0.38, 0.21],
      [0.41, 0.235],
      [0.45, 0.22],
      [0.45, 0],
    ]);
    details.oval(x, 0.47, z, 0.28, 0.18, 0.28, "#306336");
    for (let i = 0; i < 19; i++) {
      const a = i * 2.4,
        r = Math.sqrt(i) * 0.067;
      const u = x + r * Math.sin(a),
        v = z + r * Math.cos(a),
        h = 0.85 - 0.014 * i;
      details.profile(
        u,
        0,
        v,
        "#557321",
        [
          [0.44, 0.009],
          [h, 0.007],
        ],
        6,
      );
      details.oval(
        u,
        h - 0.09,
        v,
        0.035,
        0.11,
        0.028,
        "#588d28",
        Math.sin(a),
        8,
      );
      for (let j = 0; j < 6; j++)
        details.oval(
          u + 0.03 * Math.sin(j),
          h,
          v + 0.03 * Math.cos(j),
          0.034,
          0.04,
          0.033,
          i % 2 ? "#ff8614" : "#ffc52a",
          0,
          8,
        );
    }
  }
  details.build("marigolds and rice", street, mat);
}
