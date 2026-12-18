import phrases from "../content/dialogue.json";
import places from "../content/places.json";
import { State, invited, goal, order } from "./game";
const get = (id: string) => document.getElementById(id) as HTMLInputElement;
export const conversation =
  document.querySelector<HTMLDialogElement>("#conversation")!;
const consent = get("consent"),
  question = get("question"),
  record = get("record"),
  send = get("send"),
  reply = get("reply");
const audio = new Audio();
function quiet() {
  audio.pause();
  audio.currentTime = 0;
  window.speechSynthesis?.cancel();
}
export function speaking() {
  return !audio.paused || !!window.speechSynthesis?.speaking;
}
let recorder: MediaRecorder | undefined,
  abort: AbortController | undefined,
  generation = 0,
  limit = 0;
function release() {
  clearTimeout(limit);
  if (recorder?.state === "recording") recorder.stop();
  recorder?.stream.getTracks().forEach((track) => track.stop());
  recorder = undefined;
}
function cancel() {
  generation++;
  abort?.abort();
  release();
  quiet();
  question.value = "";
  consent.checked = false;
}
export function closeTurn() {
  cancel();
  conversation.close();
}
conversation.onclose = cancel;

export function talk(at: number, s: State, ready: () => boolean) {
  const t = (a: string, b: string) => (s.hi ? b : a);
  const actor = places[at];
  const locale = t("en", "hi");
  const completed = [
    s.bed.length === goal(s).flowers,
    s.rice === 2 * goal(s).orders.length,
    s.water === goal(s).trees,
  ].filter(Boolean).length;
  const topics = {
    welcome: "welcome",
    help:
      at === 0
        ? "guard"
        : at === 1
          ? s.bed.length === goal(s).flowers
            ? "bloom"
            : s.changed.includes(1)
              ? "shortage"
              : "plant"
          : at === 3
            ? order(s) === "mango"
              ? "mango"
              : s.rice % 2
                ? "carried"
                : s.rice
                  ? "received"
                  : "market"
            : invited(s)
              ? "invited"
              : "participate",
    progress: invited(s)
      ? "ready"
      : (["progress", "one", "code", "code"] as const)[completed],
    fallback: "fallback",
  } as const;
  let phrase: keyof typeof phrases = topics.help;
  const volume = get("volume");
  const status = get("voiceStatus");
  volume.value = localStorage.getItem("voiceVolume") ?? "85";
  audio.volume = Number(volume.value) / 100;
  volume.oninput = () => {
    audio.volume = Number(volume.value) / 100;
    localStorage.setItem("voiceVolume", volume.value);
  };
  function select(intent: keyof typeof topics) {
    quiet();
    phrase = topics[intent];
    reply.textContent = phrases[phrase][Number(s.hi)];
    status.textContent = t(
      "Synthetic voice · audio stays on this device",
      "कृत्रिम आवाज़ · ऑडियो इसी उपकरण पर चलता है",
    );
  }
  get("speaker").dataset.pack =
    new URLSearchParams(location.search).get("pack") === "lotus"
      ? "lotus"
      : "dawn";
  get("speaker").dataset.portrait = ["jayanta", "malati"][at] ?? "";
  get("speaker").textContent = String(actor[Number(s.hi)]);
  select("help");
  get("hello").textContent = t("Hello", "नमस्ते");
  get("help").textContent = t("How can I help?", "कैसे मदद करूँ?");
  get("progress").textContent = t("My progress", "मेरी प्रगति");
  get("hello").onclick = () => select("welcome");
  get("help").onclick = () => select("help");
  get("progress").onclick = () => select("progress");
  get("silence").textContent = t("Stop", "रोकें");
  get("silence").onclick = quiet;
  const listen = get("listen");
  listen.textContent = t("Read aloud", "सुनें");
  listen.onclick = () => {
    quiet();
    audio.src = "/static/speech/" + locale + "-" + phrase + ".mp3";
    audio.play().catch((e) => {
      if (e.name !== "AbortError")
        status.textContent = t("Audio unavailable.", "आवाज़ उपलब्ध नहीं है।");
    });
  };
  get("remote").hidden = conversation.dataset.enabled !== "yes";
  get("notice").textContent = t(
    "With adult permission, send my message or up to 8 seconds of audio to OpenAI. Leave out personal details. Review the transcript before Send.",
    "वयस्क की अनुमति से मेरा संदेश या ८ सेकंड तक की आवाज़ OpenAI को भेजें। निजी जानकारी न दें। भेजने से पहले लिखे शब्द जाँचें।",
  );
  send.textContent = t("Send", "भेजें");
  record.hidden =
    !window.MediaRecorder?.isTypeSupported("audio/webm") ||
    !navigator.mediaDevices;
  const reset = () => {
    record.textContent = t("Record", "रिकॉर्ड करें");
    record.disabled = send.disabled = question.disabled = !consent.checked;
  };
  consent.onchange = () => {
    if (!consent.checked) cancel();
    reset();
  };
  reset();
  async function submit(clip?: Blob) {
    if (!consent.checked || !ready() || !conversation.open) return;
    const id = ++generation;
    const data = new FormData();
    data.set("scene", String(actor[0]));
    data.set("locale", locale);
    data.set("milestone", topics.progress);
    data.set("activity", topics.help);
    if (clip) data.set("clip", clip, "turn.webm");
    else if (question.value.trim()) data.set("text", question.value);
    else return;
    abort = new AbortController();
    record.disabled = send.disabled = true;
    quiet();
    status.textContent = t("Processing…", "कृपया प्रतीक्षा करें…");
    const controller = abort;
    const timeout = setTimeout(() => controller.abort(), 8000);
    try {
      const response = await fetch("/turn/", {
        method: "POST",
        body: data,
        signal: controller.signal,
        headers: {
          "X-Voice-Consent": "yes",
          "X-CSRFToken": document.querySelector<HTMLInputElement>(
            "[name=csrfmiddlewaretoken]",
          )!.value,
        },
      });
      if (!response.ok) throw Error();
      const result = await response.json();
      if (id !== generation || !conversation.open || !ready()) return;
      if (clip && typeof result.draft === "string") {
        question.value = result.draft;
        status.textContent = t(
          "Check the words before sending.",
          "भेजने से पहले जाँचें।",
        );
      } else {
        select(
          typeof result.intent === "string" &&
            Object.hasOwn(topics, result.intent)
            ? (result.intent as keyof typeof topics)
            : "fallback",
        );
      }
    } catch {
      if (id === generation) {
        select("help");
        status.textContent = t("Using local dialogue.", "स्थानीय संवाद उपलब्ध हैं।");
      }
    } finally {
      clearTimeout(timeout);
      if (id === generation) reset();
    }
  }
  send.onclick = () => void submit();
  record.onclick = async () => {
    if (recorder) {
      release();
      return;
    }
    quiet();
    const id = ++generation;
    record.disabled = send.disabled = true;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (id !== generation || !conversation.open || !ready()) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      try {
        recorder = new MediaRecorder(stream, { mimeType: "audio/webm" });
      } catch (e) {
        stream.getTracks().forEach((t) => t.stop());
        throw e;
      }
      const chunks: Blob[] = [];
      recorder.ondataavailable = (e) => chunks.push(e.data);
      recorder.onstop = () => {
        if (id === generation && conversation.open) {
          release();
          void submit(new Blob(chunks, { type: "audio/webm" }));
        }
      };
      stream.getAudioTracks().forEach(
        (track) =>
          (track.onended = () => {
            if (id === generation) {
              cancel();
              reset();
            }
          }),
      );
      recorder.start();
      record.textContent = t("● Stop and transcribe", "● रोकें और लिखें");
      record.disabled = false;
      limit = window.setTimeout(release, 8000);
    } catch {
      if (id === generation) {
        release();
        reset();
        select("help");
        status.textContent = t(
          "Microphone unavailable. Type or use the topics.",
          "माइक उपलब्ध नहीं है। लिखें या विषय चुनें।",
        );
      }
    }
  };
  conversation.showModal();
}
