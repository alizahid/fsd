"""Build a repeatable review queue from block masks and local points of interest.

Uses checked-in files only. The worksheet is regenerated. Keep human findings
in docs/<block>-survey.md or in separate source records.
"""

import argparse
import json
import math
from pathlib import Path
from urllib.parse import quote
from shapely import Polygon, box, union_all

SIZE = 200
OVERLAP = 30


def read(path):
    return json.loads(Path(path).read_text())


def survey(city, name):
    cfg = read(f"cities/{city}.json")
    assert name in cfg["blocks"]
    block = read(f"blocks/{name}.json")
    data = read(f"public/cities/{city}/index.json")
    lon, lat = cfg["origin"]
    sx = 111320 * math.cos(math.radians(lat))

    def ll(x, z):
        return [round(lon + x / sx, 7), round(lat - z / 110880, 7)]

    region = union_all(
        [
            Polygon(list(zip(p[::2], p[1::2])))
            for p in block["masks"] + block.get("treeMasks", [])
        ]
    )
    if region.is_empty:
        raise ValueError("A mask is needed to select the review area")
    points = [p[:3] for p in data["places"]] + [
        [p["name"], p["x"], p["z"]] for p in block["places"]
    ]
    x0, z0, x1, z1 = region.bounds
    rows = []
    features = []
    for j in range(math.floor(z0 / SIZE), math.ceil(z1 / SIZE)):
        for i in range(math.floor(x0 / SIZE), math.ceil(x1 / SIZE)):
            x, z = i * SIZE, j * SIZE
            area = box(x, z, x + SIZE, z + SIZE)
            if not area.intersects(region):
                continue
            key = f"{city}/{i}/{j}"
            cx, cz = x + SIZE // 2, z + SIZE // 2
            lng, lt = ll(cx, cz)
            mapurl = f"https://www.google.com/maps/@{lt},{lng},19z/data=!3m1!1e3"
            street = f"https://www.google.com/maps/@?api=1&map_action=pano&viewpoint={lt},{lng}"
            model = f"http://127.0.0.1:5173/?city={city}&camera={cx},{cz},0,1.570786,{(SIZE+OVERLAP*2)/.669:.1f},0"
            oblique = (
                f"http://127.0.0.1:5173/?city={city}&camera={cx},{cz},-0.7,0.72,330,3"
            )
            nearby = [
                (n, a, b)
                for n, a, b in points
                if x - OVERLAP <= a < x + SIZE + OVERLAP
                and z - OVERLAP <= b < z + SIZE + OVERLAP
            ]
            refs = []
            for title, a, b in nearby:
                query = quote(title + " " + cfg["name"], safe="")
                link = f"https://www.google.com/maps/search/{query}/@{lt},{lng},17z"
                refs.append(
                    {
                        "title": title,
                        "point": ll(a, b),
                        "search": link,
                        "overlap": not (x <= a < x + SIZE and z <= b < z + SIZE),
                    }
                )
            props = {
                "key": key,
                "center": ll(cx, cz),
                "buffer_m": OVERLAP,
                "satellite": mapurl,
                "street": street,
                "plan": model,
                "oblique": oblique,
                "candidates": refs,
            }
            # World Z points south. Reverse after projection to keep the outer ring CCW.
            ring = [ll(a, b) for a, b in reversed(area.exterior.coords)]
            features.append(
                {
                    "type": "Feature",
                    "properties": props,
                    "geometry": {"type": "Polygon", "coordinates": [ring]},
                }
            )
            links = []
            for ref in refs:
                title = (
                    ref["title"].replace("|", "/").replace("[", "(").replace("]", ")")
                )
                links.append(
                    f"[{title}]({ref['search']})" + (" *" if ref["overlap"] else "")
                )
            rows.append(
                f"| {i} / {j} | [Plan]({model}) · [3D]({oblique}) | [Satellite]({mapurl}) · [Street]({street}) | "
                + " · ".join(links)
                + " |"
            )
    dest = Path("docs") / f"{city}-{name}-grid"
    dest.with_suffix(".geojson").write_text(
        json.dumps(
            {"type": "FeatureCollection", "features": features},
            ensure_ascii=False,
            indent=2,
        )
        + "\n"
    )
    dest.with_suffix(".md").write_text(f"""# {cfg['name']} · {name.title()} review grid

The {len(rows)} cells below cover the replacement footprints and approach masks. Each cell measures {SIZE} m on a side. The desktop plan includes {OVERLAP} m on each edge for checking adjoining streets. An asterisk marks a place in the overlap. Cell IDs use east and south offsets from the city origin. See the [GeoJSON boundaries]({dest.name}.geojson).

Each place is a search lead from the local map index or a custom model. Check the branch, capture date and frontage before using a photo. Google Maps may choose a nearby panorama or return no result. Empty cells still need an aerial and street check. Record findings separately so regenerating this list preserves them.

| Cell | Model | Comparison | Places to check |
| --- | --- | --- | --- |
""" + "\n".join(rows) + "\n")
    print(dest, len(features), "cells")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("city")
    parser.add_argument("block")
    args = parser.parse_args()
    survey(args.city, args.block)
