"""Generate fitted street rows in the remaining dense western sheets.

Run from the repository root after base data preparation. The explicit anchors
let the same streets be found after a tile refresh. The generator flags missing road
polygons and changes to the courtyard entrances for review.
"""

from collections import Counter
from pathlib import Path
import json
import math

from shapely import STRtree, union_all
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import polygonize

from housing import Frontages

SOURCE = Path(".cache/faisalabad-base")
TARGET = Path("blocks/west-infill.json")
# Metres east and south of each sheet's northwest corner, approximate frontage.
# These are sampled inside individual street enclosures on the aerial overlay.
ANCHORS = {
    "-3_-4": [
        (796, 351, 8.3),
        (697, 845, 8.15),
        (529, 850, 8.1),
        (849, 322, 7.85),
        (746, 374, 7.85),
    ],
    "-2_-4": [
        (806, 420, 7.4),
        (924, 613, 7.4),
        (90, 770, 7.75),
        (293, 795, 7.8),
        (69, 795, 7.65),
        (294, 390, 8.35),
        (822, 501, 8.35),
        (795, 702, 8.35),
        (551, 756, 8.35),
        (653, 846, 8.35),
    ],
    "-7_-3": [
        (681, 47, 6.45),
        (730, 91, 6.45),
        (752, 169, 6.5),
        (440, 172, 7.35),
        (404, 214, 7.35),
        (503, 228, 7.75),
        (466, 270, 7.1),
        (399, 281, 7.3),
        (530, 326, 7.5),
        (633, 343, 7.4),
        (717, 493, 8.1),
    ],
    "-5_-3": [
        (547, 587, 7.4),
        (479, 613, 7.4),
        (461, 686, 7.4),
        (414, 688, 7.3),
        (737, 776, 7.6),
        (119, 840, 7.6),
        (824, 851, 7.8),
        (733, 858, 7.65),
        (279, 863, 7.3),
        (831, 901, 7.1),
    ],
    "-4_-3": [
        (933, 668, 7.4),
        (860, 749, 7.5),
        (60, 768, 7.6),
        (92, 797, 7.55),
        (121, 841, 7.55),
        (619, 855, 8.2),
    ],
    "-3_-3": [
        (915, 67, 7.4),
        (668, 72, 7.6),
        (940, 218, 7.6),
        (151, 583, 8.8),
        (272, 691, 8.95),
        (824, 121, 8.35),
    ],
    "-2_-3": [
        (357, 280, 7.3),
        (319, 341, 7.1),
        (239, 356, 7.1),
        (336, 372, 7.2),
        (120, 412, 7.5),
        (438, 465, 7.9),
        (238, 483, 7.2),
        (369, 518, 7.2),
        (250, 523, 7.3),
        (347, 567, 7.9),
        (372, 589, 7.9),
        (712, 664, 7.4),
        (406, 679, 7.5),
        (297, 818, 8.8),
        (244, 823, 8.7),
        (119, 855, 8.2),
        (94, 883, 8.3),
        (908, 936, 7.7),
    ],
    "-4_-2": [
        (804, 561, 7.25),
        (816, 666, 7.4),
        (663, 844, 8.2),
        (835, 881, 8.3),
        (123, 904, 7.8),
        (903, 905, 8.1),
        (175, 948, 8),
        (850, 187, 8.35),
        (725, 273, 8.35),
        (931, 278, 8.35),
        (873, 344, 8.35),
        (819, 406, 8.35),
        (888, 469, 8.35),
        (758, 473, 8.35),
        (897, 583, 8.35),
    ],
    "-5_0": [
        (627, 243, 7.6),
        (654, 312, 7.9),
        (103, 401, 7.2),
        (227, 415, 7.1),
        (427, 417, 7.3),
        (127, 423, 7.4),
        (58, 451, 7.4),
        (846, 473, 7.25),
        (871, 497, 7.25),
        (110, 497, 7.4),
        (896, 518, 7.6),
        (748, 523, 7.55),
        (661, 537, 7.6),
        (776, 549, 7.6),
        (685, 558, 7.5),
        (804, 573, 7.5),
        (829, 595, 7.3),
        (687, 606, 7.6),
        (854, 617, 7.35),
        (711, 628, 7.6),
        (879, 638, 7.35),
        (915, 671, 7.5),
        (786, 692, 7.75),
        (811, 712, 7.55),
        (644, 724, 7.6),
        (847, 745, 7.5),
        (693, 792, 7.3),
        (632, 911, 7.6),
    ],
    "-4_0": [
        (679, 95, 7.5),
        (703, 117, 7.5),
        (919, 361, 8.15),
        (209, 667, 7.9),
        (597, 744, 7.6),
        (266, 780, 7.6),
        (553, 793, 7.7),
        (245, 805, 7.8),
        (73, 806, 7.5),
        (223, 831, 7.8),
        (729, 832, 7.6),
        (297, 850, 7.7),
        (200, 857, 7.6),
        (274, 877, 7.7),
        (250, 902, 7.7),
        (335, 908, 7.8),
        (228, 928, 7.8),
        (313, 933, 7.9),
    ],
    "-3_0": [
        (633, 49, 7.8),
        (685, 94, 7.8),
        (149, 113, 7.6),
        (662, 120, 7.75),
        (174, 135, 7.55),
        (133, 235, 7.3),
        (160, 258, 7.3),
        (923, 283, 7.8),
        (235, 324, 7.4),
        (135, 338, 7.35),
        (260, 346, 7.55),
        (161, 360, 7.55),
        (727, 375, 7.65),
        (69, 415, 7.35),
        (243, 421, 7.3),
        (100, 430, 7.4),
        (874, 554, 7.55),
        (831, 605, 7.4),
        (65, 693, 7.85),
        (91, 716, 7.8),
        (180, 792, 7.7),
        (893, 797, 7.4),
        (630, 843, 7.8),
        (958, 896, 7.35),
        (937, 925, 7.35),
        (510, 933, 7.4),
        (915, 951, 7.3),
    ],
    "-5_1": [
        (110, 101, 7.25),
        (265, 128, 7.25),
        (187, 169, 7.25),
        (161, 197, 7.25),
        (514, 198, 7.25),
        (704, 267, 7.25),
        (169, 292, 7.25),
        (733, 295, 7.25),
        (193, 315, 7.25),
        (220, 332, 7.25),
        (348, 336, 7.5),
        (383, 349, 7.5),
        (245, 354, 7.5),
        (858, 393, 7.5),
        (809, 405, 7.5),
        (50, 426, 7.5),
        (881, 426, 7.5),
        (909, 452, 7.5),
        (672, 452, 7.5),
        (500, 469, 7.5),
        (699, 474, 7.5),
        (550, 514, 7.3),
        (775, 544, 7.3),
        (829, 544, 7.3),
        (477, 592, 7.3),
        (779, 599, 7.3),
        (506, 608, 7.3),
        (663, 615, 7.3),
        (533, 632, 7.3),
        (594, 642, 7.3),
        (823, 661, 7.3),
        (784, 665, 7.3),
        (414, 709, 7.6),
        (444, 731, 7.6),
        (754, 743, 7.6),
        (829, 753, 7.6),
        (469, 756, 7.6),
        (780, 764, 7.6),
        (495, 779, 7.6),
        (887, 801, 7.6),
        (568, 844, 7.6),
        (794, 847, 7.6),
        (695, 857, 7.6),
        (593, 864, 7.6),
    ],
    "-3_1": [
        (919, 46, 7.2),
        (825, 52, 7.2),
        (896, 71, 7.2),
        (803, 77, 7.2),
        (874, 96, 7.2),
        (780, 103, 7.2),
        (852, 121, 7.2),
        (591, 126, 7.2),
        (758, 127, 7.2),
        (829, 147, 7.2),
        (806, 172, 7.2),
        (761, 172, 7.2),
        (879, 192, 7.2),
        (698, 205, 7.2),
        (751, 208, 7.2),
        (856, 217, 7.2),
        (676, 230, 7.2),
        (654, 255, 7.2),
        (738, 286, 7.2),
        (606, 308, 7.4),
        (716, 311, 7.4),
        (822, 316, 7.4),
        (583, 332, 7.4),
        (692, 336, 7.4),
        (799, 341, 7.4),
        (562, 357, 7.4),
        (669, 363, 7.4),
        (777, 366, 7.4),
        (382, 390, 7.4),
        (754, 392, 7.4),
        (225, 398, 7.4),
        (624, 413, 7.4),
        (731, 418, 7.4),
        (421, 428, 7.4),
        (601, 438, 7.4),
        (708, 444, 7.4),
        (685, 469, 7.75),
        (663, 494, 7.75),
        (353, 504, 7.75),
        (206, 674, 7.9),
        (304, 679, 7.9),
        (276, 710, 7.9),
        (109, 725, 7.9),
        (409, 774, 7.9),
        (42, 798, 7.9),
        (379, 805, 7.9),
        (59, 836, 7.9),
    ],
    "-2_1": [
        (858, 66, 7.65),
        (954, 377, 7.65),
        (854, 492, 7.65),
        (588, 621, 7.65),
        (548, 671, 7.65),
        (458, 722, 7.4),
        (788, 726, 7.4),
        (511, 768, 7.4),
        (691, 774, 7.4),
        (537, 793, 7.4),
        (50, 833, 7.4),
        (396, 844, 7.4),
        (216, 847, 7.15),
        (75, 855, 7.15),
        (242, 870, 7.15),
        (101, 877, 7.15),
        (449, 892, 7.15),
        (266, 893, 7.15),
        (290, 913, 7.15),
        (472, 914, 7.15),
        (314, 934, 7.15),
        (176, 944, 7.15),
    ],
}
# Ghulam Muhammad Abad. Each spine runs down a long planted court.
# Points identify the recorded dead ends. The last number estimates frontage.
COURTS = [
    (746, 916, 8.45),
    (695, 871, 8.5),
    (646, 829, 8.6),
    (595, 782, 8.65),
    (545, 740, 8.55),
    (499, 697, 8.5),
    (705, 564, 8.9),
    (751, 608, 8.95),
    (801, 650, 8.8),
    (850, 693, 8.75),
    (899, 742, 8.65),
    (955, 475, 8.35),
    (905, 434, 8.5),
    (858, 389, 8.4),
    (808, 345, 8.45),
    (663, 214, 9.1),
    (612, 171, 8.7),
    (509, 80, 8.6),
    (558, 125, 8.5),
    (247, 480, 8.8),
    (299, 522, 8.8),
    (352, 571, 8.75),
    (561, 442, 9.0),
    (507, 393, 9.15),
    (457, 347, 8.8),
    (404, 299, 8.75),
    (356, 255, 8.7),
    (305, 209, 8.8),
]


