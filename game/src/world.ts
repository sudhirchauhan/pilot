import city from "../content/city.json" with { type: "json" };
export { city };
export type District = keyof typeof city.districts;
export type Activity = keyof typeof city.changes;
export type Place = District | "home";
export const districts = Object.keys(city.districts) as District[];
export const activities = Object.keys(city.changes) as Activity[];
export const colors = ["yellow", "red", "white", "blue"];
export const receivers: Record<string, string> = city.receivers;
export const name = (p: Place) =>
  p === "home" ? "Home nook" : city.districts[p].name;
export const unique = <T>(list: T[], id: T) => {
  if (!list.includes(id)) list.push(id);
};
export const blank = (length: number): string[] => Array(length).fill("");
export type Op =
  | "say"
  | "plant"
  | "replace"
  | "next"
  | "back"
  | "load"
  | "go"
  | "deliver"
  | "water"
  | "fork"
  | "light"
  | "decorate";
export type Block = [Op, string?];
export type Draft = { blocks: Block[]; pc: number; advanced: boolean };
export const emptyDraft = (): Draft => ({ blocks: [], pc: 0, advanced: false });
export type Settings = {
  level: 0 | 1 | 2;
  frequency: "off" | "occasional" | "standard";
  availability: boolean;
  routine: boolean;
  route: boolean;
  calm: boolean;
  reduced: boolean;
  slow: boolean;
  mute: boolean;
  hints: boolean;
  alternate: boolean;
};
export type Change = {
  activity: Activity;
  order: string;
  status: "offer" | "active";
};
export type World = ReturnType<typeof createWorld>;

/** Save generated parameters independently so a new task affects only its district. */
export function createWorld(seed: number) {
  const variant = seed % 3;
  return {
    version: city.version,
    seed,
    revision: 0,
    place: "gate" as Place,
    previous: "gate" as District,
    x: 35,
    entered: false,
    escort: false,
    escorted: false,
    greeting: "",
    variant: {
      gate: variant,
      avenue: variant,
      market: variant,
      garden: variant,
      court: 0,
    },
    round: { gate: 0, avenue: 0, market: 0, garden: 0, court: 0 },
    settings: {
      level: 0,
      frequency: "standard",
      availability: true,
      routine: true,
      route: true,
      calm: false,
      reduced: false,
      slow: false,
      mute: true,
      hints: true,
      alternate: false,
    } as Settings,
    discoveries: [] as District[],
    completed: [] as Activity[],
    programmed: [] as Activity[],
    bed: blank(city.flowers[variant].length),
    cell: 0,
    pattern: false,
    planned: false,
    design: [] as string[],
    designVersion: 0,
    supply: "none" as "none" | "ordered" | "received",
    cart: "",
    location: "origin",
    receipts: [] as string[],
    accepted: "",
    watered: [] as number[],
    tree: 1,
    route: false,
    canvas: "lamps" as "lamps" | "flowers",
    draft: [] as string[],
    gift: [] as string[],
    met: false,
    finished: false,
    practice: {
      version: 1,
      seed: (seed ^ 0x3b49) >>> 0,
      counter: 0,
      history: [] as string[],
      change: null as Change | null,
    },
    programs: Object.fromEntries(
      districts.map((d) => [d, emptyDraft()]),
    ) as Record<District, Draft>,
  };
}
export const invited = (w: World) =>
  w.completed.length >= 2 && w.completed.some((d) => w.programmed.includes(d));
export const target = (w: World) => city.flowers[w.variant.avenue];
export const treeCount = (w: World) => city.trees[w.variant.garden];
export const required = (w: World) => city.deliveries[w.variant.market];
export const orders = (w: World) => [
  ...required(w),
  "silk",
  ...(w.supply === "none" ? [] : ["flowers"]),
];
export const receipt = (w: World, item: string) =>
  item === "flowers" ? "flowers" : w.round.market + "-" + item;
export const delivered = (w: World, item: string) =>
  w.receipts.includes(receipt(w, item));
export const changed = (w: World, d: Activity) =>
  w.practice.change?.status === "active" && w.practice.change.activity === d;
export const destination = (w: World, item: string) =>
  changed(w, "market") && w.practice.change?.order === item ? "moved" : item;
// Supplies are derived from planted cells and the one-time receipt. Restoring a
// practice change only lifts a restriction, never adds inventory a second time.
export function stock(w: World, c: string) {
  if (
    !colors.includes(c) ||
    (c === "yellow" && changed(w, "avenue")) ||
    (c === "blue" && w.supply !== "received")
  )
    return 0;
  return 6 - w.bed.filter((f) => f === c).length;
}
export function complete(w: World, d: Activity) {
  if (d === "avenue")
    return w.bed.every((c, i) => !!c && (!w.pattern || c === target(w)[i]));
  if (d === "market") return required(w).every((i) => delivered(w, i));
  return w.watered.length === treeCount(w);
}
export const remaining = (w: World) =>
  Array.from({ length: treeCount(w) }, (_, i) => i + 1).filter(
    (i) => !w.watered.includes(i),
  );
export const trader = (w: World) => w.seed % 3 !== 2;

/** Breadth-first route on the authored city graph. */
export function path(from: District, to: District) {
  const queue = [[from]],
    seen = new Set([from]);
  for (const route of queue) {
    const here = route.at(-1)!;
    if (here === to) return route;
    for (const next of city.districts[here].exits as District[])
      if (!seen.has(next)) {
        seen.add(next);
        queue.push([...route, next]);
      }
  }
  return [];
}

/** Node zero is the well. It joins both sides of the maintenance segment. */
export function edges(w: World, at = w.tree) {
  if (!at) return [1, 2, treeCount(w)];
  const list = [at - 1, at + 1].filter(
    (n) =>
      n >= 1 && n <= treeCount(w) && !(changed(w, "garden") && at + n === 3),
  );
  if ([1, 2, treeCount(w)].includes(at)) list.push(0);
  return list;
}
export function topic(w: World, d: District) {
  const facts: Record<string, boolean> = {
    always: true,
    greeted: !!w.greeting,
    supplied: w.supply === "received",
    started: w.bed.some(Boolean),
    escorted: w.escorted,
    done: complete(w, "garden"),
    invited: invited(w),
  };
  return city.topics.find(([place, test]) => place === d && facts[test])![2];
}
