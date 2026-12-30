"""Khayaban Gardens. Local coordinates and visible gaps in docs/north-rows.md."""

from pathlib import Path
from math import pi, cos, sin, remainder
from shapely.geometry import Polygon
import json

gate = (727, -6167)
park = (1282, -6244)
yaw = -0.726


def world(base, x, z):
    return [
        round(base[0] + x * cos(yaw) + z * sin(yaw), 2),
        round(base[1] - x * sin(yaw) + z * cos(yaw), 2),
    ]


def rect(base, a, b, c, d):
    return [v for u, w in [(a, c), (b, c), (b, d), (a, d)] for v in world(base, u, w)]


def stop(base, u, v, model, name, height, bearing, distance, tilt, focus, *aliases):
    x, z = world(base, u, v)
    return dict(
        model=model,
        name=name,
        x=x,
        z=z,
        height=height,
        yaw=bearing,
        distance=distance,
        tilt=tilt,
        focusY=focus,
        aliases=aliases,
        clearance=0,
    )


places = [
    stop(
        gate,
        5.65,
        -0.25,
        "khayaban",
        "Khayaban Gardens",
        10,
        -0.545,
        37,
        0.215,
        4.06,
        "Khyaban Gardens",
        "Khayaban Gardens Gate",
        "خیابان گارڈنز",
    ),
    stop(
        park,
        4,
        -9.8,
        "khayabanPark",
        "Khayaban Gardens Park",
        8,
        -0.45,
        188,
        0.86,
        4,
        "Khyaban Gardens Park",
        "Khayaban Garden walk",
    ),
]
masks = [
    rect(gate, 16, 67.6, -117.9, -76.6),
    rect(gate, -5.3, 16.4, -10, 6),
    rect(park, -44, 54.2, -45.8, 26.2),
    rect(park, -114.5, -51.7, -139.4, 24.8),
    rect(park, -45.3, -0.3, -139.6, -53),
    rect(park, 8, 52.6, -139.5, -53),
    rect(park, 60.4, 110, -139, -28.1),
    rect(park, 61.2, 151.5, -20.7, 25.1),
    rect(park, -114.5, 53.2, 47.6, 109.4),
    rect(park, 62.4, 113.45, 45.4, 91.5),
    rect(park, 115.5, 151.5, 46.1, 90.8),
]
treeMasks = [rect(gate, -8, 19, -55.8, 9), rect(park, -175, 55, 26.28, 47.54)]
homes = []


def lot(base, a, b, c, d, direction, storeys=2):
    homes.append(
        [
            6.87 if storeys == 2 else 3.53,
            rect(base, a, b, c, d),
            round(remainder(yaw + direction * pi / 2, pi * 2), 6),
        ]
    )


# Entrance cross street, southwest aspect. Previously one 1556 m² mass.
for a, b in [(17, 33.3), (34.1, 49.2), (50, 66.6)]:
    lot(gate, a, b, -112.1, -77, 0)
# House plots along the west edge of the park and the next road.
for a, b, c, d, f in [
    (-83, -54, -137.4, -122, 1),
    (-83, -54, -121.6, -106.7, 1),
    (-83, -54, -106.1, -90.9, 1),
    (-84, -54, -74.6, -58.1, 1),
    (-112, -87, -55.4, -40.7, -1),
    (-82.8, -53, -12.3, 4.9, 1),
    (-82.8, -53, 5.35, 22.8, 1),
    (-113, -89, -12, 3.12, -1),
    (-113, -89, 7.6, 22.5, -1),
    # North cross street.
    (-43.5, -21.3, -126.9, -107, -1),
    (-43.5, -21, -106.5, -87, -1),
    (9.44, 30.6, -129, -116.5, -1),
    (9.5, 31, -106.7, -87.7, -1),
    (9.45, 31, -86.4, -71, -1),
    (9.45, 31, -70.3, -55.5, -1),
    (37.2, 50.9, -137, -124.8, 1),
    (84.4, 107.7, -118.9, -106.8, 1),
    (85.2, 107.1, -103, -87, 1),
    (61.3, 83.3, -95.8, -80.3, -1),
    (86.9, 107.6, -76.5, -60.9, 1),
    (87.6, 107.8, -54, -41.9, 1),
    (61.1, 82.7, -46, -30.2, -1),
    (84.9, 106.8, -41.48, -29.4, 1),
    # Main avenue and the properties on the opposite side of the park.
    (62.1, 86.6, -19, -3.9, -1),
    (62.1, 86, -3.3, 19.55, -1),
    (89.7, 102.4, -6.11, 23.8, 0),
    (104.4, 121, -19.4, 3.1, 2),
    (128.7, 150, -19.3, 2.85, 2),
    (-107.1, -85, 48.4, 81.1, 2),
    (-68.1, -51.6, 48.5, 80.5, 2),
    (-50.2, -32.5, 48.4, 80.5, 2),
    (-18.54, 0.4, 48.5, 78.8, 2),
    (-12.6, 6.11, 81.2, 108.1, 0),
    (14.7, 31.5, 79.55, 108.1, 0),
    (34.4, 49, 48.5, 69.96, 2),
    (62.6, 78.9, 47.46, 68.44, 2),
    (80.9, 99.7, 47.6, 69.83, 2),
    (66.48, 82.79, 70.1, 91.21, 0),
    (83.4, 97.25, 70.71, 90.83, 0),
    (98, 112.6, 71.2, 90.6, 0),
    (117.2, 131.98, 69.4, 90.14, 0),
    (134, 150.2, 69.4, 90.1, 0),
]:
    lot(park, a, b, c, d, f)


def polygon(p):
    return Polygon(list(zip(p[::2], p[1::2])))


polys = [polygon(p) for h, p, f in homes]
for i, plot in enumerate(polys):
    assert any(polygon(p).covers(plot) for p in masks), i
    assert all(plot.disjoint(prev) for prev in polys[:i]), i
print("Khayaban Gardens", len(homes), "homes")
Path("blocks/north-rows.json").write_text(
    json.dumps(
        dict(places=places, masks=masks, treeMasks=treeMasks, homes=homes, roads=[]),
        ensure_ascii=False,
        indent=2,
    )
    + "\n"
)
