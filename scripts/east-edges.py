"""Edge survey. Pair visually confirmed eastern residential street runs.

Pass --review 10_0 6_4 9_0 11_-4 to print a base64 JPEG of the aligned reference for that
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
    bounds = json.loads(Path("public/cities/faisalabad/index.json").read_text())[
        "boundary"
    ]
    ox, oz = center(key)

    def projected(boundary):
        return [
            ((x - ox) * c - (z - oz) * s + 700, (x - ox) * s + (z - oz) * c + 700)
            for x, z in points(boundary)
        ]

    d.line(projected(bounds), fill=(250, 40, 235, 255), width=6)
    for path in Path("blocks").glob("*.json"):
        if path.stem == "east-edges":
            continue
        for p in json.loads(path.read_text()).get("masks", []):
            if abs(ox - p[0]) < 1400 and abs(oz - p[1]) < 1400:
                d.polygon(projected(p), fill=(40, 120, 245, 144))
    d.rectangle((10, 10, 230, 61), fill="#d4d6e5")
    d.text((37, 12), key, fill="black", font=ImageFont.load_default(42))
    return im


def montage(names):
    import base64, io
    from PIL import Image

    out = io.BytesIO()
    im = Image.new("RGB", (1120, 1120))
    for j, name in enumerate(names):
        im.paste(review(name).resize((560, 560)), (560 * (j % 2), 560 * (j // 2)))
    im.save(out, format="JPEG", quality=83)
    print(base64.b64encode(out.getvalue()).decode())


if "--review" in sys.argv:
    montage(sys.argv[2:6])
    exit()

# Locally aligned windows, x/z metres relative to the sheet centre. 'v'
# follows the vertical streets in the rotated view and 'h' the horizontal
# ones. The final number is the average observed frontage module in metres.
windows = {
    "6_1": [
        ["v", -302, -432, -65, -145, 8.1],
        ["h", -290, 230, 15, 463, 8.4],
        ["v", 248, -55, 373, 268, 7],
        ["h", 390, -160, 515, -72, 8],
        ["v", -565, -207, -462, -97, 8.3],
        ["h", -172, 460, 23, 553, 7.3],
        ["v", 35, 3, 110, 183, 8],
    ],
    "8_2": [],
    "5_-2": [
        ["h", -87, -375, 95, -202, 8.1],
        ["v", 113, -377, 285, -212, 9.4],
        ["h", 108, -187, 408, 20, 9.8],
        ["h", 235, 23, 523, 153, 9.7],
        ["v", -95, 233, 203, 465, 8.3],
        ["h", -612, -62, -382, 63, 9.7],
        ["h", 268, 233, 425, 340, 8.8],
    ],
    "7_3": [["v", -640, -115, -472, 80, 7.2], ["h", -530, -52, -457, 135, 7]],
    "7_-3": [
        ["v", -27, -130, 268, 173, 7.4],
        ["v", 290, -310, 490, -15, 7.2],
        ["h", -102, 310, 100, 513, 7.8],
        ["h", -407, -285, -107, -167, 10],
        ["v", -180, -460, -80, -292, 10],
        ["v", -317, -17, -237, 165, 9.6],
    ],
    "5_3": [
        ["v", -497, -250, -390, 78, 8.1],
        ["h", -465, 78, -240, 325, 7.7],
        ["v", 278, -237, 448, 68, 12.5],
        ["v", 145, 115, 295, 240, 12],
        ["h", -307, -410, -212, -272, 9.9],
    ],
    "8_-3": [
        ["v", -387, 75, -65, 173, 7.2],
        ["h", -385, 178, 165, 510, 7.5],
        ["v", -322, 205, -40, 393, 7.2],
        ["v", -32, 213, 205, 508, 7.5],
    ],
    "7_1": [
        ["h", 45, 230, 383, 445, 7.4],
        ["v", 90, 255, 275, 423, 8.1],
        ["v", 140, -52, 228, 223, 8],
        ["v", -192, -92, -15, 150, 8.2],
        ["v", 333, -57, 598, 153, 9.4],
        ["h", -40, 438, 98, 595, 7.1],
    ],
    "5_-3": [
        ["v", -172, -595, 105, -487, 7.9],
        ["v", -210, -455, -92, -295, 8.9],
        ["v", -315, 275, -67, 420, 7.3],
        ["h", -277, 285, -55, 483, 8.1],
        ["v", -57, 285, 100, 488, 9.4],
    ],
    "6_-2": [
        ["v", -432, -295, -137, -20, 8.4],
        ["v", -562, -57, -147, 88, 9.7],
        ["h", -500, -180, -172, 5, 8.2],
        ["v", -290, 358, -82, 510, 10],
        ["h", -110, 473, 158, 625, 8.3],
        ["v", 378, -30, 570, 98, 8.3],
    ],
    "5_4": [
        ["v", -280, -482, -112, -360, 10.1],
        ["h", -427, -315, -262, -107, 10.4],
        ["v", -20, -470, 103, -202, 10.1],
        ["h", 263, -70, 560, 55, 9.7],
        ["h", 133, 155, 403, 345, 7.8],
        ["v", -395, 13, -220, 163, 7.3],
    ],
    "6_-3": [
        ["v", 95, -272, 343, -92, 9.8],
        ["h", 243, -75, 483, 153, 10.4],
        ["v", 115, 160, 340, 398, 10.2],
        ["v", -452, -142, -302, 175, 9.1],
        ["h", -332, -152, -142, 75, 9.8],
    ],
    "5_5": [
        ["v", -212, -395, -97, -185, 8.1],
        ["v", -472, -27, -220, 128, 10.2],
        ["h", -315, 285, -15, 458, 9.7],
        ["h", -112, 368, 118, 583, 8.1],
        ["v", 203, 53, 330, 293, 10.3],
    ],
    "8_-4": [
        ["v", -542, -177, -332, -7, 9.7],
        ["v", -405, -330, -237, -192, 9.6],
        ["h", -450, 85, -340, 250, 9.9],
    ],
    "7_0": [
        ["v", -445, -352, -167, -220, 9.7],
        ["v", -547, -192, -222, -52, 8.7],
        ["h", -602, -27, -410, 185, 9.4],
        ["h", -412, 120, -205, 313, 10.5],
    ],
    "8_0": [
        ["v", -407, -362, -105, -247, 7.3],
        ["h", -460, -215, -270, -47, 7.1],
        ["v", -280, -450, -122, -370, 7.4],
    ],
    "10_0": [["h", -572, -200, -415, -60, 8.4]],
    "10_-4": [
        ["h", 53, -575, 178, -410, 6.9],
        ["v", -255, -555, 30, -415, 7],
        ["v", -477, -245, -292, -110, 8.5],
        ["h", -412, 48, -292, 250, 8],
    ],
    "9_1": [],
    "9_0": [],
    "9_-2": [["h", 275, 118, 470, 280, 7], ["v", 155, 300, 275, 423, 7]],
    "6_5": [],
    "9_-3": [],
    "9_-4": [],
    "8_1": [["v", -87, -345, 113, -162, 11.1], ["v", -80, -110, 113, -47, 11]],
    "6_4": [["h", -302, 20, -155, 428, 9.6], ["h", -165, -146, -93, 2, 8.3]],
    "9_-1": [["h", -370, -440, -195, -307, 7.2]],
    "5_7": [],
    "11_-4": [],
    "4_7": [["h", -12, -657, 92, -542, 9.6]],
    "10_-1": [],
    "11_0": [],
    "10_-2": [],
    "4_9": [],
    "4_8": [],
    "11_-3": [],
    "11_-1": [],
    "10_-3": [],
    "11_-2": [],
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
    # Preserve all of Abdullah Gardens, including its approaches.
    avoid.append(box(7800, -4160, 8990, -2730))
    for f in sorted(Path("blocks").glob("*.json")):
        if f.stem == "east-edges":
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
                # Larger villa plots occur in the canal-side districts. Keep the
                # narrow frontage intervals for the smaller row-house blocks.
                if not 24.5 <= last - first <= (71.5 if avg >= 8.2 else 54):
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


# At the edge of the village grid some houses form just one continuous row.
# Identify its street coordinate, first and last stations, count, depth and
# side of the road (+1 extends in the positive local axis). Keep the end
# which abuts fields unconstrained by any invented second street.
single_rows = {
    "10_0": [
        ("h", -115, -530, -449, 10, 14, -1),
        ("v", -534, -186, -120, 8, 14, 1),
        ("v", -535, -152, -66, 10, 14, -1),
    ],
    "6_4": [
        ("h", 1, -386, -226, 17, 18, -1),
        ("v", -215, -146, -5, 16, 15, 1),
        ("h", -66, -192, -96, 11, 16, -1),
        ("h", -154, -207, -157, 6, 16, -1),
    ],
    "9_0": [("h", -32, 155, 295, 15, 16, 1)],
    "11_-4": [("h", -80, -589, -487, 10, 15, -1), ("v", -544, -63, 76, 13, 17, -1)],
    "4_7": [("h", -598, 12, 101, 10, 15, -1), ("h", -543, 28, 98, 8, 15, -1)],
}


def single(key):
    x, z = center(key)
    for j, (axis, across, start, end, n, depth, side) in enumerate(
        single_rows.get(key, []), 100
    ):
        vertical = axis == "v"
        yaw = angle + (-side * math.pi / 2 if vertical else math.pi if side > 0 else 0)
        w = (end - start) / n
        near, far = sorted([across + side * 3.72, across + side * (3.72 + depth)])
        for i in range(n):

            def outline(inset):
                out = []
                left = start + w * i + inset
                right = start + w * (i + 1) - inset
                for u, v in [
                    (left, near + inset),
                    (right, near + inset),
                    (right, far - inset),
                    (left, far - inset),
                ]:
                    if vertical:
                        u, v = v, u
                    out.extend(
                        [round(x + c * u + s * v, 3), round(z - s * u + c * v, 3)]
                    )
                return out

            yield j, outline(0.14), outline(-0.04), round(yaw, 6)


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
        for index, p, q, yaw in [*candidates(key), *single(key)]:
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
            if covered < max(48, 0.68 * lot.area):
                continue
            h = sum(a.area * b for a, b in hits) / sum(a.area for a, b in hits)
            # Check the emitted, rounded geometry in city coordinates as
            # well as the rotated street interpolation used to propose it.
            u, v = lot.centroid.coords[0]
            ray = LineString([(u, v), (u + math.sin(yaw) * 21, v + math.cos(yaw) * 21)])
            if not len(readable_streets.query(ray, predicate="intersects")):
                continue
            grid[x, z].append(lot)
            accepted.append(lot)
            homes.append([3.81 if h < 5.65 else 6.88, p, yaw])
            masks.append(q)
            selected[index] += 1
        print(key, len(homes) - before, dict(selected))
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

    Path("blocks/east-edges.json").write_text(
        '{\n"places":[],\n"homes":'
        + encode(homes)
        + ',\n"masks":'
        + encode(masks)
        + "\n}\n"
    )


if __name__ == "__main__":
    generate()
