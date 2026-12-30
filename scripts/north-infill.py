"""Residential street studies for eight additional northern cells.
Run against the geographic base and registered replacement blocks, before composition.
"""

from collections import Counter
from math import cos, sin, pi, remainder
from pathlib import Path
import json
from shapely import STRtree
from shapely.geometry import Polygon, LineString, Point
from shapely.ops import unary_union


def read(path):
    return json.loads(Path(path).read_text())


def pairs(p):
    return list(zip(p[::2], p[1::2]))


def poly(p):
    return Polygon(pairs(p))


def edge(w, p, *_):
    return LineString(pairs(p)).buffer(abs(w) / 2 + 0.55)


city = read("cities/faisalabad.json")
limit = poly(read("public/cities/faisalabad/index.json")["boundary"]).buffer(0)
registered = []
added_roads = []
for name in city["blocks"]:
    if name == "north-infill":
        continue
    block = read("blocks/" + name + ".json")
    registered.extend(poly(p) for p in block.get("masks", []))
    registered.extend(poly(p) for h, p, *_ in block.get("homes", []))
    registered.extend(
        Point(site["x"], site["z"]).buffer(max(6, site.get("clearance", 0)))
        for site in block.get("places", [])
    )
    added_roads.extend(edge(*r) for r in block.get("roads", []))
prior = STRtree(registered)
counts = Counter()
skip = Counter()
masks = []
plots = []
homes = []


def origin(x, z, angle):
    global frame, key, road, excluded, roof, heights
    frame = x, z, angle
    ix, iz = round(x / 1000), round(z / 1000)
    key = f"{ix}_{iz}"
    roads = added_roads.copy()
    other = []
    residential = []
    heights = []
    # Load across tile edges. Every explicit frontage must meet an existing street.
    for u in range(ix - 1, ix + 2):
        for v in range(iz - 1, iz + 2):
            d = read(f".cache/faisalabad-base/{u}_{v}.json")
            roads.extend(edge(*r) for r in d["r"])
            for h, p, use, source, *_ in d["b"]:
                q = poly(p)
                if use == 1 and q.is_valid and not (source == 1 and h >= 9):
                    residential.append(q)
                    heights.append(h)
                else:
                    other.append(q)
            other.extend(poly(p) for _, p, *_ in d["g"])
    road = STRtree(roads)
    excluded = STRtree(other)
    roof = STRtree(residential)


def world(x, z):
    u, v, a = frame
    return round(u + cos(a) * x + sin(a) * z, 2), round(v - sin(a) * x + cos(a) * z, 2)


def strip(side, near, far, breaks):
    # near and far are the road and rear limits of a run. Each pair of frontage
    # measurements describes one proposed dwelling between successive cuts.
    along = side % 2
    assert (near > far) == (side in [0, 1])
    yaw = remainder(frame[2] + side * pi / 2, 2 * pi)

    def position(a, b):
        return world(b, a) if along else world(a, b)

    for p, q in zip(breaks, breaks[1:]):

        def ring(inset):
            l, r = p + inset, q - inset
            t, b = min(near, far) + inset, max(near, far) - inset
            return [
                w for a, d in ((l, t), (r, t), (r, b), (l, b)) for w in position(a, d)
            ]

        mask = ring(0)
        zone = poly(mask)
        if (
            not limit.covers(zone)
            or len(prior.query(zone, predicate="intersects"))
            or len(excluded.query(zone, predicate="intersects"))
        ):
            skip["edge or other use"] += 1
            continue
        frontage = position((p + q) / 2, near)
        ray = LineString(
            [frontage, (frontage[0] + sin(yaw) * 7, frontage[1] + cos(yaw) * 7)]
        )
        if not len(road.query(ray, predicate="intersects")):
            skip["no frontage"] += 1
            continue
        for inset in [0.23, 0.58, 1.05, 1.62, 2.24]:
            if q - p - inset * 2 < 5.1 or abs(far - near) - 2 * inset < 8:
                break
            outline = ring(inset)
            geom = poly(outline)
            if len(road.query(geom, predicate="intersects")):
                continue
            if geom.area < 53:
                break
            # Keep gaps in occupied runs. Do not turn bare fields, yards or parking into houses.
            areas = [
                (geom.intersection(roof.geometries[j]), j)
                for j in roof.query(geom, predicate="intersects")
            ]
            if not areas or unary_union([g for g, j in areas]).area < 0.16 * geom.area:
                skip["insufficient roof"] += 1
                break
            j = max(areas, key=lambda pair: pair[0].area)[1]
            floors = 1 if heights[j] < 5.25 else 2
            assert zone.covers(geom) and all(g.disjoint(geom) for g in plots)
            masks.append(mask)
            plots.append(geom)
            homes.append([3.58 if floors == 1 else 6.83, outline, round(yaw, 6)])
            counts[key] += 1
            break
        else:
            skip["road"] += 1


