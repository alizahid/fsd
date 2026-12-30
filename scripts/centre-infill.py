"""Fit back-to-back residential runs chosen in the central aerial review.

Source rows give centre X/Z, angle along the street in the east/south plane,
distance between the parallel streets, run length and estimated plot count per side.
"""

import json, math
from collections import Counter
from pathlib import Path
import shapely as sh
from districts import flat, polygon


def read(path):
    return json.loads(Path(path).read_text())


runs = read("surveys/faisalabad/centre-runs.json")
protected = []
roofs = []
homes = []
masks = []
for b in read("cities/faisalabad.json")["blocks"]:
    if b == "centre-infill":
        continue
    data = read("blocks/" + b + ".json")
    protected.extend(polygon(p) for p in data["masks"])
    for w, p, *_ in data.get("roads", []):
        protected.append(
            sh.LineString(list(zip(p[::2], p[1::2]))).buffer(abs(w) * 0.5 + 0.23)
        )
for key in read("surveys/faisalabad/centre.json"):
    base = read(f".cache/faisalabad-base/{key}.json")
    for w, p, *_ in base["r"]:
        protected.append(
            sh.LineString(list(zip(p[::2], p[1::2]))).buffer(abs(w) * 0.5 + 0.23)
        )
    for h, p, k, *_ in base["b"]:
        g = polygon(p)
        if k == 1 and g.area < 1100:
            roofs.append(g)
        else:
            protected.append(g)
    for h, p, k, *_ in read(f"public/cities/faisalabad/{key}.json")["b"]:
        if k != 1:
            protected.append(polygon(p))
blocked = sh.STRtree(protected)
seen = sh.STRtree(roofs)
used = []
stats = Counter()
for key, bands in runs.items():
    local = []
    for x, z, a, w, length, n in bands:
        u, v = math.cos(a), math.sin(a)

        def rect(l, r, d, e):
            return sh.Polygon(
                [
                    (x + i * u - j * v, z + i * v + j * u)
                    for i, j in [(l, d), (l, e), (r, e), (r, d)]
                ]
            )

        for side in [-1, 1]:
            yaw = math.remainder(-a + (math.pi if side < 0 else 0), math.tau)
            factors = [
                (1, 0.96, 1.12, 0.95, 1.06, 0.93, 1.01)[(j + int(x) + side) % 7]
                for j in range(n)
            ]
            left = -length * 0.5
            for j, f in enumerate(factors):
                right = left + length * f / sum(factors)
                for setback in [3.55, 4.35, 5.25, 6.15]:
                    depth = w * 0.5 - setback
                    if depth < 7.6:
                        break
                    lot = rect(left + 0.13, right - 0.13, side * 0.22, side * depth)
                    mask = rect(
                        left - 0.02, right + 0.02, side * 0.01, side * (depth + 0.14)
                    )
                    if len(blocked.query(mask, predicate="intersects")):
                        continue
                    if any(mask.intersects(g) for g in local):
                        break
                    overlaps = seen.query(lot, predicate="intersects")
                    coverage = sh.union_all(
                        [lot.intersection(roofs[i]) for i in overlaps]
                    ).area
                    if coverage < max(44, lot.area * 0.665):
                        continue
                    local.append(lot)
                    masks.append(flat(mask))
                    homes.append(
                        [
                            3.81 if (int(z) + 5 * j + side) % 11 < 3 else 6.86,
                            flat(lot),
                            round(yaw, 6),
                        ]
                    )
                    stats[key] += 1
                    break
                left = right
    used.extend(local)
assert abs(sum(p.area for p in used) - sh.union_all(used).area) < 0.01
Path("blocks/centre-infill.json").write_text(
    json.dumps(dict(places=[], homes=homes, masks=masks), separators=(",", ":")) + "\n"
)
print(len(homes), len(stats), stats)
