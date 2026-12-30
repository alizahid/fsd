"""Apply neighbourhood house studies to composed footprints without moving walls."""

import json
import sys
from pathlib import Path
from collections import Counter
from houseplans import house_plans, choices
import numpy as np
import shapely as sh

# Each code represents a local mix, not the exact appearance of a private home.
CODES = dict(
    old="o", brick="b", terrace="t", villa="v", classic="c", court="y", plain="p"
)
fallback = dict(
    lanes="old",
    garden="villa",
    village="court",
    fields="court",
    works="plain",
    mixed="terrace",
    campus="classic",
)


def read(path):
    return json.loads(path.read_text())


def fit_roofs(idx, polygons, angles):
    """Try rotated rectangles near the rear first, then along a wing or interior point.
    Only place one stair enclosure on an irregular roof. Require edge clearance
    over the entire area, including on concave plots and inset corners.
    """
    if not len(idx):
        return []
    with np.errstate(divide="ignore", invalid="ignore"):
        rects = sh.oriented_envelope(polygons)
    points = sh.get_coordinates(rects).reshape(-1, 5, 2)[:, :4]
    mid = points.mean(axis=1)
    u = points[:, 1] - points[:, 0]
    angle = np.arctan2(-u[:, 1], u[:, 0])
    angle = angle + np.rint((angles - angle) / (np.pi / 2)) * (np.pi / 2)
    angle = np.round((angle + np.pi) % (2 * np.pi) - np.pi, 5)
    c, s = np.cos(angle), np.sin(angle)
    ex = np.stack([c, -s], axis=1)
    ez = np.stack([s, c], axis=1)
    local = points - mid[:, None, :]
    w = np.abs((local * ex[:, None, :]).sum(axis=2)).max(axis=1)
    d = np.abs((local * ez[:, None, :]).sum(axis=2)).max(axis=1)
    corner_x = np.array([-1, 1, 1, -1])[None, :, None] * 1.69
    corner_z = np.array([-1, -1, 1, 1])[None, :, None] * 1.89
    offset = ex[:, None, :] * corner_x + ez[:, None, :] * corner_z
    handedness = np.where(
        np.mod(np.round(mid[:, 0] * 113 + mid[:, 1] * 97), 2), 1.0, -1.0
    )
    inside = sh.get_coordinates(sh.point_on_surface(polygons))
    areas = sh.area(polygons)
    sh.prepare(polygons)
    left = np.arange(len(idx))
    rooms = []
    for scale in (1, 0.82):
        for side, back in (
            (1, -1),
            (-1, -1),
            (0, -1),
            (1, 0),
            (-1, 0),
            (0, 0),
            (None, 0),
        ):
            if not len(left):
                break
            if side is None:
                center = inside[left]
            else:
                width = (w[left] - 1.69 * scale - 0.08) * handedness[left] * side
                depth = (d[left] - 1.89 * scale - 0.08) * back
                center = (
                    mid[left] + ex[left] * width[:, None] + ez[left] * depth[:, None]
                )
            center = np.round(center, 2)
            g = sh.polygons(center[:, None, :] + scale * offset[left])
            good = (areas[left] > 38 * scale * scale) & sh.covers(polygons[left], g)
            for i, (x, z) in zip(left[good], center[good]):
                rooms.append([int(idx[i]), float(x), float(z), float(angle[i]), scale])
            left = left[~good]
    # A second clear patch can take a short washing line, tank or solar stand.
    # Test the full rectangle against the polygon and the reserved stair space.
    if rooms:
        data = np.asarray(rooms)
        rows = np.searchsorted(idx, data[:, 0])
        half_width, half_depth = 1.54, 1.46
        pad = ex[rows, None, :] * corner_x * (half_width / 1.69) + ez[
            rows, None, :
        ] * corner_z * (half_depth / 1.89)
        available = np.arange(len(rows))
        for side, front in ((-1, -1), (1, -1), (1, 1), (-1, 1), (0, 1), (0, 0)):
            if not len(available):
                break
            i = rows[available]
            xy = np.round(
                mid[i]
                + ex[i] * ((w[i] - half_width - 0.2) * side)[:, None]
                + ez[i] * ((d[i] - half_depth - 0.2) * front)[:, None],
                2,
            )
            delta = xy - data[available, 1:3]
            k = data[available, 4]
            good = (abs((delta * ex[i]).sum(axis=1)) > 1.69 * k + half_width + 0.3) | (
                abs((delta * ez[i]).sum(axis=1)) > 1.89 * k + half_depth + 0.3
            )
            good &= sh.covers(polygons[i], sh.polygons(xy[:, None, :] + pad[available]))
            for j, center in zip(available[good], xy[good]):
                rooms[j].extend(center.tolist())
            available = available[~good]
    return sorted(rooms)


