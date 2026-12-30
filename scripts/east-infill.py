"""Pair occupied residential streets on nine previously unfitted eastern sheets.

Pass --review 4_-4 to print a base64 JPEG of the aligned reference for that
sheet, with the surveyed coordinate grid and mapped roads superimposed.
For normal generation, the reference imagery isn't needed.
"""

from pathlib import Path
from collections import Counter, defaultdict
import json, math, sys
from shapely import Polygon, LineString, STRtree, union_all, box, prepare

angle = -0.73
c, s = math.cos(angle), math.sin(angle)
base = Path(".cache/faisalabad-base")


def points(p):
    return list(zip(p[::2], p[1::2]))


def center(key):
    x, z = map(int, key.split("_"))
    return x * 1000, z * 1000


def other(key):
    x, z = map(int, key.split("_"))
    for i in range(x - 1, x + 2):
        for j in range(z - 1, z + 2):
            yield f"{i}_{j}"


def roads(key):
    x, z = center(key)
    for neighbor in other(key):
        t = base / f"{neighbor}.json"
        if not t.exists():
            continue
        for w, p, *_ in json.loads(t.read_text())["r"]:
            yield w, [
                ((a - x) * c - (b - z) * s, (a - x) * s + (b - z) * c)
                for a, b in points(p)
            ]


def review(key):
    from PIL import Image, ImageDraw, ImageFont
    import base64, io

    src = Image.open(f".cache/recon/{key}.jpg")
    im = src.transform(
        (1400, 1400),
        Image.Transform.AFFINE,
        (0.9 * c, 0.9 * s, 450 - 630 * (c + s), -0.9 * s, 0.9 * c, 450 - 630 * (c - s)),
        Image.Resampling.BICUBIC,
    )
    d = ImageDraw.Draw(im, "RGBA")
    for w, p in roads(key):
        d.line(
            [(a + 700, b + 700) for a, b in p],
            fill=(
                (98, 255, 198, 169)
                if 2 < w < 6
                else (54, 220, 245, 191) if 6 <= w < 8 else (255, 90, 76, 168)
            ),
            width=1 if abs(w) < 6 else 3,
        )
    for a in range(0, 1401, 50):
        for b in range(0, 1401, 50):
            d.ellipse((a - 1, b - 1, a + 1, b + 1), fill="#ffe900")
            if a % 100 == 0 and b % 100 == 0:
                d.text(
                    (a, b),
                    f"{a-700},{b-700}",
                    fill="white",
                    font=ImageFont.load_default(11),
                    stroke_width=1,
                    stroke_fill="#444",
                )
    out = io.BytesIO()
    im.resize((1120, 1120)).save(out, format="JPEG", quality=83)
    print(base64.b64encode(out.getvalue()).decode())


if "--review" in sys.argv:
    review(sys.argv[2])
    exit()

