import { Batch } from '../geometry'
import { site } from './kohinoor'

type Point = [number, number]
type Vertex = [number, number, number]
const cream = '#efdcb7',
  ivory = '#fff5d8',
  steel = '#394447',
  mullion = '#778585',
  brick = '#ab604b',
  dark = '#7b3f36',
  pane = '#30545b',
  sand = '#ccb998',
  ink = '#166351'
const pair = [-1, 1]
const pi = Math.PI

// The study shares one NW–SE grid, with separate map pins and camera targets.
function frame(b: Batch, seed: number, cx = 0, cz = 0) {
  const s = site(b, seed, -0.731)
  const { rng } = s
  const offset = ([x, z]: Point): Point => [x - cx, z - cz]
  const vertex = (x: number, y: number, z: number): Vertex => {
    const [u, v] = s.at(x - cx, z - cz)
    return [u, y, v]
  }
  const box = (
    c: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    yaw = 0,
  ) => s.box(c, x - cx, y, z - cz, w, h, d, yaw)
  const disk = (c: string, x: number, y: number, z: number, w: number, h: number) =>
    s.disk(c, x - cx, y, z - cz, w, h)
  const line = (a: Point, e: Point, c: string, y: number, w: number, h: number) =>
    s.strip(offset(a), offset(e), c, y, w, h)
  const plant = (x: number, z: number, h: number) => s.plant(x - cx, z - cz, h)
  const panel = (
    text: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    yaw: number,
  ) => s.panel(text, x - cx, y, z - cz, w, h, ink, ivory, yaw)
  const car = (x: number, z: number, yaw = 0) => s.car(x - cx, z - cz, yaw)
  const person = (x: number, z: number) => s.person(x - cx, z - cz)
  const lamp = (x: number, z: number) => s.lamp(x - cx, z - cz)
  function arch(x: number, y: number, z: number) {
    // Short chords form the cream lintel over a recessed entrance.
    for (let i = 0; i < 12; i++) {
      const a = ((i + 0.5) * pi) / 12,
        dx = 3 * Math.sin(a),
        dy = 1.36 * Math.cos(a)
      s.put(
        'box',
        ivory,
        x - cx,
        y + 1.36 * Math.sin(a),
        z - cz + 3 * Math.cos(a),
        0.16,
        0.25,
        Math.hypot(dx, dy) * 0.28,
        0,
        Math.atan2(dy, dx),
      )
    }
  }
  function flat(x: number, z: number, w: number, d: number, h: number, color: string) {
    box(color, x, h / 2, z, w, h, d)
    box(cream, x, h, z, w + 0.48, 0.34, d + 0.48)
    box('#b7ad98', x, h + 0.21, z, w - 0.64, 0.12, d - 0.64)
    for (const side of pair) {
      box(color, x, h + 0.42, z + (side * (d - 0.24)) / 2, w, 0.65, 0.24)
      box(color, x + (side * (w - 0.24)) / 2, h + 0.42, z, 0.24, 0.65, d)
    }
  }
  function avenue(a: Point, e: Point, spacing: number, h: number) {
    const n = Math.ceil(Math.hypot(e[0] - a[0], e[1] - a[1]) / spacing)
    for (let i = 0; i < n; i++) {
      const t = (i + rng() * 0.6) / n
      plant(
        a[0] + (e[0] - a[0]) * t + rng() - 0.5,
        a[1] + (e[1] - a[1]) * t + rng() - 0.5,
        h * (0.75 + rng() * 0.5),
      )
    }
  }
  function fence(a: Point, e: Point, height = 1.92) {
    line(a, e, '#be9b81', 0.37, 0.32, 0.74)
    line(a, e, steel, height, 0.083, 0.079)
    const n = Math.ceil(Math.hypot(e[0] - a[0], e[1] - a[1]) / 4.8)
    for (let i = 0; i <= n; i++) {
      const t = i / n
      box(
        cream,
        a[0] + t * (e[0] - a[0]),
        height / 2,
        e[1] * t + a[1] * (1 - t),
        0.34,
        height + 0.08,
        0.34,
      )
    }
  }
  function reservoir(x: number, z: number, y: number, r: number) {
    const pt = (i: number): Point => [
      x + 0.78 * r * Math.cos((i * pi) / 4),
      z + 0.78 * r * Math.sin((i * pi) / 4),
    ]
    for (let i = 0; i < 8; i++) {
      const [u, v] = pt(i)
      box('#b9ad91', u, y / 2, v, 0.57, y, 0.57, (-i * pi) / 4)
      for (const h of [1.7, y * 0.5, y - 0.5]) line(pt(i), pt(i + 1), '#baab8e', h, 0.36, 0.48)
    }
    disk(sand, x, y, z, 1.74 * r, 0.92)
    disk('#d5c19c', x, y + 2.2, z, 2 * r, 4)
    for (const h of [0.4, 3.48, 4.22]) disk(cream, x, y + h, z, 2 * r + 0.44, 0.35)
    disk('#89816e', x, y + 4.42, z, 1.88 * r, 0.12)
    disk(cream, x, y + 4.77, z, 0.46 * r, 0.74)
    for (const side of pair)
      box(steel, x + r + 0.26, y / 2 + 2.6, z + 0.38 * side, 0.09, y + 5.2, 0.09)
    for (let h = 0.74; h < y + 5.25; h += 0.49) box(steel, x + r + 0.26, h, z, 0.07, 0.057, 0.82)
  }
  return {
    box,
    arch,
    line,
    disk,
    plant,
    fence,
    avenue,
    car,
    lamp,
    person,
    panel,
    flat,
    reservoir,
    vertex,
    rng,
  }
}

