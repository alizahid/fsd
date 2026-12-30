"""Review and fit selected street segments near the western city boundary."""

from collections import Counter
from importlib import import_module
from pathlib import Path
import json
import math

from shapely import STRtree, union_all
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import polygonize

from housing import Frontages

# Share the surveyed-street geometry and masks from the denser western pass.
survey = import_module("west-infill")
SOURCE = survey.SOURCE
TARGET = Path("blocks/west-edges.json")
BOTH = (-1, 1)

# Interior anchor and typical street frontage in metres. Anchors use the northwest
# corner of a kilometre sheet. Only the visually continuous parts are candidates.
BLOCKS = {
    "-5_-4": [
        (155, 630, 7.35),
        (224, 660, 7.35),
        (143, 660, 7.35),
        (288, 687, 7.35),
        (212, 690, 7.35),
        (276, 716, 7.35),
        (265, 746, 7.35),
        (189, 748, 7.35),
        (253, 774, 7.35),
        (177, 776, 7.35),
        (265, 911, 7.35),
        (195, 915, 7.35),
        (253, 939, 7.35),
        (242, 968, 7.35),
    ],
    "-8_-3": [
        (795, 215, 7.75),
        (722, 226, 7.75),
        (582, 496, 7.75),
        (666, 540, 7.75),
        (749, 550, 7.50),
        (531, 620, 7.50),
        (649, 725, 7.50),
        (675, 783, 7.50),
    ],
    "-6_-3": [
        (891, 338, 7.70),
        (617, 396, 7.45),
        (607, 430, 7.45),
        (552, 438, 7.99),
        (646, 448, 7.45),
        (913, 462, 7.45),
        (596, 462, 7.45),
        (901, 493, 7.45),
        (888, 523, 7.45),
        (583, 596, 7.70),
        (942, 740, 7.45),
        (486, 745, 7.99),
        (919, 766, 7.45),
        (876, 816, 7.45),
        (806, 818, 7.45),
        (948, 835, 7.45),
        (833, 843, 7.45),
        (928, 861, 7.45),
        (859, 867, 7.45),
    ],
    "-6_-2": [
        (735, 209, 8.14),
        (900, 241, 7.60),
        (726, 288, 7.60),
        (787, 297, 7.60),
        (136, 310, 7.85),
        (812, 318, 7.60),
        (838, 339, 7.60),
        (797, 438, 7.60),
        (821, 461, 7.60),
        (906, 470, 7.60),
        (751, 488, 7.60),
        (775, 512, 7.60),
        (883, 586, 7.60),
        (862, 613, 7.60),
    ],
    "-5_-1": [
        (835, 326, 7.55),
        (944, 335, 7.55),
        (811, 352, 7.55),
        (804, 388, 7.55),
        (907, 479, 7.55),
        (885, 502, 7.55),
        (308, 636, 7.55),
        (225, 683, 7.55),
        (571, 826, 7.55),
        (640, 901, 7.55),
        (594, 951, 7.55),
    ],
    "-6_0": [
        (889, 393, 7.60),
        (939, 436, 7.60),
        (871, 462, 7.60),
        (823, 466, 7.60),
        (874, 510, 7.60),
        (827, 511, 7.60),
        (732, 518, 7.60),
        (757, 540, 7.60),
        (782, 562, 7.60),
    ],
    "-4_2": [
        (745, 38, 7.70),
        (796, 85, 7.70),
        (463, 95, 8.24),
        (54, 112, 7.70),
        (391, 126, 7.95),
        (80, 136, 7.95),
        (419, 151, 7.70),
        (162, 209, 7.70),
        (403, 276, 8.24),
        (252, 290, 7.70),
        (83, 295, 7.70),
        (145, 373, 7.70),
    ],
    "-3_2": [(122, 186, 7.85)],
    "-2_2": [(323, 73, 8.25), (345, 95, 8.25), (799, 666, 8.79), (850, 711, 8.79)],
    "-2_3": [(899, 760, 7.60), (896, 889, 7.32), (862, 917, 7.32)],
    "-3_5": [
        (828, 182, 7.25),
        (900, 202, 7.25),
        (878, 227, 7.25),
        (784, 233, 7.25),
        (834, 278, 7.25),
        (917, 504, 7.25),
        (892, 530, 7.50),
        (840, 590, 7.50),
    ],
    "-7_-4": [
        (492, 856, 7.94),
        (467, 885, 7.12),
        (546, 893, 7.40),
        (530, 912, 7.12),
        (476, 925, 7.40),
        (516, 928, 7.12),
        (595, 940, 7.12),
        (580, 956, 7.12),
    ],
    "-8_-2": [(562, 760, 8.55)],
    "-6_-1": [(527, 61, 8.10), (503, 86, 8.10)],
}

