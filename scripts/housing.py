"""Fit street-facing homes within mapped footprints. Run after clipping site masks."""

import json
import math
from collections import Counter
import shapely as sh
import numpy as np


class Frontages:
    def __init__(self, source, keys, additions):
        # A citywide road tree avoids misleading results near 1 km tile edges.
        lines = []
        widths = []
        obstacles = []

        def street(w, p, *rest):
            if w >= 2.4 and not (len(rest) > 2 and rest[2] == 2):
                widths.append(w / 2)
                lines.append(sh.LineString(list(zip(p[::2], p[1::2]))))

        for key in keys:
            chunk = json.loads((source / (key + ".json")).read_text())
            for r in chunk["r"]:
                street(*r)
                w, p, *_ = r
                if w and len(p) >= 4:
                    obstacles.append(
                        sh.LineString(list(zip(p[::2], p[1::2]))).buffer(
                            abs(w) * 0.5, quad_segs=3
                        )
                    )
        for r in additions:
            street(*r)
            obstacles.append(
                sh.LineString(list(zip(r[1][::2], r[1][1::2]))).buffer(
                    abs(r[0]) * 0.5, quad_segs=3
                )
            )
        self.index = sh.STRtree(lines)
        self.widths = np.asarray(widths)
        self.obstacles = sh.STRtree(obstacles)
        self.counts = Counter()

    def fit(self, chunk, overrides):
        ids = [
            i
            for i, (h, p, k, source, *_) in enumerate(chunk["b"])
            if k == 1 and not (source == 1 and h >= 9)
        ]
        if not ids:
            return
        polys = np.array(
            [sh.Polygon(np.array(chunk["b"][i][1]).reshape(-1, 2)) for i in ids]
        )
        # GEOS can signal division by zero during an axis-aligned caliper pass.
        with np.errstate(divide="ignore", invalid="ignore"):
            rects = sh.oriented_envelope(polys)
        if not np.all(sh.is_valid(rects)) or np.any(sh.get_type_id(rects) != 3):
            raise ValueError("Degenerate residential footprint")
        xy = sh.get_coordinates(sh.centroid(rects))
        roads = self.index.nearest(sh.centroid(rects))
        refs = self.index.geometries.take(roads)
        nearest = sh.shortest_line(sh.centroid(rects), refs)
        offsets = sh.get_coordinates(sh.get_point(nearest, 1)) - xy
        bearings = np.arctan2(offsets[:, 0], offsets[:, 1])
        distances = np.linalg.norm(offsets, axis=1)
        toward_road = bearings.copy()
        for i, idx in enumerate(ids):
            if idx in overrides:
                bearings[i] = math.remainder(overrides[idx], math.tau)
                self.counts["explicitDirection"] += 1
        # A four-cornered box must be contained in the actual outline. Taper the
        # box for slightly trapezoidal walls. Leave courtyards and L plans intact.
        candidates = np.flatnonzero(
            (sh.area(polys) > 47)
            & (sh.area(polys) > sh.area(rects) * 0.82)
            & sh.is_valid(polys)
            & (distances > 1)
        )
        shapes = {}
        for factor in [0.987, 0.951, 0.898, 0.84]:
            if not candidates.size:
                break
            corners = sh.get_coordinates(rects[candidates]).reshape(-1, 5, 2)[:, :4, :]
            mid = xy[candidates, None, :]
            dims = mid + (corners - mid) * factor
            fits = sh.covers(polys[candidates], sh.polygons(dims))
            for i, pts in zip(candidates[fits], dims[fits]):
                vec = pts[1] - pts[0]
                axis = math.atan2(-vec[1], vec[0])
                right = math.pi / 2
                angle = axis + round((bearings[i] - axis) / right) * right
                w = math.dist(pts[1], pts[0])
                d = math.dist(pts[2], pts[1])
                if round((angle - axis) / right) % 2:
                    w, d = d, w
                # For isolated lots without a reliable nearby street, favour
                # the short end for the frontage, facing the settled side.
                if distances[i] > 48 and w > d and ids[i] not in overrides:
                    w, d = d, w
                    angle += right if math.sin(bearings[i] - angle) > 0 else -right
                w = math.floor((w - 0.10) * 10) / 10
                d = math.floor((d - 0.10) * 10) / 10
                if 4.3 <= w <= 27 and 6 <= d <= 40:
                    shapes[i] = [
                        round(float(xy[i, 0]), 2),
                        round(float(xy[i, 1]), 2),
                        w,
                        d,
                        round(math.remainder(angle, math.tau), 5),
                    ]
            candidates = candidates[~fits]
        # Clearance for a paved entrance between the gate and the nearest road.
        # Test the full frontage, including the side closest to an intersection.
        if shapes:
            keys = np.array(list(shapes))
            x, z, w, d, a = np.array(list(shapes.values())).T
            c, s = np.cos(a), np.sin(a)
            tip = np.stack([x + s * d / 2, z + c * d / 2], axis=-1)
            edge = np.stack([c, -s], axis=-1) * w[:, None] * 0.5
            fronts = sh.linestrings(np.stack([tip - edge, tip + edge], axis=1))
            nearest = self.obstacles.geometries.take(self.obstacles.nearest(fronts))
            gap = np.minimum(
                sh.distance(fronts, nearest),
                distances[keys] - self.widths[roads[keys]] - d / 2,
            )
            gap = np.floor(np.clip(gap - 0.05, 0, 6) * 10) / 10
            gap[
                (distances[keys] > d * 0.5 + 13)
                | (np.cos(a - toward_road[keys]) < 0.93)
            ] = 0
            delta = np.stack([s, c], axis=-1) * gap[:, None]
            pads = sh.polygons(
                np.stack(
                    [tip - edge, tip + edge, tip + edge + delta, tip - edge + delta],
                    axis=1,
                )
            )
            buildings = sh.STRtree(
                [sh.Polygon(np.array(p).reshape(-1, 2)) for _, p, *_ in chunk["b"]]
            )
            i, j = buildings.query(pads, predicate="intersects")
            gap[i[j != np.array(ids)[keys[i]]]] = 0
            for k, g in zip(keys, gap):
                shapes[k].append(float(g))
                if g >= 0.6:
                    self.counts["entrances"] += 1
        rows = []
        for i, idx in enumerate(ids):
            fit = shapes.get(i)
            if fit:
                self.counts[
                    "villa" if 12 <= fit[2] <= 24 and fit[3] >= 20 else "compact"
                ] += 1
            else:
                self.counts["outline"] += 1
            rows.append([idx, round(float(bearings[i]), 4), *(fit or [])])
            if distances[i] > 48:
                self.counts["distantStreet"] += 1
        chunk["h"] = rows