export function samanabad(b: Batch) {
  const { box, plant, disk, fence, avenue, car, person, panel, flat, reservoir, vertex, rng } =
    frame(b, 214)
  box('#cdbd9f', 1, 0.054, -34, 92, 0.099, 178)
  box('#b4b3a3', 13, 0.116, -89, 69, 0.065, 65)
  for (const [x, z, w, d, h] of [
    [-11.5, -39, 32, 24, 8.8],
    [-19, -91, 35, 53, 12],
  ]) {
    flat(x, z, w, d, h, '#c0926a')
    for (let u = x - w / 2 + 2; u < x + w / 2; u += 4) {
      box('#d1c6b6', u, h + 0.38, z, 0.28, 0.2, d - 0.5)
      for (const side of pair) {
        box(pane, u, h * 0.7, z + side * (d / 2 + 0.04), 2.9, 1.9, 0.15)
        box(cream, u, h * 0.7 + 1, z + side * (d / 2 + 0.33), 3.2, 0.15, 0.8)
      }
    }
    for (let v = z - d / 2 + 2; v < z + d / 2; v += 4) {
      box(cream, x + w / 2, 0.48 * h, v - 1.7, 0.78, h, 0.58)
      box(pane, x + w / 2, 0.7 * h, v, 0.23, 2.2, 2.9)
      box(mullion, x + w / 2 + 0.14, 0.7 * h, v, 0.09, 2.2, 0.09)
    }
    box(pane, x + w / 2, 2, z, 0.3, 4, 6)
    box(cream, x + w / 2 + 1.8, 4, z, 4, 0.41, 9)
    for (const side of pair) box(cream, x + w / 2 + 3.5, 2, z + side * 4, 0.42, 4, 0.42)
  }
  box('#b7d3da', -19, 12.63, -91, 21, 0.56, 8)
  for (let x = -29; x < -8; x += 2.5) box(steel, x, 12.96, -91, 0.09, 0.09, 8)
  flat(-12, -10, 20, 18, 4, '#d7bb97')
  flat(9.5, -4.5, 21, 20, 5.7, brick)
  // Square terracotta hip on the east side of the lower hall.
  const hips = [
    vertex(-2, 6.5, -15.5),
    vertex(-2, 6.5, 6.5),
    vertex(21, 6.5, 6.5),
    vertex(21, 6.5, -15.5),
  ]
  for (let i = 0; i < 4; i++) {
    b.tri(hips[i], hips[(i + 1) % 4], vertex(9.5, 10, -4.5), i % 2 ? '#b35a42' : '#d47759')
  }
  for (let z = -13; z < 6; z += 3.5) box(pane, 20.05, 3.1, z, 0.24, 3.1, 2.1)
  panel('Samanabad Sports Complex', 20.34, 5.04, -4.5, 15, 1.72, pi / 2)
  flat(-24.5, 33.2, 19, 18, 4, '#dbccad')
  flat(-32, 20, 23, 8, 3.5, '#838c72')
  box('#619082', -32, 4.35, 20, 23.8, 0.32, 8.6)
  flat(27, 38, 21, 12, 4.3, '#e0cdab')
  flat(16, 28, 9, 12, 4.1, cream)
  reservoir(5, 26, 10, 4.6)
  for (const [x, z, n] of [
    [-32, 42.25, 5],
    [19, 44.05, 5],
    [-20, -0.95, 5],
    [-41, 24.04, 6],
  ]) {
    for (let i = 0; i < n; i++) {
      box(pane, x + i * 3.7, 2, z, 2.08, 1.86, 0.18)
      box(cream, x + i * 3.7, 3, z + 0.35, 2.4, 0.16, 0.99)
    }
  }
  for (const [x, z] of [
    [-24, 33],
    [28, 39],
    [-12, -10],
  ]) {
    disk(steel, x, 5.58, z, 1.54, 1.84)
    box('#d9c9ac', x + 2, 5.68, z + 2, 3.2, 3, 3.25)
    box(ivory, x + 2, 7.21, z + 2, 3.5, 0.22, 3.54)
  }
  box('#9dba7c', 32, 0.115, -32, 23, 0.052, 24)
  for (const z of [-43, -21]) avenue([21, z], [45, z], 7.1, 5.8)
  for (const x of [21, 44]) plant(x, -32, 6.4)
  for (const [x, z] of [
    [-10, 16],
    [-17, 12],
    [-26, 9],
    [2, 13],
    [25, 18],
  ])
    plant(x, z, 5.9)
  box('#acaa9d', 34, 0.15, -6, 26, 0.12, 9)
  box(cream, 22, 3.7, -5, 4.5, 0.24, 8)
  for (const z of [-8.7, -1.3]) box(cream, 23.9, 1.84, z, 0.3, 3.68, 0.3)
  for (const z of [-124, 54]) fence([-45, z], [47, z])
  fence([-45, -124], [-45, 54])
  for (const [a, e] of [
    [-124, -66],
    [-56, -12],
    [-1, 54],
  ])
    fence([47, a], [47, e])
  avenue([42, -117], [42, -70], 8, 7.5)
  avenue([-40, -112], [-40, -22], 8, 6.7)
  avenue([-40, 49], [37, 49], 8, 7.8)
  for (let i = 0; i < 10; i++) car(21, -114 + i * 4.4, pi / 2 + 0.12)
  for (const z of [12, 17, 22, 27]) car(39, z, pi / 2)
  for (let i = 0; i < 12; i++) person(24 + 15 * rng(), -9 + 7 * rng())

  // The neighbouring school court faces down the long side of its enclosed yard.
  box('#cdb590', -98.5, 0.055, -26.5, 81, 0.1, 159)
  for (const [x, z, w, d, h] of [
    [-100, -58, 25, 47, 7],
    [-126, -58, 10, 42, 6],
    [-67, -46, 10, 55, 7],
    [-75, -75, 24, 12, 6],
    [-126, 23, 12, 44, 5],
    [-99, 40, 47, 10, 7],
    [-69, 39, 17, 14, 7],
  ]) {
    flat(x, z, w, d, h, '#c49b74')
    for (let u = x - w / 2 + 2; u < x + w / 2; u += 3.4) {
      for (const side of pair) box(pane, u, h - 0.96, z + (side * d) / 2, 1.94, 1.3, 0.15)
    }
    for (let v = z - d / 2 + 2; v < z + d / 2; v += 4) {
      for (const side of pair) box(pane, x + (side * w) / 2, h - 0.96, v, 0.2, 1.34, 2.6)
    }
  }
  const x = -113,
    z = -17
  box('#697e83', x, 0.12, z, 17, 0.07, 32)
  box('#c2815b', x, 0.17, z, 15, 0.05, 28)
  disk(ivory, x, 0.203, z, 3.75, 0.024)
  disk('#586f77', x, 0.225, z, 3.45, 0.026)
  box(ivory, x, 0.247, z, 15, 0.04, 0.12)
  for (const side of pair) {
    box(ivory, x + side * 7.5, 0.204, z, 0.15, 0.03, 28)
    box(ivory, x, 0.204, z + side * 14, 15, 0.03, 0.16)
    box(steel, x, 1.74, z + side * 14.5, 0.18, 3.48, 0.18)
    box(steel, x, 3.48, z + side * 13.9, 0.16, 0.15, 1.3)
    box(ivory, x, 3.48, z + side * 13.21, 1.8, 1.07, 0.1)
    disk('#c04229', x, 3.06, z + side * 12.91, 0.48, 0.1)
    disk(ivory, x, 0.213, z + side * 8.3, 3.75, 0.03)
    disk('#607984', x, 0.24, z + side * 8.3, 3.44, 0.04)
    box(ivory, x, 0.245, z + side * 11, 5, 0.04, 5.9)
    box('#607984', x, 0.28, z + side * 11, 4.74, 0.04, 5.63)
  }
  avenue([-135, -99], [-135, 44], 7.7, 7.1)
  avenue([-95, -24], [-95, 29], 9.1, 6.3)
  avenue([-60, -6], [-60, 30], 6.1, 8.6)
  for (const a of [-138, -58]) fence([a, -104], [a, 50])
  fence([-138, 51], [-58, 51])
}