# Some streets stop at a field edge before enclosing a block. Each line below
# follows a specific segment checked against mapped roads and the overhead view.
# Start, end, road width, typical frontage, maximum house depth and side.
LANES = {
    "-5_-1": [
        ((360, 316), (416, 252), 4.8, 7.85, 12.4, (-1,)),
        ((347, 280), (387, 236), 4.8, 7.85, 11.5, BOTH),
        ((230, 361), (361, 220), 4.8, 7.8, 13.35, BOTH),
        ((206, 342), (412, 113), 4.8, 7.75, 12.9, BOTH),
        ((295, 137), (164, 279), 4.8, 8.2, 14.7, (1,)),
    ],
    "-6_0": [
        ((256, 71), (387, 188), 6.5, 8.4, 13.25, BOTH),
        ((370, 219), (248, 109), 6.5, 8.7, 12.5, BOTH),
        ((403, 290), (218, 127), 6.5, 8.75, 13.2, BOTH),
        ((323, 78), (396, 142), 6.5, 9, 14.1, BOTH),
    ],
    "-6_-1": [
        ((520, 170), (431, 90), 6.5, 8.1, 12.8, BOTH),
        ((406, 118), (321, 221), 6.5, 8.5, 14.3, BOTH),
        ((200, 20), (94, 144), 6.5, 8.1, 13.7, BOTH),
        ((207, 185), (284, 98), 6.5, 8.2, 13.5, BOTH),
        ((241, 195), (329, 103), 6.5, 8.3, 13.7, BOTH),
    ],
    "-2_2": [
        ((459, 392), (518, 325), 4.8, 10.3, 14.1, BOTH),
        ((460, 565), (327, 451), 6, 10.3, 15.7, BOTH),
        ((252, 547), (371, 651), 6, 10.3, 15.1, (-1,)),
    ],
    "-7_-2": [
        ((660, 363), (731, 427), 6.5, 11.3, 15.6, (1,)),
        ((714, 460), (622, 381), 6.5, 11.3, 15.6, (1,)),
    ],
    "-3_2": [
        ((36, 301), (107, 273), 4.8, 8.3, 13.85, BOTH),
        ((6, 220), (147, 158), 4.8, 8.2, 11.45, (-1,)),
        ((7, 249), (84, 217), 4.8, 8.6, 12.2, (1,)),
    ],
    "-7_-1": [
        ((622, 758), (728, 849), 4.8, 8.3, 13.5, BOTH),
        ((689, 914), (777, 992), 4.8, 7.9, 13.1, BOTH),
        ((890, 875), (959, 795), 8, 8.1, 14.7, BOTH),
        ((899, 620), (961, 674), 4.8, 8.1, 12.8, BOTH),
        ((864, 617), (908, 655), 4.8, 8.1, 11.9, BOTH),
    ],
    "-7_0": [
        ((632, 125), (589, 175), 4.8, 9.6, 12.3, BOTH),
        ((669, 140), (750, 207), 4.8, 9.7, 12.6, BOTH),
    ],
    "-8_-2": [
        ((659, 721), (763, 601), 4.8, 9.1, 14.8, (-1,)),
        ((555, 498), (463, 600), 4.8, 9.5, 14.3, BOTH),
        ((580, 518), (650, 585), 4.8, 9.4, 13.3, BOTH),
        ((557, 694), (650, 586), 4.8, 9.25, 13.2, BOTH),
    ],
    "-3_3": [
        ((809, 251), (878, 177), 4.8, 8.35, 13.7, BOTH),
        ((806, 266), (903, 330), 4.8, 8.1, 13.6, BOTH),
        ((861, 486), (943, 387), 4.8, 8.35, 13.75, (-1,)),
        ((946, 383), (994, 331), 4.8, 8.5, 13.7, (-1,)),
    ],
    "-3_4": [
        ((483, 927), (559, 994), 6.5, 7.3, 12.4, BOTH),
        ((504, 898), (582, 967), 6.5, 7.3, 12.25, BOTH),
        ((528, 874), (633, 968), 6.5, 7.3, 12.3, BOTH),
        ((547, 847), (628, 917), 6.5, 7.25, 11.4, BOTH),
        ((570, 821), (669, 907), 6.5, 7.25, 11.7, BOTH),
        ((590, 799), (686, 882), 6.5, 7.1, 11.4, BOTH),
        ((615, 772), (709, 856), 6.5, 7.4, 13.3, BOTH),
        ((637, 745), (731, 829), 6.5, 7.3, 12.5, BOTH),
        ((658, 720), (740, 797), 6.5, 7.5, 12.1, (-1,)),
        ((607, 652), (687, 605), 6.5, 7.7, 13.2, BOTH),
        ((687, 486), (811, 408), 6.5, 8.2, 15.1, BOTH),
    ],
}


