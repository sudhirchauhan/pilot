import { fromBlocks, type Plan, type TextMode } from "./language";
import type { District } from "./world";

/** Cancel superseded keystrokes and give worker startup a separate deadline. */
let cancel: (() => void) | undefined;
export function cancelCompile() {
  cancel?.();
  cancel = undefined;
}
export function checkSource(
  source: string,
  place: District,
  mode: TextMode,
  done: (p: Plan) => void,
) {
  cancelCompile();
  let worker: Worker | undefined;
  let timeout: number;
  function stop() {
    clearTimeout(timeout);
    worker?.terminate();
    cancel = undefined;
  }
  function fail() {
    if (cancel !== stop) return;
    stop();
    done({
      ...fromBlocks([]),
      issue: {
        line: 1,
        message: "The check stopped. Shorten the program or try editing again.",
      },
    });
  }
  cancel = stop;
  timeout = window.setTimeout(() => {
    try {
      worker = new Worker(new URL("./compiler.worker.ts", import.meta.url), {
        type: "module",
      });
      timeout = window.setTimeout(fail, 5000);
      worker.onerror = fail;
      worker.onmessage = ({ data }) => {
        if (cancel !== stop) return;
        if (data === "ready") {
          clearTimeout(timeout);
          timeout = window.setTimeout(fail, 250);
          worker!.postMessage({ source, place, mode });
        } else {
          stop();
          done(data);
        }
      };
    } catch {
      fail();
    }
  }, 100);
}
