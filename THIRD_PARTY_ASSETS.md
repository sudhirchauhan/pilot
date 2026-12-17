# Episode artwork

The Sun and Lotus packs use original project drawings and animation code. No external images, audio recordings, characters from screen adaptations or third-party font files are bundled. System fonts provide all text. The optional completion tone is synthesized locally. The lotus mark is drawn inline in the episode template.

## Source and rights record

The source bundle is the set of files in [the SHA-256 ledger](art/provenance/sources.json). Each path is relative to the [art directory](art/) in this repository. Both packs share the following record.

| Field | Value |
| --- | --- |
| Title and creator | Explore Ayodhya, Code Yatra project |
| Version and origin | M1, created in this checkout on 2026-12-17. No external acquisition or source URL. |
| Licence reference | [LicenseRef-Project](art/licenses/PROJECT.txt) |
| Derivatives | The [baker](art/tools/bake.ts) rasterizes layered drawings and joint poses to transparent PNG sheets, keyed by pack, role and page. No external edits. |
| Status | Original episode assets included in this pilot. No third-party attribution required. Independent review of visual quality, culture and distribution remains pending. No reviewer assigned. |

Run `npm run build` to verify the inventory and bake the sheets. After reviewing changes to original artwork, update the matching ledger hashes with `sha256sum` on the source files. Do not add external sources under this record. Record any future imported works separately with archived licence and redistribution approval.

PixiJS and the build tools are software dependencies pinned in [package-lock.json](package-lock.json). Their licences are separate from the artwork.
