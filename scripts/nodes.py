"""Extract named, publicly mapped points and neighborhoods omitted by a way-only import."""

from pathlib import Path
import json, math, osmium


def nodes(city, cache, slug):
    lon, lat = city["origin"]
    sx = 111320 * math.cos(math.radians(lat))
    k = city["radiusKm"]
    radius = 1000 * k
    source = cache / "pakistan.osm.pbf"
    dest = cache / f"{slug}-{k}-nodes.json"
    if dest.exists() and source.stat().st_mtime < dest.stat().st_mtime:
        return json.loads(dest.read_text())
    result = []
    for n in osmium.FileProcessor(source, osmium.osm.NODE).with_filter(
        osmium.filter.KeyFilter("name", "name:en")
    ):
        x, z = round((n.lon - lon) * sx), round((lat - n.lat) * 110880)
        if max(abs(x), abs(z)) >= radius:
            continue
        t = n.tags
        name = t.get("name:en", t.get("name", ""))
        category = next(
            (
                t.get(key)
                for key in [
                    "place",
                    "amenity",
                    "shop",
                    "leisure",
                    "tourism",
                    "historic",
                    "office",
                    "railway",
                    "industrial",
                    "man_made",
                    "aeroway",
                ]
                if key in t
            ),
            None,
        )
        if category and name:
            result.append([name, x, z, category, t.get("name:ur", "")])
    dest.write_text(json.dumps(result, ensure_ascii=False))
    return result


if __name__ == "__main__":
    import sys

    city = sys.argv[1]
    print(
        len(
            nodes(
                json.loads(Path("cities", city + ".json").read_text()),
                Path(".cache"),
                city,
            )
        )
    )
