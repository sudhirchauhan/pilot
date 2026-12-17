import "./style.css";
import {
  type World,
  type District,
  type Settings,
  type Block,
  city,
  name,
  invited,
  activities,
  complete,
} from "./world";
import { dispatch, preview, type Action, type Result } from "./engine";
import { palette, example } from "./blocks";
import { load, commit, interrupt } from "./save";
import {
  button,
  dialog,
  panel,
  practice,
  toolbar,
  facts,
  escape,
} from "./panels";
import { connect } from "./connection";
import { freeze, show } from "./scene";

const get = (id: string) => document.getElementById(id)!;
const dialogBox = get("modal") as HTMLDialogElement,
  game = get("journey"),
  nav = get("nav");
game.innerHTML = `<div class="world"><div class="stage"><canvas width="1200" height="740" tabindex="0" aria-label="City road. Walk with left and right arrows or tap the scene."></canvas><div class="markers"></div></div><div id="road"></div><div id="changes"></div></div><aside></aside>`;
const canvas = game.querySelector("canvas")!,
  aside = game.querySelector("aside")!;
let w: World,
  editing = false,
  running = false,
  busy = false,
  session = 0,
  job = 0,
  muted = true;
let requestedMute: boolean | undefined;
let lastEditor = "",
  audio: AudioContext | undefined;
