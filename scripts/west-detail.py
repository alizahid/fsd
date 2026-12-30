"""Register western Faisalabad landmarks and fit narrow plots along studied lanes."""

import json
import math
from pathlib import Path

from shapely import STRtree, union_all
from shapely.affinity import rotate, translate
from shapely.geometry import LineString, Point, Polygon, box

GM = (-3205, -2570, -0.733)
MOSQUE = (-3262, -2494, 0.157)
GCT = (-1820, 3077, -0.731)
MODEL = (-4215, 1950, 0.505)
PARK = (-3237, -1682, -0.682)
GULF = (-4800, 1780, -0.68)
RAZA = (-3210, -1020, -0.73)
places, masks, homes, polygons = [], [], [], []


def world(c, p):
    return translate(rotate(p, -c[2], origin=(0, 0), use_radians=True), *c[:2])


def flat(p):
    return [round(n, 3) for xy in p.exterior.coords[:-1] for n in xy]


def pin(c, model, name, dx, dz, yaw, dist, tilt, height, focus, *aliases):
    p = world(c, Point(dx, dz))
    places.append(
        dict(
            model=model,
            name=name,
            x=round(p.x, 3),
            z=round(p.y, 3),
            yaw=yaw,
            distance=dist,
            tilt=tilt,
            height=height,
            focusY=focus,
            aliases=aliases,
            clearance=0,
        )
    )


def mask(c, shape):
    masks.append(flat(world(c, shape)))


pin(
    GM,
    "gmHospital",
    "General Hospital Ghulam Muhammad Abad",
    18,
    -53,
    -2.11,
    155,
    0.51,
    14,
    6,
    "Government General Hospital GM Abad",
    "Ghulam Mohammad Abad Hospital",
)
pin(
    MOSQUE,
    "golMasjid",
    "Gol Masjid",
    0,
    0,
    1.12,
    185,
    0.54,
    47,
    9,
    "Goal Masjid",
    "Ghulam Muhammad Abad Round Mosque",
    "گول مسجد",
)
pin(
    GCT,
    "gct",
    "Government College of Technology",
    55,
    -58,
    -0.193,
    233,
    0.508,
    12,
    3,
    "GCT Faisalabad",
    "Govt. College of Technology",
    "GCT Samanabad",
)
pin(
    MODEL,
    "modelBazaar",
    "Model Bazaar Jhang Road",
    36,
    62,
    -2.55,
    431,
    0.81,
    14,
    4,
    "Model Bazar Faisalabad",
    "Model Bazaar Faisalabad",
    "ماڈل بازار",
)
pin(
    PARK,
    "rehmatRows",
    "Chudary Rehmat Park",
    0,
    0,
    -0.48,
    151,
    0.74,
    8,
    2,
    "Chaudhry Rehmat Park",
    "Ghulam Muhammad Abad homes",
    "GM Abad",
)
mask(GM, box(-87, -101, 65, -7))
mask(MOSQUE, Point(0, 0).buffer(81, quad_segs=15))
mask(GCT, box(-96, -157, 109, -6))
mask(GCT, Polygon([(-91, -6), (20, -6), (20, 37), (-12, 43), (-91, 36)]))
mask(GCT, box(31, -3, 57, 28))
mask(
    MODEL,
    Polygon(
        [(-95, -12), (-53, -16), (-3, 34), (68, 77), (262, 77), (262, 114), (-46, 134)]
    ),
)
mask(PARK, Polygon([(-39, 47), (-47, -35), (50, -31), (54, 20)]))


def roads(c):
    r = []
    protections = []
    stock = []
    for x in range(round(c[0] / 1000) - 1, round(c[0] / 1000) + 2):
        for z in range(round(c[1] / 1000) - 1, round(c[1] / 1000) + 2):
            file = Path(f".cache/faisalabad-base/{x}_{z}.json")
            if not file.exists():
                continue
            data = json.loads(file.read_text())
            for h, coords, kind, *_ in data["b"]:
                if abs(coords[0] - c[0]) > 430 or abs(coords[1] - c[1]) > 430:
                    continue
                poly = Polygon(list(zip(coords[::2], coords[1::2])))
                if kind in (1, 3):
                    stock.append(poly)
                else:
                    protections.append(poly)
            for _, coords, *_ in data["g"]:
                protections.append(Polygon(list(zip(coords[::2], coords[1::2]))))
            for width, coords, *_ in data["r"]:
                road = LineString(list(zip(coords[::2], coords[1::2])))
                if road.distance(Point(*c[:2])) < 245:
                    r.append(road.buffer(width / 2 + 0.32))
    return union_all(r), STRtree(protections), STRtree(stock)


