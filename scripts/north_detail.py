"""North close studies. Local metres along each rotated street grid."""

import json
from pathlib import Path
from math import cos, sin, pi, remainder
from shapely.geometry import Polygon

places = []
homes = []
masks = []
treeMasks = []


def start(x, z, a, key, name, height, d, yaw, t, focus, *aliases):
    global base
    base = x, z, a
    places.append(
        dict(
            x=x,
            z=z,
            model=key,
            name=name,
            height=height,
            distance=d,
            yaw=yaw,
            tilt=t,
            focusY=focus,
            aliases=aliases,
            clearance=0,
        )
    )


def ring(*pts):
    x, z, a = base
    return [
        round(v, 2)
        for u, w in pts
        for v in (x + cos(a) * u + sin(a) * w, z + cos(a) * w - sin(a) * u)
    ]


def rect(l, r, t, b):
    return ring((l, t), (r, t), (r, b), (l, b))


def row(l, r, t, b, side, cuts):
    # Cuts are the visible plot breaks running from one end of a street to the other.
    masks.append(rect(l, r, t, b))
    for i, (p, q) in enumerate(zip(cuts, cuts[1:])):
        if q is None or p is None:
            continue
        outline = (
            rect(p + 0.26, q - 0.26, t + 0.4, b - 0.4)
            if side % 2 == 0
            else rect(l + 0.42, r - 0.42, p + 0.22, q - 0.22)
        )
        homes.append(
            [
                3.6 if (i + round(l)) % 5 == 0 else 6.89,
                outline,
                round(remainder(base[2] + side * pi / 2, 2 * pi), 6),
            ]
        )


start(
    10,
    -7952,
    -0.75,
    "gulshanMadina",
    "Gulshan-e-Madina",
    18,
    58,
    1.02,
    0.35,
    6,
    "Gulshan e Madina",
    "Jamia Masjid Gulshan e Madina",
)
places[-1]["x"], places[-1]["z"] = ring((-62, -26))
masks.append(rect(-79, -46, -47, -4))
row(-39, 12, -56, -23, 2, [-39, -23.7, -9, 11.9])
row(55.7, 85.8, -56.6, 94, -1, [-55, -40, -24, -9, 6, 20, 34, 49, 64, 77, 93])
row(91.5, 130, -56, 88, 1, [-54, -39, -25, None, 4, 21, None, 38, 55])

start(
    1935,
    -8027,
    -0.75,
    "hassanPark",
    "Hassan Park",
    14,
    148,
    -0.55,
    0.72,
    4,
    "Millat Town",
    "Hassan Park Mosque",
)
masks.extend([rect(-24.7, 54, -23, 24), rect(-25.2, 0, -59, -28.8)])
row(-62.6, -47, -24, 89, -1, [-22, -13, -3, 7, 18, 28, 39, 50, 61, 72, 84])
row(-47, -30, -24, 89, 1, [-22, -11, 0, 10.6, 21.5, 32, 43, 53, 63.5, 74, 86])
row(61, 77, -26, 67, -1, [-23, -13, -3, None, 16, 26, 36, 46.5, 57, 66])
row(77, 95, -26, 67, 1, [-23, -13, -3, None, 6, 16, 26, 36.7, 47, 57, 66])
row(-2, 43, 33, 49, 2, [-1, 8.5, 19, 30, 41])
row(-2, 44, 49, 65, 0, [-0.2, 9.4, 20, 30.4, 42])

start(
    2662, -7396, -0.07, "wakeelPark", "Wakeel Park", 9, 131, 0.36, 0.8, 3, "Millat Road"
)
masks.append(ring((-10, -42), (36, -6), (-17, 63)))
start(
    31,
    -8600,
    0.26,
    "universityTown",
    "University Town",
    8,
    225,
    0.54,
    0.62,
    4,
    "University Town Avenue",
)
places[-1]["x"], places[-1]["z"] = ring((77, 22))
row(-205, -83, -71, -41.5, 2, [-201, -184, -167, -150.5, -134, -117.8, -101, -84])
row(-29, 91, 60, 99, 0, [-20, -11.7, 5, 22, 39, 56.2, 73.4, 90])
treeMasks.extend([rect(-190, 153, -3, 16), rect(155, 185, -27, 3)])
start(
    828,
    -4811,
    -0.73,
    "muslimTown",
    "Muslim Town",
    9,
    111,
    0.14,
    0.42,
    4,
    "Muslim Town residential streets",
)
row(
    -54,
    -25,
    -38,
    124,
    -1,
    [-37, -24, None, 2, 15, 26, 38, 49, 61, 73, 84, 96, 108, 122],
)
row(-25, 2.8, -38, 124, 1, [-37, -24, -12, 1, 14, 25, 38, 49, 60, 72, 83, 96, 109, 122])
row(-120, -91, -50, 102, -1, [-49, -37, -25, -12, 0, 13, 26, 38, 51, 62, 75, 88, 101])
row(-91, -61.4, -50, 102, 1, [-49, -37, -25, -13, 0, 12, 24, 36, 49, 62, 74, 87, 101])
masks.append(rect(52, 105, -6, 54))
start(
    2608,
    -6734,
    -0.746,
    "sandal",
    "Sandal College",
    11,
    149,
    -1.075,
    0.38,
    4,
    "Sandal College Millat Road",
)
places[-1]["x"], places[-1]["z"] = ring((30, 18))
masks.append(ring((-168, -78), (185, -64), (186, 173), (5, 169)))


def polygon(p):
    return Polygon(list(zip(p[::2], p[1::2])))


plots = []
for h, p, f in homes:
    geom = polygon(p)
    assert any(polygon(m).covers(geom) for m in masks)
    assert all(geom.disjoint(prev) for prev in plots)
    plots.append(geom)
print(len(places), "stops", len(homes), "homes")
Path("blocks/north-detail.json").write_text(
    json.dumps(
        dict(places=places, masks=masks, treeMasks=treeMasks, homes=homes, roads=[]),
        indent=2,
    )
    + "\n"
)
