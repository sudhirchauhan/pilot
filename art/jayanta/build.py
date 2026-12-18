"""Build Dawn Jayanta or pass -- malati for the gardener. Run with Blender 4.3 from repository root."""

from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).parent))
from anatomy import src, p, body, joint, np, malati
import bpy
from math import sin, cos, pi, exp
from mathutils import Vector, Quaternion

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
out = src.parents[1] / "backend/static/avenue"


def xyz(v):
    x, h, d = v
    return Vector((x, -d, h))


def material(name, c, texture=None, metal=0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bs = m.node_tree.nodes["Principled BSDF"]
    bs.inputs["Base Color"].default_value = (*c, 1)
    bs.inputs["Roughness"].default_value = 0.32 if metal else 0.69
    bs.inputs["Metallic"].default_value = metal
    if texture:
        t = m.node_tree.nodes.new("ShaderNodeTexImage")
        t.image = bpy.data.images.load(str(texture), check_existing=True)
        m.node_tree.links.new(t.outputs[0], bs.inputs["Base Color"])
    return m


face = material("Complexion", (1, 1, 1), src / "face.png")
skin = material("Warm umber", (0.45, 0.165, 0.078))
hair = material("Indigo black", (0.026, 0.012, 0.009))
teal = material("Peacock", (0.012, 0.116, 0.128))
edge = material("Dark silk", (0.006, 0.04, 0.049))
gold = material("Antique gold", (0.94, 0.51, 0.112), metal=0.53)
red = material("Madder", (0.48, 0.026, 0.015))
saffron = material("Saffron", (0.89, 0.162, 0.016))
orange = material("Burnt orange", (0.64, 0.077, 0.009))
ivory = material("Cotton", (0.88, 0.69, 0.43))
shoe = material("Leather", (0.115, 0.031, 0.009))
white = material("Sclera", (0.69, 0.56, 0.46))
brown = material("Iris", (0.047, 0.016, 0.005))
pupil = material("Pupil", (0.003, 0.002, 0.002))
gem = material("Garnet", (0.38, 0.003, 0.003), metal=0.25)

# All bone frames have the same rest axes. Local Y is vertical.
bpy.ops.object.armature_add(enter_editmode=True)
rig = bpy.context.object
rig.name = "Malati" if malati else "Jayanta"
bones = rig.data.edit_bones
bones.remove(bones[0])


def bone(name, pos, parent=None):
    b = bones.new(name)
    b.head = xyz(pos)
    b.tail = b.head + Vector((0, 0, 0.08))
    if parent:
        b.parent = bones[parent]


bone("hips", joint("pelvis"))
bone("chest", (0, 1.03, 0), "hips")
bone("head", (0, 1.526, 0.05), "chest")
for side in "lr":
    for label, j, parent in [
        ("arm", "shoulder", "chest"),
        ("fore", "elbow", "arm" + side),
        ("hand", "hand", "fore" + side),
        ("thigh", "upper-leg", "hips"),
        ("shin", "knee", "thigh" + side),
        ("foot", "ankle", "shin" + side),
    ]:
        bone(label + side, joint(side + "-" + j), parent)
bpy.ops.object.mode_set(mode="OBJECT")


def obj(name, vs, fs, m, weights, uv=None):
    data = bpy.data.meshes.new(name)
    data.from_pydata([xyz(v) for v in vs], [], fs)
    data.update()
    o = bpy.data.objects.new(name, data)
    scene.collection.objects.link(o)
    data.materials.append(m)
    for poly in data.polygons:
        poly.use_smooth = True
    if uv:
        tex = data.uv_layers.new()
        for loop in data.loops:
            tex.data[loop.index].uv = uv[loop.vertex_index]
    if isinstance(weights, str):
        o.vertex_groups.new(name=weights).add(list(range(len(vs))), 1, "REPLACE")
    else:
        for i, ws in enumerate(weights):
            for b, w in ws.items():
                if w > 0:
                    (o.vertex_groups.get(b) or o.vertex_groups.new(name=b)).add(
                        [i], w, "REPLACE"
                    )
    o.parent = rig
    o.modifiers.new("Bones", "ARMATURE").object = rig
    return o


# Parametric cloth panels. Each row is a closed cross-section.
def rings(name, rows, m, b, N=48):
    vs = [row(2 * pi * i / N) for row in rows for i in range(N)]
    fs = []
    for j in range(len(rows) - 1):
        for i in range(N):
            a = j * N + i
            c = j * N + (i + 1) % N
            fs.append((a, a + N, c + N, c))
    return obj(name, vs, fs, m, b)


def ell(name, x, y, z, w, h, d, m, b, tilt=0, N=24):
    def row(t):
        return lambda a: (
            x + w * cos(a) * cos(t),
            y + h * sin(t) + tilt * w * cos(a) * cos(t),
            z + d * sin(a) * cos(t),
        )

    return rings(name, [row(pi * (i / 12 - 0.5)) for i in range(13)], m, b, N)


def band(name, rows, m, b, fold=0, x=0, z=0, slant=0):
    def row(h, r, d):
        return lambda a: (
            x + r * cos(a) * (1 + fold * cos(14 * a)),
            h + slant * r * cos(a),
            z + d * sin(a) * (1 + fold * cos(14 * a)),
        )

    return rings(name, [row(*r) for r in rows], m, b, 84)


# Retain only exposed skin. The costume has its own topology.
def skinpart(name, keep, m, weight, uv=None):
    fs = [f for f in body if all(keep(*p[i]) for i in f)]
    idx = sorted(set(i for f in fs for i in f))
    remap = dict(zip(idx, range(len(idx))))
    vs = p[idx]
    o = obj(
        name,
        vs,
        [tuple(remap[i] for i in f) for f in fs],
        m,
        [weight(*v) for v in vs],
        [uv(*v) for v in vs] if uv else None,
    )
    return o, vs


def headuv(x, y, z):
    # Landmark fit at chin, lower lip, mouth seam, nose, pupils and hairline.
    if malati:
        v = np.interp(
            y,
            [1.46, 1.539, 1.576, 1.584, 1.611, 1.653, 1.72, 1.77],
            [1240, 1130, 940, 899, 779, 576, 219, 40],
        )
        return (651 + x * 5200) / 1254, 1 - v / 1254
    v = np.interp(
        y,
        [1.46, 1.537, 1.576, 1.584, 1.61, 1.657, 1.72, 1.77],
        [1240, 1120, 933, 895, 777, 581, 261, 44],
    )
    u = 638 + x * np.interp(
        y, [1.52, 1.55, 1.59, 1.66, 1.73], [4600, 5230, 5270, 5050, 4780]
    )
    # Keep the ear and jaw on the same cheek patch, clear of the
    # moustache and hair in the frontal texture.
    return u / 1254, 1 - v / 1254


def neck(x, y, z):
    w = np.clip((y - 1.484) / 0.052, 0, 1)
    return {"head": w, "chest": 1 - w}


head, vs = skinpart(
    "Face",
    lambda x, y, z: y > 1.463 and abs(x) < 0.11,
    face,
    neck,
    headuv,
)
# Split UVs at the jaw instead of interpolating across the mouth and hair.
uv_layer = head.data.uv_layers.active.data
for poly in head.data.polygons:
    if poly.center.z < 1.534 or -poly.center.y < 0.094:
        for index in poly.loop_indices:
            x, y, z = vs[head.data.loops[index].vertex_index]
            uv_layer[index].uv = (
                (640 + 1500 * x) / 1254,
                1 - (1184 + 220 * (y - 1.55)) / 1254,
            )
# Tuck the lower neck inside the raised collar.
for i, (x, y, z) in enumerate(vs):
    if y < 1.534 or (y < 1.56 and z < 0.1):
        scale = min(
            1,
            (0.053 + 0.01 * min(1, abs(y - 1.524) * 30))
            / max(0.001, np.hypot(x, z - 0.035)),
        )
        head.data.vertices[i].co = xyz((x * scale, y, 0.035 + (z - 0.035) * scale))
head.shape_key_add(name="Basis")
for key in ("Blink", "Speak", "Smile"):
    k = head.shape_key_add(name=key)
    for i, (x, y, z) in enumerate(vs):
        if z < 0.119:
            continue
        if key == "Blink" and abs(y - 1.657) < 0.014 and abs(abs(x) - 0.031) < 0.018:
            k.data[i].co.z += (1.655 - y) * exp(-(((y - 1.657) / 0.009) ** 4))
        if key == "Speak" and y < 1.585:
            k.data[i].co.z -= (
                0.007 * min(1, (1.585 - y) / 0.005) * exp(-((x / 0.036) ** 4))
            )
        if key == "Smile":
            k.data[i].co.z += 0.004 * exp(
                -(((abs(x) - 0.026) / 0.013) ** 2) - ((y - 1.584) / 0.015) ** 2
            )
for s, side in [(1, "l"), (-1, "r")]:
    b = "fore" + side
    a = joint(side + "-elbow")
    wrist = joint(side + "-hand")

    def forearm(x, y, z):
        t = np.dot(np.array([x, y, z]) - a, wrist - a) / np.dot(wrist - a, wrist - a)
        w = np.clip((t - 0.84) / 0.22, 0, 1)
        return {b: 1 - w, "hand" + side: w}

    skinpart("Hand " + side, lambda x, y, z: s * x > 0.31 and y < 1.239, skin, forearm)
    x, y, z = joint(side + "-eye")
    ell("Eye", x, y, z, 0.0148, 0.0148, 0.0158, white, "head")
    ell("Iris", x, y, z + 0.0148, 0.0061, 0.0061, 0.00155, brown, "head")
    ell("Pupil", x, y, z + 0.016, 0.0033, 0.0033, 0.0007, pupil, "head")
    ell(
        "Catchlight",
        x - 0.0019,
        y + 0.0018,
        z + 0.0166,
        0.00085,
        0.00085,
        0.0004,
        white,
        "head",
        N=10,
    )
    if malati:
        continue
    ell("Sideburn", s * 0.071, 1.665, 0.092, 0.009, 0.037, 0.018, hair, "head")
    ell("Gold stud", s * 0.078, 1.607, 0.058, 0.004, 0.005, 0.005, gold, "head")
if malati:
    sys.path.insert(0, str(src))
    from sari import dress

    dress(material, ell, band, rings, joint, skin, gold, hair, shoe)
else:
    ell("Hair", 0, 1.678, 0.016, 0.079, 0.089, 0.063, hair, "head")

    # An elliptical wrap tilted towards the nape, with a rounded fabric crown.
    # The lower edge sits above the eyebrows in front and covers the hairline behind.
    def wrap_row(level, bulge=0, sweep=0):
        def row(a):
            radius = 1 - 0.53 * max(0, level - 0.47) ** 1.4
            ripple = 0.0012 * cos(10 * a + level * 3)
            return (
                (0.093 * radius + bulge + ripple) * cos(a),
                1.676
                + 0.10 * level
                + (0.029 - 0.015 * level) * sin(a)
                + sweep * cos(a)
                + 0.004 * cos(2 * a + level * 4),
                0.052 + (0.113 * radius + bulge + ripple) * sin(a),
            )

        return row

    ell("Cloth cap", 0, 1.729, 0.053, 0.091, 0.073, 0.11, orange, "head", 0, 56)
    rings(
        "Fitted turban",
        [
            wrap_row(h, r)
            for h, r in [
                (0, -0.023),
                (0.012, -0.004),
                (0.19, 0.002),
                (0.48, 0.004),
                (0.74, 0.004),
                (0.92, 0.001),
                (1.05, -0.016),
                (1.16, -0.034),
                (1.155, -0.042),
            ]
        ],
        orange,
        "head",
        96,
    )
    for i in range(6):
        level = 0.135 + i * 0.158
        sweep = 0.011 * sin(i * 0.8 - 1)
        rings(
            "Wrapped silk",
            [
                wrap_row(level + h, r, sweep)
                for h, r in [
                    (-0.106, -0.008),
                    (-0.076, 0.003),
                    (-0.027, 0.008),
                    (0.035, 0.009),
                    (0.084, 0.004),
                    (0.118, -0.009),
                ]
            ],
            (saffron, orange, saffron, orange, saffron, orange)[i],
            "head",
            96,
        )
        if i in (0, 3):
            rings(
                "Gilt piping",
                [wrap_row(level + h, 0.010, sweep) for h in [-0.018, 0.001]],
                gold,
                "head",
                96,
            )

    def sun(name, x, h, z, r, b):
        ell(name, x, h, z, r * 0.74, r * 0.74, 0.006, gold, b)
        for j in range(14):
            a = pi * j / 7
            ell(
                "Sunray",
                x + r * 0.76 * cos(a),
                h + r * 0.76 * sin(a),
                z,
                r * 0.195,
                r * 0.195,
                0.004,
                gold,
                b,
                N=10,
            )
        ell("Inset", x, h, z + 0.006, r * 0.43, r * 0.43, 0.005, gem, b)

    sun("Solar crest", 0, 1.738, 0.175, 0.017, "head")
    ch = "chest"
    # A sleeveless cuirass fitted to a wider ribcage with a tapered waist.
    bronze = material("Bronze", (0.48, 0.19, 0.044), metal=0.46)
    silk = material("Vermilion silk", (0.62, 0.048, 0.012))
    armor = [
        (0.973, 0.176, 0.132),
        (1.08, 0.164, 0.133),
        (1.19, 0.192, 0.143),
        (1.277, 0.222, 0.16),
        (1.332, 0.237, 0.168),
        (1.397, 0.235, 0.145),
        (1.446, 0.224, 0.112),
        (1.48, 0.148, 0.092),
        (1.498, 0.058, 0.071),
        (1.501, 0.044, 0.040),
    ]
    band("Kavacha", armor, teal, ch, z=0.023)

    def chest_point(a, h, off=0):
        w, d = [
            np.interp(h, [v[0] for v in armor], [v[k] for v in armor]) for k in (1, 2)
        ]
        return ((w + off) * cos(a), h, 0.023 + (d + off) * sin(a))

    # Overlapping hammered scales conform to the chest instead of floating above it.
    for parity, m in enumerate([edge, teal]):
        verts, faces = [], []
        for j in range(parity, 10, 2):
            h = 1.084 + j * 0.034
            for i in range(32):
                a = (i + 0.5 * parity) * pi / 16
                start = len(verts)
                for u, v, d in [
                    (-1, 1, 0.002),
                    (-1, 0.2, 0.005),
                    (-0.65, -0.22, 0.008),
                    (0, -0.42, 0.009),
                    (0.65, -0.22, 0.008),
                    (1, 0.2, 0.005),
                    (1, 1, 0.002),
                    (0, 0.35, 0.012),
                ]:
                    verts.append(chest_point(a + 0.096 * u, h + 0.034 * v, d))
                for k in range(7):
                    faces.append((start + 7, start + (k + 1) % 7, start + k))
        obj("Scales", verts, faces, m, ch)
    for i in range(4):
        h = 1.408 + i * 0.016
        rings(
            "Gorget",
            [
                lambda a, v=v, off=off: chest_point(a, h + v - 0.029 * sin(a) ** 4, off)
                for v, off in [
                    (0, 0.001),
                    (0.002, 0.013),
                    (0.009, 0.013),
                    (0.013, 0.001),
                ]
            ],
            bronze if i % 2 else gold,
            ch,
            96,
        )
    sun("Royal insignia", 0, 1.354, 0.203, 0.043, ch)
    # Shoulder cloth in one continuous folded panel across the chest and back.
    path = [
        (-0.113, 1.018, 0.065),
        (-0.112, 1.121, 0.158),
        (-0.038, 1.232, 0.2),
        (0.086, 1.341, 0.203),
        (0.15, 1.409, 0.163),
        (0.176, 1.485, 0.101),
        (0.177, 1.509, 0.064),
        (0.177, 1.516, 0.022),
        (0.177, 1.507, -0.022),
        (0.175, 1.479, -0.066),
        (0.136, 1.405, -0.128),
        (0.044, 1.284, -0.153),
        (-0.09, 1.139, -0.134),
        (-0.144, 1.006, -0.084),
    ]
    for i in range(-6, 7):

        def edge_row(x, h, d):
            return lambda a: (
                x + i * 0.009 + 0.007 * cos(a),
                h + 0.006 * sin(a),
                d + 0.009 * sin(a) + 0.004 * cos(i * 2),
            )

        rings(
            "Uttariya",
            [edge_row(*pt) for pt in path],
            gold if abs(i) in (5, 6) else silk if i % 3 else orange,
            ch,
            14,
        )

    # A shared folded waist and central fan overlap the moving leg panels.
    def drape_row(t, offset=0):
        def row(a):
            fold = 1 + 0.036 * cos(18 * a + 3 * t)
            return (
                (0.188 + 0.075 * t + offset) * fold * cos(a),
                0.973 - t * (0.242 + 0.203 * abs(sin(a)) ** 3),
                0.018 + (0.146 + 0.03 * t + offset) * fold * sin(a),
            )

        return row

    rings(
        "Dhoti hip wrap",
        [drape_row(t) for t in [1, 0.85, 0.66, 0.5, 0.33, 0]],
        ivory,
        "hips",
        108,
    )
    for t in [0.89, 0.97]:
        rings(
            "Woven hem",
            [drape_row(t, 0.003), drape_row(t - 0.023, 0.003)],
            gold,
            "hips",
            108,
        )
    for i in range(-7, 8):

        def pleat_row(t):
            return lambda a: (
                (0.0038 + 0.007 * t) * (i + cos(a)),
                0.976 - 0.518 * t + 0.018 * cos(i * 0.48) * t,
                0.182 + 0.019 * sin(t * pi) + 0.012 * sin(a) + 0.007 * cos(i * 1.8),
            )

        rings(
            "Fan pleat",
            [pleat_row(t) for t in [1, 0.92, 0.67, 0.33, 0]],
            gold if abs(i) == 7 else ivory,
            "hips",
            12,
        )
    band(
        "Waist sash",
        [
            (0.932, 0.209, 0.2),
            (0.97, 0.205, 0.207),
            (1.01, 0.187, 0.189),
            (1.057, 0.183, 0.175),
            (1.061, 0.15, 0.12),
        ],
        red,
        "hips",
        0.017,
    )
    for h, w, d in [(0.944, 0.213, 0.206), (1.04, 0.19, 0.184)]:
        band("Girdle edge", [(h, w, d), (h + 0.012, w, d)], gold, "hips")
    sun("Girdle clasp", 0, 0.994, 0.205, 0.042, "hips")
    for s, side in [(1, "l"), (-1, "r")]:
        sh = joint(side + "-shoulder")
        el = joint(side + "-elbow")
        wr = joint(side + "-hand")

        def tube(name, start, end, levels, m, b):
            axis = end - start
            u = np.cross(axis, [0, 0, 1])
            u /= np.linalg.norm(u)
            v = np.cross(u, axis / np.linalg.norm(axis))

            def row(t, r):
                return lambda a: (
                    start
                    + t * axis
                    + r
                    * (u * cos(a) + v * sin(a))
                    * (
                        1
                        + (0.072 if m == ivory else 0) * cos(a * 10 + t * 2)
                        + (
                            0.17 * exp(-(((t - 0.55) / 0.19) ** 2)) * sin(a) ** 4
                            if name == "Upper arm"
                            else 0
                        )
                    )
                )

            rings(name, [row(*r) for r in levels], m, b, 40)

        arm = "arm" + side
        # Shoulder cap, biceps and triceps follow the upper arm through the wave.
        ell("Deltoid", *sh, 0.095, 0.091, 0.102, skin, arm, N=36)
        tube(
            "Upper arm",
            sh,
            el,
            [
                (-0.08, 0.068),
                (0.12, 0.09),
                (0.26, 0.086),
                (0.34, 0.077),
                (0.49, 0.081),
                (0.62, 0.077),
                (0.78, 0.065),
                (0.95, 0.052),
                (1.08, 0.046),
            ],
            skin,
            arm,
        )
        tube(
            "Keyura",
            sh,
            el,
            [(0.23, 0.08), (0.24, 0.094), (0.4, 0.091), (0.404, 0.077)],
            bronze,
            arm,
        )
        for t, r in [(0.24, 0.097), (0.31, 0.096), (0.39, 0.094)]:
            tube("Armlet rim", sh, el, [(t, r), (t + 0.018, r)], gold, arm)
        fore = "fore" + side
        ell("Elbow", *el, 0.055, 0.057, 0.055, skin, fore)
        tube(
            "Forearm",
            el,
            wr,
            [(0, 0.053), (0.19, 0.064), (0.3, 0.06), (0.55, 0.047), (0.75, 0.036)],
            skin,
            fore,
        )
        tube(
            "Vambrace",
            el,
            wr,
            [(0.37, 0.05), (0.38, 0.061), (0.5, 0.056), (0.83, 0.037), (0.843, 0.026)],
            edge,
            fore,
        )
        for t, r in [(0.38, 0.065), (0.43, 0.063), (0.74, 0.046), (0.82, 0.042)]:
            tube(
                "Bracer rim",
                el,
                wr,
                [
                    (t - 0.001, r - 0.008),
                    (t, r),
                    (t + 0.032, r - 0.001),
                    (t + 0.033, r - 0.011),
                ],
                gold,
                fore,
            )
        leg = "thigh" + side
        tube(
            "Pleats",
            joint(side + "-upper-leg"),
            joint(side + "-knee"),
            [
                (-0.12, 0.045),
                (0.15, 0.074),
                (0.29, 0.094),
                (0.52, 0.124),
                (0.83, 0.116),
                (1, 0.096),
                (1.12, 0.079),
            ],
            ivory,
            leg,
        )
        tube(
            "Lower pleats",
            joint(side + "-knee"),
            joint(side + "-ankle"),
            [
                (-0.18, 0.075),
                (0, 0.1),
                (0.18, 0.107),
                (0.46, 0.088),
                (0.84, 0.059),
                (0.91, 0.048),
            ],
            ivory,
            "shin" + side,
        )
        tube(
            "Hem",
            joint(side + "-knee"),
            joint(side + "-ankle"),
            [(0.8, 0.064), (0.86, 0.063)],
            gold,
            "shin" + side,
        )
        ell("Mojari", s * 0.2, 0.051, 0.069, 0.062, 0.052, 0.134, shoe, "foot" + side)
        ell("Instep", s * 0.2, 0.086, 0.024, 0.052, 0.059, 0.069, shoe, "foot" + side)
        ell("Toe", s * 0.2, 0.055, 0.17, 0.045, 0.036, 0.055, shoe, "foot" + side, 0.12)
        ell(
            "Embroidery", s * 0.2, 0.087, 0.17, 0.024, 0.006, 0.027, gold, "foot" + side
        )

# Consolidate the outfit and accessories while preserving the facial morph targets.
bpy.ops.object.select_all(action="DESELECT")
for mesh in scene.objects:
    if mesh.type == "MESH" and mesh != head:
        mesh.select_set(True)
        bpy.context.view_layer.objects.active = mesh
bpy.ops.object.join()
bpy.context.object.name = "Costume and limbs"
bpy.context.view_layer.objects.active = rig
# Rest axes are shared. Solve arm orientations against desired limb directions.
scene.render.fps = 24
rig.animation_data_create()
clips = ["idle", "greet", "offer", "walk", "talk"]
if malati:
    clips.append("tend")
for clip in clips:
    action = bpy.data.actions.new(clip)
    rig.animation_data.action = action
    for frame in range(1, 74, 3):
        t = (frame - 1) / 72
        wave = sin(pi * t) ** 2
        stride = sin(6 * pi * t) if clip == "walk" else 0
        for s, side in [(1, "l"), (-1, "r")]:
            raised = wave if clip == "greet" and s == 1 else 0
            reach = wave if clip in ["offer", "talk"] and s == 1 else 0

            tend = wave if clip == "tend" and s == -1 else 0

            def orient(name, rot):
                b = rig.pose.bones[name]
                b.rotation_quaternion = rot
                b.keyframe_insert("rotation_quaternion", frame=frame)

            def aim(a, b, vec):
                q = xyz(
                    joint(side + "-" + b) - joint(side + "-" + a)
                ).rotation_difference(xyz(vec))
                return (
                    Quaternion((1, 0, 0), -pi / 2) @ q @ Quaternion((1, 0, 0), pi / 2)
                )

            upper = aim(
                "shoulder",
                "elbow",
                (
                    s * (0.29 + 0.47 * raised),
                    -0.97 + 0.76 * raised,
                    0.04 + 0.88 * tend + 0.54 * reach + 0.17 * stride * s,
                ),
            )
            lower = aim(
                "elbow",
                "hand",
                (
                    s * (0.08 + 0.17 * raised * sin(t * 22)),
                    -0.94 + 1.96 * raised + 0.79 * reach,
                    0.26 + 0.95 * tend + 0.77 * reach + 0.18 * stride * s,
                ),
            )
            orient("arm" + side, upper)
            orient("fore" + side, upper.inverted() @ lower)
            orient("thigh" + side, Quaternion((1, 0, 0), 0.31 * stride * s))
            orient("shin" + side, Quaternion((1, 0, 0), 0.39 * max(0, -stride * s)))
        orient(
            "chest",
            Quaternion(
                (1, 0, 0),
                0.012 * sin(2 * pi * t) + (0.14 * wave if clip == "tend" else 0),
            ),
        )
        orient(
            "head",
            Quaternion(
                (1, 0, 0),
                0.31 * wave
                if clip == "tend"
                else 0.07 * wave
                if clip == "greet"
                else 0.024 * sin(4 * pi * t),
            ),
        )
    rig.animation_data.action = None
    track = rig.animation_data.nla_tracks.new()
    track.name = clip
    track.strips.new(clip, 1, action)
    track.mute = True
scene.frame_set(1)
for track in rig.animation_data.nla_tracks:
    track.mute = False
# Bake each NLA track into its own glTF action.
bpy.ops.export_scene.gltf(
    filepath=str(out / ("dawn-malati.glb" if malati else "dawn-jayanta.glb")),
    export_animation_mode="NLA_TRACKS",
    export_force_sampling=True,
    export_frame_range=False,
    export_optimize_animation_size=True,
)
for tr in rig.animation_data.nla_tracks:
    tr.mute = tr.name != "idle"
scene.frame_set(1)
scene.render.engine = "CYCLES"
scene.cycles.samples = 32 if malati else 36
scene.cycles.use_denoising = False
scene.render.resolution_percentage = 100
scene.render.resolution_x = 620
scene.render.resolution_y = 700
scene.world = bpy.data.worlds.new("Warm grey")
scene.world.color = (0.21, 0.25, 0.27)


def look(o, at):
    o.rotation_euler = (Vector(at) - o.location).to_track_quat("-Z", "Y").to_euler()


for x, y, h, power in [(-2, -2, 3, 130), (1, 1, 2.3, 150), (2, -2, 2, 48)]:
    bpy.ops.object.light_add(type="AREA", location=(x, y, h))
    o = bpy.context.object
    o.data.energy = power
    o.data.size = 1.8
    look(o, (0, 0, 1.5))
bpy.ops.object.camera_add(location=(0.19, -1.43, 1.63))
cam = scene.camera = bpy.context.object
cam.data.lens = 64
look(cam, (0, 0, 1.46))


def render(name):
    scene.render.filepath = (
        "/tmp/" + (name.replace("guard", "malati") if malati else name) + ".png"
    )
    bpy.ops.render.render(write_still=True)


# Keep a portable editing scene with the texture and animation tracks packed.
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(
    filepath="/tmp/malati.blend" if malati else "/tmp/jayanta.blend", compress=True
)
render("guard")
cam.location = (1.8, -4, 1.6)
look(cam, (0, 0, 0.93))
cam.data.lens = 72
scene.cycles.samples = 32
render("guard-full")

for tr in rig.animation_data.nla_tracks:
    tr.mute = tr.name != "greet"
scene.frame_set(37)
cam.location = (0.15, -2.4, 1.5)
look(cam, (0, 0, 1.32))
render("guard-greet")

scene.frame_set(1)
cam.location = (1.12, -0.32, 1.65)
look(cam, (0, 0, 1.585))
render("guard-profile")

if malati:
    for tr in rig.animation_data.nla_tracks:
        tr.mute = tr.name != "tend"
    scene.frame_set(37)
    cam.location = (1.15, -2.5, 1.7)
    look(cam, (0, 0, 1.24))
    render("malati-tend")
