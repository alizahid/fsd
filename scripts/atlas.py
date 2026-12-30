"""Draw the kilometre sheets for manual review. All inputs are local GIS layers."""

import json, sys, math
from pathlib import Path
from collections import defaultdict
from PIL import Image, ImageDraw, ImageFont
import numpy as np
import shapely as sh


def read(file):
    return json.loads(file.read_text())


def run(slug):
    cfg = read(Path("cities") / (slug + ".json"))
    root = Path("public/cities", slug)
    index = read(root / "index.json")
    raw = index["boundary"]
    boundary = sh.Polygon(list(zip(raw[::2], raw[1::2])))
    target = Path(".cache", slug + "-atlas")
    target.mkdir(exist_ok=True)
    labels = defaultdict(list)
    for name, x, z, k, alias in index["places"]:
        if k in (
            "residential",
            "town",
            "suburb",
            "neighbourhood",
            "village",
            "place",
            "park",
            "university",
            "railway_station",
            "factory",
            "tourism",
            "mall",
            "college",
            "industrial",
            "stadium",
        ):
            labels[round(x / 1000), round(z / 1000)].append([k, name, x, z])
    raster = np.load(Path(".cache") / f"{slug}-{cfg['sentinel']}-{cfg['radiusKm']}.npz")
    red, nir = raster["red"].astype(float), raster["nir"].astype(float)
    veg = (nir - red) / np.maximum(1, nir + red)
    cards = defaultdict(dict)
    size = 260
    radius = cfg["radiusKm"]
    for key in sorted(
        index["tiles"], key=lambda id: tuple(map(int, id.split("_")))[::-1]
    ):
        x, z = map(int, key.split("_"))
        a, b = x * 1000 - 500, z * 1000 - 500
        extent = sh.box(a, b, a + 1000, b + 1000)
        if not boundary.intersects(extent):
            continue
        area = boundary.intersection(extent).area
        if not area:
            continue
        region = (
            "north"
            if z <= -5
            else "west" if x <= -2 else "east" if x >= 4 else "centre"
        )
        t = read(root / (key + ".json"))
        u = (x + radius) * 100
        v = (z + radius) * 100
        n = veg[v : v + 100, u : u + 100]
        rgb = (
            np.stack([226 - 146 * n, 213 - 44 * n, 186 - 116 * n], axis=-1)
            .clip(0, 255)
            .astype("uint8")
        )
        im = Image.fromarray(rgb).resize((size, size))
        brush = ImageDraw.Draw(im)

        def pts(p):
            return [
                ((i - a) * size / 1000, (j - b) * size / 1000)
                for i, j in zip(p[::2], p[1::2])
            ]

        for k, p in t["g"]:
            brush.polygon(pts(p), fill=["#59934b", "#82b44f", "#47aabc"][k])
        for h, p, k, *_ in t["b"]:
            brush.polygon(
                pts(p),
                fill=["", "#5c5859", "#cb5433", "#695995", "#157291", "#e2a126"][k],
            )
        for w, p, *_ in sorted(t["r"], key=lambda r: r[0]):
            brush.line(
                pts(p),
                fill=(
                    "#4eadc5"
                    if w < -2
                    else "#222733" if w < 0 else "#fff6cf" if w >= 6 else "#faf8ee"
                ),
                width=max(1, round(abs(w) * size / 1000)),
            )
        brush.line(pts(raw + raw[:2]), fill="#f51c71", width=2)
        caption = Image.new("RGB", (size, size + 35), "#172b32")
        caption.paste(im, (0, 35))
        names = sorted(
            labels[x, z],
            key=lambda p: p[0] not in ("town", "suburb", "residential", "village"),
        )
        d = ImageDraw.Draw(caption)
        d.text(
            (4, 1),
            f'{key}   {len(t["b"])} parts   {round(area/10000)}%',
            font=ImageFont.load_default(14),
            fill="white",
        )
        d.text(
            (4, 18),
            " · ".join(p[1] for p in names)[:39],
            font=ImageFont.load_default(12),
            fill="#d8cfa1",
        )
        caption.save(target / (key + ".png"))
        cards[region][key] = dict(parts=len(t["b"]), inside=round(area), labels=names)
    for region, table in cards.items():
        (target / (region + ".json")).write_text(
            json.dumps(table, ensure_ascii=False, indent=1)
        )
        keys = list(table)
        print(region, len(keys))
        for i in range(0, len(keys), 12):
            group = keys[i : i + 12]
            output = Image.new(
                "RGB", (4 * (size + 2), math.ceil(len(group) / 4) * (size + 37)), "#eee"
            )
            for j, key in enumerate(group):
                output.paste(
                    Image.open(target / (key + ".png")),
                    ((j % 4) * (size + 2), (j // 4) * (size + 37)),
                )
            output.save(target / (region + str(i // 12) + ".png"))


if __name__ == "__main__":
    run(sys.argv[1])
