import { complexion, expression, textileUV } from "./face";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import { Sculpt, Palette } from "./sculpt";
import { State } from "./game";

/** Local palm axis points down from the wrist. */
export function palm(model: Sculpt, skin: string, side: number) {
  model.oval(0, -0.047, 0, 0.043, 0.063, 0.023, skin);
  for (let i = 0; i < 4; i++)
    model.oval(
      (i - 1.5) * 0.019,
      -0.111,
      0.002,
      0.0105,
      [0.044, 0.05, 0.046, 0.036][i],
      0.012,
      skin,
    );
  model.oval(
    -side * 0.043,
    -0.053,
    -0.008,
    0.015,
    0.042,
    0.017,
    skin,
    -side * 0.43,
  );
}

export function resident(
  root: TransformNode,
  mat: StandardMaterial,
  p: Palette,
  role: number,
) {
  const guard = role === 0,
    gardener = role === 1;
  const fabric = [p.guard, p.gardener, "", "#984223", "", "", "", "#ec9835"][
    role
  ];
  const skin = gardener ? "#9b4d32" : "#b66542",
    gold = p.trim,
    ink = "#281722",
    linen = "#ffe4ac";
  const body = new Sculpt(),
    face = new Sculpt(),
    cloth = new Sculpt();
  for (const a of [-1, 1]) {
    body.oval(0.105 * a, 0.065, -0.036, 0.066, 0.058, 0.135, "#5b2c1b");
    body.profile(0.105 * a, 0, 0, skin, [
      [0.07, 0.045],
      [0.23, 0.055],
      [0.48, 0.069],
      [0.75, 0.085],
    ]);
  }
  cloth.profile(
    0,
    0,
    0,
    gardener ? fabric : linen,
    [
      [0.13, 0.001],
      [0.13, 0.22, 0.17],
      [0.22, 0.206, 0.165],
      [0.58, 0.182, 0.143],
      [0.86, 0.174, 0.13],
      [1, 0.135, 0.115],
    ],
    40,
    0.065,
  );
  for (const y of [0.16, 0.205, 0.931])
    body.profile(
      0,
      y,
      0,
      gold,
      [
        [0, y > 0.9 ? 0.178 : 0.227, y > 0.9 ? 0.14 : 0.175],
        [0.017, y > 0.9 ? 0.178 : 0.227, y > 0.9 ? 0.14 : 0.175],
      ],
      40,
      0.062,
    );
  cloth.profile(
    0,
    0,
    0,
    fabric,
    [
      [0.84, 0.188, 0.146],
      [1.01, 0.147, 0.115],
      [1.22, 0.204, 0.145],
      [1.335, 0.225, 0.114],
      [1.388, 0.105, 0.09],
      [1.39, 0],
    ],
    32,
    0.018,
  );
  body.profile(0, 0, 0, skin, [
    [1.36, 0.066],
    [1.53, 0.059],
  ]);
  // Drape the sash over the torso, with contrasting woven selvedges.
  for (let k = -5; k <= 5; k++) {
    const border = Math.abs(k);
    body.profile(
      0,
      0,
      0,
      border === 4 ? gold : border === 5 ? "#7c2430" : p.sash,
      [
        [0.931, 0.011, 0.012, -0.115 + k * 0.01, -0.112],
        [1.07, 0.01, 0.012, -0.045 + k * 0.01, -0.137],
        [1.215, 0.011, 0.014, 0.048 + k * 0.01, -0.149],
        [1.33, 0.009, 0.01, 0.146 + k * 0.01, -0.103],
        [1.37, 0.008, 0.01, 0.163 + k * 0.009, -0.039],
      ],
      8,
    );
  }
  if (guard)
    body.profile(
      0,
      1.374,
      0,
      fabric,
      [
        [0, 0.109, 0.1],
        [0.058, 0.089, 0.085],
      ],
      28,
    );
  for (let j = 0; j < 9; j++) {
    const x = (j - 4) * 0.032;
    body.oval(
      x,
      0.193,
      -0.18 * Math.sqrt(1 - (x / 0.22) ** 2),
      0.007,
      0.012,
      0.005,
      gold,
      0,
      8,
    );
  }
  body.oval(0, 0.96, -0.135, 0.18, 0.044, 0.034, guard ? "#61291e" : p.sash);
  body.oval(0, 0.96, -0.17, 0.04, 0.04, 0.014, gold);
  for (let i = -8; i <= 8; i++)
    body.oval(
      i * 0.016,
      1.26 + 0.00145 * i * i,
      -0.157 + 0.00085 * i * i,
      0.011,
      0.012,
      0.011,
      gold,
      0,
      8,
    );
  if (guard)
    body.profile(
      0,
      1.423,
      0,
      gold,
      [
        [0, 0.094, 0.089],
        [0.005, 0.093, 0.088],
      ],
      32,
    );
  body.oval(0, 1.234, -0.161, 0.019, 0.025, 0.007, gold);
  body.oval(
    0,
    1.234,
    -0.168,
    0.011,
    0.016,
    0.005,
    gardener ? "#14725d" : "#ad2434",
  );
  const torso = body.build("costume", root, mat);
  textileUV(cloth.build("brocade", torso, mat), 2.8);
  face.oval(0, 0.128, 0.045, 0.124, 0.145, 0.106, ink);
  face.oval(0, 0.19, 0, 0.123, 0.073, 0.116, ink, 0, 36);
  if (gardener) {
    // Sweep locks from a central part back towards the jasmine garland.
    for (const side of [-1, 1]) {
      for (let n = 0; n < 7; n++) {
        const t = n / 6;
        face.oval(
          side * (0.052 + t * 0.007),
          0.183 + t * 0.03,
          -0.072 + t * 0.029,
          0.072,
          0.031,
          0.044,
          n % 2 ? "#34202a" : ink,
          -side * (0.29 + t * 0.23),
          24,
        );
      }
      face.oval(
        side * 0.102,
        0.134,
        -0.036,
        0.018,
        0.069,
        0.029,
        ink,
        -side * 0.13,
        24,
      );
    }
    face.oval(0, 0.112, 0.153, 0.076, 0.078, 0.075, ink);
    for (let i = -4; i <= 4; i++)
      face.oval(
        i * 0.018,
        0.14 + 0.032 * Math.cos(i * 0.38),
        0.149,
        0.017,
        0.018,
        0.023,
        linen,
      );
    face.oval(0, 0.127, -0.109, 0.008, 0.009, 0.004, "#a41328");
  } else {
    for (let i = 0; i < p.wraps; i++)
      face.oval(
        0,
        0.173 + 0.027 * i,
        0,
        0.141 - 0.005 * i,
        0.048,
        0.142,
        role === 7
          ? ink
          : guard && p.wraps === 4
            ? ["#c44714", "#ed7117", "#b23413", "#f48920"][i]
            : i % 2
              ? fabric
              : p.sash,
        i % 2 ? 0.18 : -0.15,
        32,
      );
    if (guard) {
      for (const [h, tilt] of [
        [0.173, -0.15],
        [0.2, 0.18],
        [0.227, -0.15],
      ]) {
        const r = 0.141 - (h - 0.173) * 0.19;
        face.profile(
          0,
          h,
          0,
          gold,
          [
            [-0.002, r + 0.002, 0.144],
            [0.002, r + 0.002, 0.144],
          ],
          48,
          0,
          tilt,
        );
      }
    }
    face.oval(0.038, 0.211, -0.138, 0.021, 0.025, 0.011, gold);
    face.oval(0.038, 0.211, -0.149, 0.011, 0.016, 0.005, "#9e1328");
    for (let k = -7; k < 8; k++) {
      const x = k * 0.014;
      face.oval(
        x,
        0.182 + 0.24 * x,
        -0.14 + 0.0045 * k * k * 0.42,
        0.009,
        0.003,
        0.004,
        gold,
        0.24,
        8,
      );
    }
  }
  for (const a of [-1, 1]) {
    face.oval(a * 0.111, 0.054, 0.003, 0.022, 0.041, 0.022, skin);
    face.oval(a * 0.12, 0.007, -0.011, 0.012, 0.022, 0.013, gold);
    for (let i = 0; i < 6; i++) {
      if (gardener) {
        face.oval(
          a * 0.125,
          0.04 + i * 0.019,
          0.043,
          0.016,
          0.015,
          0.019,
          i % 2 ? linen : "#fff8ed",
        );
      }
    }
    if (gardener) {
      face.profile(a * 0.12, 0, -0.01, gold, [
        [-0.038, 0.002],
        [-0.032, 0.019],
        [-0.017, 0.011],
        [-0.01, 0.004],
      ]);
      face.oval(a * 0.12, -0.043, -0.01, 0.006, 0.009, 0.006, linen);
    }
  }
  const features = expression(guard, gardener);
  const head = face.build("head", torso, mat, 0, 1.48, 0);
  head.scaling.set(0.83, 0.89, 0.87);
  complexion(head, mat, gardener, skin);
  features.brows.build("brows", head, mat);
  features.detail.build("nose", head, mat);
  const lids = features.lids.build("eyes", head, mat, 0, 0.078, 0);
  const lips = features.lips.build("mouth", head, mat, 0, 0.004, 0);
  features.jaw.build("lowerLip", head, mat, 0, 0.004, 0);
  const arms = [-1, 1].map((a) => {
    const upper = new Sculpt(),
      lower = new Sculpt(),
      hand = new Sculpt();
    upper.oval(0, -0.156, 0, 0.055, 0.18, 0.062, skin);
    const sleeve = new Sculpt();
    sleeve.profile(
      0,
      0,
      0,
      fabric,
      [
        [-0.144, 0.06, 0.066],
        [-0.128, 0.066, 0.074],
        [-0.06, 0.074, 0.084],
        [0.006, 0.067, 0.074],
        [0.039, 0.042, 0.048],
        [0.05, 0],
      ],
      32,
      0.025,
    );
    upper.oval(0, -0.14, 0, 0.062, 0.019, 0.065, gold);
    lower.profile(0, 0, 0, skin, [
      [-0.264, 0.028],
      [-0.204, 0.034],
      [-0.085, 0.048],
      [0, 0.046],
      [0.033, 0.008],
    ]);
    lower.oval(0, -0.216, 0, 0.039, 0.016, 0.039, gold);
    for (const h of [-0.24, -0.19])
      lower.oval(0, h, 0, 0.037, 0.006, 0.037, gardener ? p.sash : gold);
    palm(hand, skin, a);
    const shoulder = upper.build(
      "shoulder" + a,
      torso,
      mat,
      a * 0.213,
      1.32,
      0,
    );
    textileUV(sleeve.build("sleeve" + a, shoulder, mat), 2.8);
    const elbow = lower.build("elbow" + a, shoulder, mat, 0, -0.301, 0);
    hand.build("palm" + a, elbow, mat, 0, -0.256, 0);
    return { shoulder, elbow, a };
  });
  let weight = 0,
    elapsed = 0,
    near = false;
  return (s: State, dt: number, reduced: boolean, speaking: boolean) => {
    const dx = root.position.x - s.x,
      dz = root.position.z - s.z,
      r = Math.hypot(dx, dz);
    if (r > 11) {
      if (root.isEnabled()) root.setEnabled(false);
      near = false;
      return;
    }
    if (!root.isEnabled()) root.setEnabled(true);
    if (!near && r < 3.45) {
      near = true;
      elapsed = 0;
    }
    if (r > 4) near = false;
    elapsed += dt;
    const target = near ? Math.atan2(dx, dz) + [0, 0.3, 0.93][s.gaze] : 0;
    const delta = target - root.rotation.y;
    root.rotation.y +=
      Math.min(1, dt * 4) * Math.atan2(Math.sin(delta), Math.cos(delta));
    head.rotation.y = Math.max(-0.48, Math.min(0.48, Math.sin(delta) * 0.65));
    head.rotation.x = near && s.gaze === 0 ? 0.04 : 0;
    torso.position.y = reduced ? 0 : 0.004 * Math.sin(elapsed * 3);
    lids.scaling.y = reduced
      ? 1
      : Math.min(1, 0.06 + Math.abs(((elapsed + role * 0.43) % 3.9) - 2) * 14);
    lips.scaling.y =
      speaking && near && !reduced
        ? 1 + 1.7 * Math.abs(Math.sin(elapsed * 14))
        : 1;
    weight +=
      (Number(near && elapsed < 2.5 && !reduced) - weight) *
      Math.min(1, dt * 6);
    for (const { shoulder, elbow, a } of arms) {
      shoulder.rotation.z = a * (0.115 + (a === 1 ? 0.44 * weight : 0));
      shoulder.rotation.x = 0.06 + (a === 1 ? 0.63 * weight : 0);
      elbow.rotation.x = 0.19 + (a === 1 ? 2.17 * weight : 0);
      elbow.rotation.z =
        a === 1 ? weight * (0.14 * Math.sin(elapsed * 7) + 0.19) : 0;
    }
  };
}
