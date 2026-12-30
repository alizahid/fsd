"""Surveyed rows and civic corrections in Eden Garden, Tezab Mill Chowk and Canal Road. Run after prepare.py."""

import json, math
from pathlib import Path
from shapely import Polygon, LineString, Point, STRtree, union_all

root = Path(".cache/faisalabad-base")
base = [
    json.loads((root / f"{i}_{j}.json").read_text())
    for i, j in [(6, -1), (7, -1), (7, -4), (4, 1), (4, 2)]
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


def local(x, z, a):
    c, s = math.cos(a), math.sin(a)

    def rect(u, v, l, m):
        return [
            round(n, 3)
            for i, j in [(u, v), (l, v), (l, m), (u, m)]
            for n in (x + i * c + j * s, z - i * s + j * c)
        ]

    return rect


# Three independent street frames. At Garvaish, local +z faces the canal.
garden = local(6505, -724, -0.731)
najaf = local(4071, 1329, -0.72)
hotel = local(6951, -3584, -2.4)
masks = [
    hotel(-49, -28, 19, 30),
    hotel(-14, 29, 19, 42),
    hotel(18, 14, 34, 55),
    garden(-22, -30.9, 11.6, -4),
    garden(-90.7, 15.6, 11.3, 31.9),
    garden(18, -138, 41, -3.9),
    garden(18, 16, 40.8, 157),
    garden(-91, 57, -31.7, 76.2),
    najaf(-73, -21, -59, 8),
    najaf(83, -24, 99, 10),
    najaf(-32, -33, 16.5, 7),
    najaf(71, 37, 123, 56),
    najaf(124, 37.4, 163, 56),
]
trees = [
    garden(-158, 2, 139, 10),
    hotel(-22, 31, 33, 48),
    najaf(-81, -32, -52, 11),
    najaf(76, -33, 106, 13),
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
        yaw = (-0.731 if rect is garden else -0.72) + dict(
            N=math.pi, S=0, W=-math.pi / 2, E=math.pi / 2
        )[face]
        homes.append([3.8 if height < 5.25 else 6.9, lot, round(yaw, 6)])
        applied.append(shape)
        masks.append(rect(x - 0.10, z - 0.10, x + du + 0.10, z + dv + 0.10))


# House rows flank the two divided greens and the market. The tightly
# spaced frontages on the small eastern avenue turn through ninety degrees.
for x0, x1, n in [(-154, -98, 6), (-97, 10, 11)]:
    strip(garden, x0, -139, x1, -125, n, "N")
    strip(garden, x0, -125, x1, -113, n, "S")
    strip(garden, x0, -104, x1, -90, n, "N")
    strip(garden, x0, -90, x1, -75, n, "S")
    strip(garden, x0, -65, x1, -53, n, "N")
    strip(garden, x0, -53, x1, -39, n, "S")
for x0, x1, n in [(-153, -72, 8), (-72, -25, 5)]:
    strip(garden, x0, -31, x1, -19, n, "N")
    strip(garden, x0, -19, x1, -4, n, "S")
strip(garden, -154, 16, -92, 32, 5, "N")
strip(garden, -154, 32, 9, 48, 12, "S")
strip(garden, -154, 57, -92, 76, 6, "N")
strip(garden, -30, 57, 9, 76, 4, "N")
strip(garden, -154, 77, 9, 98, 16, "S")
for z in [108, 156]:
    strip(garden, -154, z, 9, z + 18, 16, "N")
    strip(garden, -154, z + 18, 9, z + 40, 16, "S")
for x in [50, 92]:
    for z0, z1, n in [(-141, -5, 13), (17, 121, 10)]:
        strip(garden, x, z0, x + 15, z1, n, "W")
        strip(garden, x + 15, z0, x + 30, z1, n, "E")
# Al Najaf lanes behind the banks and the petrol stations. No filling of
# gaps at junctions or in plots not backed by the residential roof data.
for x0, x1, n in [(-41, 12, 6), (13, 63, 6), (64, 110, 5)]:
    strip(najaf, x0, 76, x1, 90, n, "S")
    strip(najaf, x0, 100, x1, 110, n, "N")
    strip(najaf, x0, 110, x1, 121, n, "S")
    strip(najaf, x0, 132, x1, 150, n, "N")
    strip(najaf, x0, 150, x1, 168, n, "S")
strip(najaf, -83, 41, -70, 170, 12, "W")
strip(najaf, -69, 41, -55, 170, 12, "E")
strip(najaf, -131, 74, -115, 168, 10, "W")
strip(najaf, -115, 74, -94, 168, 10, "E")
strip(najaf, -42, 40, 62, 56, 11, "N")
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
        "garvaish",
        "Garvaish Luxury Hotel",
        6951,
        -3584,
        -2.05,
        0.38,
        108,
        19,
        7,
        ["Garvaish Hotel", "Canal Road 204 Bridge", "Domer Chowk"],
    ),
    place(
        "edenbilal",
        "Eden Garden · Bilal Mosque",
        6505,
        -724,
        1.49,
        0.57,
        108,
        21,
        5,
        [
            "Hazrat Bilal Mosque",
            "Eden Garden Faisalabad",
            "Commercial Market Road",
            "Home Mart",
            "جامع مسجد بلال",
        ],
    ),
    place(
        "najaf",
        "Al Najaf · Tezab Mill Chowk",
        4071,
        1329,
        -0.52,
        0.52,
        165,
        12,
        6,
        [
            "Al Najaf Colony",
            "Tezab Mills Chowk",
            "Punjab College of Science",
            "Jaranwala Road PSO",
            "نجف کالونی",
        ],
    ),
]
Path("blocks/east-detail.json").write_text(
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
