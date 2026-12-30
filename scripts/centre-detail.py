"""Faisalabad centre. See docs/centre-detail.md for reference sheets and caveats."""

import math, json
from pathlib import Path
import shapely as sh
from shapely.affinity import rotate
from districts import flat, polygon

# Each selection is (east, south) in metres from the sheet's NW corner,
# then the intended number of frontages on each side. These are estimates
# for continuous strips, not property boundaries. Skip the long warehouses
# in Tariq Abad and the questionable southern edge of the college.
selected = {
    "1_-4": [(754, 333, 15, 16), (614, 205, 15, 13)],
    "2_-4": [(294, 631, 14, 13), (52, 604, 12, 13)],
    "3_-4": [(770, 146, 12, 11)],
    "0_-3": [(918, 753, 7, 7), (940, 773, 7, 8)],
    "-1_-2": [(46, 125, 13, 14), (40, 158, 13, 12)],
    "1_-2": [(686, 765, 10, 11)],
    "3_-2": [(776, 785, 7, 7)],
    "-1_0": [(827, 160, 15, 16)],
    "3_0": [(453, 370, 7, 6)],
    "0_1": [
        (576, 906, 19, 17),
        (661, 641, 16, 15),
        (113, 898, 16, 18),
        (173, 568, 14, 15),
        (486, 576, 14, 13),
    ],
    "1_1": [(925, 715, 7, 8), (968, 666, 7, 6)],
    "2_1": [(238, 547, 7, 7), (278, 501, 6, 7)],
    "-1_2": [(845, 735, 13, 15)],
    "0_2": [
        (81, 41, 18, 17),
        (94, 74, 15, 15),
        (139, 114, 14, 15),
        (118, 95, 15, 14),
        (146, 223, 15, 15),
    ],
    "1_2": [(586, 948, 8, 7)],
    "2_2": [(379, 484, 7, 7), (336, 266, 7, 8)],
    "2_3": [(444, 369, 8, 9)],
    "3_3": [(52, 194, 8, 7)],
    "-1_4": [(65, 208, 8, 9), (232, 883, 7, 8)],
    "0_4": [(424, 384, 6, 6)],
    "1_4": [(963, 210, 8, 9), (978, 452, 7, 8)],
    "2_4": [(122, 355, 8, 8), (51, 178, 7, 8)],
    "-1_5": [(861, 688, 12, 11)],
    "0_5": [
        (128, 491, 28, 26),
        (104, 470, 27, 25),
        (92, 434, 16, 15),
        (51, 354, 17, 16),
        (286, 566, 11, 12),
    ],
}
source = Path(".cache/faisalabad-base")
masks = []
trees = []
homes = []
places = []


def place(model, name, x, z, height, distance, yaw, tilt, focus, *aliases):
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
            focusY=focus,
            aliases=aliases,
            clearance=0,
        )
    )


def read(k):
    return json.loads((source / (k + ".json")).read_text())


roads = []
for key in json.loads((source / "index.json").read_text())["tiles"]:
    x, z = map(int, key.split("_"))
    if not (-2 <= x <= 4 and -5 <= z <= 6):
        continue
    for w, p, *_ in read(key)["r"]:
        roads.append(
            sh.LineString(list(zip(p[::2], p[1::2]))).buffer(abs(w) / 2 + 0.15)
        )