export function samHospital(b: Batch) {
  const { box, arch, disk, car, lamp, person, panel, flat, fence, plant, rng } = frame(
    b,
    814,
    93,
    -64,
  )
  // Hospital Road lies along x=53. Leave the ambulance drive and its turn open.
  box('#c4b6a0', 68.5, 0.12, -102, 19, 0.08, 49)
  box('#c4b6a0', 64.5, 0.12, -49, 11, 0.08, 40)
  for (const [x, z, w] of [[68.5, -101, 19], [64.5, -49, 11]]) {
    box('#afa99c', x, 0.18, z, w, 0.06, 8)
  }
  for (const [x, z, w, d, h] of [
    [87, -101, 18, 42, 16.4],
    [116, -105, 30, 50, 17.1],
    [98.5, -115, 5, 10, 14],
    [98.5, -88, 5, 12, 14],
    [82, -49, 24, 40, 11.6],
    [94, -34, 13, 10, 10.3],
    [94, -64, 13, 10, 10.3],
    [118, -41, 23, 19, 8.3],
  ]) {
    flat(x, z, w, d, h, brick)
    for (const side of pair) {
      for (let u = x - w / 2 + 2; u < x + w / 2; u += 3.75) {
        for (let y = 2.3; y < h - 0.7; y += 4) {
          box(pane, u, y, z + side * (d / 2 + 0.04), 1.52, 1.95, 0.13)
          box(cream, u, y + 1.03, z + side * (d / 2 + 0.34), 2, 0.14, 0.88)
        }
      }
    }
  }
  for (const [x, z, h, floors] of [
    [78, -101, 16.4, 4],
    [70, -49, 11.6, 3],
  ]) {
    for (const side of pair) {
      box(dark, x - 0.18, h / 2, z + side * 6.5, 0.58, h, 1.1)
      box(brick, x - 0.25, h + 0.45, z + side * 14, 0.72, 1.25, 12.5)
      for (let i = 0; i < 4; i++) {
        const v = z + side * (8.3 + i * 3.3)
        for (let j = 0; j < floors; j++) {
          const y = 2.3 + (h / floors) * j
          box(pane, x - 0.07, y, v, 0.18, 2, 1.72)
          box(mullion, x - 0.2, y, v, 0.09, 2, 0.077)
          box(cream, x - 0.42, y + 1.04, v, 0.96, 0.17, 2.32)
          for (const t of pair) box(cream, x - 0.25, y + 0.8, v + 0.89 * t, 0.55, 0.43, 0.15)
        }
      }
      box(brick, x - 3.2, 3.42, z + side * 3.8, 1.22, 6.84, 1.26)
      box(cream, x - 3.2, 6.2, z + side * 3.8, 1.38, 0.27, 1.4)
    }
    box(pane, x - 0.12, 2.4, z, 0.28, 4.8, 8)
    box(floors === 4 ? brick : ivory, x - 0.26, h * 0.72, z, 0.54, h * 0.56, 10.9)
    for (let j = 2; j < floors; j++) box(pane, x - 0.57, 2.2 + (j * h) / floors, z, 0.16, 2.2, 5.8)
    box(brick, x - 2, 7, z, 4.6, 1.93, 10)
    box(cream, x - 2, 8.08, z, 5, 0.26, 10.7)
    arch(x - 4.36, 6, z)
    panel('گورنمنٹ جنرل ہسپتال', x - 4.43, 5.16, z, 8.6, 1.26, -pi / 2)
    for (let i = 0; i < 5; i++) person(x - 6 - rng() * 3, z + rng() * 5 - 2.5)
    for (const side of pair) disk(steel, x + 11, h + 1.28, z + side * 15, 1.56, 2)
  }
  for (const [x, z, n, floors] of [
    [101, -126, 12, 4],
    [131, -126, 12, 4],
    [94, -57, 5, 3],
    [107, -47, 4, 2],
  ]) {
    const side = x === 131 || x === 94 ? 1 : -1
    for (let y = 2.3; y < 4 * floors; y += 4) {
      for (let i = 0; i < n; i++) {
        box(pane, x + 0.07 * side, y, z + 3.8 * i, 0.18, 1.8, 1.72)
        box(cream, x + 0.42 * side, y + 0.97, z + 3.8 * i, 0.96, 0.17, 2.32)
      }
    }
  }
  for (const [a, e] of [
    [-129, -107],
    [-96, -78],
    [-68, -55],
    [-43, -27],
  ])
    fence([60, a], [60, e], 2.2)
  for (const z of [-106, -96]) {
    box(brick, 60, 1.6, z, 0.94, 3.2, 0.94)
    box(cream, 60, 3.26, z, 1.2, 0.21, 1.2)
    box(ink, 60, 4.3, z, 0.24, 2.2, 0.24)
  }
  panel('گورنمنٹ جنرل ہسپتال', 59.8, 5.32, -101, 11.2, 1.65, -pi / 2)
  for (const z of [-122, -116, -91, -86, -64, -58, -34]) car(65, z, pi / 2)
  for (const z of [-124, -86, -63, -32]) plant(62, z, 5.3)
  for (const z of [-98, -52]) lamp(61, z + 6)
  for (let i = 0; i < 5; i++) {
    box('#cfcabe', 112, 17.71, -120 + i * 8, 5, 1.2, 3.1)
    disk(mullion, 112, 18.35, -120 + i * 8, 2.2, 0.18)
  }
}

