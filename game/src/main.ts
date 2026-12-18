import { move, siteX, blocked } from "./space";
import { talk, closeTurn, conversation } from "./voice";
import "./style.css";
import {
  fresh,
  goal,
  order,
  act,
  commands,
  parse,
  encounter,
  resolve,
  invited,
  State,
} from "./game";
import { world } from "./world";
import places from "../content/places.json";
const el = <T extends HTMLElement = HTMLElement>(id: string) =>
  document.getElementById(id) as T;
const start = el<HTMLButtonElement>("start"),
  draft = el<HTMLTextAreaElement>("draft"),
  editor = el<HTMLDialogElement>("editor"),
  mode = el<HTMLSelectElement>("mode"),
  block = el<HTMLSelectElement>("block"),
  canvas = el<HTMLCanvasElement>("world");
const visit = Number(new URLSearchParams(location.search).get("visit"));
let view: ReturnType<typeof world>;
const s = fresh([2, 3].includes(visit) ? visit - 1 : 0);
const slot = "v" + (s.visit + 1);
const route = el<HTMLSelectElement>("visit");
route.selectedIndex = s.visit;
route.onchange = () => {
  const params = new URLSearchParams(location.search);
  params.set("visit", String(route.selectedIndex + 1));
  location.search = params.toString();
};
const t = (a: string, b: string) => (s.hi ? b : a);
let db: IDBDatabase,
  live = false,
  expiry = 0,
  generation = 0,
  at = -1,
  timer = 0,
  index = 0,
  confirmEnd = false;
const book = el<HTMLDialogElement>("book");
const gaze = el<HTMLSelectElement>("gaze");
const keys = new Set<string>();
function save() {
  if (editor.open) s.drafts[at] = s.draft;
  const tx = db.transaction("guest", "readwrite");
  tx.onabort = () => pause(t("Save failed. Reload.", "सेव विफल। फिर लोड करें।"));
  tx.objectStore("guest").put(s, slot);
}
function stop() {
  clearInterval(timer);
  timer = 0;
}
function pause(message = "") {
  if (document.pointerLockElement) document.exitPointerLock();
  closeTurn();
  book.close();
  live = false;
  generation++;
  expiry = 0;
  keys.clear();
  stop();
  editor.close();
  window.speechSynthesis?.cancel();
  el("intro").hidden = false;
  el("hud").hidden = el("journal").hidden = el("pause").hidden = true;
  el("status").textContent = message;
  start.disabled = false;
  start.textContent = message
    ? t("Retry", "फिर कोशिश करें")
    : t("Resume", "जारी रखें");
}
const offline = () =>
  pause(
    t("Connection lost. Your visit is paused.", "कनेक्शन टूट गया। यात्रा रुकी है।"),
  );
