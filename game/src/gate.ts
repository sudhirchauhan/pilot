import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import { Sculpt, Palette } from "./sculpt";
/** Static gateway details share one mesh. Seeded variation never consumes the gameplay seed. */
export function gate(parent: TransformNode, mat: StandardMaterial, p: Palette) {
  const m = new Sculpt(),
    sand = "#e5a269",
    light = "#ffe1a1",
    shadow = "#883d27",
    gold = p.trim;
  let seed = 143;
  const rand = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  for (const side of [-1, 1]) {
    for (const x of [2.5, 5.5]) {
      m.profile(
        side * x,
        0,
        -1.59,
        sand,
        [
          [0, 0.36],
          [0.28, 0.36],
          [0.33, 0.285],
          [0.48, 0.28],
          [0.55, 0.235],
          [3.65, 0.193],
          [3.8, 0.24],
          [3.92, 0.32],
          [4.1, 0.34],
          [4.19, 0.37],
        ],
        24,
        0.04,
      );
      for (const h of [0.3, 0.54, 3.63, 3.84, 4.1])
        m.profile(side * x, h, -1.59, light, [
          [0, 0.22],
          [0.04, 0.31],
          [0.1, 0.22],
        ]);
    }
    for (let i = -2; i <= 2; i++) {
      const x = side * (4 + i * 0.43);
      m.profile(
        x,
        0,
        -1.515,
        i % 2 ? shadow : p.guard,
        [
          [0.61, 0.001],
          [0.8, 0.299],
          [3.45, 0.299],
          [3.46, 0],
        ],
        4,
      );
      for (let j = 0; j < 7; j++)
        m.oval(x, 1 + j * 0.34, -1.735, 0.044, 0.08, 0.026, gold, 0, 8);
    }
    for (let j = 0; j < 3; j++) {
      const x = side * (3 + j);
      for (let k = -2; k <= 2; k++)
        m.profile(x + k * 0.094, 3.78, -1.56, light, [
          [0, 0.02],
          [1.1, 0.02],
        ]);
      m.profile(
        x,
        3.65,
        -1.55,
        shadow,
        [
          [0, 0.41],
          [0.12, 0.49],
          [0.13, 0],
        ],
        8,
      );
    }
    for (const x of [side * 4, side * 5.3]) {
      m.profile(x, 5.9, 0, shadow, [
        [0, 0.06],
        [3.25, 0.035],
      ]);
      for (let i = 0; i < 16; i++)
        m.profile(
          x + side * i * 0.075,
          9,
          Math.sin(i * 0.42) * 0.109,
          i === 0 ? gold : p.sash,
          [
            [-0.54 + i * 0.018, 0.062],
            [0.28 - i * 0.031, 0.062],
          ],
          4,
        );
    }
    for (const z of [-4, 3, 9, 15, 21, 27, 33]) {
      const x = side * (z === -4 ? 3.05 : 3.35);
      m.profile(x, 0, z, shadow, [
        [0, 0.29],
        [0.1, 0.34],
        [0.16, 0.25],
        [0.46, 0.16],
        [0.63, 0.36],
        [0.7, 0.38],
        [0.73, 0.001],
      ]);
      for (let j = 0; j < 30; j++) {
        const a = rand() * Math.PI * 2,
          r = rand() * 0.45;
        m.oval(
          x + r * Math.cos(a),
          0.72 + rand() * 0.24,
          z + r * Math.sin(a),
          0.072,
          0.18,
          0.08,
          j % 4 ? "#427740" : j % 8 ? gold : "#e25327",
          rand() * 2 - 1,
          8,
        );
      }
      for (let i = 0; i < 17; i++)
        m.oval(
          side * (3.3 + rand() * 0.7),
          0.15,
          z + rand() * 5,
          0.34,
          0.18 + rand() * 0.34,
          0.39,
          i % 2 ? "#265c41" : "#68833d",
          0,
          8,
        );
    }
    for (const z of [6, 12, 18, 25, 31, 37]) {
      for (let j = 0; j < 21; j++) {
        const a = j * 2.4;
        m.oval(
          side * 3 + Math.sin(a) * 1.23,
          3 + rand() * 1.7,
          z + Math.cos(a) * 1.15,
          0.65,
          0.68,
          0.72,
          ["#427444", "#285d39", "#77923c"][j % 3],
          0,
          8,
        );
      }
    }
  }
  for (let i = -40; i <= 40; i++) {
    const x = i * 0.055,
      y = 3.92 + 0.38 * Math.pow(x / 2.2, 2);
    m.oval(
      x,
      y,
      -1.72,
      0.052,
      0.061,
      0.05,
      i % 7 < 3 && i % 7 > -3 ? gold : "#de531a",
      0,
      8,
    );
    if (i % 4 === 0)
      m.oval(x, y - 0.137, -1.71, 0.049, 0.123, 0.023, "#326238", 0.18, 8);
  }
  for (let i = 0; i < 24; i++) {
    const a = (i * Math.PI) / 12;
    m.oval(
      0.47 * Math.cos(a),
      5 + 0.47 * Math.sin(a),
      -1.58,
      0.21,
      0.045,
      0.044,
      light,
      a,
      8,
    );
  }
  m.oval(0, 5, -1.63, 0.37, 0.37, 0.075, gold, 0, 24);
  // Paving blocks with inset joints and darker stone under the gateway.
  for (let i = -20; i < 85; i++) {
    for (let j = -3; j <= 3; j++) {
      const x = j + 0.25 * (i % 2);
      const shaded = Math.abs(i) < 4 || Math.abs(x) > 2.6;
      const tone = Math.floor(rand() * 3);
      m.profile(
        x,
        0,
        i * 0.5,
        shaded
          ? ["#b8805e", "#bd8966", "#c18b66"][tone]
          : ["#edc898", "#e7ba8b", "#ecc393"][tone],
        [
          [0, 0.706, 0.353],
          [0.012, 0.689, 0.336],
          [0.012, 0, 0],
        ],
        4,
      );
    }
  }
  m.build("carved gateway", parent, mat).freezeWorldMatrix();
  const lamps = [-1, 1].map((side) => {
    const lamp = new Sculpt();
    lamp.profile(0, 0, 0, shadow, [
      [-0.65, 0.012],
      [0, 0.012],
    ]);
    lamp.profile(
      0,
      0,
      0,
      gold,
      [
        [-0.94, 0],
        [-0.87, 0.05],
        [-0.805, 0.166],
        [-0.77, 0.185],
        [-0.75, 0.014],
        [-0.59, 0.025],
      ],
      p.lampSides,
    );
    for (let j = 0; j < 5; j++) {
      const angle = (j * 2 * Math.PI) / 5;
      lamp.oval(
        0.13 * Math.cos(angle),
        -0.72,
        0.13 * Math.sin(angle),
        0.021,
        0.065,
        0.021,
        "#ffdf72",
        0,
        8,
      );
    }
    return lamp.build("hanging lamp", parent, mat, side * 1.8, 3.61, -1.83);
  });
  return (time: number) =>
    lamps.forEach(
      (lamp, i) => (lamp.rotation.z = 0.055 * Math.sin(time * 2.45 + i)),
    );
}
