import { type Block, type District, type World, changed } from "./world";
import {
  type Mode,
  format,
  fromBlocks,
  sourceFor,
  MAX_BYTES,
  MAX_ACTIONS,
} from "./language";
import { source, continuation, switchMode, type Book } from "./drafts";
import { cancelCompile, checkSource } from "./compiler";
import { saveBook } from "./save";
import { example, palette } from "./blocks";
import { type Result } from "./engine";
import {
  type EditorView,
  canRun,
  feedback,
  gutter,
  editorPanel,
} from "./editorView";
import { button } from "./panels";

/** The panel owns raw drafts. Only a checked action list crosses into the simulation. */
export class Editor {
  private view: EditorView;
  private get input() {
    return this.aside.querySelector<HTMLTextAreaElement>("#source");
  }
  private get book() {
    return this.view.book;
  }
  private get saved() {
    return this.world().programs[this.place];
  }
  constructor(
    private place: District,
    private aside: HTMLElement,
    private world: () => World,
    private redraw: () => void,
    private popup: (title: string, body: string) => void,
    private onFailure: () => void,
    book: Book,
  ) {
    this.view = { book, collapsed: false, notice: "" };
    this.check();
  }
  private save() {
    void saveBook(this.world(), this.book).catch(this.onFailure);
  }
  private check() {
    cancelCompile();
    const b = this.book;
    if (b.mode === "Blocks") {
      this.view.plan = fromBlocks(b.blocks);
      return;
    }
    this.view.plan = undefined;
    checkSource(source(b), this.place, b.mode, (plan) => {
      this.view.plan = plan;
      this.update(false, document.activeElement !== this.input);
    });
  }
  private update(running: boolean, follow = false) {
    const { plan, failure } = this.view;
    const issue = plan?.issue ?? failure;
    const line = issue?.line ?? plan?.lines[this.saved.pc] ?? 0;
    const w = this.world();
    const feedbackBox = this.aside.querySelector<HTMLElement>("#feedback");
    if (!feedbackBox) return;
    feedbackBox.innerHTML = feedback(w, this.place, this.view, running);
    const input = this.input;
    if (input) {
      const numbers = this.aside.querySelector<HTMLElement>(".numbers")!;
      numbers.innerHTML = gutter(input.value, line, !!issue);
      input.setAttribute("aria-invalid", String(!!plan?.issue));
      input.rows = Math.min(8, Math.max(3, input.value.split("\n").length));
      if (follow && line)
        input.scrollTop = Math.max(
          0,
          (line - 2) * parseFloat(getComputedStyle(input).lineHeight),
        );
      numbers.scrollTop = input.scrollTop;
    }
    for (const button of this.aside.querySelectorAll<HTMLButtonElement>(
      ".controls button,.modes button",
    )) {
      if (button.closest(".controls") && !running)
        button.disabled = !canRun(w, this.place, this.view);
      else if (button.closest(".modes")) button.disabled = running || !plan;
    }
  }
  render(running: boolean) {
    const previous = this.input;
    const positions = this.aside.scrollTop;
    const expanded = Array.from(
      this.aside.querySelectorAll("details[open] summary"),
      (x) => x.textContent,
    );
    const focused = previous && document.activeElement === previous;
    this.aside.innerHTML = editorPanel(
      this.world(),
      this.place,
      this.view,
      running,
    );
    for (const item of this.aside.querySelectorAll("details")) {
      if (expanded.includes(item.querySelector("summary")?.textContent ?? ""))
        item.open = true;
    }
    this.aside.scrollTop = positions;
    const input = this.input;
    if (input) {
      input.value = source(this.book);
      input.onscroll = () => {
        const gutter = this.aside.querySelector<HTMLElement>(".numbers");
        if (gutter) gutter.scrollTop = input.scrollTop;
      };
      input.oninput = () => {
        if (running || this.book.mode === "Blocks") return;
        const text = this.book.texts[this.book.mode]!;
        if (new TextEncoder().encode(input.value).length > MAX_BYTES) {
          input.value = text.source;
          this.view.notice =
            "That edit is too long. Keep the program within 8 KiB.";
          this.update(false);
          return;
        }
        text.source = input.value;
        this.view.notice = "";
        this.view.failure = undefined;
        this.save();
        this.check();
        this.update(false);
      };
      if (focused) {
        input.focus({ preventScroll: true });
        input.setSelectionRange(previous.selectionStart, previous.selectionEnd);
        input.scrollTop = previous.scrollTop;
      }
    }
    this.update(running, !focused);
    const current = this.aside.querySelector<HTMLElement>(".listing .mark");
    if (current)
      current.parentElement!.scrollTop =
        current.offsetTop - current.parentElement!.offsetTop - 48;
    if (running || this.view.failure) {
      const row = this.aside.querySelector<HTMLElement>("li.current");
      this.aside.scrollTop = row ? Math.max(0, row.offsetTop - 140) : 0;
    }
  }
  private changed(notice = "") {
    this.view.failure = undefined;
    this.view.notice = notice;
    this.view.collapsed = false;
    this.save();
    this.check();
    this.redraw();
  }
  private focus(line: number) {
    const input = this.input;
    if (!input) return;
    const rows = input.value.split("\n");
    const start = rows.slice(0, line - 1).reduce((n, r) => n + r.length + 1, 0);
    input.focus();
    input.setSelectionRange(start, start + (rows[line - 1]?.length ?? 0));
  }
  /** Preserve indentation and trailing comments when accepting a line repair. */
  private replace(line: number, replacement: string) {
    const rows = source(this.book).split("\n");
    const old = rows[line - 1],
      prefix = old.match(/^ */)![0];
    const comment = old.includes("#") ? " " + old.slice(old.indexOf("#")) : "";
    rows[line - 1] =
      prefix + replacement.replaceAll("\n", "\n" + prefix) + comment;
    this.write(rows.join("\n"));
    this.focus(line);
  }
  private write(value: string) {
    if (this.book.mode === "Blocks") return;
    if (new TextEncoder().encode(value).length > MAX_BYTES) {
      this.view.notice = "Shorten the program to 8 KiB or less.";
      this.update(false);
      return;
    }
    this.book.texts[this.book.mode]!.source = value;
    this.changed();
  }
  private setBlocks(blocks: Block[]) {
    const b = this.book;
    if (blocks.length > MAX_ACTIONS) {
      this.view.notice = "Use at most 100 actions.";
      this.update(false);
      return;
    }
    if (b.mode === "Blocks") b.blocks = blocks;
    else {
      const previous = source(b);
      b.texts[b.mode] = {
        source: sourceFor(blocks, b.mode),
        backup: previous || b.texts[b.mode]?.backup,
      };
    }
    this.changed();
  }
  select(i: number, value: string) {
    const block = this.book.blocks[i];
    if (this.book.mode !== "Blocks" || i < this.saved.pc || !block) return;
    const candidate = palette(this.world()).find(
      (b) => b[0] === block[0] && b[1] === value,
    );
    if (!candidate) return;
    this.book.blocks[i] = candidate;
    this.changed();
    this.aside
      .querySelector<HTMLSelectElement>('select[data-index="' + i + '"]')
      ?.focus();
  }
  handle(cmd: string, value: string): boolean {
    const b = this.book,
      v = this.view,
      p = v.plan;
    const w = this.world(),
      pc = this.saved.pc;
    switch (cmd) {
      case "mode":
      case "convert":
      case "saved": {
        if (!p || b.mode === value) return true;
        if (
          !switchMode(b, p, value as Mode, cmd === "mode" ? undefined : cmd)
        ) {
          this.popup(
            "Which version?",
            "<p>Your saved text differs from these steps. Converting writes out each step. You can recover the previous text under More.</p>" +
              button("Use these steps", "convert", value) +
              button("Open saved text", "saved", value),
          );
          return true;
        }
        this.changed(
          p.issue ? "Your unfinished text is saved in its original tab." : "",
        );
        break;
      }
      case "collapse":
        v.collapsed = !v.collapsed;
        this.redraw();
        break;
      case "hybrid":
        b.hybrid = !b.hybrid;
        this.save();
        this.redraw();
        break;
      case "line":
        v.collapsed = false;
        this.redraw();
        this.focus(+value);
        break;
      case "direction":
        if (p?.issue?.choices?.includes(value))
          this.replace(p.issue.line, value);
        break;
      case "fix":
        if (p?.issue?.fix) this.replace(p.issue.line, p.issue.fix);
        break;
      case "add": {
        const action = palette(w)[+value];
        if (!action) return true;
        if (b.mode === "Blocks") this.setBlocks([...b.blocks, action]);
        else {
          const text = source(b);
          this.write(
            text +
              (text && !text.endsWith("\n") ? "\n" : "") +
              format(action, b.mode),
          );
        }
        break;
      }
      case "remove":
        if (+value >= pc)
          this.setBlocks(b.blocks.filter((_, i) => i !== +value));
        break;
      case "clear":
        this.setBlocks(this.saved.blocks.slice(0, pc));
        break;
      case "example":
        this.setBlocks([...this.saved.blocks.slice(0, pc), ...example(w)]);
        break;
      case "remaining":
        this.setBlocks([
          ...this.saved.blocks.slice(0, pc),
          ...(p?.blocks.slice(pc) ?? []),
        ]);
        break;
      case "backup":
        if (b.mode !== "Blocks") {
          const t = b.texts[b.mode]!;
          if (t.backup) {
            [t.source, t.backup] = [t.backup, t.source];
            this.changed();
          }
        }
        break;
      case "detour": {
        if (!v.failure?.detour || b.mode === "Blocks") break;
        const path: Block[] = [
          ["fork", "0"],
          ["fork", "2"],
        ];
        this.popup(
          "Take the well path",
          "<p>Replace the blocked move with these two steps.</p><pre>" +
            sourceFor(path, b.mode) +
            "</pre>" +
            button("Use detour", "useDetour"),
        );
        break;
      }
      case "useDetour":
        if (v.failure?.detour && b.mode !== "Blocks")
          this.replace(
            v.failure.line,
            sourceFor(
              [
                ["fork", "0"],
                ["fork", "2"],
              ],
              b.mode,
            ),
          );
        break;
      default:
        return false;
    }
    return true;
  }
  restart() {
    const plan = this.view.plan;
    if (!plan || plan.issue || !plan.blocks.length) return;
    return plan.blocks;
  }
  prepare() {
    const w = this.world();
    if (!canRun(w, this.place, this.view)) return;
    const draft = continuation(this.saved, this.view.plan!.blocks)!;
    this.view.failure = undefined;
    this.view.notice = "";
    return { ...w, programs: { ...w.programs, [this.place]: draft } };
  }
  failure(r: Result, pc = this.saved.pc) {
    if (this.book.mode === "Blocks") return false;
    const plan = this.view.plan!;
    const detour =
      r.reason === "blocked" &&
      changed(this.world(), "garden") &&
      this.place === "garden" &&
      this.world().tree === 1 &&
      plan.blocks[pc]?.[0] === "next" &&
      plan.lines.filter((l) => l === plan.lines[pc]).length === 1;
    this.view.failure = {
      line: plan.lines[pc],
      message: detour
        ? "The path is closed. The cart is still at tree 1. Take the well path to tree 2."
        : r.message,
      detour,
    };
    this.view.collapsed = false;
    return true;
  }
  clearFailure() {
    this.view.failure = undefined;
  }
}
