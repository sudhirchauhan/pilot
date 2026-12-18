import visits from "../content/visits.json";
export const goal = (s: State) => visits[s.visit];
export const order = (s: State) => goal(s).orders[Math.floor(s.rice / 2)];
export const flowers = ["yellow", "red", "white"];
export const commands = [
  'print("Namaste")',
  ...flowers.map((c) => 'place_flower("' + c + '")'),
  'pick_up("rice")',
  "deliver()",
  "water_tree()",
  "light_lamp()",
  'pick_up("mango")',
];
export function fresh(visit = 0) {
  return {
    v: 1,
    visit,
    level: 0,
    offered: [] as number[],
    pending: 0,
    changed: [] as number[],
    x: 0,
    z: -7,
    yaw: 0,
    pitch: 0,
    gaze: 0,
    seen: [] as number[],
    replay: [] as string[],
    bed: [] as string[],
    rice: 0,
    water: 0,
    program: [] as number[],
    lamp: false,
    met: false,
    finished: false,
    drafts: {} as Record<string, string>,
    draft: "",
    hi: false,
  };
}
export type State = ReturnType<typeof fresh>;
export function invited(s: State) {
  const done = [
    s.bed.length === goal(s).flowers,
    s.rice === goal(s).orders.length * 2,
    s.water === goal(s).trees,
  ];
  return done.filter(Boolean).length >= 2 && s.program.some((i) => done[i]);
}
export function parse(text: string, soft = false) {
  const lines = text
    .split("\n")
    .map((t) => t.trim())
    .filter((t) => t && !t.startsWith("#"));
  if (!lines.length || lines.length > 100) throw Error("1–100");
  return lines.map((line, i) => {
    const cmd = soft
      ? (commands.find(
          (c) =>
            c
              .toLowerCase()
              .replace(/[(]/g, " ")
              .replace(/[")]/g, "")
              .replaceAll("_", " ")
              .trim() ===
            line
              .toLowerCase()
              .replace(/[(]/g, " ")
              .replace(/[")]/g, "")
              .replaceAll("_", " ")
              .trim(),
        ) ?? line)
      : line;
    if (!commands.includes(cmd) && !/^print\("[^"\\]{0,100}"\)$/.test(cmd))
      throw Error("#" + (i + 1));
    return cmd;
  });
}
// Direct actions and code use the same reducer. A rejected command has no effects.
export function act(s: State, at: number, cmd: string, code: boolean) {
  if (/^print\("[^"\\]{0,100}"\)$/.test(cmd)) return cmd.slice(7, -2);
  const i = commands.indexOf(cmd);
  let task = -1;
  // A replay starts a separate design. Keep completed work until the new bed is full.
  if (
    at === 1 &&
    i >= 1 &&
    i <= 3 &&
    code &&
    s.bed.length === goal(s).flowers &&
    !s.program.includes(0)
  ) {
    if (i === 1 && s.changed.includes(1)) throw Error("red / white");
    s.replay.push(flowers[i - 1]);
    if (s.replay.length === goal(s).flowers) {
      s.bed = s.replay;
      s.replay = [];
      s.program.push(0);
    }
    return "✓";
  }
  if (at === 1 && i >= 1 && i <= 3 && s.bed.length < goal(s).flowers) {
    if (i === 1 && s.changed.includes(1)) throw Error("red / white");
    s.bed.push(flowers[i - 1]);
    task = 0;
  } else if (
    at === 2 &&
    order(s) &&
    i === (order(s) === "rice" ? 4 : 8) &&
    s.rice % 2 === 0
  ) {
    s.rice++;
    task = 1;
  } else if (
    at === (order(s) === "mango" ? 6 : 3) &&
    i === 5 &&
    s.rice % 2 === 1
  ) {
    if (at === 3 && s.changed.includes(3) && s.x < 0.35) throw Error("→");
    s.rice++;
    task = 1;
  } else if (at === 4 && i === 6 && s.water < goal(s).trees) {
    if (s.changed.includes(4) && s.x > -0.35) throw Error("←");
    s.water++;
    task = 2;
  } else if (at === 6 && i === 7 && !s.lamp) s.lamp = true;
  else if (!code && at === 7 && invited(s)) s.met = true;
  else if (!code && at === 8 && s.met && s.lamp && invited(s))
    s.finished = true;
  else throw Error("×");
  if (code && task >= 0 && !s.program.includes(task)) s.program.push(task);
  return "✓";
}

// A single decision at an activity boundary. No timers or offline catch-up.
export function encounter(s: State, n: number) {
  if (!s.level || s.pending || s.offered.includes(n)) return false;
  if (!(
    (n === 1 && s.bed.length < goal(s).flowers) ||
    (n === 3 && s.rice === 1) ||
    (n === 4 && s.water < goal(s).trees)
  ))
    return false;
  s.offered.push(n);
  s.pending = n;
  if (s.level === 2) s.changed.push(n);
  return true;
}
export function resolve(s: State, accept: boolean) {
  const n = s.pending;
  if (!n) return;
  if (accept && !s.changed.includes(n)) {
    s.changed.push(n);
    return;
  }
  if (!accept) s.changed = s.changed.filter((id) => id !== n);
  s.pending = 0;
}
