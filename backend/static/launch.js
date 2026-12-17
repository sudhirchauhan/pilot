import { display } from "/static/src/controls.js";
const launch = document.querySelector("#launch");
const leave = document.querySelector("#exit");
const gate = document.querySelector("h2");
const message = document.querySelector("[role=status]");
const intro = message.textContent;
let state = "start";
let pending;
let expiry;
let heartbeat;
let deadline = 0;

function show(next, text) {
  state = next;
  message.textContent = text;
  if (next !== "playing") gate.textContent = "City gate";
  gate.hidden = next !== "playing";
  display(!gate.hidden);
  launch.hidden = next === "playing";
  leave.hidden = next === "start";
  launch.textContent = {
    start: "Start as guest", checking: "Checking…", paused: "Retry",
    ready: "Resume", playing: "Connected"
  }[next];
  launch.setAttribute("aria-disabled", String(next === "checking" || next === "playing"));
}

function stop() {
  pending?.abort();
  pending = undefined;
  clearTimeout(expiry);
  clearTimeout(heartbeat);
}

function pause() {
  if (state === "start") return;
  stop();
  show("paused", "Play is paused. Check your internet connection and try again.");
}

async function check(next) {
  const started = performance.now();
  const controller = new AbortController();
  pending = controller;
  const timeout = setTimeout(() => controller.abort(), 4000);
  try {
    const nonce = Array.from(crypto.getRandomValues(new Uint8Array(16)),
      byte => byte.toString(16).padStart(2, "0")).join("");
    const response = await fetch(launch.dataset.check + "?nonce=" + nonce, {
      cache: "no-store", redirect: "error", mode: "same-origin",
      credentials: "same-origin", signal: controller.signal
    });
    // Exit, backgrounding or a newer attempt invalidates this response.
    if (pending !== controller) return;
    const now = performance.now();
    if (response.status !== 204 || response.headers.get("X-Play-Nonce") !== nonce ||
        document.hidden || now - started >= 4000 ||
        (state === "playing" && now >= deadline)) {
      return pause();
    }
    clearTimeout(expiry);
    deadline = started + 15000;
    expiry = setTimeout(pause, deadline - now);
    if (next === "ready") {
      show("ready", "You’re connected. Choose Resume when you’re ready.");
    } else {
      if (state !== "playing") show("playing", "Welcome to the gate of Ayodhya.");
      heartbeat = setTimeout(() => check("playing"), 5000);
    }
  } catch {
    if (pending === controller) pause();
  } finally {
    clearTimeout(timeout);
    if (pending === controller) pending = undefined;
  }
}

launch.disabled = false;
launch.onclick = () => {
  if (state === "checking" || state === "playing") return;
  const next = state === "paused" ? "ready" : "playing";
  stop();
  show("checking", "Checking your connection…");
  check(next);
};
leave.onclick = () => {
  stop();
  show("start", intro);
  launch.focus();
};
window.addEventListener("offline", pause);
window.addEventListener("pagehide", pause);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pause();
});

document.querySelector("#journey").addEventListener("attempt", event => {
  if (state !== "playing" || document.hidden || performance.now() >= deadline) {
    event.preventDefault();
    pause();
  }
});
