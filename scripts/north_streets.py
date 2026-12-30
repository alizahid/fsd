"""Measured street bands in the north. Physical plot limits are interpretations.
Run after generating .cache/faisalabad-base. Distances are local metres.
"""

from pathlib import Path
from math import cos, sin, pi, remainder
import json
from shapely.geometry import LineString, Polygon
from shapely import STRtree

masks = []
homes = []
plots = []
counts = {}
blocked = []


def polygon(p):
    return Polygon(list(zip(p[::2], p[1::2])))


for f in Path("blocks").glob("*.json"):
    if f.name == "north-streets.json":
        continue
    blocked.extend(polygon(p) for p in json.loads(f.read_text()).get("masks", []))
prior = STRtree(blocked)


def origin(x, z, a):
    global frame, roads, exclusions, key
    frame = (x, z, a)
    key = f"{round(x/1000)}_{round(z/1000)}"
    counts[key] = 0
    features = []
    protected = []
    for i in range(round(x / 1000) - 1, round(x / 1000) + 2):
        for j in range(round(z / 1000) - 1, round(z / 1000) + 2):
            d = json.loads(Path(f".cache/faisalabad-base/{i}_{j}.json").read_text())
            for w, p, *_ in d["r"]:
                line = LineString(list(zip(p[::2], p[1::2])))
                features.append(line.buffer(abs(w) * 0.5 + 0.55))
            for h, p, kind, *_ in d["b"]:
                if kind != 1:
                    protected.append(polygon(p))
    roads = STRtree(features)
    exclusions = STRtree(protected)


def rect(l, t, r, b):
    x, z, a = frame
    return [
        round(v, 2)
        for u, w in [(l, t), (r, t), (r, b), (l, b)]
        for v in (x + u * cos(a) + w * sin(a), z - u * sin(a) + w * cos(a))
    ]


def strip(facing, l, r, cuts):
    # The two bounds give depth. Cuts are measured in the other axis. A gap
    # between non-adjacent roofs is recorded by using a separate strip.
    for i, (p, q) in enumerate(zip(cuts, cuts[1:])):
        x, t, w, b = (l, p, r, q) if facing % 2 else (p, l, q, r)
        assert q - p > 5
        for setback in [0.22, 0.56, 1.14, 1.73, 2.46]:
            if min(w - x, b - t) - 2 * setback < 4.8:
                break
            footprint = rect(x + setback, t + setback, w - setback, b - setback)
            geom = polygon(footprint)
            if len(roads.query(geom, predicate="intersects")):
                continue
            mask = rect(x, t, w, b)
            zone = polygon(mask)
            if len(prior.query(zone, predicate="intersects")) or len(
                exclusions.query(zone, predicate="intersects")
            ):
                break
            assert all(g.disjoint(geom) for g in plots)
            h = 3.61 if (round(q) + i) % 3 == 0 else 6.86
            masks.append(mask)
            homes.append(
                [h, footprint, round(remainder(frame[2] + facing * pi / 2, 2 * pi), 6)]
            )
            plots.append(geom)
            counts[key] += 1
            break


