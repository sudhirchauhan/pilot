"""Load the licensed body and anatomical landmarks, converted to metres."""

from pathlib import Path
import sys
import numpy as np

src = Path(__file__).resolve().parent
points = []
groups = {}
for line in (src / "base.obj").read_text().splitlines():
    if line.startswith("v "):
        points.append(list(map(float, line.split()[1:])))
    if line.startswith("g "):
        faces = groups.setdefault(line.split()[1], [])
    if line.startswith("f "):
        faces.append(tuple(int(k.split("/")[0]) - 1 for k in line.split()[1:]))
p = np.array(points)

malati = "--" in sys.argv and sys.argv[-1] == "malati"
if malati:
    src = src.parent / "malati"
    targets = ["caucasian-female-young.target", "asian-female-young.target"]
else:
    targets = ["male.target", "male2.target"]
for f, w in zip(targets, [0.65, 0.35]):
    rows = np.loadtxt(src / f)
    p[rows[:, 0].astype(int)] += w * rows[:, 1:]
body = groups["body"]
n = max(max(f) for f in body) + 1
p[:, 1] -= p[:n, 1].min()
p *= 1.77 / p[:n, 1].max()


def joint(name):
    return p[np.unique(np.array(groups["joint-" + name]))].mean(axis=0)
