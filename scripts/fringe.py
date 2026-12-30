"""Sargodha Road retail forecourt, dealership and neighbouring lanes."""

from pathlib import Path
from math import cos, sin, pi
from shapely.geometry import Polygon
import json

yaw = -0.36


def xy(u, v):
    return [
        round(-913 + u * cos(yaw) + v * sin(yaw), 2),
        round(-9910 - u * sin(yaw) + v * cos(yaw), 2),
    ]


def ring(*points):
    return [w for u, v in points for w in xy(u, v)]


def rect(a, b, c, d):
    return ring((a, c), (b, c), (b, d), (a, d))


def polygon(p):
    return Polygon(list(zip(p[::2], p[1::2])))


# The pivot is on the blue west facade. Shed and showroom coordinates in
# src/blocks/fringe.ts use the original survey frame.
x, z = xy(93, -16)
places = [
    dict(
        model="metro",
        name="METRO Cash & Carry",
        aliases=[
            "METRO Faisalabad",
            "METRO store",
            "Sargodha Road",
            "Toyota Lyallpur Motors",
            "میٹرو کیش اینڈ کیری",
        ],
        height=15.7,
        yaw=-1.54,
        distance=213,
        tilt=0.46,
        focusY=5.0,
        clearance=0,
        x=x,
        z=z,
    )
]

shop = ring((-72, -67), (57, -69), (57, -128), (210, -128), (210, 66), (18, 54))
dealer = ring((-144, 59), (-26, 59), (14, 111), (19, 125), (19, 129), (-144, 129))
masks = [shop, dealer, rect(-267, -182, -86, -42), rect(-256, -183, -33.8, 17)]
treeMasks = []
homes = []


# Small occupied lots read from the north and south runs of the T-junction.
# Directions correspond to the actual lane each plot shares.
def lot(a, b, c, d, f, h=3.65):
    homes.append([h, rect(a, b, c, d), round(yaw + f * pi / 2, 6)])


for a, b, c, h in [
    (-264, -256.4, -66, 3.68),
    (-256, -245.4, -64.9, 3.66),
    (-245, -233.8, -65, 6.93),
    (-233.3, -224.9, -80.5, 3.64),
    (-224.5, -215.1, -64.8, 3.45),
    (-214.7, -205.2, -65.6, 6.72),
    (-204.9, -195.8, -63.5, 3.57),
    (-195.5, -185, -64.5, 3.71),
]:
    lot(a, b, c, -43.4, 0, h)
lot(-254.5, -242, -11.8, 14.2, 0)
lot(-233.9, -224.9, -31.6, -10.5, 2)
lot(-214, -201.8, -31.8, -8.3, 2)
lot(-214, -201.8, -7.9, 14.4, 0, 6.87)
lot(-201.3, -185.2, -27.2, -16.7, 1)
lot(-201.3, -185.2, -10.6, 2.9, 1, 6.73)
lot(-201.3, -185.2, 3.4, 14.6, 1)

polys = [polygon(p) for h, p, f in homes]
for i, plot in enumerate(polys):
    assert any(polygon(p).covers(plot) for p in masks), i
    assert all(plot.disjoint(prev) for prev in polys[:i]), i

print("METRO and Toyota on Sargodha Road", x, z, len(homes), "homes")
Path("blocks/fringe.json").write_text(
    json.dumps(
        dict(places=places, masks=masks, treeMasks=treeMasks, homes=homes, roads=[]),
        ensure_ascii=False,
        indent=2,
    )
    + "\n"
)
