"""Build the clothed Jayanta benchmark. Run with Blender 4.3 from repository root."""

from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).parent))
from anatomy import src, p, body, joint, np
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


face = material("Jayanta complexion", (1, 1, 1), src / "face.png")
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
rig.name = "Jayanta"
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
    v = np.interp(
        y,
        [1.46, 1.537, 1.576, 1.584, 1.61, 1.657, 1.72, 1.77],
        [1240, 1120, 933, 895, 777, 581, 261, 44],
    )
    u = 638 + x * np.interp(
        y, [1.52, 1.55, 1.59, 1.66, 1.73], [4600, 5230, 5270, 5050, 4780]
    )
    if z < 0.063 or y < 1.529 or (z < 0.1 and y < 1.544):
        u, v = 631 + 1900 * x, 1190 + 200 * (y - 1.56)
    return u / 1254, 1 - v / 1254


def neck(x, y, z):
    w = np.clip((y - 1.484) / 0.052, 0, 1)
    return {"head": w, "chest": 1 - w}


head, vs = skinpart(
    "Face",
    lambda x, y, z: (
        y > 1.464 and abs(x) < 0.109 and (y > 1.508 or (abs(x) < 0.059 and z < 0.099))
    ),
    face,
    neck,
    headuv,
)
# Tuck the lower neck inside the raised collar.
for i, (x, y, z) in enumerate(vs):
    if y < 1.534 or (y < 1.56 and z < 0.1):
        scale = min(1, 0.045 / max(0.001, np.hypot(x, z - 0.035)))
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
    ell("Sideburn", s * 0.071, 1.665, 0.092, 0.009, 0.037, 0.018, hair, "head")
    ell("Gold stud", s * 0.078, 1.607, 0.058, 0.004, 0.005, 0.005, gold, "head")
ell("Hair", 0, 1.681, 0.009, 0.083, 0.096, 0.07, hair, "head")
ell("Turban crown", 0, 1.742, 0.056, 0.105, 0.075, 0.123, orange, "head", 0.15, 48)
for i in range(7):
    slope = [0.38, 0.38, 0.38, -0.33, -0.33, 0.28, 0.28][i]
    y = 1.706 + 0.012 * i
    r = 0.108 - 0.001 * i
    d = 0.122 - 0.001 * i
    rows = [
        (y + h, r + t, d + t)
        for h, t in [
            (-0.015, -0.014),
            (-0.011, 0),
            (-0.003, 0.003),
            (0.009, 0),
            (0.016, -0.01),
        ]
    ]
    band(
        "Turban pleat",
        rows,
        [orange, saffron, orange, red, saffron, orange, saffron][i],
        "head",
        z=0.055,
        slant=slope,
    )
    if i in [1, 3, 5]:
        band(
            "Woven braid",
            [(y - 0.008, r + 0.002, d + 0.002), (y - 0.005, r + 0.003, d + 0.003)],
            gold,
            "head",
            z=0.055,
            slant=slope,
        )
ell("Sun badge", 0.024, 1.742, 0.18, 0.014, 0.017, 0.005, gold, "head")
ell("Ruby", 0.024, 1.742, 0.185, 0.008, 0.01, 0.004, gem, "head")
for i in range(12):
    a = i * pi / 6
    ell(
        "Filigree",
        0.024 + 0.014 * cos(a),
        1.742 + 0.017 * sin(a),
        0.182,
        0.002,
        0.002,
        0.002,
        gold,
        "head",
        N=8,
    )
