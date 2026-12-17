import { colours, pattern, stock } from "../content/avenue.js";

export function begin() {
  return {
    avenue: false, open: false, greeted: false, banner: false,
    plan: [...pattern], bed: [], stock: {...stock}, choice: "stable",
    note: "A guard stands beside the city banner. Say hello or skip the greeting."
  };
}

// Every placement, including preview, uses the same immutable transition.
function plant(state, colour) {
  if (!colours.includes(colour) || state.bed.length >= pattern.length) return state;
  if (!state.stock[colour]) {
    return {...state, note: colour + " flowers are not here right now. Try white or restore your plan."};
  }
  const bed = [...state.bed, colour];
  return {...state, bed, stock: {...state.stock, [colour]: state.stock[colour] - 1},
    note: bed.length === pattern.length ? "Your flower row is complete!" : "Planted " + colour + "."};
}

export function transition(state, action, index, colour) {
  const s = {...state, preview: null};
  if (!s.avenue) {
    switch (action) {
      case "inspect": return {...s, banner: true, note: "The banner marks the road to the flower beds. Discovery saved."};
      case "greet": return {...s, greeted: true, open: true, note: "You say “Namaste!” The guard replies, “Welcome! Follow the road to the gardener.”"};
      case "skip": return {...s, open: true, note: "The gate is open. You can greet the guard another time."};
      case "walk": return s.open ? {...s, avenue: true, note: "The gardener invites you to plant a row of three flowers."} : state;
      default: return state;
    }
  }
  switch (action) {
    case "back": return {...s, avenue: false, note: s.greeted ? "The guard welcomes you back." : "The gate is still open."};
    case "inspect": return {...s, note: "Plant from left to right. Try Yellow, Red, Yellow or choose your own colours."};
    case "edit":
      if (!Number.isInteger(index) || index < s.bed.length || index >= pattern.length || !colours.includes(colour)) return state;
      s.plan = [...s.plan];
      s.plan[index] = colour;
      return {...s, note: "Plan updated."};
    case "offer":
      if (s.choice !== "stable" || s.bed.length === pattern.length) return state;
      return {...s, choice: "offered", note: "The gardener offers red flowers instead of the remaining yellow ones. Try the change?"};
    case "decline":
      return s.choice === "offered" ? {...s, choice: "declined", note: "Your baskets stay the same."} : state;
    case "accept":
      if (s.choice !== "offered") return state;
      return {...s, choice: "changed", original: s,
        stock: {...s.stock, Red: s.stock.Red + s.stock.Yellow, Yellow: 0},
        note: "Yellow flowers are not here right now. Try white or restore your plan."};
    case "restore":
      return s.original ? {...s.original, choice: "declined", note: "Original plan, flowers and baskets restored."} : state;
    case "again":
      return {...s, ...{bed: [], stock: {...stock}, choice: "stable", original: null}, note: "Fresh baskets and an empty row. Your plan is ready."};
    case "place": return plant(s, colour);
    case "step": return plant(s, s.plan[s.bed.length]);
    case "preview":
    case "run": {
      let result = s;
      for (const item of s.plan.slice(s.bed.length)) {
        const next = plant(result, item);
        if (next.bed.length === result.bed.length) return {...s, note: next.note};
        result = next;
      }
      return action === "preview" ? {...s, preview: result.bed, note: "Preview only. Your baskets are unchanged."} : result;
    }
    default: return state;
  }
}
