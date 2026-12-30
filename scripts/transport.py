"""Preserve grade changes before clipping ways to tiles. All distances are metres."""

import math
from shapely import LineString, Point, box, union_all
from shapely.ops import substring


def ease(t):
    t = min(1, max(0, t))
    return t * t * (3 - 2 * t)


def profile(tags, line, sites):
    name = tags.get("name:en", tags.get("name", ""))
    length = line.length
    bridge = tags.get("bridge") not in [None, "no"]
    trunk = tags.get("highway", "")
    canal = "Canal Expressway" in name
    depths = []
    if canal:
        for site in sites:
            center = Point(site["x"], site["z"])
            if center.distance(line) < site["half"] + site["ramp"] + 60:
                depths.append((center, site["half"], site["ramp"]))

    def elevation(d, pt):
        if depths:
            # Measure along the bank, including across splits in the OSM way.
            for center, half, ramp in depths:
                offset = math.sqrt(max(0, pt.distance(center) ** 2 - 27**2))
                if offset < half + ramp:
                    return -5.85 * ease((half + ramp - offset) / ramp)
        if sites and name == "Jhal to Samundri Road Flyover":
            return 8.1
        if (
            sites
            and name == "Samundari Faisalabad Road"
            and line.coords[0][0] > 1392
            and line.coords[0][0] < 1395
            and abs(line.coords[0][1] - 969) < 2
        ):
            return 8.1 * ease(1 - d / 147)
        if tags.get("tunnel") == "yes" and not canal:
            return -min(4, length * 0.15) * ease(
                min(d, length - d) / max(0.1, length * 0.4)
            )
        if not bridge:
            return 0
        if length < 97 or (sites and pt.distance(Point(10724, -5318)) < 120):
            return 0
        height = 8.1 if "Flyover" in name else min(7, length * 0.044)
        return height * ease(min(d, length - d) / min(length * 0.43, 124))

    road = 1 if canal else 2 if bridge else 0
    lanes = tags.get("lanes", "")
    lanes = (
        int(lanes)
        if lanes.isdigit()
        else (
            2
            if trunk in ("primary", "secondary", "tertiary", "motorway", "trunk")
            else 1
        )
    )
    if tags.get("oneway") == "yes":
        lanes = -lanes
    return (
        road,
        lanes,
        elevation,
        bridge
        or depths
        or tags.get("tunnel") == "yes"
        or (sites and name == "Samundari Faisalabad Road"),
    )


def build_roads(lines, tiles, tile, parts, radius, sites):
    cuts = []
    for t, line, w in lines:
        road, lanes, height, grade = profile(t, line, sites)
        a, b, c, d = map(tile, line.bounds)
        for x in range(max(tile(-radius), a), min(c, tile(radius)) + 1):
            for z in range(max(tile(-radius), b), min(d, tile(radius)) + 1):
                piece = (
                    line
                    if a == c and b == d
                    else line.intersection(
                        box(
                            x * 1000 - 500,
                            z * 1000 - 500,
                            x * 1000 + 500,
                            z * 1000 + 500,
                        )
                    )
                )
                for seg in parts(piece, LineString):
                    if seg.length < 0.1:
                        continue
                    if grade:
                        seg = seg.segmentize(8)
                    xy = [round(k, 1) for v in seg.coords for k in v]
                    heights = []
                    if grade:
                        for v in seg.coords:
                            pt = Point(v)
                            heights.append(round(height(line.project(pt), pt), 2))
                        if not any(heights):
                            heights = []
                    tiles[x, z]["r"].append(
                        [w, xy, heights, lanes, road]
                        if road or heights or w > 5
                        else [w, xy]
                    )
                    if heights and min(heights) < -0.01:
                        # Cut right up to the retaining walls; keep overlying roads intact.
                        for j in range(len(heights) - 1):
                            if min(heights[j : j + 2]) < -0.01:
                                cuts.append(
                                    LineString(
                                        [seg.coords[j], seg.coords[j + 1]]
                                    ).buffer(w / 2 + 0.10, cap_style="flat")
                                )
    return [
        [round(k, 2) for v in poly.exterior.coords[:-1] for k in v]
        for poly in parts(union_all(cuts).buffer(0.16).simplify(0.11))
        if poly.area > 1
    ]
