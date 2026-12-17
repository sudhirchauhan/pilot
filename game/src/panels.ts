import {
  city,
  districts,
  activities,
  type World,
  type Block,
  type Place,
  type Settings,
  treeCount,
  edges,
  complete,
  required,
  stock,
  colors,
  orders,
  delivered,
  receivers,
  changed,
  destination,
  invited,
  target,
  topic,
  trader,
  name,
  remaining,
} from "./world";
import { label, palette, hint } from "./blocks";
import { gallery } from "./scene";

export const escape = (s: string) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
export const button = (title: string, cmd: string, value = "", cls = "") =>
  `<button class="${cls}" data-cmd="${cmd}" data-value="${escape(value)}">${escape(title)}</button>`;
const primary = (title: string, cmd: string, val = "") =>
  button(title, cmd, val, "primary");
const direct = (block: Block) => button(label(block), block[0], block[1]);
const go = (d: Place) => button(name(d), "visit", d);
const menu = (title: string, id: string) => button(title, "menu", id);
const row = (items: string[]) => items.map((v) => v || "Empty").join(" · ");
export const toolbar = () =>
  menu("Map", "map") +
  menu("Journal", "journal") +
  go("home") +
  menu("Settings", "settings") +
  menu("Pause", "pause") +
  button("Exit", "exit");
const list = (s: string) => '<div class="actions">' + s + "</div>";
const more = (text: string) =>
  "<details><summary>More</summary>" + list(text) + "</details>";

function flowerBed(w: World) {
  return `<p>${w.pattern ? "Match " + row(target(w)) : "Free design · Fill every space"}</p><div class="cells">${w.bed.map((c, i) => button(i + 1 + " " + (c || "Empty"), "cell", String(i), c + (i === w.cell ? " selected" : ""))).join("")}</div>
 <p>Space ${w.cell + 1} · Choose a flower</p>${list(colors.map((c) => button(c + " · " + stock(w, c), "plant", c, c)).join(""))}
 ${complete(w, "avenue") ? primary("Save design", "save") : ""}
 ${list(button(w.pattern ? "Free design" : "Copy pattern", w.pattern ? "free" : "pattern") + button(w.planned ? "Plan saved" : "Save plan", "plan") + (w.supply === "none" ? button(w.variant.avenue === 2 ? "Get more flowers" : "Request blue flowers", "supply") : w.supply === "ordered" ? go("market") : "<p>Blue flowers received</p>"))}`;
}
function market(w: World) {
  const items = orders(w)
    .map((o) => {
      const done = delivered(w, o),
        where = destination(w, o);
      return `<div class="order"><b>${o} → ${receivers[where]}</b> <small>${required(w).includes(o) ? "Required" : "Optional"} · ${done ? "Delivered" : w.cart === o ? "In transit" : w.accepted === o ? "Accepted" : "Available"}</small>${done ? "" : list((!w.cart && w.accepted !== o ? button("Accept " + o, "accept", o) : "") + (w.cart !== o ? direct(["load", o]) : ""))}</div>`;
    })
    .join("");
  return `<p>Cart · ${w.cart || "Empty"} at ${receivers[w.location]}</p>${changed(w, "avenue") ? primary("Refill yellow basket", "refill") : ""}
 ${changed(w, "market") ? "<p>Sign · " + receivers[w.practice.change!.order] + " → East stall</p>" : ""}
 ${list((w.cart ? primary("Deliver", "deliver") + direct(["go", destination(w, w.cart)]) : "") + (w.cart || w.location !== "origin" ? button("Return cart", "cancel") : "") + menu("All destinations", "destinations"))}
 ${items}`;
}
function garden(w: World) {
  return `<p>${w.watered.length} of ${treeCount(w)} watered · ${w.tree ? "At tree " + w.tree : "At the well"}</p>
 <div class="cells">${Array.from({ length: treeCount(w) }, (_, i) => button(i + 1 + (w.watered.includes(i + 1) ? " Wet" : " Dry"), "inspect", String(i + 1), w.tree === i + 1 ? "selected" : "")).join("")}</div>
 ${list(
   primary("Water tree", "water") +
     edges(w)
       .map((n) => button(n ? "To tree " + n : "Via well", "fork", String(n)))
       .join("") +
     button(w.route ? "Route planned" : "Plan route", "plan"),
 )}`;
}
function courtyard(w: World) {
  return `<p>${invited(w) ? "You’re invited to meet Rama." : "Create now or check the journal for an invitation."}</p>
 ${w.finished ? "<h3>Episode complete</h3>" : w.met && w.gift.length ? primary("Finish", "finish") : ""}
 ${invited(w) ? list(menu(w.met ? "Talk to Rama" : "Meet Rama", "rama") + (!w.met ? button("Skip dialogue", "meet", "skip") : "")) : ""}
 <h3>${w.canvas === "lamps" ? "Lamp" : "Flower"} canvas</h3>
 <p>${row(w.draft) || "Add up to six pieces."}</p>
 ${list(palette(w).map(direct).join("") + (w.draft.length ? primary("Save contribution", "gift") : "") + (w.design.length ? button("Import avenue design", "import") : "") + button("New lamps", "canvas", "lamps") + button("New flowers", "canvas", "flowers"))}
 ${w.gift.length ? "<p>On display · " + row(w.gift) + "</p>" : ""}`;
}
function gate(w: World) {
  return `<p>${w.greeting ? "“" + escape(w.greeting) + "”" : w.entered ? "The gate is open." : "Beside the Sarayu stands Ayodhya. Its streets are full of flowers, music and travellers."}</p>
 ${list(w.entered ? primary("Walk to avenue", "visit", "avenue") : primary("Skip greeting", "enter"))}
 ${list(button("Greet guard", "say", city.greetings[w.variant.gate]) + (trader(w) && !w.escorted ? button("Guide trader to market", "escort") : "") + (w.escort && !w.escorted ? go("market") : ""))}`;
}

