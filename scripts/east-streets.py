"""Re-fit individual rows to rotated street coordinates in the eastern survey."""

import json, math
from pathlib import Path
from collections import Counter
from shapely import Polygon, LineString, STRtree, union_all


def pts(p):
    return list(zip(p[::2], p[1::2]))


def flat(poly):
    return [round(x, 3) for v in list(poly.exterior.coords)[:-1] for x in v]


def localpoint(x, z):
    return (cx + x * c + z * s, cz - x * s + z * c)


def rect(x, z, u, v):
    return Polygon([localpoint(i, j) for i, j in [(x, z), (u, z), (u, v), (x, v)]])


homes = []
masks = []
sites = []
done = []
statistics = Counter()
roads = []
sources = []
heights = []
protected = []


def read():
    for f in Path("blocks").glob("*.json"):
        if f.stem == "east-streets":
            continue
        b = json.loads(f.read_text())
        protected.extend(Polygon(pts(g)) for g in b.get("masks", []))
        for w, g, *_ in b.get("roads", []):
            if w > 0:
                roads.append(LineString(pts(g)).buffer(w / 2))
    # Check the base, plus point-of-interest and landuse classifications
    # in the conformed dataset. An existing non-residential use always wins.
    for key in json.load(open("surveys/faisalabad/east.json")):
        b = json.loads(Path(".cache/faisalabad-base", key + ".json").read_text())
        for w, g, *_ in b["r"]:
            if w:
                roads.append(LineString(pts(g)).buffer(abs(w) / 2))
        for h, g, k, *_ in b["b"]:
            p = Polygon(pts(g))
            if not p.is_valid:
                p = p.buffer(0)
            if k == 1:
                sources.append(p)
                heights.append(h)
            else:
                protected.append(p)
        t = json.loads(Path("public/cities/faisalabad", key + ".json").read_text())
        for h, g, k, *_ in t["b"]:
            if k != 1:
                protected.append(Polygon(pts(g)))


read()
keep = STRtree(protected + roads)
idx = STRtree(sources)


def frame(x, z, a):
    global cx, cz, yaw, c, s
    cx, cz, yaw, c, s = x, z, a, math.cos(a), math.sin(a)
    sites.append((x, z))


def pair(axis, first, last, start, end, n, widths=(1.0, 1.0, 1.0, 1.0)):
    """Two opposite streets and the extent of this continuous run of roofs."""
    mean = (first + last) / 2
    weights = [widths[j % len(widths)] for j in range(n)]
    step = (end - start) / sum(weights)
    along = start
    for factor in weights:
        right = along + factor * step
        for low, high, sign in [(first + 3.6, mean, -1), (mean, last - 3.6, 1)]:
            if axis == "h":
                x, z, u, v = along, low, right, high
                angle = yaw + (math.pi if sign < 0 else 0)
            else:
                x, z, u, v = low, along, high, right
                angle = yaw + sign * math.pi / 2
            outline = rect(x + 0.14, z + 0.14, u - 0.14, v - 0.14)
            mask = rect(x - 0.06, z - 0.06, u + 0.06, v + 0.06)
            if len(keep.query(mask, predicate="intersects")):
                continue
            hits = [
                (i, sources[i].intersection(outline))
                for i in idx.query(outline, predicate="intersects")
            ]
            if not hits:
                continue
            coverage = union_all([g for _, g in hits]).area
            if coverage < max(42, outline.area * 0.60):
                continue
            if any(outline.intersects(g) for g in done):
                continue
            # Avoid garden sheds and the false positives where a wide
            # industrial roof sits across the entire depth of a block.
            if any(sources[i].area > 950 and g.area > 15 for i, g in hits):
                continue
            height = sum(heights[i] * g.area for i, g in hits) / sum(
                g.area for i, g in hits
            )
            done.append(outline)
            homes.append(
                [3.81 if height < 5.65 else 6.88, flat(outline), round(angle, 6)]
            )
            masks.append(flat(mask))
            statistics[cx] += 1
        along = right


# Western Malik Pur. North of the kink a series of short vertical runs ends
# above two horizontal streets. The broader southern runs back onto a ground.
frame(5050, -3810, -0.73)
pair("v", -150, -118, -162, 158, 36)
pair("v", -118, -78, -169, -95, 8)
pair("v", -78, -35, -169, -95, 8)
pair("v", -34, 8, -167, -123, 5)
pair("v", -116, -79, 38, 159, 15)
pair("v", -78, -33, 35, 158, 15, (1, 1, 1.22))
pair("v", -33, 1, 34, 159, 16)
pair("v", 1, 35, 20, 156, 17)
pair("v", -16, 17, -108, 8, 14)
pair("v", 35, 69, -97, 68, 19)
pair("v", 69, 107, -96, 68, 20)
for a, b in [(76, 119), (119, 166)]:
    pair("h", a, b, 41, 101, 7)
for a, b in [(-90, -57), (-57, -22), (-22, 12)]:
    pair("h", a, b, -102, -20, 10)