function ready() {
  if (live && performance.now() >= expiry) offline();
  return live;
}
async function check() {
  const id = ++generation;
  start.disabled = true;
  try {
    const nonce = Array.from(crypto.getRandomValues(new Uint8Array(16)), (n) =>
      n.toString(16).padStart(2, "0"),
    ).join("");
    const r = await fetch("/connection/?nonce=" + nonce, {
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    });
    if (!r.ok || (await r.json()).nonce !== nonce) throw Error();
    if (id !== generation) return;
    expiry = performance.now() + 15000;
    if (!live && el("status").textContent) {
      pause();
      return;
    }
    if (!live) {
      live = true;
      // Resolve the saved location before input can open a draft on a slow first frame.
      frame(0);
    }
    el("intro").hidden = true;
    el("hud").hidden = el("journal").hidden = el("pause").hidden = false;
  } catch {
    if (id === generation) offline();
  }
}
const level = el<HTMLSelectElement>("level");
function changePanel() {
  const box = el("change");
  const n = s.pending;
  box.hidden = !n;
  if (!n) return;
  const active = s.changed.includes(n);
  const label =
    n === 1
      ? t(
          "Yellow unavailable. Try red or white.",
          "पीले फूल नहीं हैं। लाल या सफ़ेद चुनें।",
        )
      : n === 3
        ? t(
            "Blue stall moves east. Walk right.",
            "नीली दुकान पूर्व में। दाईं ओर जाएँ।",
          )
        : t(
            "East path closed. Approach from the left.",
            "पूर्व रास्ता बंद। बाईं ओर से जाएँ।",
          );
  box.querySelector("span")!.textContent =
    (active ? "" : t("Try a change? ", "बदलाव आज़माएँ? ")) + label;
  el("accept").textContent = active
    ? t("Adapt", "अपनाएँ")
    : t("Accept", "स्वीकारें");
  el("restore").textContent = active
    ? t("Restore", "बहाल करें")
    : t("Decline", "अस्वीकारें");
}
function command() {
  return commands[
    (
      {
        1: s.changed.includes(1)
          ? 2 + (s.bed.length % 2)
          : 1 + (s.bed.length % 3),
        2: order(s) === "mango" ? 8 : 4,
        3: 5,
        4: 6,
        6: order(s) === "mango" && s.rice % 2 ? 5 : 7,
      } as Record<number, number>
    )[at] ?? 0
  ];
}
function show() {
  changePanel();
  el("talk").hidden = !!s.pending || ![0, 1, 3, 7].includes(at);
  el("talk").textContent = t("Talk", "बात करें");
  const site = places[at],
    hi = Number(s.hi);
  el("guide").textContent =
    t("WASD · Drag to look", "WASD · देखने के लिए खींचें") +
    "   ✿ " +
    s.bed.length +
    "/" +
    goal(s).flowers +
    "   ◈ " +
    s.rice +
    "/" +
    goal(s).orders.length * 2 +
    "   ♧ " +
    s.water +
    "/" +
    goal(s).trees +
    (invited(s) ? "   ✦ " + t("Invited", "आमंत्रित") : "");
  el("use").hidden = !site;
  if (!site) {
    el("caption").textContent = t(
      "Walk along the avenue to meet the residents.",
      "नगरवासियों से मिलने के लिए आगे चलें।",
    );
    return;
  }
  el("caption").textContent = site[hi] + " · " + site[4 + hi];
  if (at === 0) el("caption").textContent = site[hi] + " · " + goal(s).gate[hi];
  if (at === 1)
    el("caption").textContent =
      site[hi] +
      " · " +
      t("Plant flowers", "फूल लगाएँ") +
      " · " +
      s.bed.length +
      "/" +
      goal(s).flowers;
  if (at === 4)
    el("caption").textContent =
      site[hi] +
      " · " +
      t("Water trees", "पानी दें") +
      " · " +
      s.water +
      "/" +
      goal(s).trees;
  if (at === 2 || at === 3) {
    const number = Math.floor(s.rice / 2) + 1;
    const hint =
      order(s) === "mango"
        ? t("Mango → Kalyani at the display", "आम → सजावट पर कल्याणी")
        : t("Rice → blue stall", "चावल → नीली दुकान");
    el("caption").textContent =
      site[hi] +
      " · " +
      (order(s) ? number + " · " + hint : t("All delivered", "सब पहुँच गए"));
  }
  if (at === 6 && command() === commands[5])
    el("caption").textContent = t(
      "Kalyani · Deliver mangoes",
      "कल्याणी · आम पहुँचाएँ",
    );
  if (at === 1 && s.changed.includes(1))
    el("caption").textContent = t(
      "Use red or white flowers.",
      "लाल या सफ़ेद फूल लगाएँ।",
    );
  if (at === 3 && s.changed.includes(3))
    el("caption").textContent = t(
      "Face the avenue and move east →",
      "पूर्व में जाएँ →",
    );
  if (at === 4 && s.changed.includes(4))
    el("caption").textContent = t("Water from the west ←", "पश्चिम से पानी दें ←");
  if (at === 1 && s.bed.length === goal(s).flowers && !s.program.includes(0))
    el("caption").textContent =
      t("Replay with code to plant a new design", "नई क्यारी के लिए कोड चलाएँ") +
      " · " +
      s.replay.length +
      "/" +
      goal(s).flowers;
  el("use").textContent =
    "E · " +
    (s.hi
      ? [
          "स्वागत",
          "फूल लगाएँ",
          order(s) === "mango" ? "आम उठाएँ" : "चावल उठाएँ",
          "पहुँचाएँ",
          "पानी दें",
          "आराम",
          command() === commands[5] ? "पहुँचाएँ" : "दीप जलाएँ",
          "अभिवादन",
          confirmEnd ? "पुष्टि" : "समापन",
        ]
      : [
          "Greet",
          "Plant",
          "Pick up",
          "Deliver",
          "Water",
          "Rest",
          command() === commands[5] ? "Deliver" : "Light lamp",
          "Acknowledge",
          confirmEnd ? "Confirm" : "Finish",
        ])[at];
}
function use() {
  if (!ready() || s.pending || at < 0) return;
  if (at === 5) {
    pause();
    return;
  }
  if (at === 8 && !confirmEnd && s.met && s.lamp) {
    confirmEnd = true;
    show();
    return;
  }
  if (at === 0) {
    view.play("namaste");
    el("caption").textContent = goal(s).gate[Number(s.hi)];
    return;
  }
  try {
    const action = at === 7 || at === 8 ? "" : command();
    act(s, at, action, false);
    view.play(action);
    save();
    show();
    el("caption").textContent =
      s.finished && at === 8
        ? t("Visit complete. Keep exploring!", "यात्रा पूरी हुई। घूमते रहें!")
        : at === 7
          ? t("Rama returns your greeting.", "राम ने अभिवादन स्वीकार किया।")
          : "✓ " + places[at][Number(s.hi)];
  } catch {
    show();
  }
}
function openCode() {
  if (s.pending) return;
  if (!ready()) return;
  keys.clear();
  index = 0;
  block.value = command();
  s.draft = s.drafts[at] ?? command();
  draft.value = s.draft;
  el("result").textContent = "";
  if (document.pointerLockElement) document.exitPointerLock();
  editor.showModal();
}
function execute(preview = false) {
  if (!ready()) return;
  const result = el("result");
  try {
    const lines = parse(draft.value, mode.selectedIndex === 1);
    if (mode.selectedIndex === 1 && lines.join("\n") !== draft.value) {
      draft.value = s.draft = lines.join("\n");
      save();
      stop();
      result.textContent = t(
        "Review repair and run again.",
        "सुधार जाँचें और फिर चलाएँ।",
      );
      return;
    }
    if (preview) {
      const copy = structuredClone(s);
      result.textContent =
        lines.map((c) => act(copy, at, c, true)).join(" ") +
        " · " +
        copy.bed.join(" ") +
        " · " +
        copy.water;
      return;
    }
    if (index >= lines.length) index = 0;
    const output = act(s, at, lines[index], true);
    view.play(lines[index]);
    index++;
    save();
    show();
    result.textContent = index + "/" + lines.length + " " + output;
    if (index === lines.length) {
      stop();
      index = 0;
    }
  } catch (e) {
    stop();
    result.textContent =
      t("Check instruction or location ", "निर्देश या स्थान जाँचें ") +
      (e as Error).message;
  }
}
function labels() {
  level.replaceChildren(
    ...(s.hi
      ? ["U0 · स्थिर", "U1 · पहले पूछें", "U2 · अचानक बदलाव"]
      : ["U0 · Stable", "U1 · Ask before changes", "U2 · Surprise changes"]
    ).map((l) => new Option(l)),
  );
  level.selectedIndex = s.level;
  document.documentElement.lang = s.hi ? "hi" : "en";
  el("language").textContent = t("हिन्दी", "English");
  document.querySelector("h1")!.textContent = t(
    "Explore Ayodhya",
    "अयोध्या की यात्रा",
  );
  el("summary").textContent = t(
    "Through the city gates, a garden awaits. Help its keeper plant a pattern, one instruction at a time.",
    "नगर के द्वार के आगे एक बगीचा है। एक-एक निर्देश देकर मालती के साथ फूलों का पैटर्न बनाएँ।",
  );
  start.textContent = t("Enter Ayodhya →", "नगर में प्रवेश करें →");
  el("journal").textContent = t("Journal", "डायरी");
  el("pause").textContent = t("Pause", "विराम");
  el("code").textContent = t("C · Code", "C · कोड");
  document.querySelector("#editor h2")!.textContent = t(
    "Helper instructions",
    "सहायक के निर्देश",
  );
  mode.replaceChildren(
    ...(s.hi ? ["ब्लॉक", "सरल", "सख्त"] : ["Blocks", "Forgiving", "Strict"]).map(
      (l) => new Option(l),
    ),
  );
  const actions = [
    () => execute(true),
    () => {
      stop();
      timer = window.setInterval(() => execute(), 550);
      execute();
    },
    () => {
      stop();
      execute();
    },
    stop,
    () => {
      stop();
      index = 0;
    },
    () => {
      stop();
      index = 0;
      draft.value = s.draft = "";
      save();
    },
  ];
  document.querySelector("footer")!.replaceChildren(
    ...(s.hi
      ? ["पूर्वावलोकन", "चलाएँ", "एक कदम", "विराम", "रोकें", "साफ़ करें"]
      : ["Preview", "Run", "Step", "Pause", "Stop", "Reset"]
    ).map((l, i) => {
      const b = document.createElement("button");
      b.textContent = l;
      b.onclick = actions[i];
      return b;
    }),
  );
  show();
}
function frame(dt: number) {
  if (!ready() || book.open || editor.open || conversation.open) return;
  const held = (k: string) => Number(keys.has(k));
  s.yaw += (held("arrowright") - held("arrowleft")) * dt * 2;
  s.pitch = Math.max(
    -1,
    Math.min(1, s.pitch + (held("arrowdown") - held("arrowup")) * dt),
  );
  const forward = held("w") - held("s"),
    side = held("d") - held("a"),
    speed = (dt * 3.6) / Math.max(1, Math.hypot(forward, side));
  move(
    s,
    speed * (forward * Math.sin(s.yaw) + side * Math.cos(s.yaw)),
    speed * (forward * Math.cos(s.yaw) - side * Math.sin(s.yaw)),
  );
  const next = places.findIndex((p, i) =>
    i === 4 && s.changed.includes(4)
      ? Math.abs(s.z - 21) < 1.6
      : Math.hypot(siteX(s, i) - s.x, +p[3] - s.z) < 2.54,
  );
  if (next !== at) {
    at = next;
    if (at >= 0 && !s.seen.includes(at)) s.seen.push(at);
    if (encounter(s, at)) save();
    confirmEnd = false;
    show();
  }
}
async function boot() {
  db = await new Promise<IDBDatabase>((resolve, reject) => {
    const req = indexedDB.open("yatra", 1);
    req.onupgradeneeded = () => req.result.createObjectStore("guest");
    req.onerror = () => reject(req.error);
    req.onsuccess = () => resolve(req.result);
  });
  const req = db.transaction("guest").objectStore("guest").get(slot);
  const stored = await new Promise<State>((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  if (stored?.v === 1) Object.assign(s, stored);
  if (blocked(s, s.x, s.z)) s.x = 0;
  view = world(canvas, s, frame);
  labels();
  start.disabled = false;
  level.onchange = () => {
    s.level = level.selectedIndex;
    if (s.pending) resolve(s, false);
    save();
    show();
  };
  el("accept").onclick = () => {
    if (ready()) {
      resolve(s, true);
      save();
      show();
    }
  };
  el("restore").onclick = () => {
    if (ready()) {
      resolve(s, false);
      save();
      show();
    }
  };
  start.onclick = check;
  el("language").onclick = () => {
    s.hi = !s.hi;
    labels();
    save();
  };
  el("pause").onclick = () => {
    save();
    pause();
  };
  el("use").onclick = use;
  el("journal").onclick = () => {
    if (!ready()) return;
    keys.clear();
    el("bookTitle").textContent = t("Places visited", "देखे गए स्थान");
    el("visited").textContent = s.seen
      .map((n) => places[n][Number(s.hi)])
      .join(" · ");
    el("facts").textContent = t(
      "Bala Kanda, chapters 5–6, describes Ayodhya by the Sarayu. The gathering and tasks in this game are fictional.",
      "बालकाण्ड के सर्ग ५–६ में सरयू के किनारे अयोध्या का वर्णन है। खेल की सभा और काम काल्पनिक हैं।",
    );
    gaze.replaceChildren(
      ...(s.hi
        ? ["सामान्य दृष्टि", "हल्की दृष्टि", "अप्रत्यक्ष दृष्टि"]
        : ["Natural gaze", "Gentle gaze", "Indirect gaze"]
      ).map((l) => new Option(l)),
    );
    gaze.selectedIndex = s.gaze;
    gaze.onchange = () => {
      s.gaze = gaze.selectedIndex;
      save();
    };
    book.showModal();
  };
  el("talk").onclick = () => {
    if (!ready() || s.pending) return;
    keys.clear();
    talk(at, s, ready);
  };
  el("code").onclick = openCode;
  block.replaceChildren(...commands.map((c) => new Option(c)));
  draft.oninput = () => {
    stop();
    index = 0;
    s.draft = draft.value;
    save();
  };
  el("add").onclick = () => {
    draft.value += (draft.value ? "\n" : "") + block.value;
    draft.dispatchEvent(new Event("input"));
  };
  editor.onclose = stop;
  window.onkeydown = (e) => {
    if (book.open || editor.open || conversation.open || !ready()) return;
    const k = e.key.toLowerCase();
    keys.add(k);
    if (e.repeat) return;
    if (k === "l" && canvas.requestPointerLock) {
      if (document.pointerLockElement) document.exitPointerLock();
      else
        Promise.resolve(canvas.requestPointerLock()).catch(() => {
          el("caption").textContent = t("Drag to look", "देखने के लिए खींचें");
        });
    }
    if (k === "e") use();
    if (k === "c") openCode();
    if (k === "escape") pause();
  };
  window.onkeyup = (e) => {
    keys.delete(e.key.toLowerCase());
    if (live) save();
  };
  document.querySelectorAll<HTMLButtonElement>("[data-key]").forEach((b) => {
    b.onpointerdown = (e) => {
      b.setPointerCapture(e.pointerId);
      keys.add(b.dataset.key!);
    };
    b.onlostpointercapture = () => {
      keys.delete(b.dataset.key!);
      if (live) save();
    };
  });
  let lastY = 0,
    last = 0,
    drag = 0;
  canvas.onpointerdown = (e) => {
    if (document.pointerLockElement === canvas) return;
    canvas.setPointerCapture(e.pointerId);
    last = e.clientX;
    lastY = e.clientY;
    drag = 0;
  };
  canvas.onpointermove = (e) => {
    if (ready() && document.pointerLockElement === canvas) {
      s.pitch = Math.max(-1, Math.min(1, s.pitch + e.movementY * 0.003));
      s.yaw += e.movementX * 0.003;
      return;
    }
    if (ready() && canvas.hasPointerCapture(e.pointerId)) {
      s.pitch = Math.max(
        -1,
        Math.min(1, s.pitch + (e.clientY - lastY) * 0.006),
      );
      drag += Math.abs(e.clientY - lastY);
      lastY = e.clientY;
      s.yaw += (e.clientX - last) * 0.006;
      drag += Math.abs(e.clientX - last);
      last = e.clientX;
    }
  };
  canvas.onpointerup = (e) => {
    if (document.pointerLockElement === canvas) {
      if (view.hit(canvas.clientWidth / 2, canvas.clientHeight / 2, at)) use();
    } else if (drag < 5 && view.hit(e.offsetX, e.offsetY, at)) use();
  };
  document.onpointerlockchange = () => {
    keys.clear();
    document.body.classList.toggle(
      "locked",
      document.pointerLockElement === canvas,
    );
  };
  window.onoffline = offline;
  window.onblur = () => {
    if (live) {
      save();
      pause();
    }
  };
  document.onvisibilitychange = () => {
    if (document.hidden) pause();
  };
  setInterval(() => {
    if (ready()) {
      save();
      void check();
    }
  }, 5000);
}
boot().catch((e) => {
  console.error(e);
  el("status").textContent =
    "Enable WebGL and browser storage, then reload. / WebGL और संग्रहण चालू करें।";
});
