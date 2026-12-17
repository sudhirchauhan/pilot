import { begin, transition } from "./journey.js";
import { colours } from "../content/avenue.js";

const root = document.querySelector("#journey");
const heading = document.querySelector("h2");
const note = document.querySelector("[role=status]");
const key = "ayodhya.gate.v1";
let state;

function add(tag, text, parent = root) {
  const element = document.createElement(tag);
  element.textContent = text;
  parent.append(element);
  return element;
}

function act(action, index, colour) {
  if (!root.dispatchEvent(new Event("attempt", {bubbles: true, cancelable: true}))) return;
  const next = transition(state, action, index, colour);
  try {
    if (action !== "preview") localStorage.setItem(key, JSON.stringify(next));
  } catch {
    note.textContent = "Could not save. Free some browser storage and try again.";
    return;
  }
  state = next;
  draw();
  const focus = document.getElementById(action + (index ?? ""));
  (focus || heading).focus();
}

function button(label, action, index, colour) {
  const control = add("button", label);
  control.id = action + (index ?? "");
  control.onclick = () => act(action, index, colour);
}

function draw() {
  root.replaceChildren();
  heading.tabIndex = -1;
  heading.textContent = state.avenue ? "Flower avenue" : "City gate";
  note.textContent = state.note;
  if (!state.avenue) {
    if (state.banner) add("p", "Journal · City banner discovered");
    button("Inspect banner", "inspect");
    button("Greet guard", "greet");
    if (!state.open) button("Skip greeting", "skip");
    else button("Walk to avenue", "walk");
    return;
  }

  add("p", "Baskets · " + colours.map(c => c + " " + state.stock[c]).join(" / "));
  add("p", "Flower bed · " + state.plan.map((_, i) => state.bed[i] || "Empty").join(" → "));
  if (state.preview) add("p", "Preview · " + state.preview.join(" → "));
  if (state.bed.length < state.plan.length) {
    const plan = add("fieldset", "");
    add("legend", "Your plan", plan);
    state.plan.forEach((colour, i) => {
      const label = add("label", (i + 1) + ". Plant ", plan);
      const select = add("select", "", label);
      select.id = "edit" + i;
      colours.forEach(c => select.add(new Option(c, c)));
      select.value = colour;
      select.disabled = i < state.bed.length;
      select.onchange = () => act("edit", i, select.value);
    });
    button("Preview", "preview");
    button("Step", "step");
    button("Run", "run");
    add("h3", "Plant directly");
    colours.forEach((c, i) => button(c, "place", i, c));
    if (state.choice === "stable") {
      add("p", "U0 · Keep baskets steady or ask about a change.");
      button("Try U1", "offer");
    }
    if (state.choice === "offered") {
      button("Accept change", "accept");
      button("Keep baskets", "decline");
    }
  } else {
    button("Start another row", "again");
  }
  if (state.original) button("Restore plan", "restore");
  button("Inspect bed", "inspect");
  button("Walk to gate", "back");
}

export function display(active) {
  root.hidden = !active;
  if (!active) return;
  if (!state) {
    try {
      state = JSON.parse(localStorage.getItem(key)) || begin();
      draw();
    } catch {
      state = begin();
    }
  }
  draw();
  heading.focus();
}