def lane_run(start, end, width, step, depth, sides):
    length = math.dist(start, end)
    dx, dz = [(b - a) / length for a, b in zip(start, end)]

    def at(u, v):
        return (start[0] + u * dx - v * dz, start[1] + u * dz + v * dx)

    n = round((length - 4) / step)
    for side in sides:
        yaw = math.atan2(dz * side, -dx * side)
        pitch = (length - 4) / n
        for i in range(n):
            a = 2 + pitch * i + 0.13
            e = 2 + pitch * (i + 1) - 0.13
            for setback in (0.66, 1.04, 1.5, 1.98, 2.54):
                near = side * (width / 2 + setback)
                far = near + side * (depth - (0.62 if (i + side) % 4 == 0 else 0))
                polygon = Polygon(
                    [at(u, v) for u, v in ((a, far), (e, far), (e, near), (a, near))]
                )
                yield polygon, 3.78 if (i + side) % 3 == 0 else 6.81, yaw, (i, side)


def selected(key, data):
    x, z = survey.origin(key)
    network = union_all(
        [LineString(survey.pts(p)) for w, p, *_ in data["r"] if 2.4 <= w < 11]
    )
    blocks = STRtree(list(polygonize(network)))
    for u, v, pitch in BLOCKS.get(key, []):
        ids = blocks.query(Point(x + u, z + v), predicate="within")
        if len(ids) != 1:
            raise ValueError((key, u, v, "Recheck street alignment"))
        yield survey.street_rows(blocks.geometries[ids[0]], pitch)
    for a, b, width, pitch, depth, sides in LANES.get(key, []):
        start = (x + a[0], z + a[1])
        end = (x + b[0], z + b[1])
        test = LineString([start, end])
        # Leave unmatched streets untouched.
        if test.difference(network.buffer(3.3)).length > test.length * 0.12:
            print(key, "skipped unaligned line", a, b)
            continue
        yield lane_run(start, end, width, pitch, depth, sides)