def pts(p):
    return list(zip(p[::2], p[1::2]))


def pack(p):
    return [round(n, 3) for q in p.exterior.coords[:-1] for n in q]


def origin(key):
    return tuple(int(i) * 1000 - 500 for i in key.split("_"))


def exclusions(index):
    """Do not cross other block masks, named destinations or nonresidential uses."""
    protected = []
    roads = []
    for file in sorted(Path("blocks").glob("*.json")):
        if file == TARGET:
            continue
        d = json.loads(file.read_text())
        for key in ("treeMasks", "masks"):
            protected.extend(Polygon(pts(p)).buffer(0) for p in d.get(key, []))
        protected.extend(Polygon(pts(p)).buffer(0) for _, p, *_ in d.get("homes", []))
        for place in d.get("places", []):
            protected.append(
                Point(place["x"], place["z"]).buffer(max(8, place.get("clearance", 0)))
            )
        roads.extend(d.get("roads", []))
    for _, x, z, kind, *_ in index["places"]:
        if kind not in (
            "place",
            "suburb",
            "neighbourhood",
            "locality",
            "hamlet",
            "village",
            "town",
            "residential",
        ):
            protected.append(Point(x, z).buffer(9.5))
    notes = json.loads(Path("surveys/faisalabad/west-aerial.json").read_text())
    for key, (_, *marks) in notes.items():
        x, z = origin(key)
        for kind, *coords in marks:
            if kind in ("rows", "trees"):
                continue
            points = [(x + u, z + v) for u, v in pts(coords)]
            protected.append(
                LineString(points).buffer(1.5) if kind == "path" else Polygon(points)
            )
    return STRtree(protected), roads


