"""Extract just the requested city's intersecting GeoParquet row groups from Overture STAC."""

import json, math, sys, subprocess
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import pyarrow as pa
import pyarrow.dataset as ds
import pyarrow.fs as fs
import pyarrow.parquet as pq


def get(url, target):
    if not target.exists():
        tmp = target.with_suffix(".tmp")
        subprocess.run(
            ["curl", "-fsSL", "--retry", "2", url, "-o", str(tmp)], check=True
        )
        tmp.replace(target)


def main(slug, layers):
    city = json.loads(Path("cities", slug + ".json").read_text())
    release = city["overture"]
    cache = Path(".cache", release)
    cache.mkdir(exist_ok=True, parents=True)
    stac = cache / "collections.parquet"
    get("https://stac.overturemaps.org/" + release + "/collections.parquet", stac)
    lon, lat = city["origin"]
    dy = (city["radiusKm"] + 0.55) / 110.88
    dx = (city["radiusKm"] + 0.55) / (111.32 * math.cos(math.radians(lat)))
    xmin, xmax, ymin, ymax = lon - dx, lon + dx, lat - dy, lat + dy
    bounds = (
        (ds.field(("bbox", "xmin")) < xmax)
        & (ds.field(("bbox", "xmax")) > xmin)
        & (ds.field(("bbox", "ymin")) < ymax)
        & (ds.field(("bbox", "ymax")) > ymin)
    )
    files = pq.read_table(
        stac,
        columns=["assets", "id", "collection"],
        filters=bounds & ds.field("collection").isin(layers),
    ).to_pylist()
    s3 = fs.S3FileSystem(anonymous=True, region="us-west-2", request_timeout=60)

    def read(row):
        typ = row["collection"]
        key = row["assets"]["aws"]["alternate"]["s3"]["href"].split("://")[1]
        path = cache / (
            slug
            + "-"
            + str(city["radiusKm"])
            + "-"
            + typ
            + "-"
            + row["id"]
            + ".parquet"
        )
        if path.exists():
            return
        pf = pq.ParquetFile(key, filesystem=s3)
        print(key, pf.schema_arrow.names, flush=True)
        schema = pf.schema_arrow.names
        required = {
            "building": [
                "geometry",
                "height",
                "num_floors",
                "subtype",
                "class",
                "names",
                "sources",
                "roof_shape",
            ],
            "place": [
                "geometry",
                "names",
                "categories",
                "confidence",
                "operating_status",
                "basic_category",
                "taxonomy",
            ],
            "segment": [
                "geometry",
                "class",
                "level_rules",
                "road_flags",
                "names",
                "subtype",
                "width_rules",
            ],
            "land_cover": ["geometry", "subtype", "class"],
        }
        cols = [n for n in required[typ] if n in schema]
        data = pq.read_table(
            key, filesystem=s3, columns=cols, filters=bounds, pre_buffer=True
        )
        pq.write_table(data, path.with_suffix(".tmp"), compression="zstd")
        path.with_suffix(".tmp").replace(path)
        print(path, data.num_rows, flush=True)

    with ThreadPoolExecutor(3) as pool:
        list(pool.map(read, files))


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2:] or ["building", "place", "segment", "land_cover"])
