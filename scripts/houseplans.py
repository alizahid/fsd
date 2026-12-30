"""Street-level decisions for existing homes. No changes to footprint, storeys or bearing."""

from collections import defaultdict
import numpy as np
import shapely as sh

# Same compact code in the tile and the hand studies. L and R are as seen
# from the road. After the finish digit each digit describes a wall, in polygon order.
# On a fitted rectangle the order is left, rear, right, front.
MIX = dict(
    o="ooobottcob",
    b="bbbybotbtb",
    y="ybyyobytyy",
    v="vvctvvvtvc",
    c="cccvctvctc",
    t="ttvcttobvt",
    p="pppptpbtpo",
)


def choices(tile, key, study):
    result = {}
    eligible = {f[0] for f in tile.get("h", [])}
    for i, x, z, style, variant, metal, detail, mirror in study[1:]:
        if (
            i in result
            or i not in eligible
            or tile["b"][i][1][:2] != [x, z]
            or style not in MIX
            or variant not in range(4)
            or metal not in range(6)
            or detail not in range(8)
            or mirror not in (-1, 1)
        ):
            raise ValueError(f"Review {key} house {i} at {x},{z}")
        result[i] = f"{style}{variant}{metal}{detail}" + ("L" if mirror == 1 else "R")
    return result


