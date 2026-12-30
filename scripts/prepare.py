"""Convert OSM and ML footprints to local metre coordinates, tiled for static hosting."""

import collections, gzip, math, json, random, sys
from pathlib import Path
import osmium
from shapely import Polygon, LineString, Point, STRtree, box, union_all, make_valid
from shapely.affinity import rotate
from fetch import keys, cache
from compose import blocks, compose
from transport import build_roads
import sources
import shapely as sh
import numpy as np

slug = sys.argv[1]
city = json.loads(Path(f"cities/{slug}.json").read_text())
out = cache / (slug + "-base")
dest = Path("public/cities") / slug
dest.mkdir(parents=True, exist_ok=True)
out.mkdir(parents=True, exist_ok=True)
lon, lat = city["origin"]
sx, sz = 111320 * math.cos(math.radians(lat)), 110880
radius = 1000 * city["radiusKm"]


def project(x, y):
    return ((x - lon) * sx, (lat - y) * sz)


def nearby(x, y):
    return abs(x - lon) * sx < radius + 600 and abs(y - lat) * sz < radius + 600


def extract():
    # Keep an intermediate extract to allow quick changes to styling rules.
    name = cache / (slug + "-ways.jsonl")
    config = Path("cities") / (slug + ".json")
    pbf = cache / "pakistan.osm.pbf"
    if not name.exists() or name.stat().st_mtime < max(
        config.stat().st_mtime, pbf.stat().st_mtime
    ):
        print("Extracting OSM ways", flush=True)
        with name.with_suffix(".tmp").open("w") as f:
            for w in (
                osmium.FileProcessor(pbf)
                .with_locations("sparse_mem_array")
                .with_filter(osmium.filter.EntityFilter(osmium.osm.WAY))
            ):
                if len(w.nodes) < 2 or not w.nodes[0].location.valid():
                    continue
                if (
                    not nearby(w.nodes[0].lon, w.nodes[0].lat)
                    and not nearby(w.nodes[-1].lon, w.nodes[-1].lat)
                    and (
                        len(w.nodes) < 35
                        or not any(
                            n.location.valid() and nearby(n.lon, n.lat) for n in w.nodes
                        )
                    )
                ):
                    continue
                p = [project(n.lon, n.lat) for n in w.nodes if n.location.valid()]
                tags = dict(w.tags)
                if w.id == city.get("boundaryWay"):
                    tags["city_boundary"] = "yes"
                print(json.dumps([tags, p], ensure_ascii=False), file=f)
        name.with_suffix(".tmp").replace(name)
    yield from map(json.loads, name.open())


def parts(g, kind=Polygon):
    if g.is_empty:
        return
    if isinstance(g, kind):
        yield g
    elif hasattr(g, "geoms"):
        for part in g.geoms:
            yield from parts(part, kind)


def coords(p):
    return [round(v, 1) for pt in p for v in pt]


def tile(x):
    return math.floor((x + 500) / 1000)


tiles = collections.defaultdict(lambda: dict(b=[], r=[], g=[], t=[]))


def emit(k, kind, p, data):
    a, b, c, d = map(tile, p.bounds)
    for x in range(max(tile(-radius), a), min(c, tile(radius)) + 1):
        for z in range(max(tile(-radius), b), min(d, tile(radius)) + 1):
            piece = (
                p
                if a == c and b == d
                else p.intersection(
                    box(x * 1000 - 500, z * 1000 - 500, x * 1000 + 500, z * 1000 + 500)
                )
            )
            for s in parts(piece, kind):
                line = s.exterior.coords[:-1] if kind == Polygon else s.coords
                tiles[x, z][k].append([data, coords(line)])


widths = {
    "motorway": 13,
    "trunk": 11,
    "primary": 10,
    "secondary": 9,
    "tertiary": 8,
    "unclassified": 6,
    "residential": 4.8,
    "service": 3.6,
    "living_street": 4,
    "track": 3,
    "footway": 2,
    "pedestrian": 5,
    "path": 1.7,
    "cycleway": 2,
}
roads = []
buildings = []
parks = []
deferred = []
search = {}
lines = []
extra = []
boundary = []
zones = []
ztypes = []
greenery = []
arteries = []
sites = [site for block in blocks(city) for site in block.get("crossings", [])]


