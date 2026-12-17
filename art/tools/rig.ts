import {
  group as g,
  oval as e,
  rect as r,
  line as l,
  path as p,
  many,
  leaves,
  type Pack,
} from "./city";
import clips from "../contracts/clips.json";

const gold = "#ffcf63",
  hair = "#352120",
  skin = "#ac5734",
  lit = "#d47b44";
const flower: Record<string, string> = {
  yellow: "#ffbf00",
  red: "#d92a33",
  white: "#fff9e5",
  blue: "#357bdb",
};
const shadow = e(0, -2, 47, 8, "#64382344");
const splash = (t: number) =>
  many(6, (i) => e(33 + i * 4, -46 + ((i * 7 + 70 * t) % 39), 2, 4, "#41cde2"));

/** Pose articulated arms and legs relative to fixed ground contacts. */
function actor(role: keyof Pack["roles"], clip: string, t: number, pack: Pack) {
  const [cloth, scarf, style] = pack.roles[role],
    wave = Math.sin(t * Math.PI * 2),
    bend = Math.sin((t * Math.PI * 8) / 7);
  const walking = ["carryWalk", "walk"].includes(clip),
    carry = clip.startsWith("carry");
  const low =
    clip === "sit"
      ? 1
      : ["plant", "kneel", "pickUp", "reach", "place"].includes(clip)
        ? bend
        : 0;
  const lean = ["inspect", "listen", "water"].includes(clip) ? bend : low;
  const by = low * 40 + (walking ? Math.abs(wave) * -3 : wave * 1.8);
  const leg = (side: number) => {
    const x = side * (10 + (walking ? wave * 18 : 0)),
      lift = walking ? Math.max(0, side * Math.cos(t * 6.28)) * 12 : 0;
    const knee = side * 11 + low * 26 + (x - side * 10) * 0.38;
    return (
      l(
        `M${side * 9} ${-65 + by}L${knee} ${-35 + low * 15}L${x} ${-8 - lift}`,
        side < 0 ? "#bd7049" : "#ffdc9f",
        17,
      ) + l(`M${x - 3} ${-5 - lift}l12 1`, hair, 8)
    );
  };
  const arm = (side: number) => {
    const high = clip === "celebrate" || (clip === "greet" && side === 1);
    const point =
      ["gesture", "point", "operate", "handOver"].includes(clip) && side === 1;
    const swing = walking && !carry ? -side * wave * 16 : 0;
    const x = carry
      ? 21 + side * 15
      : side * 24 +
        swing +
        (high ? side * (17 + wave * 9) * bend : point ? 38 * bend : lean * 17);
    const y = carry
      ? -73
      : -59 -
        (high
          ? 78 * bend
          : point
            ? 40 * bend
            : clip === "water"
              ? 25 * bend
              : 0) +
        low * 6;
    const d = `M${side * 17} -110Q${side * 27 + swing} ${-77 - (high ? 27 * bend : 0)} ${x} ${y}`;
    return (
      l(d, skin, 12) +
      l(d, lit, 7) +
      e(x, y, 6, 8, lit) +
      l(`M${x - 5} ${y - 6}h10`, gold, 3) +
      e(side * 17, -107, 10, 14, cloth)
    );
  };
  const head =
    e(-3, -143, 20, 24, hair) +
    (style === "braid"
      ? e(-11, -163, 12, 11, hair) + l("M-16 -147Q-28 -117 -17 -93", hair, 11)
      : "") +
    e(1, -141, 17, 21, skin) +
    e(6, -141, 13, 19, lit) +
    e(-14, -140, 4, 6, lit) +
    e(-14, -133, 3, 4, gold) +
    p("M-18 -138Q-7 -145 0 -155Q11 -149 19 -150Q7 -175 -16 -159Z", hair) +
    e(1, -142, 2, 2.6, hair) +
    e(13, -142, 1.7, 2.4, hair) +
    l("M-3 -147l6 -1M10 -148l5 1", hair, 1.5) +
    l("M5 -132q5 3 8 -1", "#762c23", 1.5) +
    (style === "turban"
      ? e(0, -159, 24, 13, scarf) +
        l("M-18 -165q16 11 37 10", gold, 3) +
        p("M-5 -135Q6 -139 18 -135Q12 -130 7 -134Q1 -130 -5 -135", hair)
      : style === "crown"
        ? p(
            "M-16 -152L-18 -169L-8 -164L0 -179L10 -165L19 -170L16 -152Z",
            gold,
          ) + e(0, -160, 4, 6, "#b72a22")
        : e(7, -150, 1.6, 2, "#a31126"));
  const torso =
    arm(-1) +
    r(-7, -129, 14, 14, skin) +
    p(
      "M-15 -119Q0 -110 15 -119L22 -101L17 -83L27 -61Q6 -50 -26 -59L-15 -87L-24 -108Z",
      cloth,
    ) +
    p("M-17 -121Q-5 -94 23 -80L28 -90Q0 -106 -6 -123Z", scarf) +
    l("M-17 -82Q0 -75 18 -82M-24 -62Q-3 -55 24 -63", gold, 4) +
    l("M-12 -118Q2 -93 14 -118", gold, 2) +
    head +
    arm(1) +
    (carry ? g(24, -45, 0.51, basket("mangoes", pack)) : "") +
    (clip === "water"
      ? e(24, -69, 14, 13, scarf) + l("M34 -66l16 9", scarf, 7) + splash(t)
      : "");
  return (
    shadow +
    leg(-1) +
    leg(1) +
    `<g transform="translate(0 ${by}) rotate(${lean * 12} 0 -70) scale(${clip === "turn" ? Math.cos((t * Math.PI * 8) / 7) : 1} 1)">${torso}</g>`
  );
}
function basket(clip: string, pack: Pack) {
  const color =
    clip === "flowers"
      ? "#54a9fa"
      : clip === "rice"
        ? "#fff7df"
        : clip === "silk"
          ? pack.cloth
          : gold;
  return (
    l("M-36 -39Q0 -112 36 -39", pack.wood, 6) +
    (clip === "empty"
      ? ""
      : many(9, (i) => e(29 * Math.cos(i), -47 - (i % 3) * 6, 12, 12, color))) +
    p("M-47 -44H47L34 -4Q0 6 -34 -4Z", "#b96227") +
    many(5, (i) =>
      l(
        `M${-45 + i * 3} ${-43 + 8 * i}q${45 - i * 3} 8 ${90 - i * 6} 0`,
        gold,
        4,
      ),
    )
  );
}
export type Role = keyof typeof clips;
export function sprite(role: Role, clip: string, t: number, pack: Pack) {
  const wave = Math.sin(t * 6.28),
    progress = (t * 8) / 7;
  if (role in pack.roles)
    return actor(role as keyof Pack["roles"], clip, t, pack);
  switch (role) {
    case "cart":
      return (
        shadow +
        g(
          0,
          0,
          1,
          p("M-58 -76H58L49 -24H-45Z", pack.wood) +
            many(5, (i) =>
              r(-56 + i, -73 + i * 10, 110 - i * 2, 7, pack.stone),
            ) +
            l("M50 -35L77 -69", pack.wood, 7) +
            many(2, (i) =>
              g(
                i * 70 - 35,
                -22,
                1,
                e(0, 0, 22, 22, pack.wood) +
                  e(0, 0, 16, 16, gold) +
                  many(
                    4,
                    (j) =>
                      `<g transform="rotate(${j * 45 + (clip === "rolling" ? t * 360 : 0)})">${r(-2, -19, 4, 38, pack.wood)}</g>`,
                  ),
              ),
            ) +
            (clip === "watering"
              ? g(24, 0, 1, splash(t))
              : ["empty", "rolling"].includes(clip)
                ? ""
                : g(
                    clip === "turning" ? wave * 28 : 0,
                    -72 -
                      (clip === "loading"
                        ? 1 - progress
                        : clip === "unloading"
                          ? progress
                          : 0) *
                        55,
                    0.75,
                    basket("flowers", pack),
                  )),
        )
      );
    case "tree":
      return (
        shadow +
        p(
          "M-22 -2Q4 -46 -14 -104L-39 -129L-6 -112L24 -139L8 -91Q4 -24 20 -2Z",
          "#85482e",
        ) +
        leaves(0, -117, 0.9, clip !== "dry") +
        many(7, (i) =>
          e(Math.sin(i * 5) * 46, -109 + Math.cos(i * 4) * 30, 6, 10, gold),
        ) +
        (clip === "water" ? splash(t) : "")
      );
    case "gate": {
      const open =
        clip === "open"
          ? 1
          : clip === "closed"
            ? 0
            : clip === "opening"
              ? progress
              : 1 - progress;
      return many(
        2,
        (i) =>
          `<g transform="scale(${(i ? -1 : 1) * (1 - open * 0.95)} 1)">${p("M0 0V-179Q75 -153 75 -88V0Z", pack.wood) + many(5, (j) => r(3 + j * 14, -138 + j * 7, 2, 133 - j * 7, pack.stone)) + r(0, -91, 75, 7, gold) + r(0, -23, 75, 6, gold) + e(14, -70, 6, 6, gold)}</g>`,
      );
    }
    case "bed":
      return (
        shadow +
        e(0, -13, 64, 16, "#9f572b") +
        (clip === "empty"
          ? ""
          : g(
              0,
              -14,
              clip === "bloom" ? 0.2 + progress * 0.8 : 1,
              l("M0 0V-69", "#395f2f", 8) +
                p(
                  "M0 -14Q-52 -12 -46 -44Q-5 -43 0 -14Q22 -52 47 -44Q44 -10 0 -14",
                  "#6da038",
                ) +
                many(10, (i) =>
                  e(
                    Math.sin(i * 0.63) * 24,
                    -78 + Math.cos(i * 0.63) * 22,
                    17,
                    16,
                    flower[clip] || gold,
                  ),
                ) +
                e(0, -78, 17, 17, "#ef8925"),
            ))
      );
    case "pot":
    case "basket":
      return (
        shadow +
        g(
          0,
          clip === "carried"
            ? -60 + wave * 4
            : clip === "placed"
              ? -50 * (1 - progress)
              : 0,
          1,
          role === "basket"
            ? basket(clip, pack)
            : p(
                "M-20 -72H20Q14 -58 33 -48Q51 -24 22 0H-22Q-51 -24 -33 -48Q-14 -58 -20 -72",
                pack.stone,
              ) +
                r(-24, -76, 48, 8, pack.wood) +
                r(-36, -43, 72, 7, pack.cloth) +
                (clip === "loaded" ? e(0, -76, 17, 6, "#29a3b1") : ""),
        )
      );
    case "lamp":
      return (
        shadow +
        p("M-56 -44Q-4 -33 56 -47Q31 16 -32 -4Z", pack.wood) +
        l("M-55 -44Q0 -30 57 -46", gold, 8) +
        (clip === "off"
          ? ""
          : g(
              0,
              -42,
              clip === "lighting" ? progress : 1,
              p("M0 0Q-41 -12 4 -81Q41 -7 0 0", "#ff9c00") +
                e(0, -19, 11, 20, "#fffeb4"),
            ))
      );
    case "banner":
      return (
        r(-61, -180, 6, 180, pack.wood) +
        g(
          -58,
          -174,
          1,
          p(
            `M0 0Q49 ${clip === "wave" ? wave * 22 : 0} 126 -1L100 33L126 67Q50 ${clip === "wave" ? 68 + wave * 22 : 67} 0 67Z`,
            pack.cloth,
          ) + e(43, 32, 14, 14, gold),
        )
      );
    case "river":
      return (
        r(-80, -45, 160, 45, "#48a7ac") +
        many(7, (i) =>
          r(
            Math.sin(i * 7) * 42 + (clip === "flow" ? wave * 9 : 0) - 22,
            -43 + i * 6,
            42,
            2,
            "#9dded5",
          ),
        )
      );
  }
  return "";
}