ch = "chest"
band(
    "Neck",
    [
        (1.48, 0.059, 0.058),
        (1.522, 0.054, 0.055),
        (1.546, 0.051, 0.054),
        (1.57, 0.055, 0.057),
        (1.583, 0.048, 0.052),
    ],
    skin,
    "head",
    z=0.035,
)
band(
    "Angarkha",
    [
        (0.81, 0.239, 0.172),
        (0.83, 0.237, 0.17),
        (0.98, 0.183, 0.148),
        (1.09, 0.158, 0.133),
        (1.26, 0.19, 0.145),
        (1.364, 0.217, 0.129),
        (1.428, 0.231, 0.093),
        (1.46, 0.19, 0.079),
        (1.496, 0.071, 0.068),
    ],
    teal,
    ch,
    0.018,
    z=0.024,
)
band(
    "Collar",
    [
        (1.462, 0.122, 0.095),
        (1.49, 0.088, 0.082),
        (1.517, 0.072, 0.071),
        (1.518, 0.049, 0.042),
    ],
    edge,
    ch,
    z=0.035,
)
band("Collar trim", [(1.509, 0.078, 0.077), (1.514, 0.076, 0.075)], gold, ch, z=0.035)
for h, w, d in [
    (0.831, 0.241, 0.177),
    (0.849, 0.238, 0.175),
    (1.02, 0.175, 0.155),
    (1.073, 0.173, 0.154),
]:
    band("Border", [(h, w, d), (h + 0.005, w, d)], gold, ch, z=0.024)
band(
    "Belt",
    [
        (0.987, 0.185, 0.16),
        (1.04, 0.177, 0.155),
        (1.087, 0.167, 0.149),
        (1.089, 0.147, 0.128),
    ],
    red,
    ch,
    0.008,
    z=0.024,
)


# A curved stole follows chest depth down to the belt.
def sash(offset, width, depth, m):
    path = [
        (-0.108, 1.041, 0.11),
        (-0.078, 1.121, 0.163),
        (0.04, 1.272, 0.178),
        (0.122, 1.376, 0.146),
        (0.161, 1.437, 0.112),
        (0.158, 1.472, 0.058),
        (0.155, 1.474, 0.012),
        (0.141, 1.448, -0.04),
    ]

    def row(x, h, d):
        return lambda a: (x + offset + width * cos(a), h, d + depth + 0.009 * sin(a))

    rings("Stole", [row(*pt) for pt in path], m, ch, 16)


for i in range(-5, 6):
    sash(
        i * 0.009,
        0.007,
        0.003 * cos(i),
        gold if abs(i) == 4 else red if i % 2 else orange,
    )
# Raised gold leaf embroidery anchored to the front of the tunic.
vine = material("Thread", (0.68, 0.34, 0.066), metal=0.26)
verts = []
faces = []
for j in range(8):
    y = 1.108 + j * 0.044
    w = np.interp(y, [1.09, 1.26, 1.364, 1.428], [0.158, 0.19, 0.217, 0.231])
    d = np.interp(y, [1.09, 1.26, 1.364, 1.428], [0.133, 0.145, 0.129, 0.093])
    for i in range(-4, 5):
        x = i * 0.041 + 0.018 * (j % 2)
        if (
            abs(x) > w * 0.88
            or abs(x + 0.013) < 0.013
            or abs(x - (y - 1.22) * 0.8) < 0.045
        ):
            continue
        for tilt in [-0.8, 0, 0.8]:
            start = len(verts)
            for k in range(10):
                a = k * pi / 5
                h = 0.007 * (1 + sin(a))
                u = x + sin(tilt) * h + 0.002 * cos(a)
                v = y + cos(tilt) * h
                angle = np.arccos(u / w)
                r = 1 + 0.018 * cos(angle * 14)
                verts.append((u, v, 0.027 + d * np.sqrt(max(0, r * r - (u / w) ** 2))))
            faces.append(tuple(range(start, start + 10)))