def style(category):
    if category in [
        "industrial",
        "warehouse",
        "factory",
        "manufacture",
        "manufacturer",
        "works",
        "storage_tank",
        "mill",
    ]:
        return 3
    if category in [
        "retail",
        "commercial",
        "shopping",
        "mall",
        "shopping_mall",
        "marketplace",
        "supermarket",
    ]:
        return 2
    if category in [
        "school",
        "college",
        "university",
        "education",
        "hospital",
        "medical",
        "college_university",
        "college_or_university",
    ]:
        return 4
    if category in ["mosque", "muslim"]:
        return 5
    return 0


for t, p in extract():
    name = t.get("name:en", t.get("name", "")).strip()
    if t.get("city_boundary"):
        boundary = coords(p[:-1])
    if len(p) > 3 and p[0] == p[-1]:
        area = Polygon(p).buffer(0)
        category = t.get(
            "amenity", t.get("leisure", t.get("landuse", t.get("building", "")))
        )
        if name and category:
            mid = area.representative_point()
            extra.append(
                [name, round(mid.x), round(mid.y), category, t.get("name:ur", "")]
            )
        if style(category) and area.area > 1200:
            zones.append(area)
            ztypes.append(style(category))
    if len(p) < 2:
        continue
    if (
        "highway" in t
        or t.get("railway") == "rail"
        or t.get("waterway") in ["canal", "river", "stream"]
    ):
        w = widths.get(t.get("highway", "").replace("_link", ""), 4)
        if t.get("oneway") == "yes":
            w *= 0.79
        if (
            city.get("marketRadius")
            and t.get("highway") == "tertiary"
            and math.hypot(*p[0]) < city["marketRadius"]
            and ("Bazar" in name or name == city["landmarks"][0]["name"])
        ):
            w = 12
        if t.get("railway") == "rail":
            w = -2
        if "waterway" in t:
            w = (
                -24
                if name == "Rakh Branch Canal"
                else -9 if t["waterway"] == "canal" else -5
            )
        if "Canal Expressway" in name:
            w = 10.4
        elif w > 0 and t.get("lanes", "").isdigit():
            w = max(w, min(18, 3.25 * int(t["lanes"])))
        if t.get("highway", "").endswith("_link"):
            w = min(w, 5.8)
        if "Flyover" in name:
            w = min(w, 8.2)
        line = LineString(p).simplify(0.42)
        if line.length < 0.2:
            continue
        lines.append((t, line, round(w, 1)))
        if w >= 7:
            arteries.append(line.buffer(w / 2 + 12))
        roads.append(line.buffer(abs(w) * 0.5 + (3 if w == 12 else 0.8), quad_segs=2))
        if (
            name
            and "highway" in t
            and (name not in search or search[name][0] < line.length)
        ):
            mid = line.interpolate(0.5, normalized=True)
            if max(abs(mid.x), abs(mid.y)) < radius:
                search[name] = [line.length, round(mid.x), round(mid.y)]
    elif len(p) > 3 and p[0] == p[-1]:
        b = t.get("building")
        if b in {"construction", "proposed", "planned"} or (
            b and any(t.get(k) not in (None, "no") for k in ("construction", "proposed"))
        ):
            # Reserve these sites against secondary footprint imports as well.
            deferred.extend(parts(make_valid(Polygon(p).simplify(0.4))))
            continue
        green = (
            t.get("leisure") in ("park", "stadium", "garden", "pitch", "playground")
            or t.get("landuse")
            in ("meadow", "grass", "recreation_ground", "forest", "orchard", "cemetery")
            or t.get("natural") in ("wood", "water", "scrub")
        )
        if not b and not green:
            continue
        for poly in parts(make_valid(Polygon(p).simplify(0.4))):
            if b and b != "no":
                try:
                    h = (
                        float(t.get("height", "0").split(" ")[0])
                        or float(t.get("building:levels", "0")) * 3.3
                    )
                except ValueError:
                    h = 0
                kind = style(b) or style(t.get("amenity")) or style(t.get("shop"))
                if (
                    t.get("religion") == "muslim"
                    and t.get("amenity") == "place_of_worship"
                ):
                    kind = 5
                buildings.append((poly, h, kind))
            elif green:
                color = (
                    2
                    if t.get("natural") == "water"
                    else 1 if t.get("leisure") in ("pitch", "stadium") else 0
                )
                emit("g", Polygon, poly, color)
                greenery.append(poly)
                if color or poly.area < 8000:
                    parks.append(poly)