def street_rows(cell, spacing):
    """Each pair is oriented toward its two local street edges.

    The narrower of three cross sections determines each lot's front edge.
    Corner lots recede where a third street arrives at an oblique angle.
    """
    q = list(cell.minimum_rotated_rectangle.exterior.coords)
    if math.dist(q[0], q[1]) > math.dist(q[1], q[2]):
        q = q[1:] + q[1:2]

    def mid(a, b):
        return ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)

    start, end = sorted([mid(q[0], q[1]), mid(q[2], q[3])])
    length = math.dist(start, end)
    width = math.dist(q[0], q[1])
    if not 21 < width < 113 or length < 45:
        raise ValueError(
            ("Street width or length changed", cell.centroid, width, length)
        )
    ux, uz = ((e - a) / length for a, e in zip(start, end))

    def point(u, v):
        return (start[0] + ux * u - uz * v, start[1] + uz * u + ux * v)

    # Leave the roadway and corner margins outside the frontage run.
    available = length - 8.2
    n = round(available / spacing)
    for sign in (1, -1):
        yaw = math.atan2(-sign * uz, sign * ux)
        rhythm = (0.95, 1.12, 1, 0.97, 1.03, 1, 0.91, 1.02)
        divisions = [rhythm[(i * sign + int(start[0])) % len(rhythm)] for i in range(n)]
        left = 4.1
        for i, num in enumerate(divisions):
            right = left + available * num / sum(divisions)
            u0, u1 = left + 0.12, right - 0.12
            left = right
            # Measure toward the chosen street, not the nearest cross street.
            fronts = []
            for u in (u0, (u0 + u1) / 2, u1):
                if not cell.covers(Point(point(u, 0))):
                    break
                section = cell.intersection(
                    LineString([point(u, 0), point(u, sign * width)])
                )
                if section.geom_type != "LineString":
                    break
                fronts.append(section.length)
            if len(fronts) != 3 or max(fronts) - min(fronts) > 3:
                continue
            outer = min(fronts) - 2.99
            # Wide parcels can include unrecorded inner courts or secondary lanes.
            inner = max(0.18, outer - 18.7)
            for k in range(6):
                v = outer - 0.43 * k
                if (v - inner) * (u1 - u0) < 48 or v - inner < 7.45:
                    break
                shape = Polygon(
                    [
                        point(a, sign * b)
                        for a, b in ((u0, inner), (u1, inner), (u1, v), (u0, v))
                    ]
                )
                if not cell.covers(shape):
                    continue
                height = 3.72 if (i + int(start[1]) + sign) % 9 in (2, 6) else 6.88
                yield shape, height, yaw, (i, sign)