blocked = sh.STRtree(roads)
strips = []
for key, records in selected.items():
    x, z = [int(i) * 1000 - 500 for i in key.split("_")]
    b = read(key)["b"]
    shapes = [polygon(p) for _, p, *_ in b]
    index = sh.STRtree(shapes)
    for u, v, n1, n2 in records:
        i = index.nearest(sh.Point(x + u, z + v))
        g = shapes[i]
        rect = g.minimum_rotated_rectangle
        corners = list(rect.exterior.coords)
        a, e = max(zip(corners, corners[1:]), key=lambda pair: math.dist(*pair))
        length = math.dist(a, e)
        c = rect.centroid
        assert c.distance(sh.Point(x + u, z + v)) < 2, (key, u, v, c)
        assert 5 < length / n1 < 15
        theta = math.atan2(e[1] - a[1], e[0] - a[0]) % math.pi
        depth = rect.area / length * 0.5
        number = len(homes)
        local = rotate(g, -theta, origin=c, use_radians=True)
        for side, count in [(-1, n1), (1, n2)]:
            facings = math.remainder(-theta + (math.pi if side < 0 else 0), math.tau)
            widths = [
                (1, 0.93, 1.11, 0.96, 0.87, 1.21, 0.97)[(j + side + u) % 7]
                for j in range(count)
            ]
            total = sum(widths)
            for j, r in enumerate(widths):
                left = c.x + length * (sum(widths[:j]) / total - 0.5)
                right = left + length * r / total
                rear = 0.19 + ((u + j * side) % 4) * 0.1
                for inset in [0.12, 0.48, 1, 1.75, 2.5, 3.5, 4.6, 6]:
                    lo, hi = sorted((c.y + side * rear, c.y + side * (depth - inset)))
                    pad = max(0.1, min(inset * 0.39, (right - left - 5.45) / 2))
                    if hi - lo < 6.6 or (right - left - 2 * pad) * (hi - lo) < 49:
                        break
                    test = sh.box(left + pad, lo, right - pad, hi)
                    if not local.covers(test):
                        continue
                    plot = rotate(test, theta, origin=c, use_radians=True)
                    if len(blocked.query(plot, predicate="intersects")):
                        continue
                    if any(
                        shapes[m].intersects(plot) for m in index.query(plot) if m != i
                    ):
                        continue
                    height = 3.68 if (u + side * 3 + j * 5) % 11 < 3 else 6.86
                    homes.append([height, flat(plot), round(facings, 6)])
                    break
        if len(homes) - number < (n1 + n2) * 0.72:
            del homes[number:]
            continue
        masks.append(flat(g.buffer(0.04, join_style=2)))
        strips.append([key, u, v, len(homes) - number])
print(len(strips), "strips", len(homes), "homes", strips)
# Surveyed enclosure outlines.
for t, p in map(json.loads, Path(".cache/faisalabad-ways.jsonl").open()):
    if len(p) < 4 or p[0] != p[-1]:
        continue
    g = sh.Polygon(p)
    if t.get("name") in [
        "La Salle High School",
        "Dogar Pakr",
        "Tanki wala Park",
        "Jamia Masjid Ghosia",
    ] or (t.get("leisure") == "park" and g.contains(sh.Point(-1224, -418))):
        masks.append(flat(g.simplify(0.35)))
place(
    "lasalle",
    "La Salle High School",
    2481,
    1233,
    14,
    245,
    -0.86,
    0.61,
    5,
    "La Salle College",
    "La Salle Street",
    "Peoples Colony No 1",
)
place(
    "innerRing",
    "Jinnah Colony · Inner Ring",
    -1224,
    -418,
    6,
    143,
    -0.38,
    0.69,
    2,
    "Jinnah Colony",
    "Inner Ring Park",
)
place(
    "dogar",
    "Dogar Park",
    65,
    3621,
    6,
    160,
    2.67,
    0.74,
    3,
    "Dogar Pakr",
    "Allama Iqbal Colony",
)
# Exclude the 1.7 m wide, 15 m high roof sliver along the back of the tank.
# Its base data classification as a house otherwise places a wall through the frame.
masks.append([134.8, 3677.7, 145, 3686.5, 143, 3688.4, 133.2, 3679.3])
place(
    "iqbalTank",
    "Allama Iqbal Colony Tank",
    135,
    3691,
    27,
    112,
    1.48,
    0.39,
    10,
    "Water Tower",
    "Tanki Wala Park",
)
place(
    "ghosia",
    "Jamia Masjid Ghosia",
    81,
    3729,
    24,
    101,
    1.33,
    0.54,
    7,
    "Ghausia Masjid",
    "D Type Colony",
)
place(
    "canalLake",
    "Canal Park Lake",
    620,
    1489,
    6,
    176,
    -2.83,
    0.54,
    3,
    "Canal View Park",
    "Samundri Road",
    "Novelty Bridge",
    "Jhal Khanuana Lake",
)
trees.append(
    [158, 1866, 511, 1552, 815, 1214, 878, 1272, 720, 1407, 421, 1670, 189, 1904]
)
polys = [polygon(p) for h, p, a in homes]
assert not any(len(blocked.query(p, predicate="intersects")) for p in polys)
assert abs(sum(g.area for g in polys) - sh.union_all(polys).area) < 0.1
Path("blocks/centre-detail.json").write_text(
    json.dumps(
        dict(
            places=places,
            masks=masks,
            treeMasks=trees,
            homes=homes,
            roads=[],
            strips=strips,
        ),
        ensure_ascii=False,
        indent=1,
    )
    + "\n"
)