print(f"{len(buildings)} OSM footprints, {len(roads)} paths", flush=True)
if city.get("boundaryWay") and not boundary:
    raise ValueError("Re-extract ways for the configured municipal boundary")
cuts = build_roads(lines, tiles, tile, parts, radius, sites)
locations = sources.places(cache, slug, city, extra)
for n, x, z, c, _ in locations:
    kind = style(c)
    if kind in (2, 3, 4):
        zones.append(Point(x, z).buffer(35))
        ztypes.append(kind)
zindex = STRtree(zones)
arteries = STRtree(arteries)
vi, cover = sources.ground(cache, slug, city, dest)
print("Road profiles", len(cuts), "search locations", len(locations), flush=True)
# For satellite footprints that fuse entire shop rows, split the envelope
# into parcels aligned with the dominant edge. Keep the source perimeter.
rng = random.Random(31)


def subdivide(poly, parcel=13):
    if poly.area < 420:
        yield poly
        return
    edge = poly.minimum_rotated_rectangle.exterior.coords
    theta = math.atan2(edge[1][1] - edge[0][1], edge[1][0] - edge[0][0])
    center = poly.centroid
    flat = rotate(poly, -theta, origin=center, use_radians=True)
    a, b, c, d = flat.bounds
    nx, ny = max(1, round((c - a) / parcel)), max(1, round((d - b) / (parcel + 1)))
    for i in range(nx):
        for j in range(ny):
            cell = box(
                a + (c - a) * i / nx,
                b + (d - b) * j / ny,
                a + (c - a) * (i + 1) / nx,
                b + (d - b) * (j + 1) / ny,
            )
            for piece in parts(flat.intersection(cell)):
                yield rotate(piece, theta, origin=center, use_radians=True)


reserved = [
    Point(l["x"], l["z"]).buffer(l["clearance"])
    for l in city["landmarks"]
    if l["clearance"]
]
masks = STRtree(roads + reserved + deferred)
footprints = STRtree([b[0] for b in buildings] + parks)
counts = collections.Counter()
height_grid = (
    np.load(cache / f"{slug}-{city['radiusKm']}-height.npy", mmap_mode="r")
    if city.get("heightManifests")
    else None
)


def elevation(shape, h, kind):
    # Prefer local measurements / floor tags. Some larger values are tagged in feet.
    if 2 < h <= 75:
        return h, 1
    if height_grid is not None:
        point = shape.representative_point()
        row, col = (int(height_grid.shape[0] / 2 + k / 4) for k in (point.y, point.x))
        if 1 <= row < height_grid.shape[0] - 1 and 1 <= col < height_grid.shape[1] - 1:
            # Neighbourhood maximum reduces edge attenuation on narrow roof parcels.
            estimate = float(height_grid[row - 1 : row + 2, col - 1 : col + 2].max())
            if 2.7 <= estimate <= 65:
                if kind == 3:
                    return min(23, max(5, estimate)), 2
                return max(3.45, min(15 if shape.area < 80 else 65, estimate)), 2
    if kind == 3:
        return rng.uniform(6.2, 10.8), 0
    if kind == 5:
        return rng.uniform(6.5, 9), 0
    weights = (
        [5, 42, 35, 15, 3]
        if kind == 2
        else [8, 39, 37, 13, 3] if kind == 4 else [37, 51, 11, 1, 0]
    )
    return 3.35 * rng.choices([1, 2, 3, 4, 5], weights=weights)[0] + rng.random(), 0


