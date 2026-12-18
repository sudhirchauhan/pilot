import "pixi.js/unsafe-eval";
import {
  CanvasRenderer,
  Container,
  Rectangle,
  Sprite,
  Texture,
  Graphics,
} from "pixi.js";
import profile from "../../art/profiles/art_profile.json";
import clips from "../../art/contracts/clips.json";
import sun from "../../art/packs/sun.json";
import lotus from "../../art/packs/lotus.json";
import { type World, treeCount, changed, trader } from "./world";

type Role = keyof typeof clips;
const [width, height] = profile.frame;
const images = new Map<string, Promise<Texture>>();
const frames = new Map<string, Texture>();
let renderer: CanvasRenderer | undefined,
  serial = 0,
  timer = 0;
let current = sun;
async function image(path: string) {
  if (!images.has(path)) {
    const img = new Image();
    img.src = "/static/dist/art/" + path + ".png";
    images.set(
      path,
      img
        .decode()
        .then(() => Texture.from(img))
        .catch((error) => {
          images.delete(path);
          throw error;
        }),
    );
  }
  return images.get(path)!;
}
export function freeze() {
  serial++;
  clearInterval(timer);
}
/** Resolve all frames before swapping scenes. Never grant game effects from a clip. */
export async function show(
  canvas: HTMLCanvasElement,
  w: World,
  action = "",
  old?: World,
  editing = false,
) {
  freeze();
  const id = serial,
    pack = w.settings.alternate ? lotus : sun,
    d = w.place;
  // Keep the cover visible until the first complete frame for this district.
  if (canvas.dataset.scene !== d) canvas.setAttribute("aria-busy", "true");
  if (!renderer) {
    renderer = new CanvasRenderer();
    await renderer.init({ canvas, width: 1200, height: 740 });
  }
  const stage = new Container();
  stage.sortableChildren = true;
  const animated: ((n: number) => void)[] = [];
  const ready: Promise<void>[] = [];
  function add(
    role: Role,
    clip: string,
    x: number,
    y: number,
    size = 1,
    end = clip,
    from = x,
  ) {
    const item = new Sprite();
    item.anchor.set(...(profile.anchor as [number, number]));
    item.scale.set(size);
    item.position.set(x, y);
    item.zIndex = y;
    stage.addChild(item);
    function textures(key: string) {
      const row = (clips[role] as string[]).indexOf(key);
      if (row < 0) throw Error("Missing clip " + key);
      const path = pack.id + "/" + role + Math.floor(row / 10);
      const seq: Texture[] = [];
      ready.push(
        image(path).then((tex) => {
          if (
            tex.width !== width * profile.frames ||
            tex.height < ((row % 10) + 1) * height
          )
            throw Error("Invalid sheet");
          for (let i = 0; i < profile.frames; i++) {
            const frameKey = path + ":" + key + ":" + i;
            if (!frames.has(frameKey))
              frames.set(
                frameKey,
                new Texture({
                  source: tex.source,
                  frame: new Rectangle(
                    i * width,
                    (row % 10) * height,
                    width,
                    height,
                  ),
                }),
              );
            seq.push(frames.get(frameKey)!);
          }
        }),
      );
      return seq;
    }
    const first = textures(clip),
      last = clip === end ? first : textures(end);
    animated.push((n) => {
      item.texture = (n < profile.frames ? first : last)[n % profile.frames];
      item.x = from + (x - from) * Math.min(1, n / 7);
      if (from > x) item.scale.x = -size;
    });
  }
  const scenery = new Sprite();
  ready.push(
    image(pack.id + "/" + d).then((texture) => {
      scenery.texture = texture;
    }),
  );
  stage.addChild(scenery);
  function highlight(x: number, y: number, radius: number) {
    if (!editing) return;
    const ring = new Graphics();
    for (const [width, color] of [
      [13, 0xffffff],
      [6, 0x09675b],
    ])
      ring.ellipse(x, y, radius, 32).stroke({ width, color });
    ring.zIndex = y - 55;
    stage.addChild(ring);
  }
  const moved = old?.place === d && old.x !== w.x;
  const gesture: Record<string, string> = {
    say: "greet",
    discover: "inspect",
    plant: "place",
    replace: "place",
    deliver: "place",
    water: "water",
    load: "reach",
    finish: "celebrate",
    meet: "greet",
    light: "place",
    decorate: "place",
  };
  const pose = d === "home" ? "sit" : "idle";
  add(
    "explorer",
    moved ? "walk" : gesture[action] || pose,
    w.x * 12,
    548,
    0.83,
    pose,
    moved ? old.x * 12 : w.x * 12,
  );
  const npc = {
    gate: "guard",
    avenue: "gardener",
    garden: "gardener",
    market: "merchant",
    court: "rama",
    home: null,
  }[d] as Role | null;
  if (npc) {
    const act: Record<string, string> = {
      say: "greet",
      enter: "operate",
      plant: "plant",
      water: "water",
      load: "pickUp",
      deliver: "handOver",
      meet: "gesture",
    };
    add(npc, act[action] || "idle", 925, 504, 0.88, "idle");
  }
  if (d === "gate") {
    highlight(600, 478, 105);
    add(
      "gate",
      w.entered ? (old && !old.entered ? "opening" : "open") : "closed",
      600,
      478,
      1.23,
      w.entered ? "open" : "closed",
    );
    add("banner", "wave", 232, 485, 0.9);
    if (trader(w) && !w.escorted) {
      add("merchant", "idle", 784, 522, 0.76);
      add("cart", "idle", 703, 576, 0.72);
    }
  }
  if (d === "garden") {
    const n = treeCount(w);
    for (let i = 1; i <= n; i++) {
      const x = 600 + (i - (n + 1) / 2) * 168;
      const state = w.watered.includes(i) ? "watered" : "dry";
      add(
        "tree",
        action === "water" && i === w.tree ? "water" : state,
        x,
        429,
        1.06,
        state,
      );
    }
    const treeX = (i: number) => (i ? 600 + (i - (n + 1) / 2) * 168 : 108);
    highlight(treeX(w.tree), 630, 85);
    const prev = old?.place === d ? old.tree : w.tree;
    add(
      "cart",
      action === "water" ? "watering" : prev !== w.tree ? "rolling" : "idle",
      treeX(w.tree),
      643,
      0.86,
      "idle",
      treeX(prev),
    );
    if (changed(w, "garden"))
      add("banner", "still", 600 + (1 - n / 2) * 168, 498, 0.55);
  }
  if (d === "market") {
    const stalls: Record<string, number> = {
      origin: 600,
      rice: 240,
      pots: 380,
      mangoes: 490,
      flowers: 715,
      silk: 840,
      moved: 950,
    };
    const x = stalls[w.location],
      from = old?.place === d ? stalls[old.location] : x;
    highlight(x, 627, 100);
    const moving = from !== x;
    add(
      "cart",
      moving
        ? "rolling"
        : action === "load"
          ? "loading"
          : action === "deliver"
            ? "unloading"
            : "empty",
      x,
      639,
      1.05,
      "empty",
      from,
    );
    if (w.cart)
      add(
        w.cart === "pots" ? "pot" : "basket",
        w.cart === "pots" ? "loaded" : w.cart,
        x,
        566,
        0.86,
        w.cart === "pots" ? "loaded" : w.cart,
        from,
      );
    add("pot", "placed", 1020, 580, 0.82, "loaded");
  }
  if (d === "court" || d === "avenue" || d === "home") {
    const row =
      d === "avenue"
        ? w.bed
        : d === "court" && w.draft.length
          ? w.draft
          : w.gift;
    if (d === "court") highlight(600, 640, Math.max(70, row.length * 67));
    row.forEach((c, i) => {
      const x = 600 + (i - (row.length - 1) / 2) * 131;
      if (c === "lamp")
        add("lamp", action === "light" ? "lighting" : "on", x, 657, 0.9, "on");
      else
        add(
          "bed",
          old?.bed[i] !== c && action === "plant" ? "bloom" : c || "empty",
          x,
          657,
          0.9,
          c || "empty",
        );
      if (d === "avenue" && i === w.cell) {
        highlight(x, 635, 65);
        const from = old?.place === d ? x + (old.cell - i) * 131 : x;
        add(
          "cart",
          from !== x ? "rolling" : "empty",
          x,
          575,
          0.55,
          "empty",
          from,
        );
      }
    });
    if (d === "home" && w.discoveries.includes("garden"))
      add("basket", "mangoes", 846, 498, 0.8);
  }
  try {
    await Promise.all(ready);
  } catch (error) {
    if (pack !== current && serial === id)
      return show(canvas, {
        ...w,
        settings: { ...w.settings, alternate: current === lotus },
      });
    throw error;
  }
  if (serial !== id) return;
  current = pack;
  const still = w.settings.reduced || w.settings.calm;
  let n = still ? 8 : 0;
  function tick() {
    animated.forEach((update) => update(n));
    renderer!.render(stage);
    n++;
  }
  tick();
  canvas.dataset.scene = d;
  canvas.removeAttribute("aria-busy");
  if (!still) timer = window.setInterval(tick, 1000 / profile.fps);
}
export function gallery(alternate: boolean) {
  const pack = alternate ? lotus : sun;
  return (Object.keys(clips) as Role[])
    .map(
      (role) =>
        "<h3>" +
        role +
        "</h3>" +
        clips[role]
          .map(
            (clip, i) =>
              `<figure><figcaption>${clip}</figcaption><div class="loop"><img alt="" src="/static/dist/art/${pack.id}/${role}${Math.floor(i / 10)}.png" data-row="${i % 10}"></div><a href="/static/dist/art/${pack.id}/${role}${Math.floor(i / 10)}.png">Sheet</a></figure>`,
          )
          .join(""),
    )
    .join("");
}
