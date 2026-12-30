"""Surveyed rows and civic corrections in Eden Valley. Run after prepare.py."""

import json, math
from pathlib import Path
from shapely import Polygon, LineString, Point, STRtree, union_all

root = Path(".cache/faisalabad-base")
base = [
    json.loads((root / f"{i}_{j}.json").read_text()) for i in [7, 8] for j in [-1, -2]
]


def xy(p):
    return list(zip(p[::2], p[1::2]))


def poly(p):
    return Polygon(xy(p))


def flatten(g):
    return [round(n, 3) for point in list(g.exterior.coords)[:-1] for n in point]


source = [(Polygon(xy(p)), h) for t in base for h, p, k, *_ in t["b"] if k == 1]
idx = STRtree([g for g, h in source])
roads = STRtree(
    [LineString(xy(p)).buffer(w / 2) for t in base for w, p, *_ in t["r"] if w > 0]
)
a = -0.73
c, s = math.cos(a), math.sin(a)


def local(x, z):
    def rect(u, v, l, m):
        return [
            round(n, 3)
            for i, j in [(u, v), (l, v), (l, m), (u, m)]
            for n in (x + i * c + j * s, z - i * s + j * c)
        ]

    return rect


circle = local(7704, -1848)
gate = local(6880, -1982)
park = local(7570, -1520)
# Primary sites measured relative to the OSM street axes. The first square
# was previously split into four residences. The small mosque is southwest
# of the F Block circle, beside the north carriageway.
masks = [
    gate(-21, -21, 23, 20),
    circle(-79, 9, -40, 38),
    circle(-52.4, 37, -41, 45),
    circle(42, -51, 54, -13),  # excavations on the east side, completion unverified
    circle(-38, -49, -5, -37.7),
    circle(14, 42, 39, 54),
    circle(42, 10, 53, 54),
    circle(115, -135, 164, -57),
    flatten(Point(7704, -1848).buffer(30.8, quad_segs=16)),
    park(-33, -22, 35, 26),
    circle(-36.8, 43.1, -5, 54.2),
]
trees = [
    gate(-21, -21, 24, 22),
    gate(29, -118, 37, 105),
    gate(42, 41, 84, 68),
    circle(-179, -4, 175, 5),
    circle(-190, -180, -169, 148),
    park(-90, -35, 253, -25),
    park(-98, -1, -89, 192),
    circle(-147, 230, -107, 298),
]
homes = []
reserved = [poly(m) for m in masks]
applied = []


def strip(rect, u, v, l, m, n, face):
    # Sample each frontage against actual roof intersections. Empty plots
    # and plots without a corresponding mapped roof must stay empty.
    col = face in "NS"
    du = (l - u) / (n if col else 1)
    dv = (m - v) / (1 if col else n)
    for j in range(n):
        x = u + (j * du if col else 0)
        z = v + (0 if col else j * dv)
        lot = rect(x + 0.16, z + 0.16, x + du - 0.16, z + dv - 0.16)
        shape = poly(lot)
        hits = [
            (source[i][0].intersection(shape), source[i][1]) for i in idx.query(shape)
        ]
        cover = union_all([p for p, h in hits]).area
        if cover < max(52, shape.area * 0.415):
            continue
        # Reject a lot that crosses a road or an existing bespoke place.
        if len(roads.query(shape, predicate="intersects")) or any(
            p.intersects(shape) for p in reserved
        ):
            continue
        height = sum(p.area * h for p, h in hits) / sum(p.area for p, h in hits)
        yaw = a + dict(N=math.pi, S=0, W=-math.pi / 2, E=math.pi / 2)[face]
        homes.append([3.8 if height < 5.25 else 6.9, lot, round(yaw, 6)])
        applied.append(shape)
        masks.append(rect(x - 0.10, z - 0.10, x + du + 0.10, z + dv + 0.10))


