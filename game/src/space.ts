import { goal, State } from "./game";
import places from "../content/places.json";

export function siteX(s: State, i: number) {
  return i === 3 && s.changed.includes(3) ? 1.7 : +places[i][2];
}
export function flowerX(s: State, i: number) {
  return -2.4 + (i * 1.6) / (goal(s).flowers - 1);
}
export function treeZ(s: State, i: number) {
  return 20 + (2 * i) / (goal(s).trees - 1);
}

/** Body clearance is included in the bounds. Slide along the unblocked axis. */
export function blocked(s: State, x: number, z: number) {
  if (z < -9 || z > 41 || Math.abs(x) > 2.55) return true;
  if (Math.abs(z) < 2.28 && Math.abs(x) > 1.92) return true;
  if (z > 5.26 && z < 6.54 && x < -0.44) return true;
  if (s.changed.includes(4) && z > 20 && z < 20.8 && x > 0.07 && x < 1.7)
    return true;
  if (z > 19.6 && z < 22.4 && x > 2.06) return true;
  if (Math.abs(z - 16) < 1.28 && x * Math.sign(siteX(s, 3)) > 1.44) return true;
  for (const i of [0, 1, 2, 3, 5, 6, 7, 8]) {
    const dx = Math.abs(x - siteX(s, i)),
      dz = Math.abs(z - Number(places[i][3]));
    if (
      [5, 6, 8].includes(i) ? dx < 0.74 && dz < 0.74 : Math.hypot(dx, dz) < 0.61
    )
      return true;
  }
  return false;
}
export function move(s: State, dx: number, dz: number) {
  const steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.1));
  for (let i = 0; i < steps; i++) {
    if (!blocked(s, s.x + dx / steps, s.z)) s.x += dx / steps;
    if (!blocked(s, s.x, s.z + dz / steps)) s.z += dz / steps;
  }
}

/** A committed action supplies the destination in world coordinates, independent of the camera. */
export function contact(
  s: State,
  cmd: string,
): [number, number, number] | null {
  if (cmd.startsWith("place_flower("))
    return [flowerX(s, (s.replay.length || s.bed.length) - 1), 0.69, 5.9];
  if (cmd === "water_tree()") return [2.5, 0.24, treeZ(s, s.water - 1)];
  if (cmd.startsWith("pick_up(")) return [1.7, 0.76, 12];
  if (cmd === "deliver()")
    return goal(s).orders[s.rice / 2 - 1] === "mango"
      ? [1.95, 1, 30]
      : [Math.sign(siteX(s, 3)) * 2.26, 0.74, 16];
  if (cmd === "light_lamp()") return [1.7, 1.1, 30];
  return null;
}