# Locally aligned windows, x/z metres relative to the sheet centre. 'v'
# follows the vertical streets in the rotated view and 'h' the horizontal
# ones. The final number is the average observed frontage module in metres.
windows = {
    "4_-4": [
        ["v", -245, -520, -48, -321, 7.5],
        ["v", -449, -67, -210, 102, 7.1],
        ["v", -335, -191, -252, -45, 7.4],
        ["h", -213, -114, -90, 1, 7.8],
        ["v", -216, -5, -20, 104, 7.6],
        ["v", -425, 90, -183, 297, 7.8],
        ["v", -180, 173, -102, 302, 7.5],
        ["v", -4, 308, 139, 523, 7.9],
        ["h", -154, 506, 3, 666, 7.7],
    ],
    "4_-3": [
        ["v", -627, -151, -456, 3, 7.2],
        ["v", -560, 42, -455, 173, 7],
        ["h", -449, 73, -375, 250, 7.1],
        ["v", -394, 248, -312, 361, 8],
        ["v", -221, -404, -54, -264, 8.3],
        ["h", -65, -406, 89, -209, 7.6],
        ["v", -79, -222, 31, -122, 7.2],
        ["v", -112, -40, -3, 212, 7.4],
        ["v", -45, 45, 67, 244, 7.3],
        ["h", 44, 39, 162, 193, 7.6],
        ["v", 132, -130, 336, 133, 7.1],
        ["h", 355, -49, 454, 62, 8.4],
        ["v", 351, 198, 489, 319, 7.6],
        ["v", 230, 192, 358, 381, 7.2],
        ["v", 13, 279, 179, 380, 7.3],
        ["h", -37, 478, 148, 603, 7.7],
    ],
    "4_-2": [
        ["v", -167, -570, 30, -307, 7.6],
        ["h", -322, -481, -45, -370, 8.6],
        ["v", 66, -350, 264, -199, 8.2],
        ["v", -562, -163, -447, 2, 7.6],
        ["h", -607, -14, -510, 110, 8],
        ["v", -322, -196, -102, -72, 6.8],
        ["v", -321, -75, 22, 132, 7.2],
        ["h", -383, -106, -302, 2, 7.1],
        ["h", -82, -162, 27, -92, 6.9],
        ["v", 28, -47, 225, 128, 7.2],
        ["h", 224, -146, 325, -57, 7.9],
        ["v", -306, 120, -49, 305, 7.3],
        ["v", -42, 120, 285, 324, 7.1],
        ["v", -261, 311, 213, 441, 7.4],
        ["v", -153, 441, 37, 610, 7.5],
        ["h", 50, 436, 191, 552, 7.4],
    ],
    "5_0": [
        ["v", -404, -319, -242, -181, 7.4],
        ["v", -550, -102, -267, 40, 7.3],
        ["v", -195, -355, -52, -179, 8],
        ["v", 109, -362, 366, -218, 7.3],
        ["h", -12, -228, 99, -39, 7.2],
        ["h", 109, -212, 471, -28, 7.9],
        ["v", 385, -98, 456, 19, 8],
        ["v", 421, 72, 578, 179, 8],
        ["v", -341, 117, -254, 349, 7.7],
        ["h", -465, 109, -335, 214, 7.2],
        ["v", -222, 315, 36, 501, 8.6],
        ["v", 154, 239, 418, 312, 7.8],
        ["h", 92, 316, 245, 452, 7.5],
        ["h", 105, 451, 194, 498, 7.3],
    ],
    "6_0": [
        ["v", -218, -467, 20, -384, 7.9],
        ["v", -277, -272, -92, -198, 7.5],
        ["v", -333, -226, -200, -40, 8.1],
        ["h", -436, -36, -339, 287, 7.8],
        ["h", -170, -11, 19, 291, 7.8],
        ["h", -509, 9, -405, 146, 7.4],
        ["v", 181, -181, 283, -37, 7.5],
        ["v", 218, -359, 389, -198, 8.1],
        ["v", -287, 87, -189, 297, 7.6],
        ["v", -258, 317, -202, 420, 7.2],
        ["v", 33, 312, 223, 438, 8.1],
        ["v", 377, 35, 451, 286, 7.7],
        ["h", -92, 490, 31, 574, 7.4],
    ],
    "5_1": [
        ["v", -192, -545, -77, -444, 7.6],
        ["h", -375, -381, -89, -121, 7.4],
        ["h", -472, -225, -327, -97, 7.6],
        ["v", -562, -189, -431, -74, 8],
        ["h", -531, -48, -219, 52, 7.6],
        ["v", -493, 55, -228, 181, 7.3],
        ["h", -425, 183, -235, 342, 7.4],
        ["v", 135, -272, 421, -95, 8.7],
        ["h", 296, 12, 593, 152, 7.3],
        ["h", 119, 43, 245, 212, 7.1],
        ["h", 290, 111, 452, 231, 7.5],
        ["h", -222, 237, 111, 430, 7.4],
        ["v", 111, 235, 257, 360, 7.3],
        ["h", 43, 368, 245, 503, 7.6],
        ["v", -159, 453, 43, 569, 7.4],
    ],
    "5_2": [
        ["v", -61, -613, 81, -516, 8.1],
        ["h", 91, -392, 177, -177, 7.9],
        ["v", 213, -398, 363, -261, 7.7],
        ["h", 107, -175, 278, 153, 7.3],
        ["v", 390, -174, 536, -38, 7.6],
        ["h", 113, 162, 190, 449, 7.2],
        ["h", 213, 306, 344, 408, 7.4],
        ["v", -531, 45, -400, 142, 7.2],
        ["h", -352, -114, -272, 144, 7.6],
    ],
    "4_3": [
        ["h", -257, -469, -81, -259, 7.1],
        ["v", -387, -331, -306, -243, 7.4],
        ["v", 111, -546, 182, -259, 8.3],
        ["h", -560, -188, -488, -83, 7.1],
        ["v", -624, -63, -564, 81, 7.3],
        ["v", -411, -205, -318, 71, 8.1],
        ["v", -349, 205, -269, 306, 8.4],
        ["v", 103, 244, 198, 405, 8.1],
        ["h", -227, 319, -113, 448, 7.3],
    ],
    "6_3": [
        ["v", -209, -555, 45, -503, 7.6],
        ["v", -214, -480, -68, -266, 7.3],
        ["h", 51, -426, 149, -242, 7.2],
        ["v", 173, -412, 313, -239, 7.4],
        ["v", -443, -184, -368, 59, 7.2],
        ["v", 53, -232, 328, 67, 9.6],
        ["v", 53, 96, 328, 352, 9.6],
    ],
}