def entrance_gaps(tile, key, ids, polygons, angles):
    """Match streetEdge() on retained walls. Reserve only clear ground from
    a straight facade to a road, and reject inside corners and tile seams.
    """
    roads = [
        (abs(w) / 2, sh.LineString(np.array(p).reshape(-1, 2)))
        for w, p, *_ in tile["r"]
        if w and len(p) >= 4
    ]
    if not roads or not len(ids):
        return []
    widths, lines = zip(*roads)
    next_road = sh.STRtree(lines)
    street_edges = sh.STRtree(sh.buffer(lines, widths, quad_segs=3))
    vertices, owners = sh.get_coordinates(polygons, return_index=True)
    edge = np.flatnonzero(owners[1:] == owners[:-1])
    vec = vertices[edge + 1] - vertices[edge]
    length = np.linalg.norm(vec, axis=1)
    ok = length >= 2.8
    edge, vec, length = edge[ok], vec[ok], length[ok]
    if not len(edge):
        return []
    parent = owners[edge]
    middle = vertices[edge] + 0.5 * vec
    normal = np.column_stack((-vec[:, 1], vec[:, 0])) / length[:, None]
    normal[sh.contains(polygons[parent], sh.points(middle + 0.04 * normal))] *= -1
    angle = np.arctan2(normal[:, 0], normal[:, 1])
    cost = 1 - np.cos(angle - angles[parent]) + 0.5 / length
    order = np.lexsort((cost, parent))
    good = order[np.r_[True, np.diff(parent[order]) != 0]]
    good = good[(length[good] >= 4.6) & (length[good] <= 22)]
    if not len(good):
        return []
    center, normal = middle[good], normal[good]
    half = (vec[good] / length[good, None]) * np.minimum(16, length[good, None]) / 2
    base = sh.linestrings(np.stack([center - half, center + half], axis=1))
    gap = sh.distance(base, street_edges.geometries.take(street_edges.nearest(base)))
    gap = np.floor(np.clip(gap - 0.08, 0, 5.5) * 10) / 10
    pts = sh.points(center)
    nearest = next_road.nearest(pts)
    to = (
        sh.get_coordinates(
            sh.get_point(sh.shortest_line(pts, next_road.geometries.take(nearest)), 1)
        )
        - center
    )
    dist = np.linalg.norm(to, axis=1)
    valid = (
        (gap >= 0.6)
        & (dist <= 11)
        & ((to * normal).sum(axis=1) > dist * 0.94)
        & (np.asarray(widths)[nearest] >= 1.2)
    )
    if not valid.any():
        return []
    delta = gap[:, None] * normal
    corners = np.stack(
        [center - half, center + half, center + half + delta, center - half + delta],
        axis=1,
    )
    origin = np.array([int(t) * 1000 for t in key.split("_")])
    valid &= (abs(corners - origin) < 499.9).all(axis=(1, 2))
    # Inset by 2 cm for the edge in common with the house itself.
    corners[:, :2] += 0.02 * normal[:, None, :]
    pads = sh.polygons(corners[valid])
    candidates = good[valid]
    all_parts = sh.STRtree(
        [sh.Polygon(np.asarray(b[1]).reshape(-1, 2)) for b in tile["b"]]
    )
    free = np.ones(len(pads), dtype=bool)
    free[all_parts.query(pads, predicate="intersects")[0]] = False
    a, b = sh.STRtree(pads).query(pads, predicate="overlaps")
    free[a[a > b]] = False
    start = np.cumsum(sh.get_num_coordinates(polygons)) - sh.get_num_coordinates(
        polygons
    )
    return [
        [int(ids[parent[e]]), int((edge[e] - start[parent[e]]) * 2), float(d)]
        for e, d in zip(candidates[free], gap[valid][free])
    ]


