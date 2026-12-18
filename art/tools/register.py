"""Record reviewed checksums after asset generation. Never run automatically during build."""
import hashlib
import json
from pathlib import Path

lines = json.loads(Path("game/content/dialogue.json").read_text())
files = {}
for folder in ("avenue", "speech"):
    for file in sorted(Path("backend/static", folder).iterdir()):
        digest = hashlib.sha256(file.read_bytes()).hexdigest()
        entry = {"sha256": digest, "register": "avenue-original.md"}
        if file.name == "dawn-jayanta.glb":
            entry["register"] = "jayanta.md"
        if file.name == "dawn-malati.glb":
            entry["register"] = "malati.md"
        if file.suffix == ".png":
            entry["register"] = "arrival.md"
        if file.suffix == ".jpg":
            entry["register"] = "surfaces.md"
            assert digest in Path("art/licenses/surfaces.md").read_text()
        if file.suffix == ".mp3":
            language, name = file.stem.split("-")
            entry.update(register="dialogue.md", line=lines[name][["en", "hi"].index(language)])
        files[folder + "/" + file.name] = entry
Path("art/provenance/playtest.json").write_text(json.dumps(files, ensure_ascii=False, indent=2) + "\n")