# F Block, northern housing rows. The western strip is a tighter grain than
# the east. Knock out half-width lots only when supported by overhead roofs.
strip(circle, -154, -177, -64, -161, 11, "N")
strip(circle, -154, -161, -64, -143, 11, "S")
strip(circle, -39, -177, -6, -161, 2, "N")
strip(circle, -39, -161, -6, -143, 2, "S")
strip(circle, 89, -177, 116, -161, 2, "N")
strip(circle, 89, -161, 116, -143, 2, "S")
strip(circle, -163, -134, -6, -117, 19, "N")
strip(circle, -155, -117, -6, -101, 18, "S")
strip(circle, 6, -134, 79, -117, 9, "N")
strip(circle, 6, -117, 79, -101, 9, "S")
strip(circle, -171, -93, -6, -76, 20, "N")
strip(circle, -171, -76, -6, -57, 20, "S")
strip(circle, 6, -93, 73, -76, 4, "N")
strip(circle, 6, -76, 73, -57, 4, "S")
# F Block, two south-facing and two north-facing cross-street strips.
for left, right in [(-154, -5), (6, 156)]:
    strip(circle, left, 63, right, 82, 15, "N")
    strip(circle, left, 82, right, 103, 15, "S")
    strip(circle, left, 111, right, 133, 15, "N")
    strip(circle, left, 133, right, 150, 15, "S")
# The main park. Use the deep opposite plots and conserve gaps in its built edge.
strip(park, -33, -88, 64, -65, 7, "N")
strip(park, -33, -65, 63, -39, 7, "S")
strip(park, -33, 35, 45, 58, 6, "N")
strip(park, -33, 58, 45, 82, 6, "S")
strip(park, -83, -19, -60, 76, 7, "W")
strip(park, -60, -19, -41, 76, 7, "E")
strip(park, 44, -22, 65, 26, 3, "E")
strip(park, 46, 36, 65, 80, 4, "E")
# Side streets north and west of the main mosque. Widths follow the roof
# modules along these two substantial residential lanes.
strip(gate, -52, -92, -25, -15, 4, "W")
strip(gate, -17, -98, 24, -70, 2, "S")
strip(gate, -17, -65, 24, -29, 2, "S")
strip(gate, -59, 42, -41, 119, 6, "W")
strip(gate, -41, 42, -23, 119, 6, "E")
assert all(
    not any(p.intersects(q) for q in applied[i + 1 :]) for i, p in enumerate(applied)
)
assert all(not list(roads.query(p, predicate="intersects")) for p in applied)


def place(key, name, x, z, yaw, tilt, distance, height, focusY, aliases):
    return dict(
        model=key,
        name=name,
        x=x,
        z=z,
        yaw=yaw,
        tilt=tilt,
        distance=distance,
        height=height,
        focusY=focusY,
        aliases=aliases,
        clearance=0,
    )


places = [
    place(
        "edenmosque",
        "Jamia Masjid Al Haq",
        6880,
        -1982,
        1.055,
        0.39,
        82,
        24,
        7.8,
        ["Jamia Masjid Al Haq Eden Valley", "Al Haq Masjid", "جامع مسجد الحق"],
    ),
    place(
        "edencircle",
        "Eden Valley Roundabout",
        7704,
        -1848,
        0.016,
        0.63,
        156,
        7,
        3,
        [
            "Eden Valley F Block",
            "Fatima tuz Zuhra Mosque",
            "F Block Mosque",
            "Jinnah Avenue",
        ],
    ),
    place(
        "edenpark",
        "Eden Valley Park",
        7570,
        -1520,
        -0.29,
        0.615,
        129,
        7,
        2,
        ["Eden Valley Faisalabad", "Eden Valley walking track", "ایڈن ویلی"],
    ),
]
Path("blocks/east-rows.json").write_text(
    json.dumps(
        dict(places=places, homes=homes, masks=masks, treeMasks=trees),
        indent=2,
        ensure_ascii=False,
    )
    + "\n"
)
print(len(applied), "covered plots")
for k, p in enumerate(reserved):
    print(
        "site",
        k,
        "road overlap",
        sum(p.intersection(roads.geometries[i]).area for i in roads.query(p)),
        "prior roof count",
        len(idx.query(p, predicate="intersects")),
    )
