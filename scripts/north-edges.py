"""Residential street studies for the remaining outer districts.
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
lanes = []
for name in city["blocks"]:
    if name == "north-edges":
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
        for v in range(max(-12, iz - 1), iz + 2):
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


def lane(*points, width=3.5):
    """Short visible paths through housing where the street network is incomplete."""
    global road
    coords = [v for pair in points for v in world(*pair)]
    core = LineString(pairs(coords)).buffer(width * 0.5 + 0.2, cap_style=2)
    assert limit.covers(core) and not len(prior.query(core, predicate="intersects"))
    assert not len(excluded.query(core, predicate="intersects"))
    lanes.append([width, coords])
    added_roads.append(edge(width, coords))
    road = STRtree([*road.geometries, added_roads[-1]])
    masks.append(
        [round(a, 2) for pair in list(core.exterior.coords)[:-1] for a in pair]
    )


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
            or any(
                round(v / 1000) != round(frame[i % 2] / 1000)
                for i, v in enumerate(mask)
            )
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
            if not areas or unary_union([g for g, j in areas]).area < 0.28 * geom.area:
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


# 2_-12, the last streets of the village on the south side of the boundary.
origin(1995, -11747, -0.76)
strip(0, 33, 3, [-123, -114, -104, -94, -85, -74, -65, -54])
strip(2, -25, 3, [-123, -113, -102, -92, -83, -74, -65, -55])
# 3_-11, tiny continuation of the next built block.
origin(2604, -10572, -0.72)
strip(-1, 73, 88, [-49, -40, -30, -20, -11, -2, 9, 18])
# West of Kuhala, end of a double row against the farm.
origin(-1627, -9598, -0.4)
strip(2, -78, -42, [-15, -6, 4, 15, 26, 37, 46, 54])
strip(0, 1, -37, [-14, -3, 8, 19, 30, 43, 54])
strip(1, 54, 27, [12, 23, 34, 45, 55, 66, 75, 83])
strip(0, -38, -60, [-74, -63, -52, -42, -33, -23])
strip(2, -80, -61, [-78, -67, -55, -46, -34, -24])
# West side of cultivated strip, roof runs terminate before shops.
origin(335, -9898, -0.72)
strip(0, -13, -39, [-149, -138, -127, -117, -107, -98, -88, -77, -67, -55])
strip(2, -90, -58, [-146, -134, -124, -113, -101, -91, -80, -68, -57, -46])
strip(2, 31, 56, [-120, -109, -98, -87, -76, -65, -54, -44])
strip(0, 7, -21, [62, 74, 83, 95, 105, 113])
strip(-1, 54, 77, [28, 38, 49, 59, 69, 79, 89, 99, 109])
# Northern housing, sufficiently far from the industrial roof groups.
origin(-1670, -9407, -0.4)
strip(0, -27, -59, [-99, -89, -80, -71])
strip(-1, -101, -73, [-90, -80, -70, -60])
strip(0, -27, -58, [-60, -49, -40, -29, -18, -7, 4])
strip(0, -27, -60, [31, 42, 54, 65, 76, 87, 98])
strip(2, -18, 9, [-98, -88, -79, -66, -56, -44, -34, -22, -9, 2, 13])
# Kuhala, tight block directly north of the first full east-west street.
origin(-1391, -9344, -0.4)
strip(2, -131, -95, [-92, -82, -70, -61, -51, -40, -31, -18])
strip(0, -58, -95, [-92, -82, -72, -61, -50, -39, -30, -18])
strip(1, -18, -46, [-48, -38, -27, -16, -6, 5, 15, 21])
strip(-1, -92, -62, [-48, -39, -28, -17, -7, 3, 14, 21])
strip(0, 21, -13, [-7, 4, 15, 26, 38, 49, 58, 65])
strip(2, -49, -14, [-8, 2, 14, 25, 37, 48, 57, 65])
# Two opposite housing flanks by the circular green in the western grid.
origin(-1667, -8195, -0.4)
strip(-1, -42, -22, [-107, -96, -82, -72, -60, -48, -34, -24, -14])
strip(1, -2, -21, [-106, -92, -79, -66, -54, -43, -31, -20])
strip(-1, 7, 25, [-107, -92, -80, -67, -55, -43, -31, -21])
strip(1, 43, 25, [-107, -94, -81, -68, -55, -43, -30, -19])
strip(1, 82, 59, [-105, -92, -79, -65, -54, -42, -31, -18, -5, 8, 19])
strip(-1, 92, 111, [-106, -94, -84, -71, -60, -46, -32, -21, -9, 4, 17])
# Zeenat/Ghafoor grid. Three back streets with short return block on west.
origin(-1056, -7765, -0.40)
strip(2, -108, -81, [-40, -30, -19, -8, 2, 12, 22, 31, 41, 50])
strip(2, -72, -46, [-40, -31, -22, -13, -2, 8, 19, 30, 40, 50])
strip(2, -107, -81, [61, 71, 82, 92, 101, 113, 123])
strip(2, -72, -47, [61, 72, 84, 94, 104, 114, 124, 135, 144])
strip(2, -37, -11, [62, 73, 83, 94, 105, 115, 126, 137, 149])
strip(0, 24, -1, [62, 73, 84, 95, 106, 117, 128, 139, 148])
strip(-1, -89, -69, [-128, -115, -104, -91, -80, -68, -57, -47])
strip(1, -53, -69, [-128, -117, -105, -94, -81, -71, -59, -47])
# Eastern residential finger at the field margin.
origin(1420, -7588, -0.72)
strip(-1, -7, 8, [-80, -70, -60, -50, -40, -30, -20, -10, 1, 12, 23, 34, 45, 56, 66])
strip(1, 19, 8, [-65, -54, -44, -33, -23, -12, -1, 10, 21, 31, 42, 53, 64])
strip(-1, 29, 43, [-4, 8, 21, 32, 43, 54, 65])
strip(1, 55, 43, [5, 17, 29, 42, 53, 66])
# Short triangular wedge beside the outer avenue.
origin(-1618, -7272, -0.4)
strip(1, -12, -31, [-15, -5, 6, 16, 25, 34, 41])
strip(-1, -2, 11, [-15, -5, 5, 16, 26, 37])
strip(1, 21, 11, [-15, -5, 6, 18, 29, 38])
strip(0, 39, 11, [32, 42, 53, 64, 75, 86, 94])
strip(0, 35, 7, [103, 115, 127, 140, 151])
# Paired close rows off the divided road. The commercial ends stay out.
origin(558, -6669, -0.72)
strip(-1, -69, -59, [-72, -62, -51, -40, -30, -20, -11, 0, 11, 22, 34, 46])
strip(1, -49, -59, [-74, -64, -53, -42, -31, -20, -10, 1, 11, 22, 33, 45])
strip(-1, -39, -27, [-63, -54, -44, -35, -25, -15, -5, 5, 16, 26, 37, 48])
strip(1, -17, -27, [-45, -34, -23, -13, -3, 8, 18, 28, 38, 49])
strip(-1, 25, 45, [13, 26, 38, 51, 64, 77, 90, 102])
strip(-1, 56, 72, [17, 29, 41, 52, 65, 78, 91, 105])
strip(1, 83, 72, [24, 35, 46, 57, 68, 79, 90, 101, 112, 122])
# South of the Millat Town cut-off. Retain the dark open field on the west.
origin(2807, -6609, -0.76)
strip(2, -14, 17, [-28, -16, -4, 8, 20, 33, 45, 55])
strip(0, 47, 22, [10, 19, 31, 42, 54])
strip(0, 81, 57, [11, 22, 32, 42, 53])
# A short lane dividing house walls, with an agricultural approach from the west.
origin(4123, -6554, -0.72)
lane((-124, 36.45), (-75, 37.25), (11, 37.90))
strip(0, 34, 16, [-122, -111, -102, -90, -78, -68, -59, -50, -40, -31, -19, -9, 3])
strip(2, 41, 60, [-117, -107, -94, -83, -71, -62, -52, -40, -29, -18, -7])
# Paired blocks above and below the east-west lane north of the bend.
origin(5191, -6669, -0.72)
strip(0, 41, 13, [-89, -80, -68, -60, -48, -37, -26, -16, -5])
strip(0, 42, 14, [7, 16, 25, 36, 48, 58, 69, 80, 91, 104, 116, 125])
strip(-1, 8, 36, [-111, -99, -86, -76, -65, -55, -44, -33, -23, -13, -1, 10])
strip(2, 54, 82, [-10, 2, 12, 24, 37, 48, 60, 71, 82, 94, 105])
strip(0, 120, 93, [-10, -1, 9, 19, 29, 39, 49, 58, 68, 80, 90, 101])
# Compact southern corner, east of turn.
origin(5701, -6594, -0.72)
strip(2, 8, 28, [16, 26, 34, 44, 52, 61])
strip(0, 49, 28, [16, 25, 36, 44, 52, 61])
strip(2, 7, 29, [71, 81, 89, 98, 106, 116])
strip(0, 49, 29, [71, 81, 90, 98, 107, 117])
strip(2, 58, 81, [17, 25, 35, 42, 51, 61])
strip(0, 102, 82, [17, 25, 34, 43, 52, 61])
# Partial garden streets among large open plots.
origin(-1627, -6252, -0.4)
strip(2, -83, -48, [-88, -73, -60, -47, -34, -21, -8, 6, 21])
strip(0, -13, -47, [-60, -46, -32, -17, -4, 9, 22])
strip(0, 60, 32, [-119, -105, -91, -78, -65, -52, -39, -25, -12, 2, 15, 28, 41])
strip(2, 4, 32, [-112, -98, -80, -64, -51, -38, -25, -13, 2, 18, 29])
# Linear settlement beside the fields. The straight access is visible between
# both sets of individual roofs and ends at a short transverse lane.
origin(-835, -5940, -0.724)
lane((-26, -98), (-26, 62.5))
lane((6.55, -88), (6.55, 62.5), width=3.1)
lane((-41, 62.5), (15, 62.5))
strip(1, -29, -42.6, [-91, -80, -70, -61, -51, -40, -28, -15, -5, 6, 18, 29, 41, 50])
strip(
    -1, -23.45, 3.5, [-93, -82, -73, -61, -50, -40, -31, -20, -9, 2, 14, 23, 34, 45, 54]
)
strip(
    -1, 9.2, 22.9, [-85, -75, -66, -56, -46, -36, -26, -15, -6, 4, 14, 24, 36, 46, 58]
)
# Occupied eastern fringe strips west of the road.
origin(7407, -5687, -0.72)
strip(
    1, 5, -24, [-122, -112, -102, -92, -82, -70, -60, -51, -40, -27, -17, -6, 4, 16, 24]
)
strip(1, 44, 24, [13, 26, 38, 50, 62, 75, 89, 100, 111])
strip(1, -46, -65, [-122, -110, -98, -87, -74, -62, -51, -40, -30])
# Eastern edge of the central avenue above the broad undeveloped plots.
origin(7876, -6128, -0.72)
strip(2, -89, -66, [-42, -27, -10, 7, 25, 39])
strip(0, -47, -65, [-42, -25, -8, 9, 25, 38])
strip(0, -1, -35, [-54, -43, -30, -18, -6, 9, 23, 35])
strip(2, 8, 40, [-55, -41, -28, -15, -2, 11, 22, 36])
strip(-1, 51, 70, [-84, -70, -58, -44, -28, -15, -3, 11, 24, 39])
strip(1, 86, 70, [-87, -71, -55, -42, -28, -13, 2, 15, 29, 42])
strip(-1, 96, 117, [-84, -70, -58, -43, -31, -17, -4, 11, 26, 41])
# Judicial Colony tile, south and east of the small circle.
origin(8951, -5798, -0.72)
strip(2, -61, -34, [-5, 8, 20, 32, 45, 57, 70, 85])
strip(0, 18, -15, [-31, -19, -4, 10, 22, 36, 49, 63, 77, 86])
strip(-1, 2, 22, [26, 40, 54, 67, 80, 93, 106, 117, 131])
strip(1, 38, 22, [26, 40, 54, 67, 80, 92, 106, 118, 131])
strip(-1, 48, 69, [28, 42, 57, 72, 86, 101, 114, 128])
strip(1, 86, 69, [28, 42, 57, 72, 86, 101, 114, 128])
# Only the older western stretch of this sheet. The circle is mostly bare.
origin(9588, -5715, -0.72)
strip(-1, -36, -18, [-86, -73, -60, -47, -33, -21, -9])
strip(0, -1, -29, [-78, -67, -56, -46])
strip(2, 9, 37, [-78, -65, -55, -46])
# Visible band of houses south and east of the green rectangle.
origin(-1699, -4879, -0.72)
strip(2, 22, 49, [-130, -115, -100, -85, -69, -55, -43, -29, -15])
strip(0, 73, 50, [-131, -118, -104, -89, -76, -62, -49, -36, -26, -15])
strip(2, -108, -72, [-4, 9, 22, 34, 46, 58, 72, 86, 99, 108])
strip(0, -36, -72, [-4, 9, 22, 34, 46, 58, 72, 86, 99, 108])
strip(-1, -4, 22, [-23, -10, 4, 17, 30, 43, 58, 70, 84, 97, 110, 124])
strip(1, 47, 22, [-24, -8, 7, 23, 39, 55, 71, 88, 102, 118])
strip(-1, 57, 84, [-25, -10, 6, 23, 40, 57, 74, 90, 108, 124])
strip(1, 107, 84, [-25, -9, 7, 23, 40, 57, 74, 90, 108, 124])
# West of Lasani. Avoid the large green and the compound across the avenue.
origin(-1341, -5265, -0.72)
strip(0, 2, -23, [-98, -86, -73, -60, -46, -32, -18])
strip(2, -42, -23, [-97, -83, -71, -57, -44, -33, -18])
strip(0, 2, -25, [-6, 7, 19, 32, 44, 56, 69, 82, 95, 108, 117])
strip(2, -94, -69, [-6, 9, 22, 36, 50, 63, 77, 91, 102, 117])
strip(0, -51, -69, [-6, 9, 22, 36, 50, 63, 77, 91, 102, 117])
# Avoid shop frontage, industrial yards and hospital campus west and south.
origin(323, -5264, -0.72)
strip(
    1,
    -24,
    -52,
    [-103, -91, -78, -66, -53, -41, -28, -14, -2, 10, 21, 32, 44, 54, 67, 79, 91, 103],
)
strip(-1, -14, 12, [-100, -89, -78, -67, -56, -45, -34, -23, -13, -2, 9, 18, 28])
strip(2, -100, -74, [24, 36, 47, 59, 73, 84, 98, 110])
strip(0, -46, -74, [23, 34, 47, 60, 74, 88, 100, 111])
strip(2, 37, 64, [-13, -4, 6, 15, 27, 39, 52, 65, 77])
strip(2, 73, 103, [-13, -2, 9, 20, 31, 36])
# Eastern wedge near the large manufacturing facilities.
origin(4379, -5076, -0.72)
strip(0, -98, -122, [-104, -92, -82, -72, -61, -52, -42, -34])
strip(0, -63, -89, [-119, -108, -97, -86, -76, -66, -55, -43, -35])
strip(0, -31, -55, [-137, -128, -118, -106, -96, -87, -76, -64, -55, -43, -34])
strip(2, -53, -27, [-26, -16, -6, 3, 15, 24, 35, 44, 57, 68, 79, 90, 98])
strip(0, 6, -18, [-22, -11, 2, 13, 24, 34, 44, 56, 67, 79, 90, 100])
strip(-1, -41, -17, [17, 27, 37, 47, 56, 65, 75, 86, 96, 105, 114, 126])
strip(1, 16, -7, [21, 31, 40, 51, 61, 72, 83, 93, 103, 113, 124])
strip(1, 50, 25, [18, 29, 40, 52, 63, 74, 85, 96, 108, 120, 132])
# On the twist of the approach lanes. Preserve large undeveloped interiors.
origin(8646, -5208, -0.76)
strip(1, -65, -86, [-24, -13, -2, 9, 20, 31, 43])
strip(-1, -55, -31, [-40, -27, -14, -1, 12, 25, 38, 51])
strip(0, -28, -56, [33, 43, 53, 63])
strip(1, 21, 1, [-61, -50, -40, -29])
strip(2, 22, 48, [-15, 0, 14, 29, 43, 59])
# West and east banks of the oblique arterial at the outer end of town.
origin(10413, -4681, -0.72)
strip(-1, -82, -59, [-125, -114, -103, -92, -81, -71, -57])
strip(1, -34, -59, [-125, -115, -104, -92, -82, -72, -58])
strip(-1, 33, 57, [-131, -119, -108, -96, -84, -71, -59])
strip(1, 82, 57, [-128, -116, -104, -93, -82, -69, -57])
strip(-1, -82, -59, [-48, -37, -27, -15, -4, 8, 19, 26])
strip(1, -34, -59, [-47, -36, -24, -13, -2, 8, 17, 26])
strip(-1, 32, 57, [-45, -33, -21, -10, 0, 11, 20, 28])
strip(1, 81, 57, [-46, -34, -22, -11, 1, 14, 26])
strip(-1, 32, 57, [39, 50, 60, 70, 82, 94, 104, 114])
strip(1, 81, 57, [39, 50, 60, 70, 82, 94, 104, 114])
origin(10598, -4761, -0.72)
strip(-1, -52, -29, [-112, -101, -90, -78, -66, -56, -45])
strip(1, -4, -29, [-112, -100, -88, -77, -65, -54, -45])
strip(-1, 6, 29, [-110, -98, -86, -74, -61, -50, -43])
strip(1, 53, 29, [-111, -100, -89, -78, -67, -55, -44])
strip(-1, -52, -29, [-35, -25, -15, -5, 6, 17, 28, 40])
strip(1, -4, -29, [-34, -24, -13, -2, 9, 20, 30, 40])
strip(-1, 6, 29, [-35, -25, -14, -3, 8, 19, 30, 41])
strip(1, 52, 29, [-33, -22, -11, 0, 11, 22, 33, 42])
strip(-1, -52, -29, [51, 62, 73, 84, 94, 105, 116, 126])
strip(1, -4, -29, [51, 62, 73, 84, 94, 105, 116, 126])
strip(-1, 6, 29, [52, 63, 74, 85, 96, 106, 116, 127])
strip(1, 51, 29, [52, 63, 74, 85, 96, 106, 116, 127])
print(dict(counts), len(homes), len(lanes), len(counts), "cells", dict(skip))
Path("blocks/north-edges.json").write_text(
    json.dumps(
        dict(homes=homes, masks=masks, roads=lanes, places=[], treeMasks=[]), indent=2
    )
    + "\n"
)