# Western sliver of 3_-10. A straight cross street at z=5 meets an angled lane
# at x=24. The southern commercial edge and the adjacent field stay intact.
origin(2582, -10359, -0.708)
strip(2, -60, -30, [-50, -40, -31, -20, -10, -2, 9, 21])
strip(0, 1, -30, [-50, -39, -28, -17, -9, 2, 12, 20])
strip(2, -60, -31, [31, 42, 51, 62, 71, 79, 88, 98, 107])
strip(0, 1, -31, [29, 41, 50, 61, 72, 82, 92, 102, 112])
strip(2, 11, 36, [-49, -40, -31, -22, -12, -3, 6, 18])
strip(2, 9, 36, [29, 43, 52, 62, 73, 82, 91, 102])
strip(0, -68, -101, [-18, -9, 2, 13, 24])

# Millat Road side grid. The centre strip widens at the northwest corner.
origin(1783, -6785, -0.682)
strip(-1, -113, -92, [-39, -28, -18, -8, 1, 12, 22, 33, 44])
strip(1, -71, -92, [-34, -26, -17, -6, 5, 16, 26, 35, 43])
strip(2, -26, 9, [-60, -50, -41, -29, -19, -9, 4])
strip(0, 45, 9, [-58, -49, -38, -28, -17, -7, 2])
strip(2, -23, 11, [16, 27, 36, 47, 57, 66, 75, 82])
strip(0, 49, 11, [15, 25, 34, 44, 54, 63, 73, 80])
strip(2, 59, 93, [14, 24, 34, 43, 54, 65, 76])
strip(0, 135, 99, [12, 22, 32, 43, 57, 65, 75])
strip(0, -33, -66, [17, 29, 41, 50, 61, 72, 84])

# Bawa Chak. North of the factories, two short dead ends interrupt the grain.
origin(47, -6324, -0.72)
strip(2, -102, -68, [-70, -61, -50, -40, -29, -21, -14])
strip(0, -25, -62, [-69, -58, -49, -38, -27, -15])
strip(2, -9, 13, [-74, -63, -54, -44, -35, -25, -17])
strip(0, 37, 13, [-75, -65, -55, -44, -34, -25, -18])
strip(2, -102, -71, [-4, 6, 16, 27, 38, 49, 58, 69])
strip(2, -62, -37, [-4, 6, 14, 24, 35])
strip(0, -12, -37, [-4, 5, 13, 21, 31, 40, 49, 57, 66])
strip(0, 78, 54, [-2, 9, 20, 31, 41, 54, 65, 77])
strip(2, 87, 110, [2, 13, 24, 35, 46, 55, 65])

# Eastern field edge. Here the parallel streets form short, nearly square blocks.
origin(4214, -5834, -0.74)
strip(-1, -123, -110, [-30, -20, -10, -1, 10, 20, 31, 42, 53, 64, 74, 86, 96, 109])
strip(
    1, -98, -110, [-31, -23, -14, -4, 7, 18, 27, 36, 45, 55, 65, 74, 82, 94, 104, 112]
)
strip(-1, -89, -64, [-31, -20, -10, 1, 10, 21, 34, 44, 54, 65])
strip(1, -33, -64, [-29, -19, -9, 4, 14, 25, 36, 46, 57, 65])
strip(2, -16, 11, [0, 9, 18, 24])
strip(0, 37, 11, [0, 8, 17, 24])
strip(1, 60, 34, [-15, -6, 4, 12, 23, 35])
strip(2, -109, -86, [70, 80, 90, 100, 110])
strip(0, -61, -86, [70, 79, 88, 101, 110])
strip(2, -53, -28, [70, 80, 90, 100, 110])
strip(0, -4, -28, [71, 81, 92, 101, 110])
strip(2, 6, 28, [71, 80, 89, 99, 110])
strip(0, 50, 28, [71, 80, 90, 100, 110])
strip(0, 104, 82, [72, 81, 91, 101, 111])

