"""Reproduce the small survey around Green Belt Road. See docs/madina-core.md."""

from pathlib import Path
from math import sin, cos, pi
import json
from shapely import Polygon, STRtree, LineString

masks, trees, homes, places = [], [], [], []


def rect(cx, cz, yaw):
    def footprint(x0, z0, x1, z1):
        return [
            round(n, 3)
            for x, z in [(x0, z0), (x1, z0), (x1, z1), (x0, z1)]
            for n in (
                cx + x * cos(yaw) + z * sin(yaw),
                cz - x * sin(yaw) + z * cos(yaw),
            )
        ]

    return footprint


def landmark(model, name, x, z, yaw, tilt, distance, focusY, height, aliases):
    places.append(
        dict(
            model=model,
            name=name,
            x=x,
            z=z,
            height=height,
            distance=distance,
            yaw=yaw,
            tilt=tilt,
            focusY=focusY,
            clearance=0,
            aliases=aliases,
        )
    )


def polygon(row):
    return Polygon(list(zip(row[::2], row[1::2])))


wing = rect(4129, -198, 0.688)
landmark(
    "mujahid",
    "Mujahid Hospital",
    4129,
    -198,
    0.32,
    0.391,
    102,
    12,
    29,
    [
        "Mujahid Hospital Medical Complex",
        "Mujahid Welfare Council",
        "Mujahid Trust Hospital",
        "Green Belt Road",
        "Kababish BBQ",
        "Bao G Grilled Fish",
        "مجاہد ہسپتال",
    ],
)
masks.extend([wing(-53, -14, 20, 19), wing(-48, 26.2, -17.8, 68.6)])
trees.append(wing(-55, -15, 22, 20))

park = rect(4043, -320, 0.688)
landmark(
    "madinapark",
    "Madina Central Park",
    4043,
    -320,
    1.037,
    0.81,
    244,
    2,
    7,
    [
        "Medina Town Central Park",
        "Madina Town Central Park",
        "Z Block Park",
        "مدینہ ٹاؤن پارک",
    ],
)
masks.append(park(-63, -60, 63, 60))
trees.append(park(-65, -62, 65, 106))
trees.extend([park(-106, -55, -79, 35), park(-103, 44, -76, 171)])
# Green Belt medians south of the commercial section. Follow actual OSM bends.
medians = []
for tags, p in map(json.loads, Path(".cache/faisalabad-ways.jsonl").open()):
    x, z = p[0]
    if tags.get("leisure") == "park" and 4300 < x < 4410 and 140 < z < 280:
        row = [round(n, 2) for point in p[:-1] for n in point]
        medians.append(row)
        trees.append(row)
assert len(medians) == 2

south = rect(4194, 243, -0.721)
landmark(
    "madinay",
    "Madina Town · Block Y",
    4194,
    243,
    -0.31,
    0.62,
    182,
    3,
    9,
    [
        "Medina Masjid",
        "Y Block Madina Town",
        "Arfa Karim Road",
        "Abid Shaheed Road",
        "مدینہ مسجد",
    ],
)
masks.extend(
    [
        south(-38, -54, 44, 53),
        south(54, -51, 71.8, 59.5),
        south(54, 59.5, 80, 76.5),
        south(-63, -69, -44.4, 58),
    ]
)
trees.extend([south(-39, -57, 45, 54), south(-42, 59, 45, 79)])
# Hand-fit frontages checked against the local roof clusters. Every plot in
# these strips must have an existing residential roof within the mask.
sources = []
roads = []
for tile in ("4_0", "4_1"):
    c = json.loads(Path(".cache/faisalabad-base", tile + ".json").read_text())
    sources += [polygon(p) for h, p, k, *_ in c["b"] if k == 1]
    roads += [
        LineString(list(zip(p[::2], p[1::2]))).buffer(w / 2)
        for w, p, *_ in c["r"]
        if w > 0
    ]
idx, ways = STRtree(sources), STRtree(roads)


def row(x0, x1, front, back, n, north=False):
    w = (x1 - x0) / n
    masks.append(south(x0, min(front, back), x1, max(front, back)))
    for i in range(n):
        p = south(
            x0 + w * i + 0.15,
            min(front, back) + 0.1,
            x0 + w * (i + 1) - 0.15,
            max(front, back) - 0.1,
        )
        poly = polygon(p)
        overlaps = sum(poly.intersection(sources[k]).area for k in idx.query(poly))
        if overlaps < 68 or len(ways.query(poly, predicate="intersects")):
            print("open", x0, i, round(overlaps))
            continue
        homes.append(
            [7 if overlaps > 130 else 3.65, p, round(-0.721 + (pi if north else 0), 5)]
        )


row(-84, -35, 92, 114, 3, True)
row(-40, 43, 61, 77, 5, True)
row(-38, -9, -80, -101, 2)
row(-9, 24, -74, -96, 2)
# Additional homes facing the cross street on the south side of Abid Shaheed.
row(55, 86, 86, 104, 2, True)
# Park and cricket greens within the east-side lanes.
trees.extend(
    [
        rect(4558, -582, -0.715)(-50, -30, 49, 29),
        rect(4526, -75, -0.855)(-66, -35, 58, 30),
    ]
)

school = rect(4103, 564, -0.719)
landmark(
    "fgs",
    "Faisalabad Grammar School",
    4103,
    564,
    -0.45,
    0.66,
    157,
    5,
    14,
    [
        "FGS",
        "Faisalabad Grammer School",
        "Faisalabad Grammar School Main Campus",
        "Kohinoor Grammar School",
        "فیصل آباد گرامر سکول",
    ],
)
masks.append(school(-60, -40, 62, 40))
# All custom masks and replacement homes are explicit city coordinates.
assert all(polygon(m).is_valid for m in masks + trees)
assert all(
    not polygon(a[1]).intersects(polygon(b[1]))
    for i, a in enumerate(homes)
    for b in homes[i + 1 :]
)
print(len(homes), "additional homes")
Path("blocks/madina-core.json").write_text(
    json.dumps(
        dict(places=places, masks=masks, treeMasks=trees, homes=homes, medians=medians),
        indent=2,
        ensure_ascii=False,
    )
    + "\n"
)
