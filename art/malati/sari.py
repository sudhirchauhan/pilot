"""Malati's stitched borders, draped panels, jasmine and jewellery in metres."""

from math import sin, cos, pi
import numpy as np


def dress(material, ell, band, rings, joint, skin, gold, hair, shoe):
    rose = material("Pomegranate silk", (0.43, 0.009, 0.055))
    madder = material("Crimson", (0.265, 0.006, 0.025))
    orange = material("Marigold", (0.9, 0.155, 0.023))
    pearl = material("Jasmine", (0.99, 0.888, 0.67))
    leaf = material("Emerald", (0.013, 0.155, 0.087))
    head = "head"
    chest = "chest"
    # Crown follows the hairline, with swept temples and a low bun.
    ell("Crown", 0, 1.682, 0.025, 0.087, 0.102, 0.099, hair, head, N=44)
    ell("Bun", 0, 1.62, -0.059, 0.081, 0.07, 0.065, hair, head, N=40)
    for s in [-1, 1]:
        for i in range(6):
            ell(
                "Parting",
                s * (0.042 + i * 0.003),
                1.751 - 0.004 * i,
                0.085 - 0.004 * i,
                0.052,
                0.037,
                0.060,
                hair,
                head,
                -s * (0.21 + 0.058 * i),
                32,
            )
        ell(
            "Temple",
            s * 0.072,
            1.693,
            0.065,
            0.014,
            0.055,
            0.042,
            hair,
            head,
            -s * 0.19,
            24,
        )
        for j in range(13):
            a = j / 12 * pi * 0.72
            x = s * (0.085 - 0.017 * sin(a) ** 2 + 0.014 * cos(a))
            h = 1.632 + 0.046 * cos(a) - 0.026 * sin(a)
            d = 0.022 - 0.114 * sin(a * 0.73)
            for k in range(5):
                t = k * 2 * pi / 5 + j
                ell(
                    "Petal",
                    x + 0.007 * cos(t),
                    h + 0.007 * sin(t),
                    d,
                    0.005,
                    0.006,
                    0.007,
                    pearl,
                    head,
                    N=8,
                )
            ell("Pollen", x, h, d + 0.006, 0.004, 0.004, 0.003, gold, head, N=8)
        x = s * 0.080
        ell("Stud", x, 1.605, 0.063, 0.006, 0.007, 0.006, gold, head)
        band(
            "Jhumka",
            [
                (1.575, 0.014, 0.014),
                (1.579, 0.014, 0.014),
                (1.589, 0.007, 0.007),
                (1.592, 0.003, 0.003),
                (1.603, 0.002, 0.002),
            ],
            gold,
            head,
            x=x,
            z=0.063,
        )
        ell("Stone", x, 1.585, 0.073, 0.004, 0.004, 0.003, leaf, head)
        for i in range(9):
            a = i * 2 * pi / 9
            ell(
                "Drop",
                x + 0.012 * cos(a),
                1.573,
                0.063 + 0.012 * sin(a),
                0.003,
                0.004,
                0.003,
                pearl,
                head,
                N=10,
            )
    # Fitted blouse under a separate pallu and pleated lower wrap.
    band(
        "Choli",
        [
            (0.922, 0.171, 0.132),
            (1.101, 0.133, 0.108),
            (1.216, 0.152, 0.122),
            (1.30, 0.179, 0.149),
            (1.337, 0.181, 0.142),
            (1.405, 0.19, 0.102),
            (1.453, 0.156, 0.086),
            (1.477, 0.086, 0.074),
            (1.485, 0.042, 0.041),
        ],
        rose,
        chest,
        0.008,
        z=0.031,
    )
    for i in range(-18, 19):
        a = i / 18
        ell(
            "Necklace",
            a * 0.117,
            1.35 + 0.105 * a * a,
            0.181 - 0.088 * a * a,
            0.0046,
            0.005,
            0.004,
            gold,
            chest,
            N=10,
        )
    ell("Pendant", 0, 1.34, 0.184, 0.013, 0.018, 0.005, gold, chest)
    ell("Pendant stone", 0, 1.34, 0.188, 0.008, 0.012, 0.004, leaf, chest)

    def skirt(t, trim=0):
        w = 0.147 + 0.102 * sin(t * pi * 0.6) + 0.047 * sin(2 * pi * t)
        d = 0.122 + 0.065 * sin(t * pi * 0.64) + 0.032 * sin(t * 2 * pi)

        def row(a):
            fold = 1 + 0.04 * cos(24 * a + t) + 0.019 * cos(12 * a - t)
            return (
                (w + trim) * cos(a) * fold,
                1.087 - 0.987 * t + 0.012 * sin(4 * a) * t,
                0.035 + (d + trim) * sin(a) * fold,
            )

        return row

    rings("Sari", [skirt(i / 32) for i in range(32, -1, -1)], rose, "hips", 144)
    for t, length, m in [
        (0.99, 0.012, gold),
        (0.97, 0.042, orange),
        (0.92, 0.009, gold),
        (0.895, 0.004, gold),
    ]:
        rings("Woven hem", [skirt(t, 0.005), skirt(t - length, 0.005)], m, "hips", 144)
    for i in range(-7, 8):

        def pleat(t):
            return lambda a: (
                (0.0045 + 0.006 * t) * (i + cos(a)),
                1.068 - 0.98 * t,
                0.154 + 0.019 * min(1, max(0, 12 * t - 1))
                + 0.055 * sin(pi * t)
                + 0.047 * t
                + 0.011 * sin(a)
                + 0.004 * cos(i * pi),
            )

        rings(
            "Fan",
            [pleat(t / 12) for t in range(12, -1, -1)],
            gold if abs(i) == 7 else madder if i % 2 else rose,
            "hips",
            12,
        )
    band(
        "Waist",
        [(1.004, 0.205, 0.176), (1.076, 0.166, 0.167), (1.11, 0.137, 0.129)],
        orange,
        "hips",
        z=0.025,
    )
    # Pleats follow the opposite hip over the left shoulder, falling behind the elbow.
    path = [
        (-0.105, 1.015, 0.125),
        (-0.084, 1.117, 0.164),
        (0.008, 1.222, 0.196),
        (0.093, 1.316, 0.197),
        (0.149, 1.402, 0.144),
        (0.159, 1.464, 0.091),
        (0.164, 1.485, 0.031),
        (0.166, 1.474, -0.038),
        (0.151, 1.412, -0.103),
        (0.119, 1.212, -0.145),
        (0.13, 0.96, -0.157),
        (0.152, 0.708, -0.184),
    ]
    for i in range(-8, 9):

        def strip(x, h, z):
            return lambda a: (
                x + 0.009 * i + 0.006 * cos(a),
                h + 0.009 * sin(a),
                z + 0.01 * sin(a) + 0.005 * cos(i * pi),
            )

        m = (
            gold
            if abs(i) in [5, 8]
            else madder
            if abs(i) > 5
            else orange
            if i % 3
            else rose
        )
        rings("Pallu", [strip(*v) for v in path], m, chest, 14)
    for s, side in [(1, "l"), (-1, "r")]:
        sh = joint(side + "-shoulder")
        el = joint(side + "-elbow")
        wr = joint(side + "-hand")

        def tube(start, end, levels, m, b):
            axis = end - start
            u = np.cross(axis, [0, 0, 1])
            u /= np.linalg.norm(u)
            v = np.cross(u, axis / np.linalg.norm(axis))

            def row(t, r):
                return lambda a: start + t * axis + r * (u * cos(a) + v * sin(a))

            rings("Sleeve", [row(*r) for r in levels], m, b, 32)

        arm = "arm" + side
        fore = "fore" + side
        tube(
            sh,
            el,
            [
                (-0.23, 0.005),
                (-0.16, 0.051),
                (0, 0.074),
                (0.21, 0.067),
                (0.49, 0.059),
                (0.56, 0.061),
                (0.58, 0.046),
            ],
            rose,
            arm,
        )
        for t in [0.42, 0.52]:
            tube(sh, el, [(t, 0.063), (t + 0.03, 0.063)], gold, arm)
        tube(sh, el, [(0.46, 0.064), (0.51, 0.064)], orange, arm)
        tube(
            sh, el, [(0.38, 0.051), (0.58, 0.053), (0.82, 0.047), (1, 0.038)], skin, arm
        )
        ell("Elbow", *el, 0.04, 0.038, 0.04, skin, fore)
        tube(
            el,
            wr,
            [(0, 0.041), (0.2, 0.046), (0.43, 0.042), (0.75, 0.028), (0.98, 0.024)],
            skin,
            fore,
        )
        for j in range(7):
            t = 0.58 + 0.043 * j
            r = 0.043 - 0.0011 * j
            tube(
                el,
                wr,
                [(t, r - 0.01), (t + 0.005, r), (t + 0.033, r), (t + 0.04, r - 0.01)],
                gold if j % 2 == 0 else leaf,
                fore,
            )
        ell("Slipper", s * 0.17, 0.05, 0.072, 0.053, 0.051, 0.119, shoe, "foot" + side)
        ell("Instep", s * 0.17, 0.092, 0.033, 0.049, 0.057, 0.061, shoe, "foot" + side)
