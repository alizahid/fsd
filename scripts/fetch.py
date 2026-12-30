"""Download only the public source tiles needed by a city."""

import csv, json, math, subprocess, sys
from pathlib import Path

cache = Path(".cache")
cache.mkdir(exist_ok=True)


def download(url, name):
    target = cache / name
    if not target.exists():
        print(url, flush=True)
        temp = target.with_suffix(".part")
        subprocess.run(
            ["curl", "-fsSL", "--retry", "3", url, "-o", str(temp)], check=True
        )
        temp.replace(target)
    return target


def tile(lon, lat):
    return int((lon + 180) * 512 / 360), int(
        (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) * 256
    )


def keys(city):
    lon, lat = city["origin"]
    dy = (city["radiusKm"] + 0.5) / 110.88
    dx = (city["radiusKm"] + 0.5) / (111.32 * math.cos(math.radians(lat)))
    x0, y0 = tile(lon - dx, lat + dy)
    x1, y1 = tile(lon + dx, lat - dy)
    for x in range(x0, x1 + 1):
        for y in range(y0, y1 + 1):
            yield "".join(
                str(((x >> i) & 1) + 2 * ((y >> i) & 1)) for i in range(8, -1, -1)
            )


if __name__ == "__main__":
    city = json.loads(Path(f"cities/{sys.argv[1]}.json").read_text())
    download(
        "https://download.geofabrik.de/asia/pakistan-latest.osm.pbf", "pakistan.osm.pbf"
    )
    index = download(
        "https://minedbuildings.z5.web.core.windows.net/global-buildings/dataset-links.csv",
        "buildings.csv",
    )
    urls = {r[1]: r[2] for r in csv.reader(index.open()) if r[0] == "Pakistan"}
    for key in keys(city):
        download(urls[key], key + ".gz")