export function facts(w: World) {
  switch (w.place) {
    case "gate":
      return w.entered ? "Gate open" : "Welcome, explorer";
    case "avenue":
      return "Bed · " + row(w.bed);
    case "garden":
      return "Dry trees · " + (remaining(w).join(", ") || "None");
    case "market":
      return w.cart
        ? w.cart + " → " + receivers[destination(w, w.cart)]
        : "One basket at a time";
    case "court":
      return "Draft · " + (row(w.draft) || "Empty");
    case "home":
      return "Rest and revisit your creations";
  }
}
export function panel(w: World, editing: boolean, running: boolean) {
  const d = w.place;
  if (d === "home")
    return `<h2>Home nook</h2><p>${facts(w)}</p><h3>My designs</h3><p>${row(w.design) || "Save a flower bed in Royal avenue."}</p><p>${row(w.gift) || "Make a gift in the courtyard."}</p>${w.discoveries.includes("garden") ? "<p>Fallen mango · Collected</p>" : ""}${primary("Return to " + name(w.previous), "visit", w.previous)}`;
  const data = city.districts[d];
  const header = `<div class="kicker">${editing ? "Program" : data.object}</div><h2 tabindex="-1">${name(d)}</h2>`;
  if (editing) {
    const { blocks, pc } = w.programs[d];
    const sequence = blocks
      .map(
        (b, i) =>
          `<li class="${i === pc ? "current" : ""}">${escape(label(b))}${!running && i >= pc ? button("Remove " + (i + 1), "remove", String(i)) : ""}</li>`,
      )
      .join("");
    return (
      header +
      `<p>${escape(facts(w))}</p>${list(running ? primary("Stop", "stop") : primary("Run", "run") + button("Step", "step") + button("Preview", "preview") + button("Close editor", "closeEditor"))}
 <ol>${sequence}</ol>${
   running
     ? ""
     : list(
         button("Use example", "example") +
           button("Clear", "clear") +
           menu("Reset", "reset"),
       ) +
       (blocks.length
         ? ""
         : "<p>Tap blocks in order or try an example. Preview, then Run to see what happens.</p>") +
       "<h3>Add a block</h3>" +
       list(
         palette(w)
           .map((b, i) => button(label(b), "add", String(i)))
           .join(""),
       )
 }`
    );
  }
  const body = { gate, market, garden, avenue: flowerBed, court: courtyard }[d](
    w,
  );
  return (
    header +
    list(
      button("Program", "editor", "", "code") +
        menu("Hint", "hint") +
        menu("Ask " + data.host, "ask"),
    ) +
    body +
    more(
      button(
        d === "gate" ? "Inspect banner" : "Inspect " + data.discovery,
        "discover",
      ) +
        menu("Reset activity", "reset") +
        (d !== "court" ? menu("New variant", "variant") : ""),
    )
  );
}

