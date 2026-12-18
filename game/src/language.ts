import {
  city,
  colors,
  receivers,
  type District,
  type Block,
  type Op,
} from "./world";

export type Mode = "Blocks" | "Forgiving" | "Python";
export type TextMode = Exclude<Mode, "Blocks">;
export type Issue = {
  line: number;
  message: string;
  fix?: string;
  choices?: string[];
};
export type Plan = {
  blocks: Block[];
  lines: number[];
  iterations: number[];
  issue?: Issue;
};
export const MAX_BYTES = 8192,
  MAX_ACTIONS = 100,
  MAX_LOOPS = 50;
export function fromBlocks(blocks: Block[]): Plan {
  return {
    blocks,
    lines: blocks.map((_, i) => i + 1),
    iterations: blocks.map(() => 0),
  };
}

const calls: Record<Op, string> = {
  say: "print",
  plant: "place_flower",
  replace: "replace_flower",
  next: "move_forward",
  back: "move_back",
  load: "pick_up",
  go: "go_to",
  deliver: "deliver",
  water: "water_tree",
  fork: "to_tree",
  light: "light_next_lamp",
  decorate: "add_flower",
};
const words: Record<Op, string> = {
  say: "print",
  plant: "plant",
  replace: "replace with",
  next: "move forward",
  back: "move back",
  load: "pick up",
  go: "go to",
  deliver: "deliver",
  water: "water tree",
  fork: "to tree",
  light: "light lamp",
  decorate: "add",
};

/** The argument vocabulary is stable even after a basket has been delivered. */
function values(op: Op): string[] {
  switch (op) {
    case "say":
      return city.greetings;
    case "plant":
    case "replace":
    case "decorate":
      return colors;
    case "load":
      return [...new Set([...city.deliveries.flat(), "silk", "flowers"])];
    case "go":
      return Object.keys(receivers);
    case "fork":
      return Array.from({ length: Math.max(...city.trees) + 1 }, (_, i) =>
        String(i),
      );
    default:
      return [];
  }
}
function argument(op: Op, value: string, mode: TextMode) {
  if (op === "go")
    return mode === "Python"
      ? receivers[value].toLowerCase().replaceAll(" ", "_")
      : receivers[value].toLowerCase();
  return value;
}
export function format([op, value]: Block, mode: TextMode): string {
  if (op === "fork" && value === "0")
    return mode === "Python" ? "via_well()" : "via well";
  const arg = value === undefined ? "" : argument(op, value, mode);
  if (mode === "Forgiving") return words[op] + (arg ? " " + arg : "");
  return (
    calls[op] + "(" + (arg && op !== "fork" ? JSON.stringify(arg) : arg) + ")"
  );
}
export const sourceFor = (blocks: Block[], mode: TextMode) =>
  blocks.map((b) => format(b, mode)).join("\n");

const allowed = (d: District, op: Op) => city.districts[d].actions.includes(op);
const ops = Object.keys(calls) as Op[];
type Command = { block: Block; count?: number; fix?: string };

