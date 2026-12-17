import {
  type Block,
  type World,
  city,
  required,
  delivered,
  destination,
  treeCount,
  edges,
  remaining,
  target,
  colors,
  stock,
  receivers,
  orders,
  changed,
} from "./world";

export function palette(w: World): Block[] {
  const result: Block[] = [];
  switch (w.place) {
    case "gate":
      for (const g of city.greetings) result.push(["say", g]);
      break;
    case "avenue":
      for (const c of colors) result.push(["plant", c], ["replace", c]);
      result.push(["next"], ["back"]);
      break;
    case "market":
      for (const o of orders(w)) if (!delivered(w, o)) result.push(["load", o]);
      for (const id of Object.keys(receivers)) result.push(["go", id]);
      result.push(["deliver"]);
      break;
    case "garden":
      result.push(["water"], ["next"], ["back"]);
      for (const i of [0, 1, 2, treeCount(w)]) result.push(["fork", String(i)]);
      break;
    case "court":
      if (w.canvas === "lamps") result.push(["light"]);
      else for (const c of colors) result.push(["decorate", c]);
  }
  return result;
}
export function label([op, a = ""]: Block) {
  return {
    say: "Say " + a,
    plant: "Plant " + a,
    replace: "Replace with " + a,
    load: "Load " + a,
    go: "Go to " + receivers[a],
    deliver: "Deliver",
    water: "Water tree",
    next: "Move forward",
    back: "Move back",
    fork: a === "0" ? "Via well" : "To tree " + a,
    light: "Light lamp",
    decorate: "Add " + a,
  }[op];
}

/** Compute a short route on the current graph, including the maintenance bypass. */
function route(w: World, start: number, end: number) {
  const queue = [[start]],
    seen = new Set([start]);
  for (const path of queue) {
    const here = path.at(-1)!;
    if (here === end) return path;
    for (const n of edges(w, here))
      if (!seen.has(n)) {
        seen.add(n);
        queue.push([...path, n]);
      }
  }
  throw Error("Unreachable tree " + end);
}

export function example(w: World): Block[] {
  const plan: Block[] = [];
  switch (w.place) {
    case "gate":
      plan.push(["say", city.greetings[w.variant.gate]]);
      break;
    case "avenue": {
      let pos = w.cell;
      for (let i = 0; i < w.bed.length; i++) {
        const c = target(w)[i];
        if (w.bed[i] && (!w.pattern || w.bed[i] === c)) continue;
        while (pos !== i) {
          plan.push([pos < i ? "next" : "back"]);
          pos += Math.sign(i - pos);
        }
        plan.push([
          w.bed[i] ? "replace" : "plant",
          !stock(w, c) && !w.pattern ? "white" : c,
        ]);
      }
      break;
    }
    case "market": {
      const items = [...new Set([w.cart, w.accepted, ...required(w)])].filter(
        (o) => o && !delivered(w, o),
      );
      let loc = w.location;
      for (const item of items) {
        if (w.cart !== item) {
          if (loc !== "origin") plan.push(["go", "origin"]);
          plan.push(["load", item]);
        }
        loc = destination(w, item);
        plan.push(["go", loc], ["deliver"]);
      }
      break;
    }
    case "garden": {
      let at = w.tree;
      for (const end of remaining(w)) {
        for (const to of route(w, at, end).slice(1)) {
          plan.push(
            at && to ? [to > at ? "next" : "back"] : ["fork", String(to)],
          );
          at = to;
        }
        plan.push(["water"]);
      }
      break;
    }
    case "court":
      for (let i = w.draft.length; i < 4; i++)
        plan.push(w.canvas === "lamps" ? ["light"] : ["decorate", colors[i]]);
  }
  return plan;
}
export function hint(w: World) {
  if (w.place === "avenue" && changed(w, "avenue") && w.pattern)
    return "Switch to Free design or refill yellow at the market.";
  const next = example(w)[0];
  const prefix =
    w.place === "garden" && remaining(w).length
      ? "Next dry tree is " + remaining(w)[0] + ". "
      : "";
  return (
    prefix +
    (next
      ? "Try “" + label(next) + "”."
      : "Ready! Check your journal for another idea.")
  );
}