# Eastern Malik Pur. Keep the central north-south clearing empty. Paired
# rows change direction across the interrupted horizontal through street.
frame(5640, -4030, -0.73)
for a, b in [(-167, -133), (-133, -100), (-100, -67), (-67, -33)]:
    pair("h", a, b, -184, -15 if a < -100 else -49, 20 if a < -100 else 16)
for a, b in [(-10, 25), (25, 61), (61, 91), (91, 124), (124, 161)]:
    pair("v", a, b, -138, 47, 22)
pair("v", -159, -126, -9, 48, 7)
pair("v", -126, -93, -19, 48, 8)
pair("v", -93, -42, -25, 48, 8)
for x0, x1 in [(-132, -89), (-81, -30), (-21, 25), (35, 85), (95, 129)]:
    pair("h", 55, 103, x0, x1, round((x1 - x0) / 8))
    pair("h", 103, 161, x0, x1, round((x1 - x0) / 9))

# North bank east of the institutional campus. The long roads on this
# side of the canal have much narrower houses in the two central strips.
frame(6990, -4180, -0.74)
pair("v", -160, -101, -167, 122, 33)
for x0, x1 in [(-94, -17), (-8, 12)]:
    pair("h", -176, -141, x0, x1, round((x1 - x0) / 7))
for a, b in [(-141, -107), (-107, -58), (-58, -24), (-24, 5), (5, 59)]:
    end = 14 if a == -141 else 134
    pair(
        "h",
        a,
        b,
        -95,
        end,
        round((end + 95) / (9 if a in [-107, 5] else 7.25)),
        (1, 1, 0.92, 1, 1.18),
    )

# North of Jaranwala Road. Retain the open strip beside the larger
# compounds and use the slender paired roof rows west of it.
frame(6510, 1680, -0.75)
for a, b in [(-78, -44), (-44, -9), (-8, 24), (24, 54)]:
    pair("v", a, b, -156, -6, 19)
for a, b in [(-74, -42), (-42, -4), (-4, 27)]:
    pair("v", a, b, 10, 183, 21, (1, 1, 0.89, 1.22))
pair("h", 71, 106, -206, -147, 7)
pair("h", -140, -110, 62, 134, 9)

# The southern green edge. Short rows on a broken grid run west of the
# diagonal. The long strip of open plots east of the road stays untouched.
frame(3920, 3730, -0.73)
pair("v", -15, 21, -131, -44, 10)
pair("v", -81, -45, -59, 137, 21)
pair("v", -45, -14, -52, 29, 9)
pair("v", -45, -20, 51, 127, 10)
pair("h", -140, -87, 112, 188, 8)
pair("h", 108, 140, -139, -88, 6)
pair("h", -88, -42, 113, 177, 6)
for a, b in [(37, 70), (70, 105), (105, 139)]:
    pair("h", a, b, 37, 78, 5)
# Check the sparse comb of already built lots well south of the green belt.
frame(3680, 6410, -0.72)
for a, b in [(23, 69), (69, 115), (125, 167)]:
    pair("v", a, b, -141, -67, 6)
for a, b in [(69, 120), (120, 166)]:
    pair("v", a, b, -54, 11, 5)

# Two agricultural gaps separate this detached cluster from the comb.
frame(3670, 6070, -0.72)
for a, b in [(-114, -64), (-64, -27), (-27, 10), (10, 46)]:
    pair("v", a, b, 88, 170, 8)
for a, b in [(-107, -54), (-54, 0), (0, 53), (53, 92)]:
    pair("v", a, b, -171, -89, 7)
# Short narrow cross lanes between two much broader avenues.
frame(3750, 4490, -0.73)
for a, b in [
    (-160, -125),
    (-125, -91),
    (-91, -60),
    (-60, -23),
    (-23, 12),
    (12, 49),
    (49, 82),
    (82, 119),
    (119, 150),
]:
    pair("h", a, b, -52, 32, 10, (1, 1, 1.25, 0.88))
pair("v", 36, 72, -141, -29, 12)
pair("v", 79, 124, 41, 144, 10)
pair("v", -141, -109, 43, 134, 10)
# Southeast fringe. Keep the undeveloped western half empty.
frame(4680, 6130, -0.74)
for a, b in [(-93, -49), (-49, 1), (2, 60), (61, 116)]:
    pair("v", a, b, 5, 62, 6)
    pair("v", a, b, 74, 132, 6)
pair("v", 60, 114, -60, -6, 5)

assert all(
    len(keep.query(Polygon(pts(g)), predicate="intersects")) == 0 for _, g, _ in homes
)
tree = STRtree([Polygon(pts(g)) for _, g, _ in homes])
assert all(len(tree.query(p, predicate="intersects")) == 1 for p in tree.geometries)
print(len(homes), statistics)
with Path("blocks/east-streets.json").open("w") as f:
    for header, records in [('{"places":[],\n"homes":', homes), (',\n"masks":', masks)]:
        f.write(
            header
            + "[\n"
            + ",\n".join("  " + json.dumps(g, separators=(",", ":")) for g in records)
            + "\n]"
        )
    f.write("\n}\n")