function garden(b: Batch, seed: number, x: number, z: number, outline: Point[]) {
  const s = frame(b, seed, x, z)
  const { line, avenue, box, disk } = s
  function path(a: Point, e: Point, w = 2.3) {
    line(a, e, '#dac399', 0.134, w, 0.078)
  }
  function ring(u: number, v: number, r: number) {
    disk('#e0c799', u, 0.15, v, 2 * r + 0.8, 0.086)
    disk('#91a366', u, 0.203, v, r * 2 - 3, 0.07)
    disk('#719050', u, 0.297, v, r * 1.3, 0.19)
  }
  function bench(u: number, v: number) {
    box('#aa704b', u, 0.54, v, 2.6, 0.18, 0.68)
    box('#aa704b', u, 0.99, v - 0.33, 2.6, 0.44, 0.12)
    for (const side of pair) box(steel, u + 0.88 * side, 0.51, v - 0.14, 0.15, 1.02, 0.32)
  }
  for (let i = 0; i < outline.length; i++) {
    const a = outline[i],
      e = outline[(i + 1) % outline.length]
    path(a, e, 3)
    avenue(a, e, 9.2, 7.9)
  }
  return { ...s, path, ring, bench }
}

export function tanki(b: Batch) {
  const { box, reservoir, plant, avenue, fence, person, path, ring, bench, lamp } = garden(
    b,
    3213,
    300,
    -340,
    [
      [111, -363],
      [110, -466],
      [259, -468],
      [317, -437],
      [346, -403],
      [362, -375],
      [354, -364],
    ],
  )
  // The WASA overhead reservoir is across the road from the ground.
  box('#bcb6a5', 300, 0.08, -330, 20, 0.12, 27)
  reservoir(300.3, -331.2, 14.2, 6)
  fence([290, -343], [310, -343])
  fence([310, -343], [310, -317])
  fence([310, -317], [296, -317])
  fence([290, -343], [290, -317])
  for (const z of [-340, -323]) plant(292, z, 6.4)
  const corners: Point[] = [
    [194, -417],
    [227, -444],
    [260, -418],
    [227, -393],
  ]
  const outer: Point[] = [
    [189, -465],
    [260, -468],
    [283, -367],
    [188, -363],
  ]
  for (let i = 0; i < 4; i++) {
    const a = corners[i],
      e = corners[(i + 1) % 4]
    path(a, e, 3)
    path(a, outer[i])
    avenue(a, e, 6.3, 6.45)
    lamp(a[0] + 2, a[1])
    person(a[0], a[1])
  }
  for (const x of [138, 301]) {
    const z = x === 138 ? -416.6 : -405.5
    path([x, -363], [x, x === 138 ? -466 : -443])
    if (x === 301) path([268, z], [345, z])
    ring(x, z, 6.6)
    plant(x, z, 6.7)
    bench(x + 5, z - 8)
    bench(x - 5, z - 8)
  }
  avenue([178, -464], [178, -364], 7.6, 7.8)
  avenue([268, -458], [269, -368], 7.3, 6.2)
  for (const x of [122, 170, 183, 230, 260, 310, 340]) {
    bench(x, -365)
    person(x + 2, -363)
  }
}

