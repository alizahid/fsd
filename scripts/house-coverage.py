"""Inventory house design work on the block viewer's 200 m grid."""

import argparse
import csv
from collections import Counter
from pathlib import Path
import sys
import numpy as np
import shapely as sh

from residences import read


def inventory(slug):
    root = Path("public/cities", slug)
    index = read(root / "index.json")
    boundary = sh.Polygon(np.asarray(index["boundary"]).reshape(-1, 2))
    sh.prepare(boundary)
    sheets = read(root / "sheets.json")["sheets"]
    config = read(Path("cities", slug + ".json"))
    # Match source geometry before the block viewer rounds it to decimetres.
    plots = {
        tuple(outline)
        for name in config.get("blocks", [])
        for _, outline, *_ in read(Path("blocks", name + ".json")).get("homes", [])
    }
    for key, sheet in sheets.items():
        tile = read(root / (key + ".json"))
        doors = tile.get("doors", [])
        if len(doors) != (sheet.get("doorCount") or 0):
            raise ValueError(f"Refresh review data on {key}")
        fits = tile.get("h", [])
        if not fits:
            continue
        latest = set(doors[sheet.get("earlier", len(doors)) :])
        designed = set(doors)
        ids = np.asarray([row[0] for row in fits])
        # Same outline centroids and strict containment as residences.py.
        centers = sh.centroid(
            [sh.Polygon(np.asarray(tile["b"][i][1]).reshape(-1, 2)) for i in ids]
        )
        inside = sh.contains(boundary, centers)
        outside = designed.difference(ids[inside])
        if outside:
            raise ValueError(f"Designs outside the survey boundary on {key}: {outside}")
        origin = np.array([int(v) * 1000 - 500 for v in key.split("_")])
        # Keep a seam-crossing footprint on the sheet that owns its ID.
        cells = np.clip(
            (sh.get_coordinates(centers[inside]) - origin) // 200, 0, 4
        ).astype(int)
        groups = cells[:, 0] + 5 * cells[:, 1]
        eligible = Counter(groups)
        chosen = Counter()
        added = Counter()
        drawn = Counter()
        drawn_choices = Counter()
        for i, cell in zip(ids[inside], groups):
            if tuple(tile["b"][i][1]) in plots:
                drawn[cell] += 1
                if i in designed:
                    drawn_choices[cell] += 1
            if i in designed:
                chosen[cell] += 1
            if i in latest:
                added[cell] += 1
        for cell, n in eligible.items():
            yield dict(
                region=sheet["region"],
                sheet=key,
                cell=int(cell),
                eligible=n,
                added=added[cell],
                individual=chosen[cell],
                remaining=n - chosen[cell],
                plotted=drawn[cell],
                plotted_individual=drawn_choices[cell],
                review=f"http://127.0.0.1:5173/blocks.html?city={slug}&inspect=houses#{key}/{cell}",
            )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("slug")
    args = parser.parse_args()
    rows = sorted(
        inventory(args.slug), key=lambda r: (-r["remaining"], r["sheet"], r["cell"])
    )
    if rows:
        out = csv.DictWriter(sys.stdout, fieldnames=rows[0].keys(), lineterminator="\n")
        out.writeheader()
        out.writerows(rows)