# West of the divided corridor. Stepped lane ends and short rows by the T.
origin(4731, -5939, -0.705)
strip(2, -67, -38, [-90, -81, -72, -62, -52, -45])
strip(0, -10, -38, [-89, -80, -70, -60, -51, -45])
strip(2, -1, 24, [-89, -80, -70, -60, -51, -45])
strip(2, 34, 59, [-88, -77, -67, -55, -46])
strip(
    1,
    -9,
    -34,
    [-122, -112, -100, -92, -82, -74, -66, -55, -44, -34, -24, -14, -4, 5, 16, 24],
)
strip(
    -1, -1, 25, [-119, -109, -99, -88, -77, -67, -57, -47, -36, -27, -18, -7, 3, 15, 26]
)
strip(-1, -37, -14, [72, 81, 90, 100, 112, 122, 132, 142])
strip(-1, 81, 94, [-125, -114, -104, -94, -84, -76, -68, -57, -46, -34, -25, -15, -4])

# Gatti. Narrow strips between the near-parallel east-west lanes.
origin(5692, -5813, -0.73)
strip(2, -139, -106, [-51, -40, -29, -19, -8, 1, 11, 21, 31, 41, 53])
strip(0, -72, -97, [-49, -39, -29, -19, -8, 2, 12, 21, 32, 44, 55])
strip(2, -62, -38, [-49, -39, -28, -19, -8, 2, 14, 26, 39])
strip(0, -4, -28, [-48, -37, -27, -16, -5, 6, 17, 29, 40, 54])
strip(2, 5, 34, [-47, -36, -27, -16, -6, 4, 13, 23, 32, 42, 54])
strip(2, 44, 70, [-48, -38, -30, -19, -8, 3, 14, 23, 32, 43, 54])
strip(
    1,
    -59,
    -81,
    [-117, -106, -96, -86, -74, -63, -53, -42, -32, -21, -10, 2, 12, 22, 32, 43, 51],
)

# West of Millat Road. Omit the school-sized courtyard and the detached green plot.
origin(1730, -4987, -0.703)
strip(
    -1,
    -22,
    -4,
    [
        -120,
        -110,
        -101,
        -91,
        -81,
        -72,
        -63,
        -54,
        -45,
        -34,
        -25,
        -17,
        -8,
        1,
        11,
        22,
        33,
        43,
        52,
        62,
        72,
        80,
    ],
)
strip(
    -1,
    7,
    24,
    [
        -119,
        -108,
        -96,
        -85,
        -76,
        -65,
        -55,
        -44,
        -33,
        -23,
        -13,
        -2,
        8,
        18,
        28,
        38,
        49,
        60,
        71,
        80,
    ],
)
strip(
    1,
    42,
    24,
    [
        -115,
        -105,
        -95,
        -84,
        -74,
        -65,
        -55,
        -45,
        -34,
        -26,
        -15,
        -6,
        4,
        13,
        21,
        32,
        43,
        54,
        65,
        75,
    ],
)
strip(2, 6, 41, [-59, -49, -39, -33])
strip(0, -108, -125, [-109, -99, -89, -78, -68, -56, -45, -34])
strip(2, 90, 117, [-96, -85, -75, -65, -54, -44, -35, -25, -14, -4, 7, 19, 29, 40])
strip(0, -55, -79, [56, 68, 81, 93, 104, 115, 126])

# Northern half of 7_-5. Four residential lanes north of the big institutional
# parcels. Non-domestic roofs are deliberately excluded here.
origin(6860, -5252, -0.716)
strip(
    -1,
    -68,
    -44,
    [
        -122,
        -112,
        -99,
        -88,
        -78,
        -69,
        -59,
        -48,
        -37,
        -26,
        -15,
        -4,
        8,
        19,
        29,
        40,
        50,
        62,
        71,
        82,
        92,
    ],
)
strip(
    1,
    -9,
    -33,
    [
        -121,
        -110,
        -98,
        -88,
        -78,
        -68,
        -57,
        -48,
        -38,
        -27,
        -17,
        -7,
        4,
        14,
        22,
        31,
        41,
        51,
        62,
        72,
        82,
        92,
    ],
)
strip(-1, 3, 27, [-111, -101, -92, -83, -72, -63, -52, -41, -32, -21])
strip(
    1,
    58,
    39,
    [
        -107,
        -97,
        -87,
        -77,
        -67,
        -56,
        -44,
        -34,
        -24,
        -13,
        -3,
        7,
        17,
        27,
        38,
        49,
        60,
        69,
        79,
        91,
        98,
    ],
)
strip(
    -1,
    68,
    91,
    [-126, -116, -105, -94, -84, -72, -60, -48, -37, -26, -16, -6, 6, 18, 29],
)

assert len(counts) == 8
print(dict(counts), len(homes), "homes", dict(skip))
Path("blocks/north-infill.json").write_text(
    json.dumps(
        dict(masks=masks, homes=homes, places=[], roads=[], treeMasks=[]), indent=2
    )
    + "\n"
)
