"""Apply hand-reviewed aerial annotations. Coordinates run east/south from each sheet's NW corner."""

import json, math
from pathlib import Path
import shapely as sh
import numpy as np
from districts import flat, polygon


class Aerial:
    def __init__(self, slug, cfg, exclusions, roads):
        self.notes = {}
        self.exclusions = exclusions
        sh.prepare(exclusions)
        self.roads = roads
        for region in cfg.get("aerialRegions", []):
            folder = Path("surveys", slug)
            notes = json.loads((folder / (region + "-aerial.json")).read_text())
            if set(notes) != set(json.loads((folder / (region + ".json")).read_text())):
                raise ValueError(f"Missing aerial reviews for {region}")
            for key, (note, *marks) in notes.items():
                x, z = [int(n) * 1000 - 500 for n in key.split("_")]
                shapes = []
                for kind, *p in marks:
                    if (
                        kind
                        not in (
                            "trees",
                            "path",
                            "rows",
                            "works",
                            "court",
                            "green",
                            "grove",
                            "earth",
                        )
                        or len(p) % 2
                        or not all(0 <= v <= 1000 for v in p)
                    ):
                        raise ValueError((key, kind, p))
                    pts = [(x + u, z + v) for u, v in zip(p[::2], p[1::2])]
                    shape = (
                        sh.LineString if kind in ("trees", "path") else sh.Polygon
                    )(pts)
                    if not shape.is_valid or shape.is_empty:
                        raise ValueError((key, kind, shape))
                    shapes.append((kind, shape))
                self.notes[key] = shapes

    def zones(self, key, kind):
        return sh.union_all([g for k, g in self.notes.get(key, []) if k == kind])

    def apply(self, key, chunk):
        if key not in self.notes:
            return {}
        # Trace only where a clear surface remains. Constrain all additions to
        # the sheet. Distances are in metres and the photo dates are uncertain.
        x, z = [int(n) * 1000 - 500 for n in key.split("_")]
        rng = np.random.default_rng((x + 50000) * 100000 + z + 50000)
        boundary = sh.box(x + 2, z + 2, x + 998, z + 998)
        obstacles = [polygon(b[1]) for b in chunk["b"]] + [
            polygon(p) for k, p in chunk["g"] if k == 2
        ]
        obstacles.extend(polygon(p) for _, p, *_ in chunk.get("sites", []))
        local = sh.STRtree(obstacles)
        scatter = []
        patches = []
        for kind, g in self.notes[key]:
            if kind in ("works", "rows"):
                continue
            if kind == "trees":
                pts = sh.line_interpolate_point(g, np.arange(0, g.length, 7.4))
                scatter.extend(
                    sh.get_coordinates(pts) + rng.uniform(-1.9, 1.9, (len(pts), 2))
                )
                continue
            if kind == "grove":
                u, v, a, b = g.bounds
                candidates = rng.uniform(
                    (u, v), (a, b), (int((a - u) * (b - v) / 46), 2)
                )
                scatter.extend(candidates[sh.contains_xy(g, *candidates.T)])
                continue
            if kind == "path":
                g = g.buffer(1.16, quad_segs=2, join_style="round")
            if not boundary.intersects(g):
                continue
            g = g.intersection(boundary)
            if self.exclusions.intersects(g):
                g = g.difference(self.exclusions)
            if g.is_empty:
                continue
            for index in (local, self.roads):
                near = index.query(g, predicate="intersects")
                if len(near):
                    g = g.difference(
                        sh.union_all(index.geometries.take(near)).buffer(
                            0.5, quad_segs=2
                        )
                    )
                if g.is_empty:
                    break
            for piece in sh.get_parts(g):
                if piece.geom_type != "Polygon" or piece.area < (
                    10 if kind == "path" else 120
                ):
                    continue
                piece = piece.simplify(0.27)
                if piece.interiors:
                    # Triangulate here so no internal courtyard or roof is covered.
                    pieces = sh.get_parts(sh.constrained_delaunay_triangles(piece))
                else:
                    pieces = [piece]
                for sub in pieces:
                    if sub.area > 0.5:
                        patches.append([kind, flat(sub)])
        if patches:
            chunk["surfaces"] = patches
        start = len(chunk["t"])
        if scatter:
            pts = sh.points(np.round(scatter, 1))
            ok = sh.contains(boundary, pts) & ~sh.intersects(self.exclusions, pts)
            for idx, clearance in ((local, 2.5), (self.roads, 1.45)):
                q, _ = idx.query(pts, predicate="dwithin", distance=clearance)
                ok[q] = False
            occupied = set()

            def accept(x, z):
                cell = (int(x // 4), int(z // 4))
                if cell in occupied:
                    return False
                occupied.add(cell)
                return True

            for u, v in chunk["t"]:
                accept(u, v)
            for u, v in sh.get_coordinates(pts[ok]).tolist():
                if accept(u, v):
                    chunk["t"].append([u, v])
        return dict(
            annotations=len(self.notes[key]),
            planted=len(chunk["t"]) - start,
            patches=len(patches),
        )
