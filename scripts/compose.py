"""Apply manually researched block replacements over the reusable geographic base."""

import json, sys, re
from collections import defaultdict, Counter
from pathlib import Path
from shapely import Polygon, STRtree, Point, box, union_all
from overview import generate
from housing import Frontages
from districts import Districts
from fields import Fields
from aerial import Aerial
from residences import ResidenceSurvey


def coords(p):
    return [round(v, 1) for pair in p.exterior.coords[:-1] for v in pair]


def polygon(flat):
    return Polygon(list(zip(flat[::2], flat[1::2]))).buffer(0)


def pieces(g):
    if g.is_empty:
        return
    if g.geom_type == "Polygon":
        yield g
    elif hasattr(g, "geoms"):
        for a in g.geoms:
            yield from pieces(a)


def blocks(city):
    return [
        json.loads(Path("blocks", b + ".json").read_text())
        for b in city.get("blocks", [])
    ]


def places_by_tile(places):
    result = defaultdict(list)
    for n, x, z, c, alias in places:
        if c in ("mosque", "muslim_place_of_worship") or (
            c == "place_of_worship"
            and re.search("masjid|masjad|mosque|مسجد", n + " " + alias, re.I)
        ):
            kind = 5
        elif c in (
            "school",
            "high_school",
            "hospital",
            "clinic",
            "technical_school",
            "specialty_school",
            "college",
            "college_university",
            "place_of_learning",
            "government_office",
            "university",
        ):
            kind = 4
        elif c in ("factory", "mill", "manufacturer", "warehouse"):
            kind = 3
        elif (
            c.endswith("_store")
            or c.endswith("restaurant")
            or c
            in (
                "bank",
                "bank_or_credit_union",
                "supermarket",
                "cafe",
                "pharmacy",
                "bakery",
                "hotel",
                "mall",
                "fast_food",
                "shopping",
                "retail",
            )
        ):
            kind = 2
        else:
            continue
        key = f"{(x+500)//1000}_{(z+500)//1000}"
        result[key].append((kind, Point(x, z), n))
    return result


def apply_uses(buildings, points):
    if not buildings or not points:
        return
    outlines = [Polygon(list(zip(p[::2], p[1::2]))) for _, p, *_ in buildings]
    index = STRtree(outlines)
    for kind, point, name in sorted(points, key=lambda p: p[0]):
        i = index.nearest(point)
        if outlines[i].distance(point) > 7 or outlines[i].area < (
            70 if kind == 5 else 30
        ):
            continue
        if buildings[i][2] <= 2 or kind == 5:
            buildings[i][2] = kind
            # Only put a name on a facade if its source point lies in the footprint.
            if (
                outlines[i].contains(point)
                and 2 <= len(name) <= 43
                and len(buildings[i]) == 4
            ):
                buildings[i].append(name)


