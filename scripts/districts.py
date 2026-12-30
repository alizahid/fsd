"""Resolve merged terrace rows and recover local features from the OSM extract."""

import math, json
from pathlib import Path
from collections import defaultdict, Counter
import shapely as sh
import numpy as np
from shapely.affinity import rotate


def polygon(p):
    return sh.Polygon(list(zip(p[::2], p[1::2]))).buffer(0)


def flat(g):
    return [round(v, 2) for pair in g.exterior.coords[:-1] for v in pair]


def tile(p):
    return f"{math.floor((p.x+500)/1000)}_{math.floor((p.y+500)/1000)}"


class Districts:
    def __init__(self, slug, exclusions, places, streets, survey):
        self.survey = survey
        self.streets = streets
        self.counts = Counter()
        self.sites = defaultdict(list)
        self.solar = defaultdict(list)
        residential = []
        occupied = [exclusions]
        # Never infer rows through a tagged school, mill, retail yard, sports ground
        # or known place. A single classification error can otherwise erase a block.
        for n, x, z, k, *_ in places:
            if k in (
                "hospital",
                "mall",
                "school",
                "university",
                "manufacturer",
                "factory",
                "college_university",
                "place_of_worship",
                "stadium",
            ):
                occupied.append(sh.Point(x, z).buffer(12))
        for line in Path(".cache", slug + "-ways.jsonl").open():
            t, p = json.loads(line)
            if len(p) < 4 or p[0] != p[-1] or t.get("city_boundary"):
                continue
            g = sh.Polygon(p).buffer(0)
            if g.is_empty or g.geom_type != "Polygon":
                continue
            use = t.get("landuse")
            if use == "residential":
                residential.append(g)
            elif use in (
                "commercial",
                "industrial",
                "education",
                "retail",
                "railway",
                "religious",
                "cemetery",
            ) or any(t.get(k) for k in ("building", "amenity", "leisure", "power")):
                occupied.append(g)
            if exclusions.intersects(g):
                continue
            if t.get("plant:source", t.get("generator:source")) == "solar":
                self.solar[tile(g.centroid)].append(g)
            key = t.get("leisure", "")
            if key in ("park", "garden", "playground"):
                key = "park"
            elif t.get("sport") in ("cricket", "soccer", "basketball"):
                key = t["sport"]
            elif t.get("name") == "PMC Cricket Pitch":
                key = "cricket"
            elif use == "cemetery" or t.get("amenity") == "grave_yard":
                key = "burial"
            else:
                continue
            if not 500 < g.area < 190000 and key != "basketball":
                continue
            self.sites[tile(g.centroid)].append((key, g))
        self.res = sh.STRtree(residential)
        self.protected = sh.STRtree(occupied)

    def terrace(self, g, profile, reviewed):
        if not (530 if reviewed else 1150) < g.area < 11500:
            return
        if not reviewed and not len(self.res.query(g.centroid, predicate="within")):
            return
        if len(self.protected.query(g, predicate="intersects")):
            return
        rect = g.minimum_rotated_rectangle
        if g.area < 0.72 * rect.area:
            return
        corners = list(rect.exterior.coords)
        p, q = max(zip(corners, corners[1:]), key=lambda pair: math.dist(*pair))
        length = math.dist(p, q)
        depth = rect.area / length
        if not (
            (40 if reviewed else 65) < length
            and (12 if reviewed else 15) < depth < 43
            and length > depth * 2.2
        ):
            return
        theta = math.atan2(q[1] - p[1], q[0] - p[0])
        # Both long edges must be flanked by streets along at least 3/4 of the row.
        c = rect.centroid
        u, v = math.cos(theta), math.sin(theta)
        checks = np.array(
            [
                [
                    c.x + u * t * length - v * side * depth / 2,
                    c.y + v * t * length + u * side * depth / 2,
                ]
                for side in (-1, 1)
                for t in (-0.36, -0.12, 0.12, 0.36)
            ]
        )
        ends = sh.points(checks)
        refs = self.streets.geometries.take(self.streets.nearest(ends))
        distance = sh.distance(ends, refs).reshape(2, 4)
        if np.any(np.sum(distance < 10.5, axis=1) < 3):
            return
        local = rotate(g, -theta, origin=c, use_radians=True)
        count = round(
            length / ({"garden": 10.4, "mixed": 8.8, "village": 8.4}.get(profile, 7.35))
        )
        pieces = []
        for j in range(count):
            a = c.x + length * (j / count - 0.5)
            for side in (-1, 1):
                z = c.y + (side - 1) * depth / 4
                cell = sh.box(
                    a + 0.095,
                    z + 0.13,
                    a + length / count - 0.095,
                    z + depth / 2 - 0.13,
                )
                clipped = cell.intersection(local)
                for part in sh.get_parts(clipped):
                    if (
                        part.geom_type == "Polygon"
                        and part.area >= 26
                        and part.minimum_clearance > 0.001
                    ):
                        s = rotate(part, theta, origin=c, use_radians=True)
                        coords = flat(s.simplify(0.07))
                        if (
                            len(coords) >= 6
                            and sh.Polygon(
                                list(zip(coords[::2], coords[1::2]))
                            ).is_valid
                        ):
                            pieces.append(
                                (coords, -theta + (math.pi if side < 0 else 0))
                            )
        if len(pieces) >= count * 1.6:
            return pieces

    def apply(self, key, chunk):
        overrides = {}
        profile = chunk.get("profile")
        rows = self.survey.zones(key, "rows")
        works = self.survey.zones(key, "works")
        sh.prepare(rows)
        sh.prepare(works)
        rebuilt = []
        for row in chunk["b"]:
            h, p, k, source, *_ = row
            if profile and k in (1, 3) and len(row) == 4 and source != 1 and h < 14:
                # Only inspect small residential parts in marked row areas.
                if k == 1 and (
                    rows.is_empty or not rows.contains(sh.Point(p[0], p[1]))
                ):
                    rebuilt.append(row)
                    continue
                shape = polygon(p)
                reviewed = rows.contains(shape.centroid)
                shed = works.contains(shape.centroid)
                if (
                    shed
                    and k == 1
                    and shape.area > 460
                    and shape.minimum_rotated_rectangle.area < shape.area * 1.27
                    and not len(self.protected.query(shape, predicate="intersects"))
                ):
                    row[2] = 3
                pieces = (
                    self.terrace(shape, profile, reviewed)
                    if not shed and (k == 3 or reviewed)
                    else None
                )
                if pieces:
                    self.counts["rows"] += 1
                    self.counts["rowParts"] += len(pieces)
                    for outline, yaw in pieces:
                        overrides[len(rebuilt)] = yaw
                        rebuilt.append([h, outline, 1, source])
                    continue
            rebuilt.append(row)
        chunk["b"] = rebuilt
        sites = []
        for kind, g in self.sites[key]:
            # Drawing an inset ring is an illustrative park treatment. Keep the
            # perimeter and existing paths. No additional sports use is inferred.
            if kind == "park":
                track = g.buffer(
                    -min(5, math.sqrt(g.area) * 0.09), quad_segs=3, join_style="mitre"
                )
                if track.is_empty or track.geom_type != "Polygon":
                    continue
                edge = flat(track.simplify(0.65))
                if len(edge) < 6:
                    continue
            else:
                edge = []
            sites.append([kind, flat(g.simplify(0.5)), edge])
            self.counts[kind] += 1
        if sites:
            chunk["sites"] = sites
        if self.solar[key] and rebuilt:
            idx = sh.STRtree([polygon(b[1]) for b in rebuilt])
            arrays = []
            for g in self.solar[key]:
                for i in idx.query(g, predicate="intersects"):
                    h, p, k, *_ = rebuilt[i]
                    if k not in (2, 3, 4):
                        continue
                    overlap = g.intersection(idx.geometries[i])
                    for sub in sh.get_parts(overlap):
                        if sub.geom_type == "Polygon" and sub.area > 48:
                            arrays.append([int(i), flat(sub.simplify(0.33))])
            if arrays:
                self.counts["roofArrays"] += len(arrays)
                chunk["solar"] = arrays
        return overrides