class ResidenceSurvey:
    def __init__(self, slug, cfg):
        self.records = {}
        self.doors = {}
        self.plan = bool(cfg.get("doorRegions"))
        self.stats = Counter()
        folder = Path("surveys", slug)
        for region in cfg["houseRegions"]:
            rows = read(folder / (region + "-houses.json"))
            assert set(rows) == set(read(folder / (region + ".json"))), region
            if region in cfg.get("doorRegions", []):
                doors = read(folder / (region + "-doors.json"))
                if set(doors) != set(rows):
                    raise ValueError(f"Incomplete door studies in {region}")
                self.doors.update(doors)
            for key, (note, style, *zones) in rows.items():
                if key in self.records or style not in CODES or len(note) < 20:
                    raise ValueError(key)
                x, z = [int(i) * 1000 - 500 for i in key.split("_")]
                shapes = []
                for kind, *p in zones:
                    area = sh.Polygon([(x + u, z + v) for u, v in zip(p[::2], p[1::2])])
                    if not (
                        area.is_valid
                        and area.area > 0
                        and len(p) % 2 == 0
                        and all(0 <= v <= 1000 for v in p)
                    ):
                        raise ValueError((key, p, sh.is_valid_reason(area)))
                    if any(area.intersection(other).area > 0 for _, other in shapes):
                        raise ValueError((key, "overlapping house areas"))
                    shapes.append((CODES[kind], area))
                self.records[key] = (CODES[style], shapes)

    def apply(self, key, tile, boundary=None):
        override = choices(tile, key, self.doors.get(key, []))
        fits = tile.get("h", [])
        if not fits:
            return
        default, zones = self.records.get(
            key, (CODES[fallback.get(tile.get("profile"), "plain")], [])
        )
        idx = np.array([v[0] for v in fits])
        polygons = np.array(
            [sh.Polygon(np.asarray(tile["b"][i][1]).reshape(-1, 2)) for i in idx]
        )
        centers = sh.centroid(polygons)
        codes = np.full(len(tile["b"]), "-")
        codes[idx] = default
        marked = np.zeros(len(idx), dtype=bool)
        for code, zone in zones:
            hit = sh.covers(zone, centers)
            codes[idx[hit]] = code
            marked |= hit
        tile["designs"] = "".join(codes)
        if boundary is not None:
            inside = sh.contains(boundary, centers)
            if key not in self.records and inside.any():
                raise ValueError((key, "house inside boundary on unreviewed sheet"))
            self.stats.update(
                in_city=int(inside.sum()), in_city_zoned=int((inside & marked).sum())
            )
        az = np.array([v[1] for v in fits])
        outline = np.array([len(f) == 2 for f in fits])
        free = outline & (sh.area(polygons) >= 25.54) & sh.is_valid(polygons)
        tile["aprons"] = entrance_gaps(
            tile, key, idx[outline], polygons[outline], az[outline]
        )
        tile["rooms"] = fit_roofs(idx[free], polygons[free], az[free])
        if self.plan:
            house_plans(tile, key, idx, polygons, override, self.stats)
        self.stats.update(codes[idx].tolist())
        self.stats.update(
            zoned=int(marked.sum()),
            rooms=len(tile["rooms"]),
            aprons=len(tile["aprons"]),
            spare=sum(len(r) == 7 for r in tile["rooms"]),
            reviewed=len(idx) if key in self.records else 0,
        )


def refresh(slug, check=False):
    cfg = read(Path("cities", slug + ".json"))
    path = Path("public/cities", slug)
    study = ResidenceSurvey(slug, cfg)
    index = read(path / "index.json")
    assert set(study.records) == set(index["survey"])
    boundary = None
    if index.get("boundary"):
        boundary = sh.Polygon(np.asarray(index["boundary"]).reshape(-1, 2))
        sh.prepare(boundary)
    for key in index["tiles"]:
        filename = path / (key + ".json")
        tile = read(filename)
        before = tile.copy()
        study.apply(key, tile, boundary)
        if tile != before:
            if check:
                raise ValueError(f"Stale house data in {key}")
            filename.write_text(
                json.dumps(tile, separators=(",", ":"), ensure_ascii=False)
            )
    print(study.stats)


if __name__ == "__main__":
    refresh(sys.argv[1], check="--check" in sys.argv)
