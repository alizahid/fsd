"""Suggest planting beds within classified crop cover. These are not property lines."""

import math
from pathlib import Path

import numpy as np
import shapely as sh
from sources import ground


def shape(p):
    return sh.Polygon(list(zip(p[::2], p[1::2])))


class Fields:
    def __init__(self, slug, cfg, exclusions, roads):
        self.vi, self.cover = ground(Path(".cache"), slug, cfg, None)
        self.radius = cfg["radiusKm"]
        self.roads = roads
        self.exclusions = exclusions
        sh.prepare(exclusions)

    def apply(self, key, tile):
        if tile.get("profile") not in ("fields", "village"):
            return
        x, z = map(int, key.split("_"))
        row = (self.radius + z) * 100
        col = (self.radius + x) * 100
        vi = self.vi[row : row + 100, col : col + 100]
        crop = self.cover[row : row + 100, col : col + 100] == 1
        if np.sum(crop) < 200:
            return
        # Gradient directions rotated by a quarter-turn represent the same
        # agricultural grid. Combine them to estimate the local planting axis.
        dy, dx = np.gradient(vi)
        mag = dx**2 + dy**2
        vector = np.sum((dx + 1j * dy) ** 4 / (mag + 1e-8) * crop)
        theta = float(np.angle(vector)) / 4
        c, s = math.cos(theta), math.sin(theta)
        occupied = sh.STRtree(
            [shape(p) for _, p, *_ in tile["b"]]
            + [shape(p) for _, p in tile["g"]]
            + [
                shape(p)
                for _, p, *_ in tile.get("sites", []) + tile.get("surfaces", [])
            ]
        )
        patches = []
        # Fit oriented beds to contiguous crop samples. Recheck geometry before
        # accepting, including carriageways in neighbouring tiles.
        du, dv = np.meshgrid(np.arange(-24, 25, 6), np.arange(-15, 16, 6))
        di = du * c - dv * s
        dj = du * s + dv * c
        for v in range(-684, 685, 36):
            for u in range(-702, 703, 54):
                a, b = u * c - v * s, v * c + u * s
                if max(abs(a), abs(b)) > 485:
                    continue
                i = np.floor(50 + (a + di) / 10).astype(int)
                j = np.floor(50 + (b + dj) / 10).astype(int)
                if min(i.min(), j.min()) < 0 or max(i.max(), j.max()) >= 100:
                    continue
                if not np.all(crop[j, i]):
                    continue
                greens = vi[j, i]
                strength = float(np.mean(greens))
                if strength < 0.30 or np.min(greens) < 0.13:
                    continue
                px, pz = x * 1000 + a, z * 1000 + b
                parcel = sh.Polygon(
                    [
                        (px + i * c - j * s, pz + i * s + j * c)
                        for i, j in [(-27, -18), (27, -18), (27, 18), (-27, 18)]
                    ]
                )
                if not sh.box(
                    x * 1000 - 500, z * 1000 - 500, x * 1000 + 500, z * 1000 + 500
                ).contains(parcel):
                    continue
                if (
                    self.exclusions.intersects(parcel)
                    or len(occupied.query(parcel, predicate="intersects"))
                    or len(self.roads.query(parcel, predicate="intersects"))
                ):
                    continue
                patches.append(
                    [round(px, 2), round(pz, 2), round(-theta, 5), round(strength, 3)]
                )
        if patches:
            tile["beds"] = patches
