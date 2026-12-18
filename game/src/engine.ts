import {
  type World,
  type Activity,
  type District,
  type Place,
  type Block,
  type Settings,
  city,
  districts,
  activities,
  colors,
  stock,
  receivers,
  destination,
  delivered,
  receipt,
  orders,
  unique,
  edges,
  trader,
  complete,
  invited,
  path,
  blank,
  emptyDraft,
  changed,
} from "./world";
import { boundary, confirmChange, resolve } from "./practice";

type Command =
  | "enter"
  | "escort"
  | "visit"
  | "walk"
  | "discover"
  | "plan"
  | "cell"
  | "free"
  | "pattern"
  | "supply"
  | "save"
  | "accept"
  | "cancel"
  | "refill"
  | "confirm"
  | "restore"
  | "canvas"
  | "import"
  | "gift"
  | "meet"
  | "finish"
  | "reset"
  | "variant";
export type Action =
  | Block
  | [Command, string?]
  | ["settings", Settings]
  | ["edit", Block[]]
  | ["step"];
export type Result = {
  world: World;
  message: string;
  reason?: string;
  expected?: string;
  event?: { id: number; action: string };
};
const reject = (
  world: World,
  reason: string,
  message: string,
  expected?: string,
): Result => ({ world, message, reason, expected });

