import { Mesh } from "@babylonjs/core/Meshes/mesh";
import { VertexData } from "@babylonjs/core/Meshes/mesh.vertexData";
import { Color3 } from "@babylonjs/core/Maths/math.color";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import packs from "../../art/packs/avenue.json";
export type Palette = typeof packs.dawn;
export function palette(name: string | null) {
  const p = name === "lotus" ? packs.lotus : packs.dawn;
  if (
    p.license !== "avenue-original" ||
    ![3, 4].includes(p.wraps) ||
    ![8, 16].includes(p.lampSides) ||
    [p.guard, p.gardener, p.trim, p.sash, p.sleeve, p.skin].some(
      (v) => !/^#[a-f0-9]{6}$/i.test(v),
    )
  )
    throw Error("Invalid avenue manifest");
  return p;
}
type Ring = [number, number, number?, number?, number?];
/** Batch all surfaces on one rigid joint in a single vertex-coloured mesh.
 * Each profile row supplies elevation, radii, and optional centre offsets. */
export class Sculpt {
  private points: number[] = [];
  private colors: number[] = [];
  private faces: number[] = [];
  profile(
    x: number,
    y: number,
    z: number,
    color: string,
    rows: Ring[],
    sides = 16,
    fold = 0,
    tilt = 0,
  ) {
    const first = this.points.length / 3,
      c = Color3.FromHexString(color);
    for (const [j, [h, w, d = w, dx = 0, dz = 0]] of rows.entries()) {
      for (let k = 0; k < sides; k++) {
        const a = (2 * Math.PI * (k + 0.5)) / sides,
          f = 1 + fold * Math.cos(8 * a);
        const u = dx + w * f * Math.cos(a);
        this.points.push(
          x + u * Math.cos(tilt) - h * Math.sin(tilt),
          y + h * Math.cos(tilt) + u * Math.sin(tilt),
          z + dz + d * f * Math.sin(a),
        );
        const shade = 1 + fold * 2 * Math.cos(8 * a);
        this.colors.push(c.r * shade, c.g * shade, c.b * shade, 1);
        if (j) {
          const i = first + (j - 1) * sides + k,
            b = first + (j - 1) * sides + ((k + 1) % sides);
          this.faces.push(i, b, i + sides, b, b + sides, i + sides);
        }
      }
    }
  }
  oval(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: string,
    tilt = 0,
    n = 12,
  ) {
    const rows: Ring[] = [];
    for (let i = 0; i <= n / 2; i++) {
      const a = Math.PI * ((2 * i) / n - 0.5);
      rows.push([h * Math.sin(a), w * Math.cos(a), d * Math.cos(a)]);
    }
    this.profile(x, y, z, c, rows, n, 0, tilt);
  }
  build(
    name: string,
    parent: TransformNode,
    mat: StandardMaterial,
    x = 0,
    y = 0,
    z = 0,
  ) {
    const mesh = new Mesh(name, parent.getScene()),
      data = new VertexData();
    data.positions = this.points;
    data.indices = this.faces;
    data.colors = this.colors;
    data.normals = [];
    VertexData.ComputeNormals(this.points, this.faces, data.normals);
    data.applyToMesh(mesh);
    mesh.parent = parent;
    mesh.material = mat;
    mesh.position.set(x, y, z);
    return mesh;
  }
}
