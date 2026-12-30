"""Audit plotted homes against one another and flag missing mapped approaches.

Run after compose, before generating review sheets. Reads only the project data.
"""

import math, json, sys
from pathlib import Path
import shapely as sh

slug = sys.argv[1] if len(sys.argv) > 1 else "faisalabad"


def read(p):
    return json.loads(Path(p).read_text())


city = read(Path("cities", slug + ".json"))
root = Path("public", "cities", slug)
metadata = read(root / "index.json")
streets = sh.STRtree(
    [
        sh.LineString(list(zip(p[::2], p[1::2]))).buffer(w / 2)
        for k in metadata["tiles"]
        for w, p, *_ in read(root / (k + ".json"))["r"]
        if w > 1
    ]
)
plots = []
flags = []
for key in city["blocks"]:
    for h, p, a in read(Path("blocks", key + ".json")).get("homes", []):
        g = sh.Polygon(list(zip(p[::2], p[1::2])))
        assert g.is_valid and not g.is_empty, key
        plots.append(g)
        x, z = g.centroid.coords[0]
        u, v = math.sin(a), math.cos(a)
        d = max((i - x) * u + (j - z) * v for i, j in g.exterior.coords)
        ray = sh.LineString(
            [
                (x + u * (d - 0.04), z + v * (d - 0.04)),
                (x + u * (d + 15), z + v * (d + 15)),
            ]
        )
        if not len(streets.query(ray, predicate="intersects")):
            flags.append(dict(block=key, outline=p))
index = sh.STRtree(plots)
i, j = index.query(plots, predicate="intersects")
pairs = i < j
area = sh.area(
    sh.intersection(index.geometries[i[pairs]], index.geometries[j[pairs]])
).sum()
assert area < 0.01, f"Overlapping plotted houses ({area:.1f} m²)"
if metadata.get("boundary"):
    outline = metadata["boundary"]
    limit = sh.Polygon(list(zip(outline[::2], outline[1::2]))).buffer(0)
    sh.prepare(limit)
    inside = int(sh.contains(limit, sh.centroid(plots)).sum())
    print(inside, "plot centres inside the outline,", len(plots) - inside, "outside")
Path("surveys", slug, "access.json").write_text(
    json.dumps(flags, ensure_ascii=False, indent=1) + "\n"
)
print(
    len(plots), "plots checked,", len(flags), "with no mapped road on the 15 m approach"
)