def house_plans(tile, key, ids, polygons, override, stats):
    # Build actual wall segments, including the shrunken fits. The extra
    # closing vertex on Shapely rings is omitted when packing the side codes.
    shapes = polygons.copy()
    fit = np.array([len(f) == 8 for f in tile["h"]])
    bearing = np.array([f[1] for f in tile["h"]])
    if fit.any():
        x, z, w, d, a = np.array([f[2:7] for f in tile["h"] if len(f) == 8]).T
        right = np.column_stack((np.cos(a), -np.sin(a))) * (w / 2)[:, None]
        front = np.column_stack((np.sin(a), np.cos(a))) * (d / 2)[:, None]
        shapes[fit] = sh.polygons(
            np.column_stack((x, z))[:, None, :]
            + np.stack(
                [-right + front, -right - front, right - front, right + front], axis=1
            )
        )
        bearing[fit] = a
    all_parts = np.array(
        [sh.Polygon(np.asarray(b[1]).reshape(-1, 2)) for b in tile["b"]]
    )
    all_parts[ids] = shapes
    buildings = sh.STRtree(all_parts)
    raw, owners = sh.get_coordinates(shapes, return_index=True)
    edges = np.flatnonzero(owners[1:] == owners[:-1])
    v = raw[edges + 1] - raw[edges]
    length = np.linalg.norm(v, axis=1)
    keep = length >= 2.8
    p = owners[edges[keep]]
    tangent = v[keep] / length[keep, None]
    mid = raw[edges[keep]] + v[keep] / 2
    normal = np.column_stack((-tangent[:, 1], tangent[:, 0]))
    normal[sh.contains(shapes[p], sh.points(mid + 0.04 * normal))] *= -1
    axis = np.arctan2(normal[:, 0], normal[:, 1])
    angle = 1 - np.cos(axis - bearing[p]) + 0.5 / length[keep]
    order = np.lexsort((angle, p))
    first = order[np.r_[True, np.diff(p[order]) != 0]] if len(order) else order
    origin = np.array([int(t) * 1000 for t in key.split("_")])

    # Test a 2.2 m window bay for clearance. Treat a tile seam as unknown.
    def clear(center, n, side, half, depth):
        across = side * half
        start = center + 0.055 * n
        end = center + depth * n
        box = np.stack(
            [start - across, start + across, end + across, end - across], axis=1
        )
        ok = (np.abs(box - origin) < 499.98).all(axis=(1, 2))
        hits, _ = buildings.query(sh.polygons(box), predicate="intersects")
        ok[hits] = False
        return ok

    free = clear(mid, normal, tangent, 1.11, 1.18)
    streets = [
        sh.LineString(np.asarray(q).reshape(-1, 2))
        for w, q, *_ in tile["r"]
        if w >= 2.4 and len(q) >= 4
    ]
    street = np.zeros(len(mid), bool)
    if streets and free.any():
        tree = sh.STRtree(streets)
        which = np.flatnonzero(free)
        pts = sh.points(mid[which])
        closest = tree.geometries.take(tree.nearest(pts))
        delta = (
            sh.get_coordinates(sh.get_point(sh.shortest_line(pts, closest), 1))
            - mid[which]
        )
        depth = np.linalg.norm(delta, axis=1)
        hit = (
            (depth > 1.3)
            & (depth < 11)
            & ((delta * normal[which]).sum(axis=1) > depth * 0.93)
        )
        candidate = which[hit]
        street[candidate] = clear(
            mid[candidate], normal[candidate], tangent[candidate], 0.6, depth[hit, None]
        )
    wall = np.full(len(edges), "0")
    wall[keep] = np.where(street, "2", np.where(free, "1", "0"))
    runs = np.cumsum(sh.get_num_coordinates(shapes) - 1)
    wall = "".join(wall)
    stats.update(open_walls=int(free.sum()), street_walls=int(street.sum()))
    # Test the two potential gate axes independently. Only prefer a side
    # where a neighbouring structure obstructs the opposite approach.
    n = normal[first]
    right = np.column_stack([n[:, 1], -n[:, 0]])
    width = np.minimum(length[keep][first], 16)
    opening = np.minimum(3.91, width * np.where(width < 5.7, 0.51, 0.44))
    offset = np.where(
        fit[p[first]],
        np.maximum(0.45, width * 0.5 - 2.12),
        (width - opening) / 2 - 0.37,
    )
    offsets = right * offset[:, None]
    left_open = clear(mid[first] - offsets, n, right, 0.86, 2.8)
    right_open = clear(mid[first] + offsets, n, right, 0.86, 2.8)
    gate = np.where(left_open == right_open, "", np.where(left_open, "L", "R"))
    preferred = dict(zip(p[first], gate))
    stats["one_open_approach"] += int((left_open != right_open).sum())

    for j, left, right_side in zip(ids[p[first]], left_open, right_open):
        if j in override and not (left if override[j][4] == "L" else right_side):
            raise ValueError(f"Review approach to {key} house {j}")
    # Compare nearby houses on the same side of the same street. Resolve
    # hand choices first, then avoid repeats on unassigned plots.
    xy = sh.get_coordinates(sh.centroid(shapes))
    xy[p[first]] = mid[first]
    bearing[p[first]] = axis[first]
    points = sh.points(xy)
    i, j = sh.STRtree(points).query(points, predicate="dwithin", distance=17)
    across = xy[j] - xy[i]
    valid = (
        (i != j)
        & (np.cos(bearing[i] - bearing[j]) > 0.9)
        & (
            abs(across[:, 0] * np.sin(bearing[i]) + across[:, 1] * np.cos(bearing[i]))
            < 4
        )
    )
    nearby = defaultdict(list)
    for a, b in zip(ids[i[valid]].tolist(), ids[j[valid]].tolist()):
        nearby[a].append(b)
    plans = [""] * len(tile["b"])
    for k, record in override.items():
        plans[k] = record
    for k, index in enumerate(ids.tolist()):
        x, z = tile["b"][index][1][:2]
        seed = int(np.floor(x * 19337 + z * 3779 + 0.5)) & 0xFFFFFFFF
        m = ((seed ^ (seed >> 16)) * 0x45D9F3B) & 0xFFFFFFFF
        if index not in override:
            family = MIX[tile["designs"][index]]
            style = family[m % len(family)]
            variant = (m >> 21) % 4
            metal = (m >> 16) % 6
            detail = (m >> 6) % 8
            side = preferred.get(k) or ("L" if (m >> 13) & 1 else "R")
            adj = [plans[j] for j in nearby[index] if plans[j]]
            # Adjacent homes share a local palette but vary the massing
            # and ironwork. Do not disturb an individually specified pair.
            original = (variant, metal, detail)
            for _ in range(3):
                if all(q[:2] != style + str(variant) for q in adj):
                    break
                variant = (variant + 1) % 4
            for _ in range(5):
                if all(q[2] != str(metal) for q in adj):
                    break
                metal = (metal + 1) % 6
            for _ in range(7):
                if all(q[3] != str(detail) for q in adj):
                    break
                detail = (detail + 1) % 8
            stats["varied"] += int(original != (variant, metal, detail))
            plans[index] = f"{style}{variant}{metal}{detail}{side}"
        # Six finish sets per family. Reserve a different finish for neighbours
        # even if both are individually drawn from the same design family.
        palette = (m >> 11) % 6
        used = {
            plans[j][5]
            for j in nearby[index]
            if len(plans[j]) > 5 and plans[j][0] == plans[index][0]
        }
        if str(palette) in used:
            stats["repainted"] += 1
            for _ in range(5):
                palette = (palette + 1) % 6
                if str(palette) not in used:
                    break
        plans[index] += str(palette)
        plans[index] += wall[(runs[k - 1] if k else 0) : runs[k]]
    tile["plans"] = plans
    tile["doors"] = list(override)
    stats.update(individual=len(override), planned=len(ids))