def add(poly, h, source, kind=0):
    if poly.area < 17:
        return
    center = poly.centroid
    dist = math.hypot(center.x, center.y)
    if max(abs(center.x), abs(center.y)) > radius + 250:
        return
    if source != "osm":
        ids = footprints.query(poly, predicate="intersects")
        if len(ids):
            poly = poly.difference(union_all(footprints.geometries.take(ids)))
            if poly.area < 22:
                return
    ids = masks.query(poly, predicate="intersects")
    if len(ids):
        poly = poly.difference(union_all(masks.geometries.take(ids)))
    if not kind:
        matches = zindex.query(center, predicate="intersects")
        if len(matches):
            kind = ztypes[matches[0]]
        elif dist < 510 or len(arteries.query(center, predicate="intersects")):
            kind = 2
        elif poly.area > 2300:
            kind = 3
        else:
            kind = 1
    used = False
    for outline in parts(poly):
        if outline.area < 18:
            continue
        pieces = (
            subdivide(outline, 13 if dist < 650 else 16)
            if source != "osm"
            and kind in [1, 2]
            and (dist < 600 or 600 < outline.area < 5200)
            and outline.area < 45000
            else [outline]
        )
        for piece in pieces:
            if piece.area < 17 or piece.area / piece.length < 0.85:
                continue
            for s in parts(
                piece.buffer(-0.24, join_style="mitre").simplify(
                    0.36 if dist < 900 else 0.58
                )
            ):
                if s.area < 14:
                    continue
                height, provenance = elevation(s, h, kind)
                tiles[tile(s.centroid.x), tile(s.centroid.y)]["b"].append(
                    [
                        round(height, 1),
                        coords(s.exterior.coords[:-1]),
                        kind or 1,
                        provenance,
                    ]
                )
                used = True
                counts["meshes"] += 1
    if used:
        counts[source] += 1


for p, h, kind in buildings:
    add(p, h, "osm", kind)
additional = []
for poly, h, origin, typ in sources.buildings(cache, slug, city):
    if typ in {"construction", "proposed", "planned"}:
        additional.append(poly)
        continue
    for part in parts(make_valid(poly)):
        add(part, h, origin, style(typ))
        additional.append(part)
print(counts, flush=True)
# Retain Microsoft detections absent from Overture. A small registration margin
# avoids thin duplicate walls when models disagree by a few metres.
existing = STRtree(additional)
for key in keys(city):
    print("Reading", key, flush=True)
    with gzip.open(cache / (key + ".gz")) as f:
        for line in f:
            feature = json.loads(line)
            p = feature["geometry"]["coordinates"][0]
            if not nearby(*p[0]):
                continue
            shape = Polygon([project(x, y) for x, y in p])
            if len(additional) and len(existing.query(shape, predicate="intersects")):
                continue
            for part in parts(make_valid(shape)):
                add(
                    part,
                    max(0, feature["properties"].get("height") or 0),
                    "msExtra" if additional else "ms",
                )
print(counts, flush=True)
# Site trees only on green pixels, outside roofs, mapped parks and carriageways.
if city.get("sentinel"):
    obstacles = STRtree(
        roads + greenery + reserved + [b[0] for b in buildings] + additional
    )
    jitter = np.random.default_rng(193)
    prob = np.where(cover == 1, 0.006, np.where(cover == 2, 0.68, 0.24))
    rr, cc = np.nonzero((vi > 0.42) & (jitter.random(vi.shape) < prob))
    xy = (np.column_stack([cc, rr]) - vi.shape[0] / 2) * 10 + jitter.uniform(
        1, 9, size=(len(rr), 2)
    )
    blocked, _ = obstacles.query(sh.points(xy), predicate="dwithin", distance=1.6)
    for i in np.setdiff1d(np.arange(len(rr)), blocked):
        x, z = xy[i]
        if max(abs(x), abs(z)) < radius + 410:
            tiles[tile(x), tile(z)]["t"].append(
                [round(float(x), 1), round(float(z), 1)]
            )
            counts["canopy"] += 1


def write(name, item):
    (out / (name + ".json")).write_text(
        json.dumps(item, separators=(",", ":"), ensure_ascii=False)
    )


for x in range(tile(-radius), tile(radius) + 1):
    for z in range(tile(-radius), tile(radius) + 1):
        write(f"{x}_{z}", tiles[x, z])
write(
    "index",
    dict(
        tiles=[f"{x}_{z}" for x, z in sorted(tiles)],
        counts=counts,
        roads=[[name, *v[1:]] for name, v in search.items()],
        boundary=boundary,
        cuts=cuts,
        places=locations,
    ),
)
if slug == "faisalabad" and "abdullah" in city.get("blocks", []):
    from abdullah import generate as fit_gardens

    fit_gardens()
compose(slug)
