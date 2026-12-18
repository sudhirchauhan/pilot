/** Fail before Vite overwrites the last successful build when a pack is incomplete. */
import { readFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
const json = (path) => JSON.parse(readFileSync(path, "utf8"));
const files = json("art/provenance/playtest.json");
for (const folder of ["avenue", "speech"]) {
    for (const name of readdirSync("backend/static/" + folder)) {
        const key = folder + "/" + name;
        assert(files[key], key);
    }
}
for (const [key, entry] of Object.entries(files)) {
    const b = readFileSync("backend/static/" + key);
    assert.equal(
        createHash("sha256").update(b).digest("hex"),
        entry.sha256,
        key,
    );
    assert(readFileSync("art/licenses/" + entry.register, "utf8").length > 0);
    if (!key.endsWith(".glb")) continue;
    assert.equal(b.readUInt32LE(0), 0x46546c67);
    assert.equal(b.readUInt32LE(8), b.length);
    const model = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)));
    if (key.startsWith("avenue/dawn-")) {
        assert(model.skins[0].joints.length >= 15);
        const face = model.meshes.find((m) => m.name === "Face");
        for (const name of ["Blink", "Speak", "Smile"])
            assert(face.extras.targetNames.includes(name));
        for (const name of ["idle", "greet", "offer", "walk", "talk"])
            assert(
                model.animations.find((a) => a.name === name)?.channels.length,
            );
        if (key.endsWith("malati.glb"))
            assert(model.animations.find((a) => a.name === "tend")?.channels.length);
        assert(model.images[0].bufferView !== undefined);
        continue;
    }
    for (const role of [
        "costume",
        "head",
        "eyes",
        "mouth",
        "lowerLip",
        "brows",
        "complexion",
        "brocade",
        "sleeve1",
        "sleeve-1",
        "shoulder1",
        "shoulder-1",
        "elbow1",
        "elbow-1",
        "palm1",
        "palm-1",
    ]) {
        const joint = model.nodes.find((n) => n.name === role);
        assert(joint, key + " missing " + role);
        if (/^(brocade|complexion|sleeve)/.test(role))
            assert(
                model.meshes[joint.mesh].primitives[0].attributes.TEXCOORD_0 !==
                    undefined,
                key + " missing UVs on " + role,
            );
        if (role === "head")
            assert(Math.abs(joint.translation[1] - 1.48) < 0.05);
    }
    for (const clip of ["idle", "greet", "offer"]) {
        const motion = model.animations.find((a) => a.name === clip);
        assert.equal(motion?.channels.length, 4, key + " missing " + clip);
    }
}
for (const p of Object.values(json("art/packs/avenue.json"))) {
    assert.equal(p.license, "avenue-original");
    assert.equal(p.models.length, 2);
    for (const file of p.models) assert(files["avenue/" + file], file);
}
for (const [id, lines] of Object.entries(json("game/content/dialogue.json"))) {
    for (const [i, lang] of ["en", "hi"].entries()) {
        assert.equal(
            files["speech/" + lang + "-" + id + ".mp3"].line,
            lines[i],
        );
    }
}