def polygon(p):
    g = Polygon(points(p))
    return g if g.is_valid else g.buffer(0)


def clearances():
    # Existing block masks, fitted houses and road additions take precedence.
    avoid = []
    roofs = []
    heights = []
    links = []
    for f in sorted(Path("blocks").glob("*.json")):
        if f.stem == "east-infill":
            continue
        t = json.loads(f.read_text())
        avoid.extend(polygon(p) for p in t.get("masks", []))
        avoid.extend(polygon(p) for _, p, *_ in t.get("homes", []))
        links.extend(t.get("roads", []))
    for k in sorted({u for key in windows for u in other(key)}):
        ref = base / (k + ".json")
        if not ref.exists():
            continue
        t = json.loads(ref.read_text())
        links.extend(t["r"])
        for h, p, kind, src, *_ in t["b"]:
            g = polygon(p)
            if kind != 1 or (src == 1 and h >= 9) or g.area > 950:
                avoid.append(g)
            elif g.area > 18:
                roofs.append(g)
                heights.append(h)
        # Point-of-interest and district overrides are in the conformed
        # city tiles. Protect schools, shopping streets, parks and workshops.
        data = json.loads(Path("public/cities/faisalabad", k + ".json").read_text())
        avoid.extend(polygon(p) for h, p, kind, *_ in data["b"] if kind != 1)
        avoid.extend(polygon(p) for _, p, *_ in data.get("sites", []))
        avoid.extend(polygon(p) for _, p in data["g"])
    for w, p, *_ in links:
        if w and len(p) >= 4:
            avoid.append(LineString(points(p)).buffer(abs(w) / 2))
    return STRtree(avoid), STRtree(roofs), heights


def samples(lines, along, lo, hi):
    # Sample at the centre of each frontage. Require a real street either
    # side of this row and interpolate its mapped bends instead of using
    # a repeated block depth.
    result = []
    for a, b, m, n, w in lines:
        if a <= along < b:
            value = m + (n - m) * (along - a) / (b - a)
            if lo - 3 <= value <= hi + 3:
                result.append((value, w))
    return sorted(result)