def court_rows(road, spacing):
    """Face the paired runs toward the intervening planted court."""
    a, b = sorted(road.coords)
    length = road.length
    ux, uz = (b[0] - a[0]) / length, (b[1] - a[1]) / length
    # The longer access lines have an intersecting street halfway along.
    for start, end in (
        [(11, length - 12)]
        if length < 165
        else [(12, length / 2 - 11), (length / 2 + 11, length - 12)]
    ):
        n = round((end - start) / spacing)
        for side in (1, -1):
            yaw = math.atan2(side * uz, -side * ux)
            for i in range(n):
                left = start + (end - start) * i / n + 0.14
                right = start + (end - start) * (i + 1) / n - 0.14
                front = 15.1 + (0.6 if i % 3 == 1 else 0)
                back = 29.2 + (0.83 if i % 4 == 0 else 0)
                shape = Polygon(
                    [
                        (a[0] + u * ux - v * uz * side, a[1] + u * uz + v * ux * side)
                        for u, v in (
                            (left, back),
                            (right, back),
                            (right, front),
                            (left, front),
                        )
                    ]
                )
                h = 3.72 if (i + side + int(start)) % 5 == 0 else 6.87
                yield shape, h, yaw, (side, left)


def candidates(key, d):
    x, z = origin(key)
    streets = [LineString(pts(p)) for w, p, *_ in d["r"] if 2.4 <= w < 11]
    cells = STRtree(list(polygonize(union_all(streets))))
    surveyed = set()
    for u, v, spacing in ANCHORS[key]:
        match = cells.query(Point(x + u, z + v), predicate="within")
        if len(match) != 1 or match[0] in surveyed:
            raise ValueError((key, u, v, "Check street map"))
        surveyed.add(match[0])
        yield street_rows(cells.geometries[match[0]], spacing), False
    if key == "-3_-3":
        for u, v, spacing in COURTS:
            road = min(streets, key=lambda r: r.centroid.distance(Point(x + u, z + v)))
            if road.centroid.distance(Point(x + u, z + v)) > 2 or len(road.coords) != 2:
                raise ValueError(("Check courtyard access", u, v))
            yield court_rows(road, spacing), True