# Northeastern edge, shoulder of the field and long paired runs before the bend.
origin(824, -9976, -0.73)
strip(2, -30.3, 1, [-91, -80, -71, -60, -49, -40, -32, -23])
strip(0, 1, 36.8, [-91, -81, -73, -65, -55, -45, -35, -23])
strip(2, 44, 81, [-88, -77, -69, -57, -47, -38, -29])
strip(0, 81, 120, [-88, -79, -69, -61, -51, -43, -34, -24])
strip(2, 15, 36, [-17, -7, 5, 16, 26, 36, 46, 56])
# Two tiled blocks beside the offset junction at the north end of Millat Road.
origin(2317, -10017, -0.75)
strip(2, -115, -80, [-5, 5, 17, 28, 40, 50, 61, 73])
strip(0, -80, -44, [-4, 7, 18, 28, 40, 50, 64, 73])
strip(-1, 56, 76, [-35, -26, -14, -3, 8, 17, 28, 39, 50])
strip(1, 26, 48, [-32, -21, -10, -2])
strip(1, 36, 48, [3, 13, 24, 34, 43, 52, 65])
strip(2, 74, 103, [-49, -40, -32, -24])
# Panjwar's irregular T junction. Leave the large courtyard opposite open.
origin(-1091, -7019, -0.36)
strip(-1, -96, -66, [-58, -50, -41, -32, -22, -12, 2])
strip(1, -66, -34, [-56, -48, -37, -26, -18, -9, 1])
strip(-1, -96, -66, [12, 22, 31, 40, 47, 56, 65, 74, 86])
strip(2, 12, 45, [-63, -54, -42])
strip(0, -22, 3, [-1, 8, 16, 25, 33, 43, 53, 65, 76, 87, 99, 110, 120])
# Bajwa Chak, north and east rows around a large irregular open site.
origin(318, -7025, -0.74)
strip(2, -77, -53, [-93, -84, -76, -65, -55, -46, -36, -27, -18, -9, 0, 12])
strip(2, -44, -23, [91, 101, 110, 121, 133, 142])
strip(0, -14, 10, [91, 101, 110, 121, 133, 142])
strip(0, 20, 44, [92, 103, 113, 122, 132, 142])
strip(0, 52, 78, [93, 102, 113, 124, 134, 142])
strip(0, 90, 113, [-148, -138, -128, -117, -108, -99, -89, -79, -70, -61, -55])
# Gokhowal. Open fields interrupt both streets on the west.
origin(2010, -6175, -0.73)
strip(2, -81, -60, [-46, -34, -24, -13, -4, 6, 15, 24, 36])
strip(0, -60, -40, [-45, -33, -23, -14, -4, 6, 16, 27, 35])
strip(2, -78, -56, [46, 56, 68, 79, 90, 100, 111, 124])
strip(0, -56, -40, [56, 68, 78, 89, 101, 114, 124])
strip(2, -32, -7, [-49, -38, -28, -17, -6, 6, 16, 28, 38, 50, 61, 74, 86, 97, 109, 122])
strip(0, -7, 15, [-49, -37, -26, -16, -5, 6, 17, 29, 39, 53, 63, 75, 86, 99, 109, 121])
# Eastern run around the broken collector.
origin(2834, -6134, -0.696)
strip(2, -115, -90, [-26, -13, -5, 4, 14, 22])
strip(2, -80, -57, [-28, -17, -7, 4, 13, 21])
strip(2, -78, -53, [32, 43, 54, 65, 77, 86, 96])
strip(0, -46, -17, [34, 44, 54, 65, 75, 86, 94])
strip(0, 39, 65, [3, 12, 25, 37, 49, 59, 71, 82])
strip(2, 74, 94, [5, 16, 27, 35, 43, 54, 63, 72, 84])
# North of Ghaziabad. Two parallel blocks flank a shared through road.
origin(2947, -5288, -0.71)
strip(-1, -70, -48, [-121, -112, -101, -89, -79, -69, -58, -48, -39, -31, -22, -13, -4])
strip(-1, -36, -15, [-119, -110, -99, -88, -78, -69, -60, -52, -44, -34, -25, -16, -4])
strip(-1, -70, -49, [5, 14, 24, 34, 44, 54, 62])
strip(1, -39, -18, [5, 16, 25, 34, 45, 53, 61])
strip(1, 58, 82, [16, 25, 35, 46, 56, 62, 74, 85, 96, 104, 116])
# Fine back-to-back runs two streets west of the bent junction.
origin(5031, -4875, -0.734)
strip(-1, -92, -70, [-53, -42, -33, -24, -16, -8, 0, 10, 20, 31, 42, 52, 62, 73, 83])
strip(1, -61, -32, [-54, -44, -34, -26, -16, -7, 3])
strip(1, -61, -32, [13, 24, 32, 43, 55, 64, 75, 84, 96, 105, 115])
strip(-1, 41, 65, [-52, -42, -33, -21, -11, 1, 9, 19, 28, 39, 49])
strip(-1, 74, 102, [-55, -46, -36, -25, -17, -8, 3])
# East of Yousaf Abad. Keep the non-residential compound and side access.
origin(5954, -4905, -0.73)
strip(2, -55, -15, [-111, -102, -91, -83, -73, -65, -57, -51])
strip(2, -5, 19, [-111, -103, -91, -81, -70, -61, -52])
strip(0, 28, 52, [-110, -99, -91, -82, -73, -62, -52])
strip(
    1,
    -8,
    16,
    [
        -88,
        -79,
        -70,
        -60,
        -50,
        -39,
        -29,
        -18,
        -6,
        5,
        15,
        26,
        37,
        48,
        61,
        71,
        82,
        93,
        101,
        113,
    ],
)
strip(
    -1,
    71,
    91,
    [-89, -79, -68, -57, -47, -37, -26, -17, -6, 5, 16, 27, 38, 49, 58, 69, 79, 88],
)
# Western side of Sabina Town tile, occupied roofs on both sides of the lane.
origin(7740, -4650, -0.724)
strip(1, -72, -41, [6, 18, 28, 40])
strip(1, -71, -41, [96, 108, 119])
strip(-1, -34, -9, [6, 20, 31, 42, 52, 63])
strip(-1, -34, -9, [76, 86, 98, 109, 121])
print(counts, len(homes), "homes")
Path("blocks/north-streets.json").write_text(
    json.dumps(
        dict(homes=homes, masks=masks, places=[], roads=[], treeMasks=[]), indent=2
    )
    + "\n"
)
