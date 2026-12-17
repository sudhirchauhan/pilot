import {
  type Activity,
  type World,
  city,
  complete,
  delivered,
  edges,
  orders,
  stock,
  treeCount,
  changed,
  receivers,
  destination,
} from "./world";

/** A change is a reversible selector overlay, never a snapshot of unrelated progress. */
export function eligible(w: World, d: Activity) {
  const s = w.settings,
    category = city.changes[d].category as "routine" | "availability" | "route";
  if (!s.level || s.frequency === "off" || !s[category] || complete(w, d))
    return false;
  if (d === "avenue") return w.planned && w.bed.includes("");
  if (d === "garden") return w.route;
  return (
    !!w.accepted &&
    !w.cart &&
    orders(w).includes(w.accepted) &&
    !delivered(w, w.accepted)
  );
}

export function solvable(w: World, d: Activity) {
  if (d === "market")
    return orders(w).every((o) => !!receivers[destination(w, o)]);
  if (d === "avenue")
    return stock(w, "white") >= w.bed.filter((c) => c !== "white").length;
  const visited = new Set([w.tree]);
  for (const node of visited)
    for (const link of edges(w, node)) visited.add(link);
  return visited.size === treeCount(w) + 1;
}

/** Called only on explicit plan departure / acceptance, outside menus and runs. */
export function boundary(w: World, d: Activity) {
  const p = w.practice,
    key = city.changes[d].id + "-" + w.round[d];
  if (p.change || p.history.includes(key) || !eligible(w, d)) return;
  p.history.push(key);
  const roll = Math.imul(p.seed + ++p.counter, 2654435761) >>> 0;
  if (w.settings.frequency === "occasional" && roll % 3 !== 0) return;
  p.change = {
    activity: d,
    order: d === "market" ? w.accepted : "",
    status: "active",
  };
  if (!solvable(w, d)) p.change = null;
  else if (w.settings.level === 1) p.change.status = "offer";
}

export function confirmChange(w: World) {
  const change = w.practice.change;
  if (
    change?.status !== "offer" ||
    !eligible(w, change.activity) ||
    (change.activity === "market" && change.order !== w.accepted)
  )
    return false;
  change.status = "active";
  if (!solvable(w, change.activity)) return false;
  return true;
}

export function resolve(w: World, d: Activity) {
  if (
    changed(w, d) &&
    (d === "market" ? delivered(w, w.practice.change!.order) : complete(w, d))
  )
    w.practice.change = null;
}
