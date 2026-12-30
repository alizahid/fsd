"""Fit property strips to mapped roof clusters in the Abdullah Gardens pilot.
Run after prepare and before compose. Coordinates in metres in the avenue frame.
"""

import json, math, random
from pathlib import Path
from shapely import Polygon, LineString, Point, STRtree, box, union_all

angle = math.atan2(420, 476)
c, s = math.cos(angle), math.sin(angle)


def local(x, z):
    return (x - 8586) * c + (z + 3477) * s, -(x - 8586) * s + (z + 3477) * c


def world(u, v):
    return (8586 + u * c - v * s, -3477 + u * s + v * c)


def sources():
    area = None
    streets = []
    with open(".cache/faisalabad-ways.jsonl") as f:
        for t, p in map(json.loads, f):
            if not (7500 < p[0][0] < 9650 and -4560 < p[0][1] < -2480):
                continue
            if t.get("name") == "Abdullah Gardens":
                area = Polygon(p)
            if "highway" in t:
                streets.append(LineString([local(*pt) for pt in p]))
    assert area and 560000 < area.area < 565000
    raw = []
    for f in sorted(Path(".cache/faisalabad-base").glob("[789]_-*.json")):
        for h, p, k, source in json.loads(f.read_text())["b"]:
            poly = Polygon(list(zip(p[::2], p[1::2])))
            if area.contains(poly.centroid):
                raw.append(
                    (Polygon([local(*p) for p in poly.exterior.coords]), h, source)
                )
    return area, raw, streets


# Frontage runs vary in width, depth, direction and plot spacing.
# N = towards -v, the Amina side, E = towards +u. These are not compass labels.
def layout(row):
    # Amina, moving from the outer road to the agricultural strip.
    row("N", -230, -441, -160, -410, 4)
    row("N", -10, -439, 86, -409, 5)
    row("S", 17, -408, 65, -381, 2)
    row("E", -132, -390, -94, -300, 5)
    row("W", -82, -399, -44, -286, 6)
    row("E", -194, -336, -161, -228, 6)
    row("W", -232, -336, -195, -228, 6)
    row("S", -21, -323, 39, -286, 3)
    row("S", 40, -323, 82, -286, 2)
    row("W", 18, -272, 48, -226, 2)
    row("S", 49, -272, 81, -251, 2)
    row("N", 49, -245, 81, -225, 2)
    row("N", -222, -214, -56, -184, 9)
    row("S", -201, -183, -69, -147, 6)
    row("N", 48, -213, 81, -182, 2)
    row("W", 51, -181, 79, -87, 5)
    # Gate and the first avenue
    row("S", -236, -49, -212, -11, 1)
    row("N", -236, -76, -212, -50, 1)
    row("S", -109, -45, 110, -11, 12)
    row("N", -109, -75, 81, -46, 10)
    row("S", 111, -45, 207, -11, 5)
    row("S", 246, -43, 283, -11, 2)
    row("S", 291, -43, 365, -11, 4)
    row("S", 294, -75, 365, -50, 3)
    row("W", 380, -74, 413, -11, 3)
    # Both sides of the main north/south link, park frontage, and large plots.
    row("E", -209, 17, -177, 155, 7)
    row("W", -241, 17, -210, 155, 7)
    row("W", -149, 17, -110, 155, 7)
    row("E", -109, 17, -71, 155, 8)
    row("W", 10, 17, 48, 155, 6)
    row("N", 86, 17, 124, 81, 1, 1)
    row("N", 124, 17, 161, 81, 1, 0)
    row("S", 86, 82, 123, 154, 1, 0)
    row("S", 123, 82, 161, 154, 1, 1)
    row("N", 247, 17, 363, 56, 6)
    row("S", 248, 85, 305, 155, 1, 0)
    row("S", 306, 85, 362, 155, 1, 1)
    row("W", 376, 18, 411, 155, 7)
    # Second avenue and the streets either side of the diagonal.
    row("W", -240, 182, -209, 252, 4)
    row("E", -203, 182, -177, 238, 3)
    row("W", -148, 184, -113, 242, 3)
    row("N", -112, 184, -2, 220, 6)
    row("S", -112, 221, -2, 252, 6)
    row("E", -41, 260, -2, 288, 2)
    row("N", -115, 260, -46, 282, 4)
    row("W", 12, 184, 47, 300, 7)
    row("N", 48, 184, 167, 210, 7)
    row("S", 92, 211, 178, 251, 5)
    row("N", 205, 185, 341, 212, 7)
    row("S", 205, 213, 341, 252, 7)
    row("E", 342, 185, 375, 252, 3)
    row("W", 389, 185, 409, 296, 6)
    # Compact rows in the southwest and around the third green.
    row("W", -239, 272, -202, 315, 3)
    row("E", -194, 268, -155, 315, 3)
    row("E", -244, 323, -215, 580, 16)
    row("W", -201, 323, -176, 486, 12)
    row("E", -175, 322, -153, 486, 12)
    row("W", -139, 307, -113, 402, 7)
    row("N", -112, 313, -78, 352, 2)
    row("N", -77, 323, -37, 352, 3)
    row("N", -36, 332, -1, 366, 2)
    row("S", -112, 363, -37, 402, 5)
    row("S", -36, 367, -1, 402, 2)
    row("W", -139, 416, -115, 487, 5)
    row("N", -114, 415, 0, 450, 8)
    row("S", -114, 451, 0, 487, 8)
    row("S", -82, 505, 1, 544, 5)
    row("N", -205, 557, 1, 580, 13)
    row("W", 14, 346, 47, 415, 5)
    row("S", 48, 375, 114, 415, 4)
    row("E", 21, 429, 60, 540, 7)
    row("E", 76, 429, 115, 540, 7)
    row("W", 15, 541, 54, 582, 3)
    row("W", 128, 364, 155, 538, 9)
    # Interrupted terrace rows beyond the long open strip.
    row("W", 240, 300, 280, 363, 4)
    row("W", 240, 364, 274, 584, 11)
    row("E", 289, 413, 321, 494, 4)
    row("E", 338, 430, 372, 494, 3)
    row("N", 288, 509, 339, 549, 3)
    row("S", 288, 565, 372, 586, 4)
    row("W", 389, 350, 409, 397, 3)
    row("W", 387, 472, 407, 585, 6)


