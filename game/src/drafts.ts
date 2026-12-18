import type { Block, Draft } from "./world";
import { type Mode, type TextMode, type Plan, sourceFor } from "./language";

type TextDraft = {
  source: string;
  signature?: string;
  custom?: boolean;
  backup?: string;
};
export type Book = {
  revision: number;
  mode: Mode;
  hybrid: boolean;
  blocks: Block[];
  texts: Partial<Record<TextMode, TextDraft>>;
};
export function newBook(blocks: Block[]): Book {
  return {
    revision: 0,
    mode: "Blocks",
    hybrid: false,
    blocks: structuredClone(blocks),
    texts: {},
  };
}
export const source = (b: Book) =>
  b.mode === "Blocks" ? "" : (b.texts[b.mode]?.source ?? "");

/** Only resume if the expanded actions before the cursor are identical. */
export function continuation(saved: Draft, blocks: Block[]): Draft | null {
  const { pc } = saved;
  if (
    pc &&
    (blocks.length <= pc ||
      JSON.stringify(saved.blocks.slice(0, pc)) !==
        JSON.stringify(blocks.slice(0, pc)))
  )
    return null;
  return { ...saved, blocks };
}

/** Preserve comments and loops on a round trip. Ask before overwriting custom text. */
export function switchMode(
  book: Book,
  plan: Plan,
  target: Mode,
  choice?: "saved" | "convert",
): boolean {
  const key = JSON.stringify(plan.blocks);
  if (book.mode !== "Blocks") {
    const text = book.texts[book.mode]!;
    text.signature = plan.issue ? undefined : key;
    text.custom =
      !!plan.issue || text.source !== sourceFor(plan.blocks, book.mode);
  }
  if (!plan.issue && choice !== "saved") {
    if (target === "Blocks") book.blocks = plan.blocks;
    else {
      const prior = book.texts[target];
      if (!prior || prior.signature !== key) {
        const custom = prior?.source && prior.custom;
        if (custom && !choice) return false;
        book.texts[target] = {
          source: sourceFor(plan.blocks, target),
          signature: key,
          backup: custom ? prior.source : prior?.backup,
        };
      }
    }
  }
  if (target !== "Blocks") book.texts[target] ??= { source: "" };
  book.mode = target;
  return true;
}
