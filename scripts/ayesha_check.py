"""Check the Ayesha Block pilot against independent public measurements.

Run with the project GIS environment and the Faisalabad source cache.
No imagery is written. The CLI outputs a cohort comparison, not a land-use classification.
"""

import json
import math
from pathlib import Path
import numpy as np
import pyarrow.parquet as pq
import rasterio
from rasterio.windows import from_bounds
from rasterio.warp import transform, transform_bounds
import shapely as sh
from abdullah import local

city = json.loads(Path("cities/faisalabad.json").read_text())
lon, lat = city["origin"]
scale = 111320 * math.cos(math.radians(lat))


def geo(x, z):
    return lon + x / scale, lat - z / 110880


def patches():
    for tags, coords in map(json.loads, Path(".cache/faisalabad-ways.jsonl").open()):
        if tags.get("leisure") != "park":
            continue
        shape = sh.Polygon([local(*p) for p in coords]) if len(coords) >= 3 else None
        if shape and shape.contains(sh.Point(-31, 70)):
            return {
                "mapped park interior": shape.buffer(-8),
                "adjacent row A": sh.box(-106, 23, -78, 143),
                "adjacent row B": sh.box(16, 22, 42, 143),
            }
    raise ValueError("No mapped park at the survey anchor")


def check_scene(scene):
    # These two Earth Search COGs already include the BOA offset adjustment.
    key = scene.split("_")[1]
    url = f"https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/{key[:2]}/{key[2]}/{key[3:]}/2026/12/{scene}"

    def read(name):
        with rasterio.open("/vsicurl/" + url + "/" + name + ".tif") as src:
            w = (
                from_bounds(
                    *transform_bounds(
                        "EPSG:4326", src.crs, 73.1645, 31.445, 73.172, 31.452
                    ),
                    src.transform,
                )
                .round_offsets()
                .round_lengths()
            )
            return src.read(1, window=w).astype(float), src.window_transform(w), src.crs

    red, grid, crs = read("B04")
    nir, other, ncrs = read("B08")
    scl, sgrid, scrs = read("SCL")
    assert other == grid and crs == ncrs == scrs
    row, col = np.indices(red.shape)
    x, y = grid * (col + 0.5, row + 0.5)
    ix, iy = ~sgrid * (x, y)
    valid = (ix >= 0) & (iy >= 0) & (ix < scl.shape[1]) & (iy < scl.shape[0])
    classes = np.zeros_like(red)
    classes[valid] = scl[iy[valid].astype(int), ix[valid].astype(int)]
    good = np.isin(classes, [4, 5]) & (nir + red > 0)
    a, b = transform(crs, "EPSG:4326", x.ravel(), y.ravel())
    u, v = local((np.array(a) - lon) * scale, (lat - np.array(b)) * 110880)
    ndvi = (nir - red) / np.maximum(nir + red, 1)
    for name, shape in patches().items():
        mask = sh.contains_xy(shape, u, v).reshape(red.shape)
        values = ndvi[good & mask]
        print(
            scene,
            name,
            len(values),
            "of",
            int(mask.sum()),
            "median",
            round(float(np.median(values)), 3) if values.size else "unknown",
        )


def check_buildings():
    p = json.loads(Path("blocks/abdullah.json").read_text())["masks"][0]
    area = sh.Polygon([geo(x, z) for x, z in zip(p[::2], p[1::2])])
    counts = dict.fromkeys(["height", "num_floors", "roof_shape"], 0)
    total = 0
    for file in Path(".cache", city["overture"]).glob(
        "faisalabad-12-building-*.parquet"
    ):
        table = pq.read_table(file, columns=["geometry", *counts])
        pts = sh.centroid(sh.from_wkb(table["geometry"].to_numpy()))
        sub = table.take(np.flatnonzero(sh.contains(area, pts)))
        total += len(sub)
        for name in counts:
            counts[name] += len(sub) - sub[name].null_count
    if not total:
        raise ValueError("Missing Overture building extract")
    print("Abdullah Gardens building centroids", total, counts)


if __name__ == "__main__":
    check_buildings()
    with rasterio.Env(
        GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR",
        CPL_VSIL_CURL_ALLOWED_EXTENSIONS=".tif",
        GDAL_HTTP_TIMEOUT=35,
    ):
        for scene in ["S2C_43RCQ_20261215_0_L2A", "S2B_43RCQ_20261220_0_L2A"]:
            check_scene(scene)