# Short inferred accesses where OSM streets stop short of a roof cluster.
lanes = [
    [-88, -403, -145, -403, -145, -340, -156, -338],
    [-30, -280, -30, -374, 67, -374],
    [70, -219, 84, -219, 84, -248, 52, -248],
    [-239, -140, -16, -140, -16, -219],
    [44, -219, 44, -82, 75, -82],
    [44, -82, -161, -82],
    [374, -54, 374, -74],
    [-161, -82, -241, -82],
    [287, -5, 287, -46, 373, -46],
    [-205, 245, -205, 263, -245, 263],
    [-163, 246, -117, 246, -117, 256, -6, 256],
    [51, 258, 382, 258],
    [65, 422, 65, 544, 120, 544],
    [232, 258, 232, 589],
    [328, 412, 328, 501],
]


def generate():
    area, raw, streets = sources()
    index = STRtree([p for p, h, k in raw])
    lots = []
    plots = []
    lines = [LineString(list(zip(p[::2], p[1::2]))) for p in lanes]
    roads = STRtree(streets + lines)
    network = union_all(streets + lines)

    def row(face, left, top, right, bottom, n, estate=None):
        horizontal = face in "NS"
        dx = (right - left) / (n if horizontal else 1)
        dz = (bottom - top) / (1 if horizontal else n)
        w, d = (dx, dz) if horizontal else (dz, dx)
        assert (
            (12 <= w <= 24 and 20 <= d <= 40)
            if estate is None
            else (36 <= w <= 58 and 54 <= d <= 72)
        ), (w, d, left, top)
        for i in range(n):
            u = left + dx * (i + 0.5 if horizontal else 0.5)
            v = top + dz * (0.5 if horizontal else i + 0.5)
            outline = box(u - dx / 2, v - dz / 2, u + dx / 2, v + dz / 2)
            assert not any(outline.intersection(o).area > 0.1 for o in plots), (u, v)
            assert area.contains(
                Polygon([world(*p) for p in outline.exterior.coords])
            ), (u, v)
            closest = roads.geometries[roads.nearest(outline)]
            assert closest.distance(outline) > 2.5, (left, top, closest)
            plots.append(outline)
            parts = [
                (raw[j][0].intersection(outline).area, raw[j][1], raw[j][2])
                for j in index.query(outline)
            ]
            cover = (
                union_all([raw[j][0] for j in index.query(outline)])
                .intersection(outline)
                .area
            )
            # Distance from the front boundary to the first street in front of the gate.
            fx, fz = {"E": (1, 0), "N": (0, -1), "W": (-1, 0), "S": (0, 1)}[face]
            front = Point(u + fx * d * 0.5, v + fz * d * 0.5)
            ray = LineString([front, (front.x + fx * 25, front.y + fz * 25)])
            gap = front.distance(ray.intersection(network))
            if not math.isfinite(gap):
                gap = front.distance(network)
            assert gap < 20, (u, v, gap)
            height = sum(a * h for a, h, k in parts if k) / max(
                1, sum(a for a, h, k in parts if k)
            )
            seed = (round(100 * u) * 73856093 ^ round(100 * v) * 19349663) & 0xFFFFFFFF
            rng = random.Random(seed)
            style = (
                "classic" if rng.random() < (0.68 if v < -100 else 0.34) else "modern"
            )
            variant = rng.randrange(3)
            # Avoid adjacent copies along the same frontage.
            if i and lots[-1][5:7] == [style, variant]:
                variant = (variant + 1) % 3
            floors = 2 if (height >= 6.2 if height else rng.random() > 0.22) else 1
            if estate is not None:
                style, variant, floors = "estate", estate, 2
            if cover < max(56, outline.area * (0.125 if estate is not None else 0.19)):
                style, variant, floors = "open", 0, 0
            lots.append(
                [
                    round(u, 3),
                    round(v, 3),
                    face,
                    round(w - 0.05, 3),
                    round(max(20, d - 0.05), 3),
                    style,
                    variant,
                    floors,
                    seed,
                    round(cover),
                    round(gap, 2),
                ]
            )

    layout(row)
    developed = union_all([p for p, r in zip(plots, lots) if r[7]])
    print(
        len(raw),
        "parts;",
        len(lots),
        "plots;",
        sum(1 for r in lots if r[7]),
        "homes;",
        sum(1 for r in lots if r[7] == 1),
        "single storey",
    )
    roofs = union_all([p for p, *_ in raw])
    print(
        "roof area inside developed plots",
        round(developed.intersection(roofs).area / roofs.area * 100, 1),
    )
    Path("src/housing/abdullah-site.json").write_text(
        '{"lanes":'
        + json.dumps(lanes)
        + ',"plots":[\n'
        + ",\n".join(json.dumps(p) for p in lots)
        + "\n]}\n"
    )
    dest = Path("blocks/abdullah.json")
    block = json.loads(dest.read_text())
    block["masks"] = [[round(v, 3) for pt in area.exterior.coords[:-1] for v in pt]]

    # Corridor interventions are separate from the society footprint.
    def outline(shape):
        return [round(n, 3) for u, v in shape.exterior.coords[:-1] for n in world(u, v)]

    for place in block["places"]:
        if place["model"] not in ("mcdonalds", "kfc"):
            continue
        # Keep the approach forecourts and the older ML roofs mutually exclusive.
        x, z = place["x"], place["z"]
        rot = -2.75
        block["masks"].append(
            [
                round(n, 3)
                for a, b in [(-18, -18), (18, -18), (18, 18), (-18, 18)]
                for n in (
                    x + a * math.cos(rot) + b * math.sin(rot),
                    z - a * math.sin(rot) + b * math.cos(rot),
                )
            ]
        )
    block["masks"].extend(
        [
            outline(box(-350, -75, -253, -12)),
            outline(box(-805, -130, -695, -87)),
            outline(box(-847, -69, -607, 43)),
            outline(box(-879, 45, -864, 56)),
        ]
    )
    block["treeMasks"] = [
        outline(LineString([(-824, -79), (-247, -81), (-247, 4)]).buffer(8)),
        outline(box(-782, -205, -734, -155)),
        outline(box(-915, 35, -845, 98)),
    ]

    dest.write_text(json.dumps(block, indent=2, ensure_ascii=False) + "\n")


if __name__ == "__main__":
    generate()