# Each pair shares a rear wall. Depth and frontage rhythm vary by street.
def lanes(c, groups):
    blocked, sensitive, roofs = roads(c)
    start = len(homes)
    for j, (direction, a, b, v, slope, depth, widths) in enumerate(groups):
        yaw = c[2] + (
            math.atan(slope) + math.pi / 2 if direction == "z" else -math.atan(slope)
        )
        for sign in (-1, 1):
            rhythm = widths if sign == 1 else widths[::-1]
            count = round((b - a) / (sum(widths) / len(widths)))
            parts = [rhythm[i % len(rhythm)] for i in range(count)]
            for i, width in enumerate(parts):
                mid = a + (sum(parts[:i]) + width / 2) * (b - a) / sum(parts)
                w = width * (b - a) * math.hypot(slope, 1) / sum(parts) - 0.22

                def plot(d):
                    offset = sign * (0.23 + d / 2) / math.hypot(1, slope)
                    cross = v + slope * (mid - a) + offset
                    center = mid - slope * offset
                    x, z = (center, cross) if direction == "x" else (cross, center)
                    outline = rotate(
                        box(x - w / 2, z - d / 2, x + w / 2, z + d / 2),
                        c[2] - yaw,
                        origin=(x, z),
                        use_radians=True,
                    )
                    return world(c, outline)

                d = depth - [0.65, 0, 0.25, 0.9, 0, 0.16][(i * sign + j) % 6]
                p = plot(d)
                while blocked.intersects(p) and d > 8:
                    d -= 0.32
                    p = plot(d)
                if blocked.intersects(p) or p.area < 48:
                    continue
                if len(sensitive.query(p, predicate="intersects")):
                    continue
                matches = roofs.query(p, predicate="intersects")
                if (
                    not len(matches)
                    or sum(p.intersection(roofs.geometries[i]).area for i in matches)
                    < p.area * 0.41
                ):
                    continue
                h = 3.74 if (i * sign + 2 * j) % 9 in [1, 4] else 6.86
                homes.append(
                    [
                        h,
                        flat(p),
                        round(
                            math.remainder(
                                yaw + (math.pi if sign < 0 else 0), math.tau
                            ),
                            6,
                        ),
                    ]
                )
                masks.append(flat(p.buffer(0.2, join_style=2)))
                polygons.append(p)
    print(c[:2], len(homes) - start)


lanes(
    PARK,
    [
        ("x", -47, 53, -65, 0.05, 17.2, [9.1, 8.7, 9.4, 8, 9, 10]),
        ("z", -35, 46, -70, 0.042, 14.6, [10, 8, 9.5, 7.6, 9]),
        ("z", -33, 11, 74, 0.027, 13.3, [8, 8, 7, 8, 9]),
        ("x", -32, 50, 63, -0.31, 11.2, [7.4, 7, 6.7, 8.6, 7.7]),
        ("z", -157, -95, 5, -0.032, 14.7, [8.5, 8.2, 7.4, 8.6, 9]),
    ],
)
lanes(
    GULF,
    [
        ("z", -32, 65, -46, -0.05, 17.95, [6.6, 6.9, 7, 8.3, 6.9, 7.7]),
        ("z", -118, 8, 55, -0.05, 13.46, [7, 6.8, 7.5, 8.9, 6.6, 7.3]),
        ("z", -117, 8, 88, -0.051, 12.8, [7.3, 6.9, 7.2, 7, 8.1, 7]),
        ("z", 25, 134, 49, -0.049, 12.6, [6.9, 7.2, 6.5, 7.5, 7, 7.8]),
    ],
)
lanes(
    RAZA,
    [
        ("x", -54, 0, -6.7, 0.001, 12.8, [6.7, 6.8, 7.2, 8.6, 7]),
        ("x", -52, 0, 27, 0.002, 12.3, [7, 7.1, 7.1, 7.1, 7.6, 8.4]),
        ("x", -51, 0, 60, 0.003, 13.1, [6.8, 7, 8.4, 7.1, 7.6]),
        ("x", 18, 144, 27, 0.004, 12.9, [6.4, 6.6, 7.5, 8.1, 7.3, 7.2]),
        ("x", 18, 144, 61, 0.003, 13.1, [7, 6.8, 7.3, 7.5, 8, 7.1]),
        ("x", 18, 144, 96, 0.004, 13.3, [7.3, 7.3, 7.2, 6.4, 7.8]),
    ],
)


def save(name):
    tree = STRtree(polygons)
    for i, p in enumerate(polygons):
        for j in tree.query(p, predicate="intersects"):
            assert i == j, (i, j, p.intersection(polygons[j]).area)
    result = dict(places=places, masks=masks, treeMasks=[], homes=homes, roads=[])
    Path(f"blocks/{name}.json").write_text(
        "{\n"
        + ",\n".join(
            f'  "{k}": [\n    '
            + ",\n    ".join(json.dumps(p, ensure_ascii=False) for p in items)
            + "\n  ]"
            for k, items in result.items()
        )
        + "\n}\n"
    )
    print(name, len(homes), "plots")
    places.clear()
    masks.clear()
    homes.clear()
    polygons.clear()


save("west-detail")

