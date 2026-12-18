import { compile } from "./language";

/** A worker only translates text into data. It receives no world state. */
self.onmessage = ({ data }) =>
  self.postMessage(compile(data.source, data.place, data.mode));
self.postMessage("ready");
