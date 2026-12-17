export function connect(display: (active: boolean) => void) {
  const launch = document.querySelector<HTMLButtonElement>("#launch")!;
  const leave = document.querySelector<HTMLButtonElement>("#exit")!;

  const message = document.querySelector<HTMLElement>("[role=status]")!;
  const intro = message.textContent;
  let state = "start";
  let pending: AbortController | undefined;
  let expiry: number;
  let heartbeat: number;
  let deadline = 0;

  function show(next: string, text: string) {
    state = next;
    message.textContent = text;
    display(next === "playing");
    launch.hidden = next === "playing";
    leave.hidden = next === "start";
    launch.textContent = (
      {
        start: "Start as guest",
        checking: "Checking…",
        paused: "Retry",
        ready: "Resume",
        playing: "Connected",
      } as Record<string, string>
    )[next];
    launch.setAttribute(
      "aria-disabled",
      String(next === "checking" || next === "playing"),
    );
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
    show(
      "paused",
      "Play is paused. Check your internet connection and try again.",
    );
  }

  async function check(next: string) {
    const started = performance.now();
    const controller = new AbortController();
    pending = controller;
    const timeout = setTimeout(() => controller.abort(), 4000);
    try {
      const nonce = Array.from(
        crypto.getRandomValues(new Uint8Array(16)),
        (byte) => byte.toString(16).padStart(2, "0"),
      ).join("");
      const response = await fetch(launch.dataset.check + "?nonce=" + nonce, {
        cache: "no-store",
        redirect: "error",
        mode: "same-origin",
        credentials: "same-origin",
        signal: controller.signal,
      });
      // Exit, backgrounding or a newer attempt invalidates this response.
      if (pending !== controller) return;
      const now = performance.now();
      if (
        response.status !== 204 ||
        response.headers.get("X-Play-Nonce") !== nonce ||
        document.hidden ||
        now - started >= 4000 ||
        (state === "playing" && now >= deadline)
      ) {
        return pause();
      }
      clearTimeout(expiry);
      deadline = started + 15000;
      expiry = window.setTimeout(pause, deadline - now);
      if (next === "ready") {
        show("ready", "You’re connected. Choose Resume when you’re ready.");
      } else {
        if (state !== "playing") show("playing", "");
        heartbeat = window.setTimeout(() => check("playing"), 5000);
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
    show("start", intro || "");
    launch.focus();
  };
  window.addEventListener("offline", pause);
  window.addEventListener("pagehide", pause);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) pause();
  });

  return {
    live() {
      if (state !== "playing") return false;
      if (document.hidden || performance.now() >= deadline) {
        pause();
        return false;
      }
      return true;
    },
    exit: () => leave.click(),
    saveFailed() {
      pause();
      message.textContent =
        "Could not save. Close other game tabs or free browser storage, then retry.";
    },
  };
}
