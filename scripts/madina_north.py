"""Rebuild the hand-drawn Madina north corrections. See docs/madina-north.md."""

import json
from math import cos, pi, sin
from pathlib import Path
from shapely.geometry import Polygon, LineString

mall = (4170, -1400, -2.32)
saeed = (4404, -1358, -0.71)
quba = (4364, -772, -0.71)
cemetery = (4055, -1231, -0.74)


def line(frame, *points):
    X, Z, a = frame
    return [
        round(n, 2)
        for u, v in points
        for n in (X + u * cos(a) + v * sin(a), Z - u * sin(a) + v * cos(a))
    ]


def rect(frame, a, b, c, d):
    return line(frame, (a, c), (b, c), (b, d), (a, d))


def shape(flat):
    return Polygon(list(zip(flat[::2], flat[1::2])))


def place(frame, model, name, height, yaw, distance, tilt, focus, *aliases):
    return dict(
        model=model,
        name=name,
        x=frame[0],
        z=frame[1],
        height=height,
        yaw=yaw,
        distance=distance,
        tilt=tilt,
        focusY=focus,
        clearance=0,
        aliases=aliases,
    )


places = [
    place(
        mall,
        "boulevard",
        "The Boulevard Mall",
        17,
        -2.06,
        78,
        0.31,
        7,
        "Boulevard Lanes",
        "Saeed Colony Canal Road",
        "بلیوارڈ مال",
    ),
    place(
        saeed,
        "saeed",
        "Saeed Colony Park",
        8,
        -0.42,
        140,
        0.79,
        3,
        "Saeed Colony 1 Park",
        "Abubakar Road",
        "سعید کالونی",
    ),
    place(
        quba,
        "quba",
        "Quba Park",
        10,
        0.64,
        157,
        0.72,
        4,
        "Masjid Quba",
        "Kaleem Shaheed Road Madina Town",
        "Quba Mosque",
        "مسجد قباء",
    ),
]
masks = [
    rect(mall, -32.2, 22, -43, 22.2),
    rect(saeed, 25, 110, -77.1, 48.4),
    rect(saeed, -23, 23, -31.2, 31.5),
    rect(saeed, -13.1, 34.9, -117, -84.3),
    rect(quba, -84.7, -48, 14.2, 182.4),
    line(quba, (-43.5, -16), (30, -15.7), (28.3, 43.4), (-36.8, 41.8), (-44.4, 32.2)),
    line(cemetery, (-70, -65), (75, -65), (74, 37), (55, 59), (-63, 53), (-78, -34)),
]
treeMasks = [
    rect(mall, -34, 37, -43, 27),
    rect(quba, -44, 30, -17, 43),
    rect(saeed, -23, 23, -31.5, 32.2),
    rect(cemetery, -75, 78, -64, 63),
]
roads = [[4.4, line(saeed, (70.8, -79), (69.4, -32), (68.2, 10), (67.9, 51.5))]]
homes = []


# In the frame u increases to the southeast, v to the southwest. Each list is
# the sequence of estimated party wall stations along one street frontage.
def row(frame, front, direction, depth, stations, low, skew=0):
    for i, (base, end) in enumerate(zip(stations, stations[1:])):
        u = front + skew * (base - stations[0])
        v = u - direction * (depth - [0.42, 0.02, 0.16, 0.53, 0.21][i % 5])
        p = rect(frame, min(u, v), max(u, v), base + 0.08, end - 0.08)
        homes.append(
            [3.65 if i in low else 6.84, p, round(frame[2] + direction * pi / 2, 6)]
        )


# The old mosque and warehouse detections each span two or more housing rows.
row(
    quba,
    -79.7,
    -1,
    13.75,
    [41, 52, 62, 74, 85, 96, 105, 118, 131, 140, 150, 162, 172, 182],
    {0, 4, 8},
    -0.025,
)
row(
    quba,
    -50.4,
    1,
    14.35,
    [41, 53, 64, 75, 86, 96, 106, 117, 126, 137, 149, 161, 171, 182],
    {3, 6, 12},
    -0.022,
)
row(
    saeed,
    32.1,
    -1,
    15.65,
    [-76, -65, -55, -42, -31, -21, -10, 1, 12, 24, 34, 47],
    {4, 7},
    -0.017,
)
row(
    saeed,
    66.4,
    1,
    16.7,
    [-76, -67, -55, -43, -32, -23, -13, -1, 10, 21, 34, 47],
    {0, 6, 9},
    -0.022,
)
row(
    saeed,
    74.4,
    -1,
    16,
    [-76, -67, -57, -45, -32, -20, -10, -1, 9, 22, 35, 47],
    {3, 5},
    -0.022,
)
row(
    saeed,
    108.2,
    1,
    16.4,
    [-76, -65, -54, -45, -35, -24, -14, -2, 10, 22, 33, 47],
    {7, 10},
    -0.012,
)
# Three distinct wider courtyard roofs above the cross street.
for a, b in [(-11.9, 2.5), (3.4, 17.8), (18.7, 33.2)]:
    homes.append([6.86, rect(saeed, a, b, -115.3, -86), saeed[2]])

plots = [shape(p) for _, p, _ in homes]
for i, (h, p, yaw) in enumerate(homes):
    assert any(shape(m).covers(plots[i]) for m in masks), i
    assert all(plots[i].disjoint(prev) for prev in plots[:i]), i
    for w, points in roads:
        assert (
            plots[i].distance(LineString(list(zip(points[::2], points[1::2])))) > w / 2
        )
print("Madina north", len(plots), "replacement homes")
Path("blocks/madina-north.json").write_text(
    json.dumps(
        dict(places=places, masks=masks, treeMasks=treeMasks, roads=roads, homes=homes),
        indent=2,
        ensure_ascii=False,
    )
    + "\n"
)
