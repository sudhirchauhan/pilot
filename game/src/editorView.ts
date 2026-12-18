import {
  type World,
  type District,
  type Block,
  city,
  remaining,
  required,
  delivered,
  target,
  receivers,
  destination,
} from "./world";
import { type Plan, type Issue, format } from "./language";
import { source, type Book, continuation } from "./drafts";
import { button as btn, escape, facts } from "./panels";
import { label, palette } from "./blocks";

export type Feedback = Issue & { detour?: boolean };
export type EditorView = {
  book: Book;
  plan?: Plan;
  failure?: Feedback;
  collapsed: boolean;
  notice: string;
};

const link = (text: string, cmd: string, value = "") =>
  btn(text, cmd, value, "quiet");
function code(blocks: Block[], highlight: number) {
  return (
    '<div class="listing">' +
    blocks
      .map((block, i) => {
        const text = escape(format(block, "Python")).replace(
          /&quot;.*?&quot;/g,
          (m) => "<em>" + m + "</em>",
        );
        return (
          '<div class="' +
          (i === highlight ? "mark" : "") +
          '"><span>' +
          (i + 1) +
          "</span><code>" +
          text +
          "</code></div>"
        );
      })
      .join("") +
    "</div>"
  );
}

function blockRow(w: World, b: Block, i: number, pc: number, running: boolean) {
  const locked = running || i < pc;
  const choices = palette(w).filter((a) => a[0] === b[0]);
  let value = escape(label(b));
  if (!locked && choices.length > 1 && choices.some((a) => a[1] === b[1])) {
    const options = choices.map(
      (a) =>
        '<option value="' +
        escape(a[1]!) +
        '" ' +
        (a[1] === b[1] ? "selected" : "") +
        ">" +
        escape(label(a)) +
        "</option>",
    );
    value =
      '<select aria-label="Block ' +
      (i + 1) +
      ' value" data-index="' +
      i +
      '">' +
      options.join("") +
      "</select>";
  }
  const mark = i === pc ? ' aria-current="step" class="current"' : "";
  return (
    (b[0] === "next" || b[0] === "back" ? "<li data-motion" : "<li") +
    mark +
    "><span>" +
    (i + 1) +
    "</span>" +
    value +
    (locked
      ? i < pc
        ? " ✓"
        : ""
      : '<button class="remove" data-cmd="remove" data-value="' +
        i +
        '" aria-label="Remove ' +
        (i + 1) +
        '">×</button>') +
    "</li>"
  );
}

export function gutter(src: string, line: number, error: boolean) {
  return src
    .split("\n")
    .map(
      (_, i) =>
        '<div class="' +
        (i + 1 === line ? (error ? "mark" : "nextLine") : "") +
        '">' +
        (i + 1) +
        "</div>",
    )
    .join("");
}
function commands(w: World, book: Book) {
  const mode = book.mode;
  const buttons = palette(w)
    .map((b, i) =>
      btn(mode === "Blocks" ? label(b) : format(b, mode), "add", String(i)),
    )
    .join("");
  const list = '<div class="actions">' + buttons + "</div>";
  if (mode === "Blocks") return "<h3>Add a block</h3>" + list;
  return (
    "<details><summary>Commands</summary><p>Choose a command to add it at the end. Use # for a note.</p>" +
    list +
    "<small>Repeat indented lines with <code>" +
    (mode === "Python" ? "for i in range(3):" : "repeat 3:") +
    "</code> and spaces. Up to 50 repeats and 100 actions.</small></details>"
  );
}