export function dakkan(b: Batch) {
  const { box, path, avenue, plant, lamp, bench, ring, person, fence, disk, flat } = garden(
    b,
    4711,
    392,
    -97,
    [
      [282, -43],
      [284, -148],
      [413, -154],
      [481, -163],
      [554, -47],
    ],
  )
  path([314, -98], [515, -100], 4.5)
  path([321, -43], [324, -150])
  path([453, -46], [458, -159])
  for (const z of [-91, -103]) {
    avenue([322, z], [448, z], 7.2, 8.4)
    for (let x = 330; x < 451; x += 21) bench(x, z + (z === -91 ? -2 : 2))
  }
  for (const z of [-54, -136]) path([324, z], [455, z])
  for (const x of [327, 392, 447]) {
    path([x, -135], [x, -105])
    path([x, -91], [x, -54])
    for (const z of [-88, -109]) {
      lamp(x, z)
      person(x + 1, z)
    }
  }
  for (let i = 0; i < 4; i++) box('#799854', 393 + i * 1.9, 0.23, -120, 1.25, 0.24, 18)
  // Open hardstand in the northwestern corner of the park.
  box('#b9b2a2', 300, 0.13, -129, 25, 0.08, 34)
  for (let i = 0; i < 6; i++) {
    const a = (i * pi) / 3
    box(cream, 300 + Math.cos(a) * 4, 0.2, -129 + Math.sin(a) * 4, 8, 0.05, 0.26, -a)
  }
  ring(405, -76, 7.4)
  flat(416, -75, 7, 19, 3.25, '#b89a77')
  for (let i = 0; i < 3; i++) {
    box('#b88f71', 411 - i, 0.23 + i * 0.15, -75, 0.97, 0.46 + i * 0.3, 18)
    plant(427, -82 + i * 8, 5.5)
  }
  avenue([473, -149], [531, -59], 6.1, 7.6)
  avenue([312, -47], [310, -100], 5.7, 7.7)
  avenue([333, -142], [449, -145], 9, 6.8)
  fence([274, -35], [277, -157])
  fence([274, -35], [293, -35])
  // Leave the two mapped north–south paths open at the street.
  fence([301, -35], [312, -35.4])
  fence([316, -35.5], [440, -37.8])
  fence([445, -37.9], [565, -40])
  flat(283, -38, 7, 5, 3.15, '#d3b89e')
  box('#8a4b44', 283, 0.49, -38, 7.16, 0.98, 5.16)
  box(cream, 283, 3.34, -38, 8, 0.42, 6.1)
  for (const x of [280.8, 283, 285.2]) box(steel, x, 1.93, -35.44, 1.8, 1.5, 0.11)
  for (const z of [-36.9, -39.1]) box(steel, 279.43, 1.93, z, 0.14, 1.5, 1.7)
  disk(steel, 281.7, 4.52, -38, 1.37, 1.6)
  for (const x of [293, 301]) box(steel, x, 1.36, -35, 0.45, 2.72, 0.45)
  path([297, -35], [297, -47])
  person(295, -38)
}