/** Execute one command on an isolated candidate. Only a successful commit publishes it. */
export function dispatch(before: World, input: Action): Result {
  const w = structuredClone(before),
    d = w.place,
    quest = d as District;
  const fail = (reason: string, text: string, expected?: string) =>
    reject(before, reason, text, expected);
  const invalid = () => fail("unavailable", "Choose an available action here.");
  const program = input[0] === "step",
    draft = w.programs[quest];
  if (
    program &&
    (!draft || draft.blocks.length > 100 || !draft.blocks[draft.pc])
  )
    return fail("empty", "Add a block or try the example.");
  const action = program ? draft.blocks[draft.pc] : input;
  const [op, arg] = action;
  const a = typeof arg === "string" ? arg : "";
  const allowed = d !== "home" && city.districts[d].actions.includes(op);
  if (program && !allowed) return invalid();
  if (
    w.practice.change?.status === "offer" &&
    w.practice.change.activity === d &&
    (allowed || op === "accept" || op === "cancel" || op === "plan")
  )
    return fail("practice", "Choose Accept change or Keep original first.");
  const activity = activities.includes(d as Activity) ? (d as Activity) : null;
  let advanced = false,
    message = "";
  if (op === "settings") {
    w.settings = { ...arg };
    if (w.practice.change?.status === "offer" && !w.settings.level)
      w.practice.change = null;
    message = "Settings saved.";
  } else if (op === "restore") {
    if (!w.practice.change) return invalid();
    w.practice.change = null;
    message = "Original conditions restored. Your work is safe.";
  } else if (op === "confirm") {
    if (!confirmChange(w)) return invalid();
    message = "Change accepted. You can restore the original at any time.";
  } else if (op === "visit") {
    const to = a as Place;
    if (
      (to !== "home" && !districts.includes(to)) ||
      to === d ||
      (!w.entered && to !== "gate" && to !== "home")
    )
      return invalid();
    const from = d === "home" ? w.previous : d;
    if (to !== "home" && !path(from, to).length) return invalid();
    if (to === "home") w.previous = from;
    if (to === "market" && w.escort) w.escorted = true;
    w.place = to;
    w.x = 30;
    if (to !== "home" && (d === "avenue" || d === "garden")) boundary(w, d);
    message =
      to === "home"
        ? "Rest here as long as you like."
        : city.districts[to].object + " nearby.";
  } else if (op === "walk") {
    if (!Number.isInteger(+a) || +a < 8 || +a > 92)
      return fail("edge", "You reached the edge of the road. Try the map.");
    w.x = +a;
    message = "Walked along the road.";
  } else if (d === "home") return invalid();
  else if (op === "edit") {
    if (
      arg.length > 100 ||
      arg.some(([type]) => !city.districts[d].actions.includes(type))
    )
      return fail("budget", "Choose up to 100 blocks for this activity.");
    w.programs[d] = { ...emptyDraft(), blocks: structuredClone(arg) };
    message = "Instructions saved.";
  } else if (op === "discover") {
    unique(w.discoveries, d);
    message = city.districts[d].fact + " Saved in your journal.";
  } else if (op === "variant" || op === "reset") {
    if (changed(w, d as Activity) || w.practice.change?.activity === d)
      return fail("practice", "Restore the change first.");
    if (op === "variant" && d !== "court") {
      w.variant[d] = (w.variant[d] + 1) % 3;
      w.round[d]++;
    }
    if (d === "avenue") {
      w.bed = blank(city.flowers[w.variant.avenue].length);
      w.cell = 0;
      w.planned = false;
      w.pattern = false;
    } else if (d === "garden") {
      w.tree = 1;
      w.watered = [];
      w.route = false;
    } else if (d === "market") {
      if (op === "variant" && w.cart)
        return fail("full", "Deliver or return the basket first.");
      w.cart = "";
      w.location = "origin";
      w.accepted = "";
    } else if (d === "court") w.draft = [];
    w.programs[d] = emptyDraft();
    message = "Ready to try again. Your stamps and creations are safe.";
  } else if (d === "gate") {
    if (op === "say" && city.greetings.includes(a)) {
      w.greeting = a;
      message = "You say “" + a + "” The guard welcomes you.";
    } else if (op === "enter") message = "The gate is open. Come back anytime.";
    else if (op === "escort" && trader(w)) {
      w.escort = true;
      message = "Take the trader to the marketplace.";
    } else return invalid();
    w.entered = true;
  } else if (d === "avenue") {
    switch (op) {
      case "plant":
      case "replace": {
        if (!colors.includes(a)) return invalid();
        const old = w.bed[w.cell];
        if (old && op !== "replace")
          return fail(
            "occupied",
            "There is a " + old + " flower here. Keep it or replace it.",
            a,
          );
        if (!stock(w, a))
          return fail(
            "stock",
            "No " +
              a +
              " flowers here. Choose another colour or request supplies.",
            a,
          );
        advanced = old !== a;
        w.bed[w.cell] = a;
        message = "Space " + (w.cell + 1) + " has a " + a + " flower.";
        break;
      }
      case "cell":
      case "next":
      case "back": {
        const n = op === "cell" ? Number(a) : w.cell + (op === "next" ? 1 : -1);
        if (!Number.isInteger(n) || n < 0 || n >= w.bed.length)
          return fail(
            "blocked",
            "The bed ends here. Select a space or go back.",
          );
        w.cell = n;
        message = "At space " + (n + 1) + ".";
        break;
      }
      case "supply":
        if (w.supply !== "none")
          return fail("ordered", "Your flower order is already recorded.");
        w.supply = w.variant.avenue === 2 ? "received" : "ordered";
        message =
          w.supply === "received"
            ? "Local basket ready. Blue flowers added."
            : "Blue flowers reserved at the market.";
        break;
      case "plan":
      case "pattern":
      case "free":
        if (op !== "plan") w.pattern = op === "pattern";
        w.planned = true;
        message = "Plan saved. Your flowers stay in place.";
        break;
      case "save":
        if (!complete(w, d))
          return fail("unfinished", "Fill the bed to match your plan first.");
        w.design = [...w.bed];
        w.designVersion++;
        message = "Design saved for the courtyard.";
        break;
      default:
        return invalid();
    }
  } else if (d === "market") {
    switch (op) {
      case "accept":
      case "load":
        if (w.cart)
          return fail(
            "full",
            "One basket fits. Deliver or return " + w.cart + " first.",
          );
        if (!orders(w).includes(a) || delivered(w, a))
          return fail("order", "Choose an undelivered basket.");
        if (op === "accept") {
          w.accepted = a;
          boundary(w, d);
          message = "Order accepted. Check the label before loading.";
          break;
        }
        if (w.location !== "origin")
          return fail("origin", "Go back to the market cart to load a basket.");
        w.cart = a;
        w.accepted = a;
        message = "Loaded " + a + ".";
        advanced = city.deliveries[w.variant.market].includes(a);
        break;
      case "go":
        if (!Object.hasOwn(receivers, a)) return invalid();
        advanced =
          !!w.cart &&
          city.deliveries[w.variant.market].includes(w.cart) &&
          a === destination(w, w.cart) &&
          a !== w.location;
        w.location = a;
        message = "Cart at " + receivers[a] + ".";
        break;
      case "cancel":
        w.cart = "";
        w.location = "origin";
        w.accepted = "";
        message = "Cart returned. Undelivered baskets are available.";
        break;
      case "deliver": {
        const item = w.cart;
        if (!item || delivered(w, item))
          return fail("empty_cart", "Load a basket first.");
        const expected = destination(w, item);
        if (w.location !== expected)
          return fail(
            "wrong_receiver",
            receivers[w.location] +
              " is here. Your " +
              item +
              " label says " +
              receivers[expected] +
              ".",
            expected,
          );
        unique(w.receipts, receipt(w, item));
        if (item === "flowers") w.supply = "received";
        w.cart = "";
        w.accepted = "";
        advanced = city.deliveries[w.variant.market].includes(item);
        message =
          item === "flowers"
            ? "Blue flowers delivered to the avenue."
            : item + " delivered to " + receivers[expected] + ".";
        break;
      }
      case "refill":
        if (!changed(w, "avenue")) return invalid();
        w.practice.change = null;
        message = "Yellow flowers are back in the avenue.";
        break;
      default:
        return invalid();
    }
  } else if (d === "garden") {
    switch (op) {
      case "water":
        if (!w.tree)
          return fail(
            "no_tree",
            "This is the well. Take a path to a tree first.",
          );
        if (w.watered.includes(w.tree))
          return fail(
            "wet",
            "Tree " + w.tree + " already has water. Try another tree.",
          );
        w.watered.push(w.tree);
        advanced = true;
        message = "Watered tree " + w.tree + ".";
        break;
      case "next":
      case "back":
      case "fork": {
        const next =
          op === "fork" ? Number(a) : w.tree + (op === "next" ? 1 : -1);
        if (!edges(w).includes(next) || (op !== "fork" && next === 0))
          return fail(
            "blocked",
            "That path stops here. Choose another path or use the well.",
          );
        w.tree = next;
        message = next ? "Beside tree " + next + "." : "At the well.";
        break;
      }
      case "plan":
        w.route = true;
        message = "Route planned. You can leave and come back.";
        break;
      default:
        return invalid();
    }
  } else if (d === "court") {
    switch (op) {
      case "canvas":
        if (a !== "lamps" && a !== "flowers") return invalid();
        w.canvas = a;
        w.draft = [];
        message = "New " + a + " canvas.";
        break;
      case "import":
        if (!w.design.length) return invalid();
        w.canvas = "flowers";
        w.draft = [...w.design];
        message = "Copied your avenue design.";
        break;
      case "light":
      case "decorate":
        if (
          w.draft.length >= 6 ||
          (op === "light" && w.canvas !== "lamps") ||
          (op === "decorate" && (w.canvas !== "flowers" || !colors.includes(a)))
        )
          return fail(
            "canvas",
            "Check the canvas type and leave space for your design.",
          );
        w.draft.push(op === "light" ? "lamp" : a);
        message = op === "light" ? "Lamp lit." : "Flower added.";
        break;
      case "gift":
        if (!w.draft.length)
          return fail("unfinished", "Add a lamp or flower first.");
        w.gift = [...w.draft];
        message = "Your gift is on display.";
        break;
      case "meet":
        if (!invited(w)) return invalid();
        w.met = true;
        message =
          a === "skip"
            ? "Quiet visit complete."
            : "Rama welcomes you to the courtyard.";
        break;
      case "finish":
        if (!w.met || !w.gift.length || !invited(w) || w.finished)
          return invalid();
        w.finished = true;
        message =
          "Episode complete! Your gift shines in Ayodhya. Keep exploring whenever you like.";
        break;
      default:
        return invalid();
    }
  } else return invalid();
  if (program) {
    draft.advanced ||= advanced;
    draft.pc++;
    if (draft.pc === draft.blocks.length) {
      if (activity && draft.advanced) unique(w.programmed, activity);
      draft.pc = 0;
      draft.advanced = false;
    }
  }
  if (activity) {
    if (complete(w, activity) && !w.completed.includes(activity)) {
      unique(w.completed, activity);
      message += " Journal stamp earned!";
    }
    resolve(w, activity);
  }
  if (!invited(before) && invited(w))
    message += " You’re invited to meet Rama!";
  w.revision++;
  return { world: w, message, event: { id: w.revision, action: op } };
}

/** Preview shares live validation but never publishes its scratch checkpoint. */
export function preview(w: World, onFailure?: (r: Result, pc: number) => void) {
  if (w.place === "home") return "";
  let next = w;
  const lines: string[] = [];
  do {
    const r = dispatch(next, ["step"]);
    if (r.reason) onFailure?.(r, next.programs[w.place].pc);
    lines.push(r.message);
    next = r.world;
    if (r.reason) break;
  } while (next.programs[w.place].pc);
  return lines.join(" ");
}