const sound = () => button(muted ? "Sound off" : "Mute sound", "mute");
function cover() {
  nav.innerHTML = button("How to play", "help") + sound();
}
cover();
const link = connect(async (active) => {
  const token = ++session;
  game.hidden = true;
  delete canvas.dataset.scene;
  get("app").after(get("status"));
  get("app").hidden = false;
  stop();
  freeze();
  interrupt();
  dialogBox.close();
  cover();
  if (!active) return;
  try {
    const saved = await load();
    if (token !== session || !link.live()) return;
    if (requestedMute !== undefined && saved.settings.mute !== requestedMute) {
      const updated = dispatch(saved, [
        "settings",
        { ...saved.settings, mute: requestedMute },
      ]).world;
      await commit(updated, link.live);
      if (token !== session || !link.live()) return;
      w = updated;
    } else w = saved;
    requestedMute = undefined;
    muted = w.settings.mute;
    editing = lastEditor === w.place;
    game.hidden = false;
    get("app").hidden = true;
    nav.innerHTML = toolbar();
    get("road").before(get("status"));
    draw();
  } catch {
    if (token === session) link.saveFailed();
  }
});
function stop() {
  running = false;
  job++;
}
function art(op = "", before?: World) {
  if (!game.hidden && !dialogBox.open)
    show(canvas, w, op, before).catch((error) => {
      console.error(error);
      get("status").textContent =
        "Art unavailable. You can still use the labelled controls.";
    });
}
function focusPanel() {
  const el = aside.querySelector("h2")!;
  el.tabIndex = -1;
  el.focus({ preventScroll: true });
}
function draw(op = "", old?: World) {
  const d = w.place,
    home = d === "home";
  const selected = document.activeElement as HTMLElement;
  const focus = selected?.dataset.cmd,
    arg = selected?.dataset.value;
  aside.innerHTML = panel(w, editing, running);
  const data = home ? null : city.districts[d];
  game.querySelector(".markers")!.innerHTML = data
    ? button(data.discovery, "discover") +
      button(data.object, "object") +
      button(data.host, "menu", d === "court" && invited(w) ? "rama" : "ask")
    : "";
  get("road").innerHTML =
    button("← Walk", "left") +
    button("Walk →", "right") +
    (data && w.entered
      ? data.exits
          .map((next) =>
            button(name(next as keyof typeof city.districts), "visit", next),
          )
          .join("")
      : "") +
    (invited(w) && d !== "court"
      ? button(
          w.finished ? "Revisit courtyard" : "Invitation · Courtyard",
          "visit",
          "court",
          "primary",
        )
      : "");
  get("changes").innerHTML = practice(w);
  if (
    !editing &&
    w.settings.hints &&
    d !== "home" &&
    activities.some((a) => d === a && complete(w, a))
  )
    get("road").insertAdjacentHTML(
      "beforeend",
      "<strong>✓ Activity complete</strong>",
    );
  if (!dialogBox.open) {
    const target =
      focus &&
      Array.from(aside.querySelectorAll("button")).find(
        (b) => b.dataset.cmd === focus && b.dataset.value === arg,
      );
    if (target) target.focus({ preventScroll: true });
    else if (!nav.contains(selected) && !game.contains(selected)) focusPanel();
  }
  art(op, old);
}
function popup(title: string, body: string) {
  stop();
  freeze();
  dialogBox.innerHTML = `<h2 id="title">${title}</h2>${body}<footer>${button(title === "Paused" ? "Resume" : "Close", "dismiss")}</footer>`;
  dialogBox
    .querySelectorAll<HTMLElement>("[data-row]")
    .forEach((img) => (img.style.top = -192 * Number(img.dataset.row) + "px"));
  dialogBox.classList.toggle(
    "still",
    !!w && (w.settings.calm || w.settings.reduced),
  );
  if (!dialogBox.open) dialogBox.showModal();
  dialogBox.scrollTop = 0;
}
dialogBox.oncancel = (e) => {
  e.preventDefault();
  dismiss();
};
function dismiss() {
  dialogBox.close();
  if (!game.hidden) draw();
}
function mode(on: boolean) {
  editing = on;
  lastEditor = on ? w.place : "";
}
function chime() {
  if (muted || !window.AudioContext) return;
  audio ??= new AudioContext();
  const note = audio.createOscillator(),
    volume = audio.createGain();
  volume.gain.value = 0.03;
  volume.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.35);
  note.connect(volume).connect(audio.destination);
  note.start();
  note.stop(audio.currentTime + 0.36);
}
function recover(r: Result) {
  const a = r.expected;
  const choices: Record<string, string> = {
    occupied: button("Replace", "replace", a) + button("Keep", "dismiss"),
    wrong_receiver:
      button("Follow label", "go", a) + button("Return basket", "cancel"),
    full: button("Return basket", "cancel"),
    origin: button("Go to market cart", "go", "origin"),
    blocked: button("Edit instructions", "editor"),
    no_tree: button("To tree 1", "fork", "1"),
    stock:
      a === "blue" && w.supply === "none"
        ? button("Request flowers", "supply")
        : button("Free design", "free") +
          button("Visit market", "visit", "market"),
    empty: button("Use example", "example"),
  };
  popup(
    "Try another way",
    "<p>" +
      escape(r.message) +
      "</p>" +
      (choices[r.reason!] || "") +
      button("Hint", "menu", "hint"),
  );
}
/** Commit a single instruction. Runs schedule the next step only after storage succeeds. */
async function act(input: Action) {
  if (busy || !link.live()) return false;
  const r = dispatch(w, input);
  if (r.reason) {
    stop();
    draw();
    recover(r);
    return false;
  }
  const token = session;
  busy = true;
  try {
    await commit(r.world, link.live);
  } catch {
    if (token === session) link.saveFailed();
    return false;
  } finally {
    busy = false;
  }
  if (token !== session || !link.live()) return false;
  const old = w;
  w = r.world;
  muted = w.settings.mute;
  if (w.place !== old.place || input[0] === "reset" || input[0] === "variant") {
    mode(false);
    aside.scrollTop = 0;
    window.scrollTo(0, 0);
  }
  if (w.place !== "home" && w.programs[w.place].pc === 0) running = false;
  get("status").textContent = r.message;
  draw(r.event?.action, old);
  if (w.completed.length > old.completed.length || w.finished !== old.finished)
    chime();
  if (input[0] === "finish")
    popup(
      "Episode complete",
      "<p>" +
        r.message +
        "</p><p>Your gift · " +
        escape(w.gift.join(" · ")) +
        "</p>" +
        button("Keep exploring", "dismiss") +
        button("Go home", "visit", "home"),
    );
  return true;
}
async function handle(cmd: string, value: string) {
  if (cmd === "dismiss") return dismiss();
  if (cmd === "exit") return link.exit();
  if (cmd === "visit" && !game.hidden && w.place === value) return dismiss();
  if (cmd === "help")
    return popup(
      "How to play",
      "<p>Stay connected and start as a guest. Tap a landmark or use Tab and Enter. Walk with the arrow keys. The map leads to every district after you greet the guard or skip.</p><p>Choose Program, add blocks or use an example. Preview before you run. Help in two districts, using a program in one, then create a gift and visit Rama.</p>",
    );
  if (cmd === "mute") {
    muted = !muted;
    requestedMute = muted;
    cover();
    return;
  }
  if (game.hidden || !link.live()) return;
  if (cmd === "stop") {
    stop();
    draw();
    return;
  }
  if (busy) return;
  const d = w.place;
  if (cmd === "menu") {
    popup(...dialog(w, value));
    return;
  }
  if (dialogBox.open) dialogBox.close();
  stop();
  if (["toggle", "frequency", "level"].includes(cmd)) {
    const key = (cmd === "toggle" ? value : cmd) as keyof Settings;
    const settings = {
      ...w.settings,
      [key]:
        cmd === "level"
          ? Number(value)
          : cmd === "frequency"
            ? value
            : !w.settings[key],
    };
    if (await act(["settings", settings])) popup(...dialog(w, "settings"));
    return;
  }
  if (cmd === "object" || cmd === "closeEditor" || cmd === "editor") {
    mode(cmd === "editor");
    draw();
    focusPanel();
    if (cmd === "object") get("status").textContent = facts(w);
    return;
  }
  if (cmd === "inspect") {
    popup(
      "Tree " + value,
      w.watered.includes(+value)
        ? "Already watered."
        : "Needs water. Move the cart here to water it.",
    );
    return;
  }
  if (cmd === "share") {
    if (await act(["meet"]))
      popup(
        "Rama",
        value === "gift"
          ? "Your creation is here · " + escape(w.gift.join(" · "))
          : "Thank you for helping in " + name(value as District) + ".",
      );
    return;
  }
  if (cmd === "left" || cmd === "right")
    return act(["walk", String(w.x + (cmd === "left" ? -5 : 5))]);
  if (d !== "home") {
    const draft = w.programs[d];
    if (cmd === "preview")
      return popup(
        "Preview",
        "<p>" +
          escape(preview(w)) +
          "</p><small>Your world is unchanged.</small>",
      );
    if (["add", "remove", "clear", "example"].includes(cmd)) {
      const blocks: Block[] =
        cmd === "example"
          ? example(w)
          : cmd === "clear"
            ? []
            : draft.blocks.slice(draft.pc);
      if (cmd === "add") blocks.push(palette(w)[Number(value)]);
      if (cmd === "remove") blocks.splice(Number(value) - draft.pc, 1);
      return act(["edit", blocks]);
    }
    if (cmd === "run") {
      const token = job;
      running = true;
      draw();
      while (token === job && running) {
        if (!(await act(["step"])) || !running) break;
        await new Promise((resolve) =>
          setTimeout(resolve, w.settings.slow ? 1450 : 850),
        );
      }
      return;
    }
  }
  return act([cmd, value] as Action);
}
document.addEventListener("click", (e) => {
  const b = (e.target as Element).closest("button");
  if (b?.dataset.cmd) void handle(b.dataset.cmd, b.dataset.value || "");
});
canvas.onclick = (e) => {
  const x = Math.round((e.offsetX / canvas.clientWidth) * 100);
  if (!running) void handle("walk", String(x));
};
document.addEventListener("keydown", (e) => {
  if (
    !game.hidden &&
    !dialogBox.open &&
    !running &&
    ["ArrowLeft", "ArrowRight"].includes(e.key)
  ) {
    e.preventDefault();
    void handle(e.key === "ArrowLeft" ? "left" : "right", "");
  }
});