def fit():
    index = json.loads((SOURCE / "index.json").read_text())
    boundary = Polygon(survey.pts(index["boundary"])).buffer(0)
    # Exclude the output of this pass from the input inventory, while protecting
    # the homes and site masks of every earlier pass including west-infill.
    original = survey.TARGET
    try:
        survey.TARGET = TARGET
        protected, extra = survey.exclusions(index)
    finally:
        survey.TARGET = original
    selected_keys = list(dict.fromkeys([*BLOCKS, *LANES]))
    surrounding = set()
    for key in selected_keys:
        x, z = map(int, key.split("_"))
        surrounding.update(f"{x+u}_{z+v}" for u in (-1, 0, 1) for v in (-1, 0, 1))
    fronts = Frontages(SOURCE, sorted(surrounding.intersection(index["tiles"])), extra)
    homes = []
    masks = []
    counts = Counter()
    for key in selected_keys:
        data = json.loads((SOURCE / f"{key}.json").read_text())
        roofs = []
        other = [Polygon(survey.pts(p)).buffer(0) for _, p, *_ in data["g"]]
        for height, p, kind, *_ in data["b"]:
            roof = Polygon(survey.pts(p)).buffer(0)
            # Large undivided yards and known commercial roofs stay intact.
            if kind == 1 or (kind == 3 and key in BLOCKS and roof.area < 4300):
                roofs.append(roof)
            else:
                other.append(roof)
        buildings = STRtree(roofs)
        exclude = STRtree(other)
        fitted = []
        for stream in selected(key, data):
            picked = {}
            for poly, height, yaw, pair in stream:
                if pair in picked:
                    continue
                buf = poly.buffer(0.17, join_style=2)
                if not boundary.covers(buf):
                    continue
                if any(
                    len(t.query(buf, predicate="intersects"))
                    for t in (protected, fronts.obstacles, exclude)
                ):
                    continue
                if any(buf.intersects(prior) for prior in fitted):
                    continue
                ids = buildings.query(poly, predicate="intersects")
                if not len(ids):
                    continue
                overlap = union_all([roofs[i] for i in ids]).intersection(poly).area
                if overlap < 0.5 * poly.area:
                    continue
                q = list(poly.exterior.coords)
                x, z = (q[2][0] + q[3][0]) / 2, (q[2][1] + q[3][1]) / 2
                ray = LineString(
                    [(x, z), (x + 8 * math.sin(yaw), z + 8 * math.cos(yaw))]
                )
                if not len(fronts.index.query(ray, predicate="intersects")):
                    continue
                picked[pair] = (poly, height, yaw, buf)
            # Sparse individual structures retain their source outlines. Fit a
            # continuous run only if it has at least two neighbouring plots.
            for (i, side), (poly, height, yaw, buf) in picked.items():
                if sum((i + offset, side) in picked for offset in (-2, -1, 1, 2)) < 2:
                    continue
                fitted.append(poly)
                homes.append([height, survey.pack(poly), round(yaw, 6)])
                masks.append(survey.pack(buf))
                counts[key] += 1
        print(key, counts[key])
    shapes = [Polygon(survey.pts(p)) for _, p, _ in homes]
    tree = STRtree(shapes)
    for i, p in enumerate(shapes):
        assert p.is_valid and Polygon(survey.pts(masks[i])).covers(p)
        assert tree.query(p, predicate="intersects").tolist() == [i]
        assert not len(fronts.obstacles.query(p, predicate="intersects"))
        assert not len(protected.query(p, predicate="intersects"))
    tile = {"b": [[h, p, 1, 0] for h, p, _ in homes]}
    fronts.fit(tile, {i: row[2] for i, row in enumerate(homes)})
    assert len(tile["h"]) == len(homes)
    assert all(
        len(row) == 8 and math.cos(row[6] - home[2]) > 0.999
        for row, home in zip(tile["h"], homes)
    )
    print("Fronts", fronts.counts, "low", sum(h < 5 for h, *_ in homes))
    result = {"places": [], "masks": masks, "homes": homes}
    TARGET.write_text(
        "{\n"
        + ",\n".join(
            f'  "{k}": [\n    ' + ",\n    ".join(json.dumps(p) for p in arr) + "\n  ]"
            for k, arr in result.items()
        )
        + "\n}\n"
    )


if __name__ == "__main__":
    fit()