export function feedback(
  w: World,
  d: District,
  view: EditorView,
  running: boolean,
) {
  const { plan, book, failure, notice } = view;
  const saved = w.programs[d];
  if (!plan) return "<small>Checking commands…</small>";
  const issue = plan.issue ?? failure;
  const pc = saved.pc;
  const line = plan.lines[pc];
  const count = plan.iterations[pc];
  const clash =
    !plan.issue && plan.blocks.length && !continuation(saved, plan.blocks);
  const prefix =
    pc && line
      ? "Completed " + pc + " step" + (pc === 1 ? "" : "s") + ". "
      : "";
  const next = line
    ? prefix + "Next · line " + line + (count ? " · repeat " + count : "")
    : "";
  let body = "";
  if (issue) {
    body =
      '<div class="suggestion"><strong>Line ' +
      issue.line +
      " · " +
      escape(issue.message) +
      '</strong><div class="actions">' +
      (issue.fix ? btn("Use “" + issue.fix + "”", "fix", "", "primary") : "") +
      (issue.choices?.map((c) => btn(c, "direction", c)).join("") ?? "") +
      (failure?.detour ? btn("Show detour", "detour", "", "primary") : "") +
      btn("Edit line " + issue.line, "line", String(issue.line)) +
      "</div></div>";
  } else if (clash) {
    body =
      '<div class="suggestion">Some steps already ran. Edit the remaining steps or start this program from the current scene.<div class="actions">' +
      btn("Edit remaining steps", "remaining") +
      btn("Start new program", "restart") +
      "</div></div>";
  } else if (!plan.blocks.length)
    body = "<small>Choose a command or try an example.</small>";
  if (!clash && next && !plan.issue && book.mode !== "Blocks") {
    if (
      book.mode === "Python" &&
      !failure &&
      !view.collapsed &&
      !running &&
      w.settings.hints
    ) {
      body +=
        '<div class="ready"><strong>Ready to step</strong> · ' +
        escape(label(plan.blocks[pc])) +
        "</div>";
    }
    body += "<small>" + escape(next) + "</small>";
  }
  if (notice) body += "<small>" + escape(notice) + "</small>";
  if (
    book.mode === "Forgiving" &&
    plan.blocks.length &&
    !running &&
    !view.collapsed
  ) {
    body +=
      "<h3>What will run" +
      (plan.issue ? " after your change" : "") +
      "</h3>" +
      code(plan.blocks, plan.issue ? plan.lines.indexOf(plan.issue.line) : pc);
  }
  return body;
}
export function canRun(w: World, d: District, v: EditorView) {
  return !!(
    v.plan &&
    !v.plan.issue &&
    v.plan.blocks.length &&
    continuation(w.programs[d], v.plan.blocks)
  );
}
export function editorPanel(
  w: World,
  d: District,
  v: EditorView,
  running: boolean,
) {
  const { book, plan, collapsed } = v,
    mode = book.mode,
    pc = w.programs[d].pc;
  const current = plan?.blocks[pc];
  const title =
    '<div class="spread"><div><div class="kicker">Program</div><h2 tabindex="-1">' +
    escape(city.districts[d].object) +
    "</h2></div>" +
    "<div>" +
    btn(collapsed ? "Expand" : "Collapse", "collapse", "", "quiet fold") +
    (running ? "" : link("Close editor", "closeEditor")) +
    "</div></div>";
  const tabs =
    '<div class="modes" role="group" aria-label="Programming mode">' +
    ["Blocks", "Forgiving", "Python"]
      .map(
        (m) =>
          '<button data-cmd="mode" data-value="' +
          m +
          '" aria-pressed="' +
          (mode === m) +
          '" ' +
          (running ? "disabled" : "") +
          ">" +
          m +
          "</button>",
      )
      .join("") +
    "</div>";
  const actions = running
    ? btn("Stop", "stop", "", "primary") + btn("Pause", "menu", "pause")
    : btn("Run", "run", "", "primary") +
      btn("Step", "step") +
      btn("Preview", "preview");
  const footer = '<footer class="controls">' + actions + "</footer>";
  const full = !collapsed;
  let content = "";
  if (full && mode === "Blocks") {
    content =
      '<div class="spread"><h3>My blocks</h3><button role="switch" aria-checked="' +
      book.hybrid +
      '" data-cmd="hybrid" class="quiet">Show Python <i></i></button></div>' +
      '<ol class="sequence">' +
      book.blocks.map((b, i) => blockRow(w, b, i, pc, running)).join("") +
      "</ol>" +
      (book.hybrid && book.blocks.length
        ? "<h3>In Python</h3>" + code(book.blocks, pc)
        : "");
  } else if (full) {
    content =
      '<div class="spread"><label for="source">My ' +
      (mode === "Python" ? "Python" : "commands") +
      "</label>" +
      (running ? "" : link("Use example", "example")) +
      "</div>" +
      '<div class="inputBox"><div class="numbers" aria-hidden="true"></div><textarea autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false" wrap="off" aria-describedby="feedback" id="source" rows="' +
      Math.max(3, Math.min(8, source(book).split("\n").length)) +
      '" ' +
      (running ? "readonly" : "") +
      "></textarea></div>";
  } else
    content =
      "<p>" +
      escape(
        current && !plan?.issue
          ? "Next · " + label(current)
          : "Expand to edit your program.",
      ) +
      "</p>";
  const extras =
    running || !full
      ? ""
      : (mode === "Blocks"
          ? '<div class="spread">' +
            link("Use example", "example") +
            link(pc ? "Clear remaining" : "Clear", "clear") +
            "</div>"
          : "") +
        commands(w, book) +
        '<details><summary>More</summary><div class="actions">' +
        (mode === "Blocks"
          ? ""
          : btn(pc ? "Clear remaining" : "Clear draft", "clear") +
            (book.texts[mode]?.backup
              ? btn("Restore previous text", "backup")
              : "")) +
        btn("Reset activity", "menu", "reset") +
        btn("Hint", "menu", "hint") +
        "</div></details>";
  return (
    title +
    (full ? tabs : "") +
    '<p class="summary">' +
    escape(d === "market" && !w.cart ? marketOrder(w) : facts(w)) +
    "</p>" +
    content +
    '<div id="feedback" role="status" aria-live="polite"></div>' +
    '<div class="editorExtras">' +
    extras +
    "</div>" +
    footer
  );
}

function marketOrder(w: World) {
  const item =
    w.cart || w.accepted || required(w).find((o) => !delivered(w, o));
  return item
    ? item + " → " + receivers[destination(w, item)]
    : "Match each basket to its label";
}

/** Label the same object the renderer marks, including a text alternative for colour. */
export function goal(w: World, d: District) {
  let title = "",
    items: string[] = [],
    index = -1;
  if (d === "avenue") {
    title = w.pattern ? "Match the flower pattern" : "Fill every space";
    items = w.pattern ? target(w) : w.bed.map((c) => c || "Empty");
    index = w.cell;
  } else if (d === "garden") {
    title = "Water each tree once";
    items = Array.from(
      { length: w.watered.length + remaining(w).length },
      (_, i) => (w.watered.includes(i + 1) ? "Watered" : "Dry"),
    );
    index = w.tree - 1;
  } else if (d === "market") {
    title = marketOrder(w);
  } else
    title = d === "court" ? "Make a gift for the city" : "Choose a greeting";
  return (
    '<div class="kicker">' +
    city.districts[d].name +
    "</div><h3>" +
    escape(title) +
    '</h3><div class="targets">' +
    items
      .map(
        (s, i) =>
          '<span class="' +
          (i === index ? "here " : "") +
          (["yellow", "blue", "red", "white"].includes(s) ? s : "") +
          '">' +
          (i === index ? "Cart · " : "") +
          (i + 1) +
          " " +
          escape(s) +
          "</span>",
      )
      .join("") +
    "</div>"
  );
}
