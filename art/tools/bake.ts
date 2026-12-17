import { Resvg } from "@resvg/resvg-js";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import sun from "../packs/sun.json";
import lotus from "../packs/lotus.json";
import profile from "../profiles/art_profile.json";
import clips from "../contracts/clips.json";
import records from "../provenance/sources.json";
import { many, group, svg, scenery, type Pack } from "./city";
import { sprite, type Role } from "./rig";

export function validatePack(pack: Pack) {
  assert.equal(pack.profile, profile.id);
  assert.deepEqual(pack.anchor, profile.anchor);
  for (const role of Object.keys(sun.roles) as (keyof Pack["roles"])[]) {
    const [coat, trim, hair] = pack.roles[role];
    assert(
      [coat, trim, pack.stone, pack.wood, pack.cloth, pack.trim].every((c) =>
        /^#[0-9a-f]{6}$/i.test(c),
      ),
    );
    assert(["turban", "braid", "crown"].includes(hair));
  }
}
export function bake() {
  for (const path of [
    "tools/city.ts",
    "tools/rig.ts",
    "packs/sun.json",
    "packs/lotus.json",
    "profiles/art_profile.json",
    "contracts/clips.json",
  ]) {
    const record = records.find((r) => r.path === path);
    assert(
      record?.rights === "original" &&
        record.license === "LicenseRef-Project" &&
        record.bundle,
    );
    assert.equal(
      createHash("sha256")
        .update(readFileSync("art/" + path))
        .digest("hex"),
      record.hash,
      path,
    );
  }
  for (const pack of [sun, lotus]) {
    validatePack(pack);
    const root = "backend/static/dist/art/" + pack.id + "/";
    mkdirSync(root, { recursive: true });
    function render(id: string, source: string, sheet = false) {
      const png = new Resvg(source).render();
      assert(png.width <= 2048 && png.height <= 2048);
      if (sheet) {
        // Check actual pixels as valid SVG can still draw outside the page.
        const pixels = png.pixels;
        const [width, height] = profile.frame;
        for (let y = 0; y < png.height; y += height) {
          for (let x = 0; x < png.width; x += width) {
            let visible = 0;
            for (let j = y; j < y + height; j++) {
              for (let i = x; i < x + width; i++) {
                if (pixels[(j * png.width + i) * 4 + 3] > 100) visible++;
              }
            }
            assert(visible > 50, `Empty sprite in ${id} at ${x}, ${y}`);
          }
        }
      }
      writeFileSync(root + id + ".png", png.asPng());
    }
    for (const scene of [
      "cover",
      "gate",
      "avenue",
      "market",
      "court",
      "garden",
      "home",
    ])
      render(scene, scenery(scene, pack));
    const [width, height] = profile.frame;
    for (const role of Object.keys(clips) as Role[]) {
      const rows = clips[role].map((clip, j) =>
        many(profile.frames, (i) => {
          const body = sprite(role, clip, i / profile.frames, pack);
          assert(body, role + "/" + clip);
          return group(
            (i + profile.anchor[0]) * width,
            ((j % 10) + profile.anchor[1]) * height,
            1,
            body,
          );
        }),
      );
      // Split long sheets at ten rows to stay within the 2048px atlas limit.
      for (let i = 0; i < rows.length; i += 10)
        render(
          role + i / 10,
          svg(
            width * profile.frames,
            height * Math.min(10, rows.length - i),
            rows.slice(i, i + 10).join(""),
          ),
          true,
        );
    }
  }
}
