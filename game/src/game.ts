export const flowers = ["yellow", "red", "white"];
export const commands = [
  'print("Namaste")',
  ...flowers.map((c) => 'place_flower("' + c + '")'),
  'pick_up("rice")',
  "deliver()",
  "water_tree()",
  "light_lamp()",
];
export function fresh() {
  return {
    v: 1,
    x: 0,
    z: -7,
    yaw: 0,
    bed: [] as string[],
    rice: 0,
    water: 0,
    program: [] as number[],
    lamp: false,
    met: false,
    finished: false,
    draft: "",
    hi: false,
  };
}
export type State = ReturnType<typeof fresh>;
export function invited(s: State) {
  const done = [s.bed.length === 4, s.rice === 2, s.water === 3];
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
  if (at === 1 && i >= 1 && i <= 3 && s.bed.length < 4) {
    s.bed.push(flowers[i - 1]);
    task = 0;
  } else if (at === 2 && i === 4 && !s.rice) {
    s.rice = 1;
    task = 1;
  } else if (at === 3 && i === 5 && s.rice === 1) {
    s.rice = 2;
    task = 1;
  } else if (at === 4 && i === 6 && s.water < 3) {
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
