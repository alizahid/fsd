"""Make a vegetation index from georeferenced Sentinel 2 L2A bands in a local 10 m grid."""

from pathlib import Path
import json, math, sys
import numpy as np
import rasterio
from rasterio.warp import reproject, Resampling, transform_bounds
from rasterio.windows import from_bounds
from rasterio.transform import from_bounds as geo_transform


def fetch(slug):
    cfg = json.loads(Path("cities", slug + ".json").read_text())
    lon, lat = cfg["origin"]
    scene = cfg["sentinel"]
    tile = scene.split("_")[1]
    date = scene.split("_")[2]
    k = cfg["radiusKm"]
    n = 200 * k + 100
    dy = (k + 0.5) / 110.88
    dx = (k + 0.5) / (111.32 * math.cos(math.radians(lat)))
    bbox = (lon - dx, lat - dy, lon + dx, lat + dy)
    file = Path(".cache", f"{slug}-{scene}-{k}.npz")
    if file.exists():
        return
    url = f"https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/{tile[:2]}/{tile[2]}/{tile[3:]}/{date[:4]}/{int(date[4:6])}/{scene}"

    def band(name):
        print("Sampling", name, flush=True)
        with rasterio.open("/vsicurl/" + url + "/" + name + ".tif") as src:
            win = from_bounds(
                *transform_bounds("EPSG:4326", src.crs, *bbox), src.transform
            )
            a = src.read(1, window=win, boundless=True)
            target = np.zeros((n, n), dtype="float32")
            reproject(
                a,
                target,
                src_transform=src.window_transform(win),
                src_crs=src.crs,
                dst_transform=geo_transform(*bbox, n, n),
                dst_crs="EPSG:4326",
                resampling=Resampling.bilinear,
            )
            return target

    with rasterio.Env(
        GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR",
        CPL_VSIL_CURL_ALLOWED_EXTENSIONS=".tif",
        GDAL_HTTP_TIMEOUT=60,
        GDAL_HTTP_MAX_RETRY=3,
    ):
        red = band("B04")
        nir = band("B08")
        print(
            np.percentile(red, [1, 25, 50, 75, 99]),
            np.percentile(nir, [1, 25, 50, 75, 99]),
        )
        np.savez_compressed(file, red=red.astype("uint16"), nir=nir.astype("uint16"))


if __name__ == "__main__":
    fetch(sys.argv[1])
