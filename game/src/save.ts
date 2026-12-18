import type { Book } from "./drafts";
import { createWorld, city, type World, colors, type Block } from "./world";

let database: IDBDatabase;
let pending: IDBTransaction | undefined;
export function interrupt() {
  try {
    pending?.abort();
  } catch {
    /* An already committed transaction will be read on resume. */
  }
}

/** Import only allowlisted M0 fields. Never read free text from a guest save into HTML. */
function migrate() {
  const w = createWorld(crypto.getRandomValues(new Uint32Array(1))[0]);
  w.settings.reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const legacy = localStorage.getItem("ayodhya.gate.v1");
  if (!legacy) return w;
  const data = JSON.parse(legacy);
  const valid = (v: unknown) =>
    typeof v === "string" && colors.slice(0, 3).includes(v.toLowerCase());
  if (!Array.isArray(data.bed) || data.bed.length > 3 || !data.bed.every(valid))
    return w;
  w.entered = !!data.open;
  w.place = data.avenue && w.entered ? "avenue" : "gate";
  if (data.banner) w.discoveries.push("gate");
  if (data.greeted) w.greeting = city.greetings[0];
  w.variant.avenue = 1;
  w.bed = Array.from({ length: 3 }, (_, i) => data.bed[i]?.toLowerCase() || "");
  w.cell = Math.min(2, data.bed.length);
  if (data.bed.length === 3) w.completed.push("avenue");
  if (
    Array.isArray(data.plan) &&
    data.plan.length === 3 &&
    data.plan.every(valid)
  ) {
    const blocks: Block[] = [];
    for (const c of data.plan.slice(data.bed.length)) {
      if (blocks.length) blocks.push(["next"]);
      blocks.push(["plant", c.toLowerCase()]);
    }
    w.programs.avenue.blocks = blocks;
  }
  if (["offered", "changed", "declined"].includes(data.choice)) {
    w.planned = true;
    w.settings.level = 1;
    w.practice.history.push("UC-FLOWER-0");
    if (data.choice !== "declined")
      w.practice.change = {
        activity: "avenue",
        order: "",
        status: data.choice === "changed" ? "active" : "offer",
      };
  }
  return w;
}
export async function load() {
  if (!database)
    database = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open("ayodhya", 1);
      request.onupgradeneeded = () =>
        request.result.createObjectStore("checkpoint");
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  const value = await new Promise<World | undefined>((resolve, reject) => {
    const read = database
      .transaction("checkpoint")
      .objectStore("checkpoint")
      .get("guest");
    read.onsuccess = () => resolve(read.result);
    read.onerror = () => reject(read.error);
  });
  if (value && value.version !== city.version)
    throw Error("Unsupported checkpoint");
  if (value) return value;
  const w = migrate();
  await commit(w, () => true);
  return w;
}

/** Check the action ID inside the write transaction to reject stale tabs. */
export function commit(
  w: World,
  live: () => boolean,
  editor?: { revision: number; reset: boolean },
) {
  return new Promise<void>((resolve, reject) => {
    const tx = database.transaction("checkpoint", "readwrite");
    pending = tx;
    const store = tx.objectStore("checkpoint");
    const read = store.get("guest");
    read.onsuccess = () => {
      if (!live() || (read.result?.revision ?? -1) !== w.revision - 1) {
        tx.abort();
        return;
      }
      if (editor) {
        const key = "editor:" + w.place;
        const stored = store.get(key);
        stored.onsuccess = () => {
          if ((stored.result?.revision ?? 0) !== editor.revision || !live()) {
            tx.abort();
            return;
          }
          if (editor.reset) store.delete(key);
          store.put(w, "guest");
        };
      } else store.put(w, "guest");
    };
    tx.oncomplete = () => {
      pending = undefined;
      resolve();
    };
    tx.onabort = () => {
      pending = undefined;
      reject(tx.error);
    };
  });
}

/** M1 saves have no editor keys. Reading them needs no schema upgrade. */
export function loadBooks() {
  return new Promise<Record<string, Book>>((resolve, reject) => {
    const tx = database.transaction("checkpoint");
    const all: Record<string, Book> = {};
    const cursor = tx.objectStore("checkpoint").openCursor();
    cursor.onsuccess = () => {
      const item = cursor.result;
      if (!item) return;
      if (typeof item.key === "string" && item.key.startsWith("editor:"))
        all[item.key.slice(7)] = item.value;
      item.continue();
    };
    tx.oncomplete = () => resolve(all);
    tx.onabort = () => reject(tx.error);
  });
}

/** Draft writes can finish offline. They never authorize or replay game actions. */
export function saveBook(w: World, book: Book) {
  const snapshot = structuredClone(book);
  const key = "editor:" + w.place;
  book.revision++;
  return new Promise<void>((resolve, reject) => {
    const tx = database.transaction("checkpoint", "readwrite");
    const store = tx.objectStore("checkpoint");
    const guest = store.get("guest"),
      prior = store.get(key);
    prior.onsuccess = () => {
      if (
        guest.result?.revision !== w.revision ||
        (prior.result?.revision ?? 0) !== snapshot.revision
      ) {
        tx.abort();
        return;
      }
      snapshot.revision++;
      store.put(snapshot, key);
    };
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error);
  });
}
