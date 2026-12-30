"""Spatial source adapters and block-level styling inputs."""

import json, math
from pathlib import Path
from collections import Counter
import pyarrow.parquet as pq
import numpy as np
import shapely as s
from PIL import Image, ImageDraw, ImageFilter
from nodes import nodes


def files(cache, slug, city, kind):
    if not city.get("overture"):
        return []
    paths = sorted(
        (cache / city["overture"]).glob(f"{slug}-{city['radiusKm']}-{kind}-*.parquet")
    )
    if not paths:
        raise FileNotFoundError(f"Run scripts/overture.py {slug} to get {kind} first.")
    return paths


def project(geom, city):
    lon, lat = city["origin"]
    return s.transform(
        s.from_wkb(geom),
        lambda a: (a - [lon, lat]) * [111320 * math.cos(math.radians(lat)), -110880],
    )


def buildings(cache, slug, city):
    for path in files(cache, slug, city, "building"):
        for batch in pq.ParquetFile(path).iter_batches(
            batch_size=10000,
            columns=["geometry", "sources", "height", "num_floors", "subtype"],
        ):
            polys = project(batch["geometry"].to_pylist(), city)
            for i, src in enumerate(batch["sources"].to_pylist()):
                ds = src[0]["dataset"]
                if ds == "OpenStreetMap":
                    continue  # local PBF is newer
                kind = "google" if ds == "Google Open Buildings" else "ms"
                if kind == "google" and (src[0].get("confidence") or 1) < 0.69:
                    continue
                h = (
                    batch["height"][i].as_py()
                    or (batch["num_floors"][i].as_py() or 0) * 3.3
                )
                yield polys[i], h, kind, batch["subtype"][i].as_py() or ""


def places(cache, slug, city, extra):
    k = city["radiusKm"] * 1000
    result = {}

    def add(n, x, z, category, alias=""):
        if not n or len(n) > 100 or max(abs(x), abs(z)) > k:
            return
        key = (n.casefold(), round(x / 60), round(z / 60))
        result.setdefault(
            key,
            [n, round(x), round(z), category or "place", alias if n != alias else ""],
        )

    for p in nodes(city, cache, slug) + extra:
        add(*p)
    for path in files(cache, slug, city, "place"):
        for r in pq.read_table(path).to_pylist():
            if (r["confidence"] or 0) < 0.72 or r["operating_status"] in (
                "closed",
                "permanently_closed",
            ):
                continue
            pt = project(r["geometry"], city)
            if pt.geom_type != "Point" or not r["names"]:
                continue
            add(r["names"]["primary"], pt.x, pt.y, r["basic_category"])
    return list(result.values())


def ground(cache, slug, city, out):
    k = city["radiusKm"]
    n = 200 * k + 100
    scene = city.get("sentinel")
    if not scene:
        return np.zeros((n, n)), np.zeros((n, n))
    d = np.load(cache / f"{slug}-{scene}-{k}.npz")
    nir = d["nir"].astype("float32")
    red = d["red"].astype("float32")
    vi = (nir - red) / (nir + red + 0.1)
    # Land-cover classes keep tree scatter sparse on agricultural fields.
    land = Image.new("L", (n, n))
    draw = ImageDraw.Draw(land)
    for file in files(cache, slug, city, "land_cover"):
        for row in pq.read_table(file).to_pylist():
            if row["subtype"] not in ["forest", "crop"]:
                continue
            g = project(row["geometry"], city)
            if g.is_empty:
                continue
            for poly in s.get_parts(g):
                if poly.geom_type != "Polygon":
                    continue

                def render(ring, kind):
                    draw.polygon(
                        (np.asarray(ring.coords) * 0.1 + n / 2).ravel().tolist(),
                        fill=kind,
                    )

                render(poly.exterior, 1 if row["subtype"] == "crop" else 2)
                for ring in poly.interiors:
                    render(ring, 0)
    cover = np.asarray(land)
    if out is None:
        return vi, cover
    # A palette lookup makes a ground albedo, never display raw remote imagery.
    stops = [-0.6, 0.01, 0.11, 0.19, 0.33, 0.52, 0.72, 0.9]
    colors = [
        [193, 194, 178],
        [197, 196, 190],
        [211, 206, 193],
        [223, 213, 187],
        [197, 199, 153],
        [160, 185, 124],
        [129, 168, 102],
        [110, 157, 91],
    ]
    rgb = np.dstack([np.interp(vi, stops, band) for band in zip(*colors)])
    rgb += np.clip((red - 950) / 35, -10, 10)[:, :, None]
    Image.fromarray(rgb.astype("uint8")).filter(ImageFilter.GaussianBlur(0.68)).save(
        out / "land.webp", quality=91
    )
    return vi, cover
