"""Render a north-up locator map directly from the viewer tiles."""

import json, sys
from pathlib import Path
from PIL import Image, ImageDraw


def generate(slug):
    folder = Path("public/cities") / slug
    radius = json.loads(Path(f"cities/{slug}.json").read_text())["radiusKm"] * 1000
    index = json.loads((folder / "index.json").read_text())
    tiles = index["tiles"]
    size = 4096
    radius += 500

    def project(p):
        return [round((v / radius + 1) * size / 2) for v in p]

    im = Image.new("RGB", (size, size), "#ece4ce")
    land = folder / "land.webp"
    if land.exists():
        with Image.open(land) as texture:
            border = 0
            im = Image.blend(
                im,
                texture.crop(
                    (border, border, texture.width - border, texture.height - border)
                ).resize(im.size),
                0.7,
            )
    draw = ImageDraw.Draw(im)
    roads = []
    for key in tiles:
        data = json.loads((folder / (key + ".json")).read_text())
        for kind, p in data["g"]:
            draw.polygon(project(p), fill="#80bfca" if kind == 2 else "#96b887")
        for _, p, *_ in data["b"]:
            draw.polygon(project(p), fill="#ab927a")
        roads.extend(data["r"])
    for w, p, *_ in sorted(roads, key=lambda r: r[0]):
        if w < 0:
            draw.line(
                project(p),
                fill="#3595a5" if w < -2 else "#a49581",
                width=6 if w < -2 else 2,
            )
        elif w > 2:
            draw.line(
                project(p), fill="#fffdf2", width=1 if w < 6 else 3 if w < 9 else 5
            )
    boundary = index.get("boundary")
    if boundary:
        draw.line(
            project(boundary + boundary[:2]), fill="#618b80", width=5, joint="curve"
        )
    im.save(folder / "atlas.webp", quality=91)
    inset = round(size * 250 / radius)
    im.crop((inset, inset, size - inset, size - inset)).resize(
        (900, 900), Image.Resampling.LANCZOS
    ).quantize(72).save(folder / "overview.png")


if __name__ == "__main__":
    generate(sys.argv[1])