obj("Embroidery", verts, faces, vine, ch)
for i in range(7):
    ell(
        "Button",
        -0.013,
        1.145 + i * 0.048,
        0.174 - 0.004 * abs(i - 3),
        0.006,
        0.006,
        0.004,
        gold,
        ch,
        N=12,
    )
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
                + r * (u * cos(a) + v * sin(a)) * (1 + 0.02 * cos(a * 10))
            )

        rings(name, [row(*r) for r in levels], m, b, 40)

    arm = "arm" + side
    tube(
        "Sleeve",
        sh,
        el,
        [
            (-0.22, 0.006),
            (-0.15, 0.06),
            (0, 0.087),
            (0.28, 0.078),
            (0.6, 0.069),
            (0.9, 0.061),
            (1.06, 0.059),
            (1.07, 0.001),
        ],
        teal,
        arm,
    )
    for h in [0.81, 0.91, 0.986]:
        tube("Sleeve braid", sh, el, [(h, 0.067), (h + 0.026, 0.066)], gold, arm)
    tube(
        "Cuff",
        el,
        wr,
        [(-0.08, 0.045), (0.04, 0.062), (0.23, 0.055), (0.28, 0.05), (0.29, 0.01)],
        edge,
        "fore" + side,
    )
    for t, r in [(0.16, 0.06), (0.23, 0.056), (0.79, 0.037), (0.84, 0.035)]:
        tube("Bangle", el, wr, [(t, r), (t + 0.033, r)], gold, "fore" + side)
    # Billowing trousers with overlapping knee folds.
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
    ell("Embroidery", s * 0.2, 0.087, 0.17, 0.024, 0.006, 0.027, gold, "foot" + side)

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
for clip in ["idle", "greet", "offer", "walk", "talk"]:
    action = bpy.data.actions.new(clip)
    rig.animation_data.action = action
    for frame in range(1, 74, 3):
        t = (frame - 1) / 72
        wave = sin(pi * t) ** 2
        stride = sin(6 * pi * t) if clip == "walk" else 0
        for s, side in [(1, "l"), (-1, "r")]:
            raised = wave if clip == "greet" and s == 1 else 0
            reach = wave if clip in ["offer", "talk"] and s == 1 else 0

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
                    s * (0.21 + 0.55 * raised),
                    -0.97 + 0.76 * raised,
                    0.04 + 0.54 * reach + 0.17 * stride * s,
                ),
            )
            lower = aim(
                "elbow",
                "hand",
                (
                    s * (0.08 + 0.17 * raised * sin(t * 22)),
                    -0.94 + 1.96 * raised + 0.79 * reach,
                    0.26 + 0.77 * reach + 0.18 * stride * s,
                ),
            )
            orient("arm" + side, upper)
            orient("fore" + side, upper.inverted() @ lower)
            orient("thigh" + side, Quaternion((1, 0, 0), 0.31 * stride * s))
            orient("shin" + side, Quaternion((1, 0, 0), 0.39 * max(0, -stride * s)))
        orient("chest", Quaternion((1, 0, 0), 0.012 * sin(2 * pi * t)))
        orient(
            "head",
            Quaternion(
                (1, 0, 0), 0.07 * wave if clip == "greet" else 0.024 * sin(4 * pi * t)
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
    filepath=str(out / "dawn-jayanta.glb"),
    export_animation_mode="NLA_TRACKS",
    export_force_sampling=True,
    export_frame_range=False,
    export_optimize_animation_size=True,
)
for tr in rig.animation_data.nla_tracks:
    tr.mute = tr.name != "idle"
scene.frame_set(1)
scene.render.engine = "CYCLES"
scene.cycles.samples = 48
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
    scene.render.filepath = "/tmp/" + name + ".png"
    bpy.ops.render.render(write_still=True)


# Keep a portable editing scene with the texture and animation tracks packed.
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath="/tmp/jayanta.blend", compress=True)
render("guard")
cam.location = (1.8, -4, 1.6)
look(cam, (0, 0, 0.93))
cam.data.lens = 72
scene.cycles.samples = 24
render("guard-full")

for tr in rig.animation_data.nla_tracks:
    tr.mute = tr.name != "greet"
scene.frame_set(37)
cam.location = (0.15, -2.4, 1.5)
look(cam, (0, 0, 1.32))
render("guard-greet")