export function practice(w: World) {
  const change = w.practice.change;
  if (!change) return "";
  const info = city.changes[change.activity];
  return `<div class="notice"><strong>${change.status === "offer" ? "Try a change?" : "What changed"}</strong> · ${info.fact} ${info.help}
 ${list(change.status === "offer" ? primary("Accept change", "confirm") + button("Keep original", "restore") : button("Restore original", "restore") + go(change.activity))}</div>`;
}
export function journal(w: World) {
  return `<h3>My journey</h3><p>${w.finished ? "Episode complete" : invited(w) ? "You’re invited to the courtyard!" : "Finish two activities below. Use a program to help with at least one. You can repeat an activity."}</p>
 ${activities.map((d) => `<p>${go(d)} ${w.completed.includes(d) ? "Stamped" : "Open"} ${w.programmed.includes(d) ? " · Program used" : ""}</p>`).join("")}
 <p>${w.met ? "Visit complete" : "Meet Rama or skip dialogue"} · ${w.gift.length ? "Gift saved" : "Make a gift"}</p>
 <p>Discovery shelf · ${w.discoveries.map((d) => city.districts[d].discovery).join(", ") || "Inspect a landmark to add it here."}</p>
 ${w.designVersion ? "<p>Flower design " + w.designVersion + " · " + row(w.design) + "</p>" : ""}
 <h3>From Valmiki</h3><p>Ayodhya by the Sarayu, decorated roads, banners and mango groves.</p>
 ${[5, 6].map((i) => `<a href="https://sanskritdocuments.org/sites/valmikiramayan/baala/sarga${i}/balaroman${i}.htm" target="_blank" rel="noreferrer">Bala Kanda 1.${i}</a>`).join(" · ")}
 <h3>Created for the game</h3><p>The explorer, map, festival, activities and dialogue are invented. This is a literary interpretation.</p>
 <small>Seed ${w.seed} · Edition ${w.version} · Saved on this device</small>`;
}
function settings(w: World) {
  const s = w.settings;
  const toggle = (key: keyof Settings, title: string) =>
    button(
      title + (s[key] ? " · On" : " · Off"),
      "toggle",
      key,
      s[key] ? "active" : "",
    );
  return `<p>Choose how you explore. You can always switch back.</p>${list(toggle("calm", "Calm") + toggle("reduced", "Reduce motion") + toggle("slow", "Slow programs") + toggle("mute", "Mute") + toggle("hints", "Show guidance") + toggle("alternate", "Lotus art pack"))}
 <h3>Practice changes</h3><p>For example, a shop may change. U0 stays steady. U1 asks first. U2 allows a surprise. At most one change per activity.</p>
 ${list(["U0 Stable", "U1 Announced", "U2 Surprise"].map((title, i) => button(title, "level", String(i), s.level === i ? "active" : "")).join(""))}
 <p>Frequency</p>${list(["off", "occasional", "standard"].map((f) => button(f, "frequency", f, f === s.frequency ? "active" : "")).join(""))}
 <p>Allowed changes</p>${list(toggle("availability", "Supplies") + toggle("routine", "Receivers") + toggle("route", "Routes"))}
 ${practice(w)}${menu("Art preview", "art")}`;
}
export function dialog(w: World, id: string): [string, string] {
  const d = w.place === "home" ? w.previous : w.place;
  switch (id) {
    case "map":
      return [
        "City map",
        `<p>Royal avenue connects the gate, market, garden and courtyard.</p>${
          '<div class="map">' +
          districts
            .filter((i) => w.entered || i === "gate")
            .map((i) =>
              button(
                name(i) + (w.place === i ? " · Here" : ""),
                "visit",
                i,
                w.place === i ? "active" : "",
              ),
            )
            .join("") +
          "</div>" +
          go("home")
        }${w.entered ? "" : "Open the gate with a greeting or skip."}${w.cart ? "<p>Cart at " + receivers[w.location] + " · " + w.cart + " → " + receivers[destination(w, w.cart)] + "</p>" : ""}${practice(w)}`,
      ];
    case "settings":
      return ["Settings", settings(w)];
    case "art":
      return ["Animation preview", gallery(w.settings.alternate)];
    case "journal":
      return ["Journal", journal(w)];
    case "hint":
      return ["A suggestion", hint(w)];
    case "ask":
      return [
        city.districts[d].host,
        topic(w, d) +
          " " +
          (d === "market" ? facts(w) : d === "garden" ? hint(w) : "") +
          list(menu("Show me", "hint") + menu("Directions", "map")),
      ];
    case "rama":
      return [
        "Meet Rama",
        topic(w, "court") +
          list(
            w.completed
              .map((p) => button("Share " + name(p), "share", p))
              .join("") +
              (w.gift.length
                ? button("Show my creation", "share", "gift")
                : "") +
              primary("Meet", "meet") +
              button("Skip dialogue", "meet", "skip"),
          ),
      ];
    case "destinations":
      return [
        "Cart destinations",
        list(
          Object.keys(receivers)
            .map((o) => direct(["go", o]))
            .join(""),
        ),
      ];
    case "reset":
    case "variant":
      return [
        id === "reset" ? "Reset activity?" : "Try another version?",
        `<p>Clear this activity’s draft and return to its start. Journal stamps, saved creations and other activities stay safe.</p>${primary("Continue", id)}`,
      ];
    default:
      return ["Paused", "Your progress is saved. Take your time."];
  }
}