def generate():
    index = json.loads((SOURCE / "index.json").read_text())
    boundary = Polygon(pts(index["boundary"])).buffer(0)
    protected, extra = exclusions(index)
    keys = set()
    for key in ANCHORS:
        x, z = map(int, key.split("_"))
        keys.update(f"{x+u}_{z+v}" for u in (-1, 0, 1) for v in (-1, 0, 1))
    # Include all touches from the neighbouring sheets and manual street additions.
    fitter = Frontages(SOURCE, sorted(keys & set(index["tiles"])), extra)
    count = Counter()
    homes = []
    masks = []
    shapes = []
    for key in ANCHORS:
        d = json.loads((SOURCE / (key + ".json")).read_text())
        roofs = STRtree(
            [Polygon(pts(p)).buffer(0) for _, p, kind, *_ in d["b"] if kind in (1, 3)]
        )
        avoid = STRtree(
            [
                Polygon(pts(p)).buffer(0)
                for _, p, kind, *_ in d["b"]
                if kind not in (1, 3)
            ]
            + [Polygon(pts(p)).buffer(0) for _, p, *_ in d["g"]]
        )
        fitted = 0
        examined = 0
        court_count = 0
        for stream, court in candidates(key, d):
            examined += 1
            accepted = set()
            for shape, h, yaw, lot in stream:
                if lot in accepted:
                    continue
                buffer = shape.buffer(0.19, join_style=2)
                if any(
                    len(tree.query(buffer, predicate="intersects"))
                    for tree in (fitter.obstacles, protected, avoid)
                ):
                    continue
                if not boundary.covers(buffer):
                    continue
                hits = roofs.query(shape, predicate="intersects")
                if not len(hits):
                    continue
                occupied = sum(
                    shape.intersection(roofs.geometries[i]).area for i in hits
                )
                if occupied < 0.48 * shape.area:
                    continue
                # A residential frontage should have the mapped street just beyond it.
                q = list(shape.exterior.coords)
                front = Point((q[2][0] + q[3][0]) / 2, (q[2][1] + q[3][1]) / 2)
                reach = 21 if court else 9.5
                ray = LineString(
                    [
                        (front.x, front.y),
                        (
                            front.x + reach * math.sin(yaw),
                            front.y + reach * math.cos(yaw),
                        ),
                    ]
                )
                if not len(fitter.index.query(ray, predicate="intersects")):
                    continue
                if court:
                    # Keep planted spaces open, and reject plots behind another roof.
                    walk = LineString(
                        [
                            (front.x + math.sin(yaw), front.y + math.cos(yaw)),
                            (
                                front.x + 12 * math.sin(yaw),
                                front.y + 12 * math.cos(yaw),
                            ),
                        ]
                    )
                    if (
                        sum(
                            walk.intersection(roofs.geometries[i]).length
                            for i in roofs.query(walk, predicate="intersects")
                        )
                        > 4
                    ):
                        continue
                nearest = fitter.index.nearest(front)
                if (
                    not court
                    and front.distance(fitter.index.geometries[nearest])
                    - fitter.widths[nearest]
                    > 3.9
                ):
                    continue
                accepted.add(lot)
                homes.append([h, pack(shape), round(yaw, 6)])
                shapes.append(Polygon(pts(homes[-1][1])))
                masks.append(pack(buffer))
                count[key] += 1
                court_count += court
            fitted += bool(accepted)
        print(
            key,
            count[key],
            fitted,
            "of",
            examined,
            "runs",
            court_count,
            "courtyard houses",
        )
    tree = STRtree(shapes)
    for i, shape in enumerate(shapes):
        assert shape.is_valid and Polygon(pts(masks[i])).covers(shape)
        assert not len(fitter.obstacles.query(shape, predicate="intersects"))
        assert not len(protected.query(shape, predicate="intersects"))
        assert tree.query(shape, predicate="intersects").tolist() == [i]
    tile = {"b": [[h, p, 1, 0] for h, p, _ in homes]}
    fitter.fit(tile, {i: yaw for i, (_, _, yaw) in enumerate(homes)})
    assert len(tile["h"]) == len(homes)
    assert all(
        len(row) == 8 and math.cos(row[6] - home[2]) > 0.999
        for row, home in zip(tile["h"], homes)
    )
    print("Validated", fitter.counts, "single storey", sum(h < 5 for h, *_ in homes))
    data = {"places": [], "masks": masks, "homes": homes}
    TARGET.write_text(
        "{\n"
        + ",\n".join(
            f'  "{k}": [\n    ' + ",\n    ".join(json.dumps(p) for p in arr) + "\n  ]"
            for k, arr in data.items()
        )
        + "\n}\n"
    )


if __name__ == "__main__":
    generate()