def candidates(key):
    refs = {"v": [], "h": []}
    origin_x, origin_z = center(key)
    for w, p in roads(key):
        if not 2.4 <= w <= 6.5:
            continue
        for (x, z), (u, v) in zip(p[:-1], p[1:]):
            if abs(x - u) < 0.085 * abs(z - v):
                axis = "v"
                x, z, u, v = z, x, v, u
            elif abs(z - v) < 0.085 * abs(x - u):
                axis = "h"
            else:
                continue
            if x > u:
                x, z, u, v = u, v, x, z
            refs[axis].append((x, u, z, v, w))
    for index, (axis, x, z, u, v, avg) in enumerate(windows[key]):
        vertical = axis == "v"
        if vertical:
            x, z, u, v = z, x, v, u
        count = round((u - x) / avg)
        # Occasional slightly broader gates in a run of narrower plots.
        weights = [
            (0.98, 1, 0.96, 1.04, 1.12, 0.97, 1)[(j + index) % 7] for j in range(count)
        ]
        step = (u - x) / sum(weights)
        start = x

        def rectangle(l, r, low, high):
            out = []
            for a, b in [(l, low), (r, low), (r, high), (l, high)]:
                if vertical:
                    a, b = b, a
                out.extend(
                    [
                        round(origin_x + c * a + s * b, 3),
                        round(origin_z - s * a + c * b, 3),
                    ]
                )
            return out

        for factor in weights:
            end = start + factor * step
            cross = samples(refs[axis], (start + end) / 2, z, v)
            for (first, w), (last, d) in zip(cross[:-1], cross[1:]):
                if not 24.5 <= last - first <= 54:
                    continue
                front = first + w / 2 + 1.06
                back = last - d / 2 - 1.06
                middle = (front + back) / 2
                for near, far, sign in [(front, middle, -1), (middle, back, 1)]:
                    heading = angle + (
                        sign * math.pi / 2 if vertical else math.pi if sign < 0 else 0
                    )
                    shape = rectangle(
                        start + 0.135, end - 0.135, near + 0.14, far - 0.14
                    )
                    mask = rectangle(
                        start - 0.035, end + 0.035, near - 0.04, far + 0.04
                    )
                    yield index, shape, mask, round(heading, 6)
            start = end


def generate():
    keep, source, heights = clearances()
    outline = polygon(
        json.loads(Path("public/cities/faisalabad/index.json").read_text())["boundary"]
    )
    prepare(outline)
    homes = []
    masks = []
    accepted = []
    grid = defaultdict(list)
    for key in windows:
        before = len(homes)
        readable_streets = STRtree(
            [
                LineString(points(p))
                for w, p, *_ in json.loads((base / (key + ".json")).read_text())["r"]
                if 2.4 <= w <= 6.5
            ]
        )
        selected = Counter()
        cx, cz = center(key)
        bounds = box(cx - 499.9, cz - 499.9, cx + 499.9, cz + 499.9)
        for index, p, q, yaw in candidates(key):
            mask = polygon(q)
            if (
                not outline.covers(mask)
                or not bounds.covers(mask)
                or len(keep.query(mask, predicate="intersects"))
            ):
                continue
            lot = polygon(p)
            x, z = map(math.floor, (lot.centroid.x / 40, lot.centroid.y / 40))
            if any(
                lot.intersects(g)
                for i in range(x - 1, x + 2)
                for j in range(z - 1, z + 2)
                for g in grid[i, j]
            ):
                continue
            hits = [
                (source.geometries[i].intersection(lot), heights[i])
                for i in source.query(lot, predicate="intersects")
            ]
            if not hits:
                continue
            covered = union_all([g for g, h in hits]).area
            if covered < max(45, 0.645 * lot.area):
                continue
            h = sum(a.area * b for a, b in hits) / sum(a.area for a, b in hits)
            # Check the emitted, rounded geometry in city coordinates as
            # well as the rotated street interpolation used to propose it.
            u, v = lot.centroid.coords[0]
            ray = LineString([(u, v), (u + math.sin(yaw) * 18, v + math.cos(yaw) * 18)])
            if not len(readable_streets.query(ray, predicate="intersects")):
                continue
            grid[x, z].append(lot)
            accepted.append(lot)
            homes.append([3.81 if h < 5.65 else 6.88, p, yaw])
            masks.append(q)
            selected[index] += 1
        print(
            key,
            len(homes) - before,
            "homes in",
            len(selected),
            "windows",
            dict(selected),
        )
    tree = STRtree(accepted)
    for shape, q in zip(accepted, masks):
        assert outline.covers(polygon(q))
        assert len(tree.query(polygon(q), predicate="intersects")) == 1
        assert len(tree.query(shape, predicate="intersects")) == 1
        assert not len(keep.query(shape, predicate="intersects"))
    print(len(homes), "placements")

    def encode(arr):
        return (
            "[\n"
            + ",\n".join("  " + json.dumps(g, separators=(",", ":")) for g in arr)
            + "\n]"
        )

    Path("blocks/east-infill.json").write_text(
        '{\n"places":[],\n"homes":'
        + encode(homes)
        + ',\n"masks":'
        + encode(masks)
        + "\n}\n"
    )


if __name__ == "__main__":
    generate()