# Maps of the secondary residential streets in the western and southern districts.
A = (-5580, 1120, -0.713)
S = (-4120, 1195, -0.701)
M = (-4130, -1060, -0.68)
N = (-2170, 4080, -0.73)
R = (-2180, 5100, -0.73)
K = (-5180, -1965, -0.70)
lanes(
    A,
    [
        ("z", -126, -69, -97, -0.01, 13.2, [7.8, 7.1, 7.2, 8.3, 8]),
        ("z", -126, -69, -64, -0.015, 13.4, [7.1, 7.2, 7.9, 8, 7.8]),
        ("z", -126, -69, -30, -0.013, 13.2, [6.9, 7.4, 7.4, 7.1, 8.2]),
        ("z", -59, -3, -98, -0.015, 13.2, [7.7, 8.4, 7.2, 7.9]),
        ("z", -59, -3, -65, -0.011, 13.5, [7.1, 7.1, 7, 7.6]),
        ("z", 8, 65, -98, -0.016, 13.1, [7.1, 8.7, 7, 6.5]),
        ("z", 8, 65, -66, -0.013, 13.5, [7, 7.4, 7.5, 8]),
        ("z", 8, 65, -32, -0.015, 13.5, [8, 7.1, 6.9, 7.4]),
        ("z", 8, 65, 1, -0.012, 13.6, [7.2, 7.5, 7.1, 6.6]),
        ("z", 78, 130, -67, -0.019, 13.7, [6.9, 7.1, 7.2, 7.4]),
    ],
)
lanes(
    S,
    [
        ("z", -66, 26, -118.5, 0.003, 13.2, [7.1, 6.9, 7.4, 7.9, 8.6]),
        ("z", -64, -7, -13, -0.014, 14.1, [7.4, 7, 7.1, 6.9, 7.1]),
        ("z", -63, -5, 22, -0.02, 13.9, [7.5, 7.5, 7.7, 7, 8]),
        ("z", -63, -4, 56, -0.017, 13.7, [7.7, 7.1, 7.3, 7.2]),
        ("z", -61, -3, 92, -0.029, 14.1, [7.6, 8.2, 7.6, 7.8]),
        ("z", 40, 163, -27, -0.023, 14.85, [7.1, 8.1, 7.3, 7.1, 6.8, 7.2]),
        ("x", 43, 149, 55, 0.035, 15.9, [7.3, 7.1, 7.2, 7.8, 8.4]),
        ("x", -128, -58, 49, 0.018, 14.3, [7.4, 7.8, 7.4, 7.9]),
    ],
)
lanes(
    M,
    [
        ("z", -144, -86, -65, 0.017, 13.5, [6.7, 7.5, 7.4, 7, 7.5]),
        ("z", -143, -86, -32, -0.01, 12.8, [7.1, 7, 7.6, 7.2]),
        ("z", -143, -84, 1, -0.01, 13.1, [7.2, 7.5, 7.3, 8]),
        ("z", -142, -83, 35, 0.008, 13.2, [7.1, 7.6, 7.5, 7.2]),
        ("z", -73, -15, -66, -0.024, 13.1, [6.9, 7.3, 7.1, 7.2]),
        ("z", -73, -15, -33, -0.024, 12.7, [7.2, 7.2, 7.6, 8.1]),
        ("z", -140, -46, 128, -0.059, 12.2, [6.8, 6.9, 7.1, 7.8]),
    ],
)
lanes(
    N,
    [
        ("z", -92, 42, -41, 0.007, 14.3, [7.5, 8.3, 7.6, 8.2, 8.1]),
        ("x", -15, 72, -44, -0.012, 15.3, [7.9, 8.4, 8.4, 8.7]),
        ("x", -17, 42, -3, -0.016, 15.1, [7.8, 7.2, 8.9, 7.4]),
        ("z", -56, 135, 99, 0.012, 15.1, [8.1, 8.4, 7.9, 7.3, 7.8]),
        ("x", -73, 106, -119, -0.023, 15.7, [8.2, 8.4, 7.2, 7.5, 7.8]),
        ("x", -17, 113, -81, -0.013, 13.7, [7.8, 7.2, 7.3, 8.1, 9.2]),
        ("x", -157, -89, 60, -0.023, 12.2, [7.1, 7.1, 7.7, 7.1]),
    ],
)
lanes(
    R,
    [
        ("x", -150, -79, -20, 0.009, 14.8, [8.6, 8.4, 8.9, 8.2]),
        ("x", -151, -79, 19, 0.007, 14.83, [8.2, 8.6, 8.7, 9.1]),
        ("x", -153, -78, 55, 0.017, 14.82, [8.9, 8.4, 8.1, 8.4]),
        ("x", -59, 34, -10, 0.013, 19.84, [11.4, 12, 12.7, 11.2, 10.8]),
        ("x", -58, 34, -65, -0.013, 20.16, [11.1, 12.2, 12.4, 12]),
    ],
)
lanes(
    K,
    [
        ("x", -98, 45, -24, 0.036, 11.6, [6.9, 7.1, 7.3, 7, 7.5]),
        ("x", -97, 45, 7, 0.04, 12.1, [7.2, 7.8, 7.3, 7, 7.5]),
        ("x", -10, 45, -52, 0.013, 12.6, [7.3, 7.9, 7.2, 7.8]),
        ("z", -148, -77, -92, -0.003, 12.3, [7.1, 6.9, 7.3, 7.5]),
        ("x", -15, 47, 108, 0.025, 13.5, [7.2, 7.5, 7, 7.1]),
    ],
)
save("west-streets")
