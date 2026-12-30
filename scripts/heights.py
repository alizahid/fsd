"""Google Open Buildings Temporal v1. Sample its 4 m overviews only."""

import concurrent.futures, math, json, sys, subprocess
from pathlib import Path
import rasterio
from rasterio.warp import transform_bounds, reproject, Resampling
from rasterio.transform import from_bounds
import numpy as np
from shapely import box


def main(slug):
    cfg = json.loads(Path("cities", slug + ".json").read_text())
    lon, lat = cfg["origin"]
    k = cfg["radiusKm"]
    dy = (k + 0.5) / 110.88
    dx = (k + 0.5) / (111.32 * math.cos(math.radians(lat)))
    bounds = (lon - dx, lat - dy, lon + dx, lat + dy)
    size = 500 * k + 250
    cache = Path(".cache")
    final = cache / f"{slug}-{k}-height.npy"
    data = np.zeros((size, size), dtype="float32")
    tiles = []
    for manifest in cfg["heightManifests"]:
        index = cache / manifest
        if not index.exists():
            subprocess.run(
                [
                    "curl",
                    "-fsSL",
                    "--retry",
                    "2",
                    "https://storage.googleapis.com/open-buildings-temporal-data/v1/manifests/"
                    + manifest,
                    "-o",
                    str(index),
                ],
                check=True,
            )
        m = json.loads(index.read_text())
        for layer in m["tilesets"]:
            region = box(*transform_bounds("EPSG:4326", layer["crs"], *bounds))
            for src in layer["sources"]:
                a = src["affineTransform"]
                x, y = a["translateX"], a["translateY"]
                dims = src["dimensions"]
                if not region.intersects(
                    box(
                        x,
                        y + dims["height"] * a["scaleY"],
                        x + dims["width"] * a["scaleX"],
                        y,
                    )
                ):
                    continue
                tiles.append(
                    (m["uriPrefix"] + src["uris"][0]).replace(
                        "gs://", "https://storage.googleapis.com/"
                    )
                )

    def download(url):
        local = cache / ("height-" + url.split("/")[-1])
        if local.exists():
            return local
        src = "/vsicurl/" + url
        with rasterio.Env(
            GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR",
            CPL_VSIL_CURL_ALLOWED_EXTENSIONS=".tif",
            GDAL_HTTP_TIMEOUT=60,
            GDAL_HTTP_MAX_RETRY=3,
        ):
            with rasterio.open(src) as base:
                level = base.overviews(2).index(8)
            with rasterio.open(src, OVERVIEW_LEVEL=level) as t:
                assert abs(t.res[0] - 4) < 0.1
                a = t.read(2)
                print(local, t.bounds, np.percentile(a, [50, 95, 99, 100]), flush=True)
                with rasterio.open(
                    local.with_suffix(".part"),
                    "w",
                    driver="GTiff",
                    width=t.width,
                    height=t.height,
                    count=1,
                    dtype="float32",
                    crs=t.crs,
                    transform=t.transform,
                    nodata=-99,
                    compress="deflate",
                ) as dest:
                    dest.write(a, 1)
                local.with_suffix(".part").replace(local)
        return local

    with concurrent.futures.ThreadPoolExecutor(4) as pool:
        for filename in pool.map(download, tiles):
            with rasterio.open(filename) as t:
                reproject(
                    rasterio.band(t, 1),
                    data,
                    dst_transform=from_bounds(*bounds, size, size),
                    dst_crs="EPSG:4326",
                    src_nodata=-99,
                    init_dest_nodata=False,
                    resampling=Resampling.bilinear,
                )
    print(
        "City coverage", np.percentile(data, [0, 25, 50, 90, 95, 99, 100]), flush=True
    )
    np.save(final, data)


if __name__ == "__main__":
    main(sys.argv[1])
