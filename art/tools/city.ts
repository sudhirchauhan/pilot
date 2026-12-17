import sun from "../packs/sun.json";
export type Pack = typeof sun;
export const many = (n: number, draw: (i: number) => string) =>
  Array.from({ length: n }, (_, i) => draw(i)).join("");
export const group = (x: number, y: number, size: number, body: string) =>
  `<g transform="translate(${x} ${y}) scale(${size})">${body}</g>`;
export const rect = (x: number, y: number, w: number, h: number, c: string) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
export const oval = (x: number, y: number, w: number, h: number, c: string) =>
  `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${c}"/>`;
export const path = (d: string, c: string) => `<path d="${d}" fill="${c}"/>`;
export const line = (d: string, c: string, w = 2) =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
export const grad = (id: string, ...colors: string[]) =>
  `<linearGradient id="${id}" x2="0" y2="1">${colors.map((c, i) => `<stop offset="${i / (colors.length - 1)}" stop-color="${c}"/>`).join("")}</linearGradient>`;
export const fill = (id: string) => "url(#" + id + ")";
export const svg = (w: number, h: number, body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${body}</svg>`;
const ivory = "#fff0bc",
  shade = "#a5472d";
const arch = "M-50 0V-66 Q-50 -101 0 -122 Q50 -101 50 -66V0";

function pavilion(x: number, y: number, s: number, p: Pack) {
  return group(
    x,
    y,
    s,
    rect(-68, -124, 136, 124, fill("wall")) +
      rect(45, -124, 23, 124, "#b15838") +
      many(3, (i) =>
        group(
          -42 + i * 41,
          -8,
          0.33,
          path(arch, "#7f3c30") + line(arch, ivory, 5),
        ),
      ) +
      rect(-70, -75, 140, 7, shade) +
      rect(-76, -81, 152, 7, ivory) +
      many(5, (i) => rect(-60 + 29 * i, -130, 7, 49, ivory)) +
      rect(-73, -133, 146, 9, shade) +
      rect(-80, -139, 160, 8, ivory) +
      path(
        "M-70 -139 Q-51 -143 -47 -161 Q-42 -184 0 -204 Q42 -184 47 -161 Q51 -143 70 -139Z",
        fill("roof"),
      ) +
      line(
        "M-41 -146Q-39 -181 0 -203M-14 -146Q-13 -180 0 -203M17 -146Q16 -178 0 -203",
        p.trim,
        3,
      ) +
      rect(-4, -220, 8, 19, shade) +
      oval(0, -208, 9, 7, p.trim) +
      rect(-1, -266, 2, 49, shade) +
      path("M0 -265Q20 -251 63 -261Q46 -248 22 -246L0 -243Z", p.cloth),
  );
}

export function leaves(x: number, y: number, size: number, green = true) {
  const cs = green
    ? ["#185144", "#2d7047", "#568a42", "#96b542", "#c6ce5c"]
    : ["#745137", "#965832", "#b87b39", "#cf9747", "#ffcf60"];
  return group(
    x,
    y,
    size,
    many(62, (i) => {
      const angle = i * 2.4,
        r = Math.sqrt(i) * 8,
        xx = Math.cos(angle) * r,
        yy = Math.sin(angle) * r * 0.72;
      return oval(
        xx,
        yy,
        21,
        17,
        cs[
          Math.max(
            0,
            Math.min(4, Math.floor(1.9 - (xx + yy) / 35 + Math.cos(i))),
          )
        ],
      );
    }) +
      many(100, (i) =>
        group(
          Math.sin(i * 7) * 66,
          Math.cos(i * 2) * 42,
          1,
          path("M-7 4Q-6 -5 6 -5Q4 3 -7 4", cs[(i % 4) + 1]),
        ),
      ),
  );
}
function palm(x: number, y: number, s: number) {
  return group(
    x,
    y,
    s,
    path("M-14 0Q40 -145 0 -302Q58 -176 5 0", "#724932") +
      many(
        11,
        (i) =>
          `<g transform="translate(0 -295) rotate(${i * 25 - 120})">${path("M0 0Q70 -117 163 -68Q123 -68 98 -58L107 -77L76 -54L79 -70L51 -39L51 -56Z", ["#175144", "#457538", "#719235"][i % 3])}</g>`,
      ),
  );
}
function tower(x: number, y: number, s: number, p: Pack) {
  return group(
    x,
    y,
    s,
    pavilion(0, -246, 1.05, p) +
      rect(-90, -277, 180, 277, fill("wall")) +
      rect(56, -270, 34, 270, "#bc603c") +
      many(3, (i) => rect(-98, -281 + i * 14, 196, 9, i % 2 ? shade : ivory)) +
      many(3, (i) =>
        group(
          -57 + i * 54,
          -142,
          0.41,
          path(arch, shade) + line(arch, ivory, 5),
        ),
      ) +
      many(2, (i) => rect(-76 + i * 117, -238, 16, 232, "#ffcc89")) +
      rect(-93, -122, 186, 9, shade) +
      rect(-95, -127, 190, 6, ivory) +
      rect(-95, -28, 190, 12, shade) +
      rect(-101, -18, 202, 18, p.stone) +
      path("M-36 -235H24V-92L-6 -62L-36 -92Z", p.cloth) +
      line("M-29 -234V-99L-6 -76L17 -99V-234", p.trim, 3) +
      group(
        -6,
        -149,
        0.6,
        many(
          8,
          (i) =>
            `<g transform="rotate(${i * 45})">${oval(0, -17, 7, 17, p.trim)}</g>`,
        ) + oval(0, 0, 10, 10, p.cloth),
      ),
  );
}
function gateway(x: number, y: number, s: number, p: Pack) {
  return group(
    x,
    y,
    s,
    pavilion(0, -263, 1.34, p) +
      path(
        "M-205 0V-326H205V0H115V-119Q115 -215 0 -265Q-115 -215 -115 -119V0Z",
        fill("wall"),
      ) +
      many(4, (i) =>
        group(
          0,
          0,
          2.17 + i * 0.115,
          line(arch, [shade, ivory, shade, p.trim][i], 4),
        ),
      ) +
      rect(-220, -324, 440, 11, shade) +
      rect(-223, -333, 446, 11, ivory) +
      many(17, (i) =>
        group(i * 23 - 184, -333, 1, path("M-8 0V-18L0 -26L8 -18V0Z", p.stone)),
      ) +
      many(17, (i) => oval(i * 22 - 176, -298, 6, 6, ivory)) +
      tower(-200, 0, 0.89, p) +
      tower(200, 0, 0.89, p) +
      many(16, (i) =>
        group(
          -168 + i * 22,
          -273 + 49 * Math.sin((i * Math.PI) / 15),
          1,
          oval(0, 0, 10, 9, "#f99112") +
            oval(-3, -4, 5, 4, "#ffdc44") +
            path("M-6 6L0 25L7 6", "#287448"),
        ),
      ),
  );
}
function stall(x: number, y: number, s: number, p: Pack) {
  return group(
    x,
    y,
    s,
    rect(-160, -167, 320, 170, "#723f2c") +
      rect(-159, -164, 318, 101, "#4a2c27") +
      many(9, (i) =>
        oval(
          -122 + i * 31,
          -61,
          25,
          21,
          ["#f88a1b", "#a94f2a", "#b3c437"][i % 3],
        ),
      ) +
      rect(-172, -48, 344, 55, fill("wall")) +
      many(2, (i) => rect(-164 + i * 315, -230, 16, 235, "#75472c")) +
      many(11, (i) =>
        path(
          `M${-145 + i * 26} -233h27l${(i - 5) * 8 + 4} 77q-15 36 -34 0Z`,
          i % 2 ? ivory : p.cloth,
        ),
      ) +
      rect(-153, -242, 300, 9, p.wood),
  );
}

/** Static layers share a single horizon. Moving actors and props are separate sheets. */
export function scenery(place: string, p: Pack) {
  const cover = place === "cover",
    gate = cover || place === "gate",
    x = cover ? 846 : 600;
  const defs =
    grad("sky", "#7dcac9", "#ffedbf", "#ffd293") +
    grad("wall", "#ffdc99", p.stone, "#ce633b") +
    grad("roof", "#ffcf70", p.stone, p.wood) +
    grad("ground", "#e9a45f", "#ffdc95", "#e9a162") +
    grad("grass", "#709344", "#bac650", "#608741");
  const sky =
    rect(0, 0, 1200, 500, fill("sky")) +
    oval(738, 153, 89, 89, "#fff5c8") +
    many(9, (i) =>
      group(
        (i * 487) % 1250,
        80 + (i % 4) * 48,
        0.6 + (i % 3) * 0.25,
        path(
          "M-130 0Q-123 -9 -63 -14Q-28 -70 13 -23Q63 -40 80 -13L151 -1Z",
          "#fff5cd",
        ),
      ),
    ) +
    many(11, (i) =>
      group(
        130 + ((i * 213) % 1000),
        50 + ((i * 271) % 155),
        0.4 + (i % 3) * 0.15,
        line("M-16 -5Q-4 -5 0 3Q5 -6 18 -7", "#525e52", 3),
      ),
    ) +
    path(
      "M0 300L176 186L277 249L388 202L527 298L850 158L947 214L1090 180L1200 305V392H0Z",
      "#88aaa0",
    ) +
    `<g opacity=".7">${many(23, (i) => pavilion(i * 56, 375, 0.32 + ((i * 13) % 9) * 0.05, p))}</g>` +
    rect(0, 369, 1200, 97, "#5eb4ae") +
    many(64, (i) =>
      rect(
        (i * 167) % 1200,
        374 + ((i * 7) % 86),
        13 + (i % 7) * 6,
        2,
        "#b8e0c5",
      ),
    );
  const land =
    rect(0, 445, 1200, 295, fill(place === "garden" ? "grass" : "ground")) +
    many(140, (i) =>
      oval(
        (i * 157) % 1200,
        455 + ((i * 97) % 285),
        6 + (i % 32),
        1 + (i % 2),
        "#ffdf9d",
      ),
    ) +
    (place === "garden" ? path("M400 455H780L1270 740H-80Z", "#eac379") : "") +
    many(10, (i) =>
      Math.abs(i * 141 - x) < 130
        ? ""
        : leaves(i * 141, 450, 0.45 + (i % 3) * 0.13),
    );
  let buildings = "";
  if (gate || place === "court") {
    buildings =
      path(`M${x - 18} 364h36l276 376h-588Z`, "#ffe1a6") +
      pavilion(x, 385, 0.4, p) +
      rect(0, 331, x - 191, 143, fill("wall")) +
      rect(x + 181, 331, 1200 - x - 181, 143, fill("wall")) +
      many(2, (i) =>
        rect(i ? x + 181 : 0, 326, i ? 1200 - x - 181 : x - 191, 10, ivory),
      ) +
      gateway(x, 478, cover ? 0.86 : 0.83, p);
  } else if (place === "market")
    buildings =
      stall(196, 470, 1.1, p) +
      stall(600, 458, 1.25, p) +
      stall(1002, 470, 1.1, p);
  else if (place === "home")
    buildings = pavilion(600, 463, 2.02, p) + stall(215, 485, 0.8, p);
  else if (place === "avenue")
    buildings =
      many(
        3,
        (i) =>
          pavilion(170 + i * 46, 460, 1.58 - i * 0.25, p) +
          pavilion(1030 - i * 46, 460, 1.58 - i * 0.25, p),
      ) + gateway(600, 422, 0.4, p);
  return svg(
    1200,
    740,
    defs +
      sky +
      land +
      buildings +
      palm(78, 479, 1.15) +
      palm(1145, 463, 0.91) +
      palm(1087, 448, 0.62) +
      (cover ? leaves(416, 387, 1.42) + leaves(562, 457, 0.78) : "") +
      many(2, (i) =>
        group(i * 1200, 0, 1, leaves(0, 420, 1.04) + leaves(0, 562, 0.88)),
      ) +
      many(
        2,
        (i) =>
          `<g transform="translate(${i * 1200} 0) scale(${i ? -1 : 1} 1)">${many(8, (j) => leaves(j * 41, 698 + j * 6, 1.03 - j * 0.061)) + many(106, (j) => group((j * 71) % 339, 622 + ((j * 43) % 102) + ((j * 71) % 339) * 0.22, 0.45 + (j % 8) * 0.13, many(6, (k) => oval(Math.sin(k) * 5, Math.cos(k) * 5, 4, 5, ["#ed5936", "#ffa11d", "#fff6c7", "#c6394a"][j % 4])) + oval(0, 0, 4, 4, "#ffce35")))}</g>`,
      ) +
      many(55, (i) =>
        oval(
          288 + ((i * 149) % 647),
          490 + ((i * 43) % 250),
          4 + (i % 4),
          2.6,
          ["#fe9b03", "#e86c3c", "#fff3c6"][i % 3],
        ),
      ),
  );
}