def compose(slug):
    cfg = json.loads(Path("cities", slug + ".json").read_text())
    source = Path(".cache", slug + "-base")
    dest = Path("public/cities", slug)

    def read(n):
        return json.loads((source / (n + ".json")).read_text())

    def write(n, item):
        (dest / (n + ".json")).write_text(
            json.dumps(item, separators=(",", ":"), ensure_ascii=False)
        )

    index = read("index")
    # Apply corrections to ambiguous local points in the same pass as the models.
    excluded = {
        tuple(row) for block in blocks(cfg) for row in block.get("excludePlaces", [])
    }
    index["places"] = [
        p
        for p in index["places"]
        if tuple(p[:3]) not in excluded
        and not re.search(r"@|^https?://|^www[.]", p[0], re.I)
    ]
    # Drop only the documented shared default pins. Other locations with the same
    # business name remain searchable and can still inform a facade.
    suspect = {tuple(coord) for coord in cfg.get("ambiguousPlacePins", [])}
    index["places"] = [p for p in index["places"] if tuple(p[1:3]) not in suspect]
    uses = places_by_tile(index["places"])
    heights = Counter()
    kinds = Counter()
    masks = []
    trees = []
    additions = []
    footbridges = []
    plots = defaultdict(list)
    designs = ResidenceSurvey(slug, cfg) if cfg.get("houseRegions") else None
    treatments = {}
    for zone in cfg.get("surveyRegions", []):
        records = json.loads(Path("surveys", slug, zone + ".json").read_text())
        for key, (treatment, _) in records.items():
            if key in treatments or key not in index["tiles"]:
                raise ValueError(f"Conflicting or invalid survey block {key}")
            treatments[key] = treatment
    if treatments:
        outline = polygon(index["boundary"])
        expected = set()
        for key in index["tiles"]:
            x, z = [int(n) * 1000 for n in key.split("_")]
            if outline.intersection(box(x - 500, z - 500, x + 500, z + 500)).area > 0:
                expected.add(key)
        if set(treatments) != expected:
            raise ValueError(
                f"City survey coverage mismatch: {expected.symmetric_difference(treatments)}"
            )
        index["survey"] = {}
    for block in blocks(cfg):
        footbridges.extend(polygon(p) for p in block.get("replacedFootbridges", []))
        masks.extend(polygon(p) for p in block.get("masks", []))
        trees.extend(polygon(p) for p in block.get("treeMasks", []))
        additions.extend(block.get("roads", []))
        for height, outline, *yaw in block.get("homes", []):
            shape = polygon(outline)
            if shape.is_empty or shape.area < 12 or len(yaw) > 1:
                raise ValueError("Invalid survey plot")
            center = shape.centroid
            plots[f"{int((center.x+500)//1000)}_{int((center.y+500)//1000)}"].append(
                (height, outline, yaw)
            )
    mask = union_all(masks)
    trees = union_all(trees + masks)
    fitter = (
        Frontages(source, index["tiles"], additions)
        if cfg.get("lowRiseHomes")
        else None
    )
    survey = (
        Aerial(slug, cfg, trees, fitter.obstacles) if fitter and treatments else None
    )
    districts = (
        Districts(slug, trees, index["places"], fitter.index, survey)
        if fitter and treatments
        else None
    )
    fields = (
        Fields(slug, cfg, trees, fitter.obstacles)
        if districts and cfg.get("sentinel") and cfg.get("overture")
        else None
    )
    total = 0
    signs = 0
    canopy = 0
    for key in index["tiles"]:
        x, z = [int(n) * 1000 for n in key.split("_")]
        chunk = read(key)
        area = box(x - 680, z - 680, x + 680, z + 680)
        if area.intersects(mask):
            keep = []
            for h, p, *meta in chunk["b"]:
                outline = polygon(p)
                if not outline.intersects(mask):
                    keep.append([h, p, *meta])
                    continue
                for piece in pieces(outline.difference(mask)):
                    if (
                        piece.area > max(16, outline.area * 0.13)
                        and not piece.interiors
                    ):
                        keep.append([h, coords(piece), *meta])
            chunk["b"] = keep
        if area.intersects(trees):
            chunk["t"] = [p for p in chunk["t"] if not trees.contains(Point(*p[:2]))]
        for w, p in additions:
            if x - 500 <= p[0] < x + 500 and z - 500 <= p[1] < z + 500:
                chunk["r"].append([w, p])
        if footbridges:
            chunk["r"] = [
                r
                for r in chunk["r"]
                if not (
                    r[0] == 2
                    and len(r) > 4
                    and r[4] == 2
                    and any(m.contains(Point(*r[1][:2])) for m in footbridges)
                )
            ]
        apply_uses(chunk["b"], uses[key])
        if key in treatments:
            chunk["profile"] = treatments[key]
        rows_before = districts.counts["rows"] if districts else 0
        overrides = districts.apply(key, chunk) if districts else {}
        if overrides:
            apply_uses(chunk["b"], uses[key])
        if districts and key in treatments:
            row_homes = sum(chunk["b"][i][2] == 1 for i in overrides)
            index["survey"][key] = dict(
                plots=len(plots[key]),
                rows=districts.counts["rows"] - rows_before,
                rowHomes=row_homes,
                rowShops=len(overrides) - row_homes,
            )
        for h, p, angles in plots[key]:
            if angles:
                overrides[len(chunk["b"])] = angles[0]
            chunk["b"].append([h, p, 1, 0])
        if survey and key in treatments:
            index["survey"][key].update(survey.apply(key, chunk))
        if fields:
            fields.apply(key, chunk)
        if fitter:
            fitter.fit(chunk, overrides)
            if designs:
                designs.apply(key, chunk)
        heights.update(b[3] for b in chunk["b"])
        kinds.update(b[2] for b in chunk["b"])
        signs += sum(len(b) > 4 for b in chunk["b"])
        canopy += len(chunk["t"])
        total += len(chunk["b"])
        write(key, chunk)
    index["counts"].update(meshes=total, signs=signs, canopy=canopy)
    if fitter:
        index["housing"] = dict(fitter.counts)
    index["heights"] = dict(fallback=heights[0], mapped=heights[1], temporal=heights[2])
    if districts:
        index["districts"] = dict(districts.counts)
    index["uses"] = dict(kinds)
    print(index["heights"], index["uses"])
    write("index", index)
    generate(slug)
    print(index["counts"])


if __name__ == "__main__":
    compose(sys.argv[1])