/** Parse only an entire, known call with a single literal or no argument. */
function call(line: string, d: District): Command | string {
  const parsed = /^([a-z_]+) *\( *(?:("[^"]*"|'[^']*'|[1-9][0-9]*) *)?\)$/.exec(
    line,
  );
  if (!parsed) {
    if (/^[a-z_]+ *\([^()]*$/.test(line))
      return "Add a closing ) at the end of this command.";
    if (line.startsWith("Print(")) return "Use a small p in print().";
    return "Use a command from the list with parentheses. Put text in quotes.";
  }
  const [, name, literal] = parsed;
  if (name === "via_well" && !literal && d === "garden")
    return { block: ["fork", "0"] };
  const op = ops.find((key) => calls[key] === name);
  if (!op || !allowed(d, op))
    return "Choose a command for this object from Commands.";
  if (
    (op === "next" || op === "back") &&
    literal &&
    /^[1-9][0-9]*$/.test(literal)
  )
    return { block: [op], count: Number(literal) };
  if (!values(op).length && !literal) return { block: [op] };
  if (literal) {
    const value = values(op).find((v) =>
      op === "fork"
        ? v !== "0" && v === literal
        : (literal.startsWith('"') || literal.startsWith("'")) &&
          argument(op, v, "Python") === literal.slice(1, -1),
    );
    if (value !== undefined) return { block: [op, value] };
  }
  return (
    "Check the value. Try " +
    format(values(op).length ? [op, values(op)[0]] : [op], "Python") +
    "."
  );
}

/** Only exact authored phrases and visible, unambiguous repairs are accepted. */
function phrase(line: string, d: District): Command | string {
  const lower = line.toLowerCase().replace(/ +/g, " ");

  if (/^print\(/i.test(line)) {
    const result = call("print" + line.slice(5), d);
    if (typeof result !== "string" && !line.startsWith("print"))
      result.fix = "print" + line.slice(5);
    return result;
  }
  const motion = /^(move forward|move back) ([1-9][0-9]*)$/.exec(lower);
  if (motion && allowed(d, "next"))
    return {
      block: [motion[1] === "move forward" ? "next" : "back"],
      count: Number(motion[2]),
      fix: line === lower ? undefined : lower,
    };
  for (const op of ops) {
    if (!allowed(d, op)) continue;
    const args = values(op);
    for (const v of args.length ? args : [undefined]) {
      const block: Block = v === undefined ? [op] : [op, v];
      const expected = format(block, "Forgiving");
      const match =
        lower === expected.toLowerCase() ||
        (op === "say" && lower === expected.toLowerCase().replace(/[,!]/g, ""));
      if (match)
        return { block, fix: line === expected ? undefined : expected };
    }
  }
  return "Choose a command and value from Commands.";
}

type Row = { line: number; indent: number; text: string };
/** Expand a bounded grammar into the same steps used by the visual editor. */
export function compile(source: string, d: District, mode: TextMode): Plan {
  const plan = fromBlocks([]);
  const fail = (line: number, message: string): Plan => ({
    ...fromBlocks([]),
    issue: { line, message },
  });
  if (new TextEncoder().encode(source).length > MAX_BYTES)
    return fail(1, "Shorten the program to 8 KiB or less.");
  const rows: Row[] = [];
  for (const [i, raw] of source.split(/\r?\n/).entries()) {
    const text = raw.split("#", 1)[0].trimEnd();
    if (!text) continue;
    if (/[^\x20-\x7e]/.test(text))
      return fail(i + 1, "Use plain quotes and spaces in commands.");
    rows.push({
      line: i + 1,
      indent: text.length - text.trimStart().length,
      text: text.trimStart(),
    });
  }
  let loops = 0;
  const header =
    mode === "Python"
      ? /^for i in range\( *([1-9][0-9]*) *\) *:$/
      : /^repeat ([1-9][0-9]*) *:$/;
  for (let i = 0; i < rows.length;) {
    const row = rows[i],
      match = header.exec(row.text);
    if (row.indent)
      return fail(row.line, "Start this command at the left edge.");
    let count = 1;
    if (match) {
      count = Number(match[1]);
      loops += count;
      if (loops > MAX_LOOPS)
        return fail(row.line, "Use at most 50 loop iterations in total.");
      i++;
      if (!rows[i]?.indent)
        return fail(row.line, "Indent the commands to repeat with spaces.");
    }
    const indent = rows[i].indent;
    const start = plan.blocks.length;
    do {
      const { line, text, indent: depth } = rows[i++];
      if (depth !== indent || header.test(text))
        return fail(line, "Use one level of indentation inside a loop.");
      if (
        mode === "Forgiving" &&
        allowed(d, "next") &&
        text.toLowerCase() === "move sideways"
      ) {
        const issue = {
          line,
          message: "Which way should the cart go?",
          choices: ["move forward", "move back"],
        };
        return { ...fromBlocks([]), issue };
      }
      const command = mode === "Python" ? call(text, d) : phrase(text, d);
      if (typeof command === "string") return fail(line, command);
      const n = command.count ?? 1;
      if (start + (plan.blocks.length - start + n) * count > MAX_ACTIONS)
        return fail(
          line,
          "Use at most 100 actions, including repeats and movement steps.",
        );
      if (command.fix && !plan.issue)
        plan.issue = {
          line,
          message: "Did you mean “" + command.fix + "”?",
          fix: command.fix,
        };
      for (let step = 0; step < n; step++) {
        plan.blocks.push(command.block);
        plan.lines.push(line);
        plan.iterations.push(match ? 1 : 0);
      }
    } while (match && rows[i]?.indent);
    const end = plan.blocks.length;
    for (let iteration = 2; iteration <= count; iteration++)
      for (let j = start; j < end; j++) {
        plan.blocks.push(plan.blocks[j]);
        plan.lines.push(plan.lines[j]);
        plan.iterations.push(iteration);
      }
  }
  return plan;
}
