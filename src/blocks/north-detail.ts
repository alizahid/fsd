import { Batch } from '../geometry'
import { site } from './kohinoor'
type Frame = ReturnType<typeof site>
type Point = [number, number]
const white = '#f4f0e4',
  sand = '#d1bca1',
  rock = '#a69683',
  leaves = '#78954b',
  glass = '#315665',
  iron = '#465459'

// Walks, trees and short walls follow the measured shape rather than a bounding box.
function enclosure(f: Frame, p: Point[], density: number, color: string) {
  f.fill(p, color, 0.117)
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length]
    f.strip(a, b, '#d5c19f', 0.42, 0.39, 0.77)
    const n = Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1]) / density)
    for (let j = 0; j < n; j++) {
      const u = a[0] + ((b[0] - a[0]) * j) / n,
        v = a[1] + ((b[1] - a[1]) * j) / n
      f.box(rock, u, 0.61, v, 0.71, 1.18, 0.71)
      if (f.rng() < 0.79) f.plant(u, v, 4.45 + f.rng() * 3.7)
    }
  })
}
function prayerHall(f: Frame, u: number, v: number, a: number, size: number) {
  const { box, put } = f,
    c = Math.cos(a),
    s = Math.sin(a)
  function part(
    kind: Parameters<Frame['put']>[0],
    color: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) {
    put(
      kind,
      color,
      u + size * (c * x + s * z),
      y * size,
      v + size * (c * z - s * x),
      w * size,
      h * size,
      d * size,
      a,
    )
  }
  part('box', rock, 0, 0.51, 0, 20, 1, 21)
  part('box', '#bcaf96', 0, 4.65, -2, 17, 7.6, 15.2)
  part('box', white, 0, 8.48, -2, 17.55, 0.33, 15.7)
  part('drum', sand, 0, 9.13, -2, 8.78, 1.91, 8.78)
  part('ball', white, 0, 10.29, -2, 9.55, 6.85, 9.55)
  part('cone', '#ad8249', 0, 14.09, -2, 0.43, 1.61, 0.43)
  for (const side of [-1, 1]) {
    for (const z of [5.1, -8.1]) {
      const x = side * 8.1
      part('box', '#b1a18a', x, 5.64, z, 3.32, 11.2, 3.32)
      part('box', '#1d6256', x, 6.5, z + 1.68, 0.77, 6.47, 0.11)
      part('box', glass, x + side * 1.68, 6.5, z, 0.09, 6.47, 0.8)
      part('drum', rock, x, 11.33, z, 4.6, 0.49, 4.6)
      for (let i = 0; i < 8; i++)
        part(
          'drum',
          iron,
          x + Math.cos((i * Math.PI) / 4) * 1.56,
          12.93,
          z + Math.sin((i * Math.PI) / 4) * 1.56,
          0.22,
          3,
          0.22,
        )
      part('drum', white, x, 14.49, z, 4.26, 0.41, 4.26)
      part('ball', white, x, 14.73, z, 4.2, 2.7, 4.2)
      part('cone', '#caa05e', x, 16.28, z, 0.25, 1.25, 0.25)
    }
    for (let z = -5.6; z < 4; z += 2.2) part('box', glass, 8.54 * side, 4.47, z, 0.15, 4, 1.21)
  }
  for (const x of [-4, 0, 4]) {
    part('box', white, x, 3.62, 7.26, 4.05, 5.3, 4.5)
    part('box', '#4b3e32', x, 2.72, 9.52, 2.85, 3.45, 0.15)
    part('ball', '#4b3e32', x, 4.34, 9.53, 2.9, 2.53, 0.17)
    part('drum', white, x, 6.38, 7.4, 3.39, 0.56, 3.39)
    part('ball', white, x, 6.8, 7.4, 3.46, 2.96, 3.46)
  }
  for (let i = 0; i < 6; i++)
    part('box', white, 0, 0.15 + i * 0.154, 12.43 - i * 0.44, 9.55, 0.26 + i * 0.305, 0.51)
  for (const d of [-1, 1]) {
    f.plant(u + size * (c * 8 * d + s * 10), v + size * (c * 10 - s * 8 * d), 6.1 * size)
    box(
      leaves,
      u + size * (c * 7 * d + s * 10),
      0.76,
      v + size * (c * 10 - s * 7 * d),
      3.2 * size,
      1.3,
      1.7 * size,
      a,
    )
  }
}
export function gulshanMadina(b: Batch) {
  const f = site(b, 9315, -0.75)
  // White domes, open upper kiosks and long green insets from the society photograph.
  prayerHall(f, 0, 0, 1.98, 1)
  for (let i = -52; i < 151; i += 5.5) {
    const z = -40.14 - 0.022 * i
    f.box('#c9c3a8', i + 62, 0.13, z, 5.7, 0.23, 5.7, 0.022)
    f.box(leaves, i + 62, 0.27, z, 5.7, 0.09, 5.1, 0.022)
    if (Math.round((i + 52) / 5.5) % 2 === 0) f.plant(i + 62, z, 5.4 + f.rng() * 1.6)
    else f.put('bush', '#5b7c40', i + 62, 1, z, 2.21, 1.7, 3)
  }
}
export function hassanPark(b: Batch) {
  const f = site(b, 3781, -0.75)
  enclosure(
    f,
    [
      [-23, -22],
      [52, -23],
      [53, 25],
      [-23, 21],
    ],
    5.2,
    '#b39c79',
  )
  prayerHall(f, -13.1, -43, 0.7, 0.82)
  // Unpaved central clearing with a heavy ring of canopy.
  for (let i = 0; i < 22; i++)
    f.put(
      'bush',
      '#73904c',
      -20 + f.rng() * 67,
      0.31,
      (i % 2 === 0 ? 18 : -19) + f.rng() * 2,
      2.63,
      0.78,
      2.14,
    )
}
export function wakeelPark(b: Batch) {
  const f = site(b, 6629, -0.07)
  enclosure(
    f,
    [
      [-9, -40],
      [35, -6],
      [-16, 61],
    ],
    4.4,
    '#89925f',
  )
  for (let i = 0; i < 16; i++) f.plant(-9 + f.rng() * 14, -13 + f.rng() * 39, 3 + f.rng() * 3.22)
}
export function universityTown(b: Batch) {
  const f = site(b, 6541, 0.26)
  for (let u = -265; u < 67; u += 6.6) {
    const v = -15.65 - 0.044 * (u + 77)
    f.box('#d2bda1', u, 0.13, v, 6.75, 0.2, 6.15, 0.044)
    f.box('#96a866', u, 0.25, v, 6.71, 0.13, 5.76, 0.044)
    if (f.rng() > 0.71) f.plant(u, v, 3 + f.rng() * 2.09)
    else f.put('bush', '#708b44', u, 0.68, v, 2.21, 0.95, 1.79)
  }
  for (const [x, z, r] of [
    [93, -34, 13.5],
    [-387, -6, 15.3],
  ]) {
    f.disk(sand, x, 0.15, z, r * 2, 0.24)
    f.disk('#87984a', x, 0.27, z, r * 2 - 1.1, 0.1)
    for (let i = 0; i < 24; i++) {
      const a = (i * Math.PI) / 12
      f.put(
        'bush',
        leaves,
        x + Math.sin(a) * (r - 2.06),
        0.86,
        z + Math.cos(a) * (r - 2.06),
        2.18,
        1.5,
        2.08,
      )
    }
  }
}
export function muslimTown(b: Batch) {
  const f = site(b, 532, -0.73)
  enclosure(
    f,
    [
      [53, -4],
      [103, -4],
      [103, 52],
      [53, 52],
    ],
    7.4,
    '#658443',
  )
  for (let i = 0; i < 18; i++) f.plant(58 + f.rng() * 39, 3 + f.rng() * 43, 3.7 + f.rng() * 4.03)
}
export function sandal(b: Batch) {
  const f = site(b, 804, -0.746)
  // The camera is on the entrance lawn, 30 m east and 18 m south of the survey point.
  const map = ([x, z]: Point): Point => [x - 30, z - 18]
  const box = (col: string, x: number, y: number, z: number, w: number, h: number, d: number, yaw = 0) =>
    f.box(col, x - 30, y, z - 18, w, h, d, yaw)
  const plant = (x: number, z: number, h: number) => f.plant(x - 30, z - 18, h)
  const strip = (a: Point, b: Point, col: string, y: number, w: number, h: number) =>
    f.strip(map(a), map(b), col, y, w, h)
  const fill = (p: Point[], color: string, h: number) => f.fill(p.map(map), color, h)
  // Campus wings and stepped forecourt, sizes from the local 8 m building record.
  function wing(x: number, z: number, w: number, d: number, color: string) {
    box(color, x, 4, z, w, 8, d)
    box('#e5e3de', x, 8, z, w + 0.56, 0.47, d + 0.6)
    for (const h of [1.55, 5.56]) {
      box('#f5eade', x, h + 2.22, z, w + 0.54, 0.34, d + 0.75)
      for (const side of [-1, 1]) {
        for (let u = x - w / 2 + 1.94; u < x + w / 2 - 0.91; u += 3.24)
          box(glass, u, h + 0.47, z + (side * d) / 2, 1.45, 1.13, 0.16)
        for (let v = z - d / 2 + 1.85; v < z + d / 2 - 0.68; v += 3.1)
          box(glass, x + (w / 2) * side, h + 0.47, v, 0.16, 1.9, 1.48)
      }
    }
  }
  fill(
    [
      [-167, -76],
      [183, -64],
      [184, 46],
      [-52, 24],
      [-113, 0.8],
    ],
    '#bbad89',
    0.051,
  )
  fill(
    [
      [-6, 66],
      [176, 76],
      [177, 169],
      [8, 169],
      [-46, 94],
    ],
    '#92a46d',
    0.058,
  )
  fill(
    [
      [-119, -35],
      [-51, -70],
      [119, -58],
      [106, 5],
      [-80, -5],
    ],
    '#a0a66d',
    0.061,
  )
  const plaster = '#e1ded2'
  wing(38.5, 5.1, 108, 11.3, plaster)
  wing(-10, -11, 12, 22, plaster)
  wing(87.3, -17, 11.3, 34, plaster)
  wing(81.8, -35.6, 24.5, 17.7, plaster)
  wing(40, 18.3, 33.2, 16.1, '#e9dfce')
  // The published admission photograph shows a white double-height portico,
  // a two-storey verandah, narrow paired lights and an eight-point flower bed.
  box(white, 40, 8.67, 20.35, 34.85, 0.65, 20.76)
  box('#dce0e0', 40, 9.09, 20.35, 35.51, 0.19, 21.45)
  box('#848e92', 40, 4, 26.66, 11.8, 8, 0.53)
  box(glass, 40, 1.96, 27, 6.62, 3.9, 0.39)
  for (let x = 24.6; x < 56.5; x += 4.45) box(white, x, 4.2, 29.7, 0.43, 8.51, 0.43)
  for (const x of [22.1, 57.9])
    for (let v = 12.7; v <= 28; v += 3.9) box(white, x, 4.24, v, 0.43, 8.4, 0.43)
  for (let u = -15; u < 92; u += 4.3) {
    if (u > 21 && u < 58) continue
    box(white, u, 4.12, 12.53, 0.32, 8.34, 0.37)
    box(white, u + 1.5, 4.19, 12.21, 4.49, 0.36, 2.96)
    box(white, u + 1.5, 8.24, 12.21, 4.57, 0.39, 3.2)
    box('#b6babe', u + 1.5, 5.17, 12.51, 4.36, 0.086, 0.12)
    for (let x = 0; x < 4.26; x += 0.48) box('#b6babe', u + x, 4.73, 12.51, 0.058, 0.86, 0.058)
  }
  for (let i = 0; i < 4; i++)
    box('#c4b3a3', 40, 0.13 + 0.18 * i, 32 - i * 0.6, 21, 0.25 + 0.36 * i, 0.63)
  fill(
    [
      [-16, 13.7],
      [21, 13.7],
      [21, 32],
      [-16, 30],
    ],
    '#8ba15f',
    0.115,
  )
  fill(
    [
      [58, 14],
      [96, 14],
      [96, 32],
      [58, 31],
    ],
    '#89a55b',
    0.115,
  )
  for (let x = -14; x < 95; x += 4.55) {
    if (x > 21 && x < 58) continue
    plant(x, 15.8 + f.rng() * 4, 2.7 + f.rng() * 1.13)
    f.put('bush', '#688a3c', x - 30, 0.63, 3.2, 2.36, 1.21, 1.78)
  }
  f.disk('#835441', -15, 0.25, 18, 11.8, 0.44)
  f.disk(leaves, -15, 0.51, 18, 10.74, 0.17)
  const star: Point[] = []
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8,
      r = i % 2 ? 2.6 : 4.43
    star.push([15 + Math.cos(a) * r, 36 + Math.sin(a) * r])
  }
  star.forEach((p, i) => strip(p, star[(i + 1) % 16], white, 0.77, 0.3, 0.47))
  for (let i = 0; i < 36; i++) {
    const a = (i * Math.PI) / 18,
      c = Math.cos(a),
      s = Math.sin(a)
    box(i % 2 ? '#4b4c46' : '#ffdf76', 15 + 5.69 * c, 0.39, 36 + 5.69 * s, 0.55, 0.31, 1.05, -a)
    f.put('bush', i % 3 ? '#ca6986' : '#a24965', -15 + 4.73 * c, 0.69, 18 + 4.73 * s, 0.84, 0.74, 0.85)
  }
  for (let i = 0; i < 15; i++)
    f.put('bush', '#5c8232', -15 + f.rng() * 3 - 1.5, 1, 18 + f.rng() * 3 - 1.5, 1, 1.5, 1)
  fill(
    [
      [1, 27],
      [99, 34],
      [99, 50],
      [1, 43],
    ],
    '#c3bcae',
    0.063,
  )
  for (let i = 0; i < 29; i++) {
    const x = -21 + i * 6.7
    plant(x, 57 + 0.087 * x, 5.66 + f.rng() * 3)
    if (x >= 8) plant(x, 171, 6.89 + f.rng() * 3)
    plant(x, -64 + 0.04 * x, 5 + f.rng() * 3)
  }
  for (let v = 75; v <= 166; v += 5.5) plant(182, v, 6 + f.rng() * 3.2)
  for (let v = -36; v <= 37; v += 5) plant(-24, v, 6.2 + f.rng() * 3.6)
  for (let v = -60; v < 168; v += 5) plant(-122 + 0.71 * v, v, 5.19 + f.rng() * 3)
  strip([53, 107], [68, 121], sand, 0.14, 3.4, 0.12)
  for (const s of [-1, 1]) {
    const x = 60.5 + s * 7.5,
      z = 114 + s * 7
    box(white, x, 0.218, z, 2.92, 0.05, 0.1, 0.75)
    for (const du of [-0.12, 0, 0.12]) box(white, x + du, 0.55, z - du, 0.042, 0.76, 0.042)
  }
}
