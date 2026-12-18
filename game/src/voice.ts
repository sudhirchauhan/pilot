import places from "../content/places.json";
import { State, invited, goal } from "./game";
const get = (id: string) => document.getElementById(id) as HTMLInputElement;
export const conversation =
  document.querySelector<HTMLDialogElement>("#conversation")!;
const consent = get("consent"),
  question = get("question"),
  record = get("record"),
  send = get("send"),
  reply = get("reply");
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
  window.speechSynthesis?.cancel();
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
  const hint =
    at === 0
      ? goal(s).gate[Number(s.hi)]
      : at === 1
        ? t("Plant flowers", "फूल लगाएँ") +
          " · " +
          s.bed.length +
          "/" +
          goal(s).flowers
        : String(actor[4 + Number(s.hi)]);
  const progress =
    t("Flowers", "फूल") +
    " " +
    s.bed.length +
    "/" +
    goal(s).flowers +
    " · " +
    t("Delivery", "वितरण") +
    " " +
    s.rice +
    "/" +
    goal(s).orders.length * 2 +
    " · " +
    t("Trees", "पेड़") +
    " " +
    s.water +
    "/" +
    goal(s).trees;
  const lines = {
    welcome: t("Welcome to Ayodhya!", "अयोध्या में स्वागत है!"),
    help:
      at === 7 && invited(s)
        ? t("You are invited.", "आप आमंत्रित हैं।")
        : at === 1 && s.changed.includes(1)
          ? t("Choose red or white.", "लाल या सफ़ेद चुनें।")
          : at === 3 && s.rice >= 2
            ? t("Rice delivered.", "चावल मिल गए।")
            : hint,
    progress,
    fallback:
      t("I can help with this visit. ", "मैं इस यात्रा में मदद कर सकता हूँ। ") +
      progress,
  };
  get("speaker").textContent = String(actor[Number(s.hi)]);
  reply.textContent = lines.help;
  const listen = get("listen");
  listen.textContent = t("Read aloud", "सुनें");
  listen.hidden = !window.speechSynthesis;
  listen.onclick = () => {
    const voice = speechSynthesis
      .getVoices()
      .find((v) => v.localService && v.lang.startsWith(locale));
    if (!voice) {
      reply.textContent =
        t("No local voice. ", "स्थानीय आवाज़ उपलब्ध नहीं है। ") + lines.help;
      return;
    }
    speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(reply.textContent!);
    utterance.voice = voice;
    utterance.lang = voice.lang;
    speechSynthesis.speak(utterance);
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
    if (clip) data.set("clip", clip, "turn.webm");
    else if (question.value.trim()) data.set("text", question.value);
    else return;
    abort = new AbortController();
    record.disabled = send.disabled = true;
    reply.textContent = t("Listening…", "सुन रहे हैं…");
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
        reply.textContent = t(
          "Check the words before sending.",
          "भेजने से पहले जाँचें।",
        );
      } else
        reply.textContent = Object.hasOwn(lines, result.intent)
          ? lines[result.intent as keyof typeof lines]
          : lines.fallback;
    } catch {
      if (id === generation) reply.textContent = lines.fallback;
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
      recorder.start();
      record.textContent = t("● Stop and transcribe", "● रोकें और लिखें");
      record.disabled = false;
      limit = window.setTimeout(release, 8000);
    } catch {
      if (id === generation) {
        release();
        reset();
        reply.textContent = lines.help;
      }
    }
  };
  conversation.showModal();
}
