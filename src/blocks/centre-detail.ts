import { Batch } from '../geometry'
import { site } from './kohinoor'

type Point = [number, number]
const pi = Math.PI,
  tau = 2 * pi
const ivory = '#fff3d5',
  teal = '#067567',
  iron = '#3d5652',
  pane = '#335463',
  sand = '#c5a680',
  brick = '#a65839'

// La Salle Street. The long school wings turn with the angled lot boundary.
// See the school photograph and the roof plan in docs/centre-detail.md.
export function lasalle(b: Batch) {
  const f = site(b, 811, 0)
  const { box, put, disk, plant, person, fill, strip, panel, rng } = f
  const outline: Point[] = [
    [-96, 30],
    [-17, -63],
    [26, -46],
    [81, -34],
    [93, 75],
    [38, 92],
    [8, 119],
  ]
  fill(outline, '#c9b598', 0.08)
  fill(
    [
      [-79, 28],
      [-14, -42],
      [20, -31],
      [21, 45],
      [-16, 84],
    ],
    '#b7af77',
    0.097,
  )
  function wing(x: number, z: number, yaw: number, w: number, d: number, floors: number) {
    const h = floors * 3.75
    const rect = (color: string, u: number, y: number, v: number, width: number, t: number, l: number) =>
      box(
        color,
        x + u * Math.cos(yaw) + v * Math.sin(yaw),
        y,
        z + v * Math.cos(yaw) - u * Math.sin(yaw),
        width,
        t,
        l,
        yaw,
      )
    rect('#f6e9c2', 0, h / 2, 0, w, h, d)
    rect('#b1a396', 0, h + 0.06, 0, w, 0.23, d)
    const n = Math.floor(w / 3.85)
    for (const s of [-1, 1]) {
      rect(teal, 0, h + 0.24, (s * d) / 2, w + 0.47, 0.42, 0.4)
      rect(ivory, (s * w) / 2, h + 0.34, 0, 0.27, 0.61, d)
      for (let j = 0; j < floors; j++) {
        rect(ivory, 0, j * 3.75 + 0.15, s * (d / 2 + 0.13), w, 0.29, 0.87)
        for (let i = 0; i < n; i++) {
          const u = w * ((i + 0.5) / n - 0.5)
          rect(pane, u, j * 3.75 + 1.92, s * (d / 2 + 0.04), 2.7, 1.91, 0.13)
          for (const k of [-1, 1])
            rect('#c4916c', u + k * 0.49, j * 3.75 + 1.92, s * (d / 2 + 0.145), 0.1, 1.91, 0.11)
          rect(teal, u, j * 3.75 + 3.07, s * (d / 2 + 0.21), 3.11, 0.12, 0.71)
        }
      }
    }
  }
  wing(-53, -10, 0.864, 109, 12, 2)
  wing(5, -46, -0.353, 43, 12, 2)
  wing(46, -34, -0.195, 43, 13, 3)
  wing(72, -13, 1.663, 48, 15, 2)
  wing(57, 35, 0.14, 48, 25, 3)
  wing(67, 65, 0.15, 43, 12, 2)
  // Round entrance gallery, pierced balustrades, blue tiled base and three flags.
  const cx = 18,
    cz = -19
  put('disk', '#174778', cx, 1.99, cz, 14, 3.98, 14)
  put('disk', '#f1d7a5', cx, 6, cz, 12.6, 4, 12.6)
  for (const h of [4, 8.2]) {
    disk(h === 4 ? ivory : teal, cx, h, cz, 18, 0.34)
    if (h === 4) disk(ivory, cx, h - 0.2, cz, 17.6, 0.23)
  }
  for (let i = 0; i < 28; i++) {
    const a = (i * tau) / 28,
      sn = Math.sin(a),
      cs = Math.cos(a)
    const along = (col: string, r: number, y: number, w: number, t: number, d: number) =>
      box(col, cx + sn * r, y, cz + cs * r, w, t, d, a)
    if (i % 2 === 0) {
      along(teal, 8.52, 4.1, 0.13, 8.2, 0.13)
      along('#864e32', 6.26, 5.77, 1.62, 2.76, 0.18)
      along(pane, 6.4, 5.82, 1.32, 2.5, 0.1)
      along(ivory, 7.02, 1.87, 1.43, 2.13, 0.16)
      along('#42616b', 7.14, 1.89, 1.22, 1.91, 0.09)
    }
    along(ivory, 8.73, 5, 2.05, 0.11, 0.13)
    for (let j = 0; j < 4; j++) {
      const t = a + 0.055 * j
      box(ivory, cx + 8.72 * Math.sin(t), 4.57, cz + 8.72 * Math.cos(t), 0.045, 0.91, 0.045, t)
    }
    if (cs > 0)
      put('bush', i % 3 ? '#c54159' : '#73893c', cx + sn * 10, 0.41, cz + cs * 10, 2.3, 0.84, 1.31, a)
  }
  for (let i = -1; i <= 1; i++) {
    box('#ece7d5', cx + 3 * i, 10.3, cz, 0.08, 4.3, 0.08)
    box(i === 0 ? '#13684a' : '#31426b', cx + 3 * i - 0.9, 11.79, cz, 1.84, 1.16, 0.07)
    box(i === 0 ? ivory : '#ce4937', cx + 3 * i - 0.22, 11.79, cz + 0.04, 0.4, 1.16, 0.05)
  }
  box(ivory, 30, 5.42, -18, 12, 10.84, 15)
  for (const [i, ch] of [...'LASALLE'].entries()) panel(ch, 26, 10 - i * 1.15, -10.42, 1.74, 1.18, teal)
  // Painted sports court beside the southern entrance.
  const a = 0.56,
    c = Math.cos(a),
    s = Math.sin(a)
  const court = (x: number, z: number, w: number, d: number, col = ivory, y = 0.17) =>
    box(col, 16 + c * x + s * z, y, 79 + c * z - s * x, w, 0.04, d, a)
  court(0, 0, 33, 18, '#5b8298', 0.12)
  court(0, 0, 0.12, 15)
  for (const side of [-1, 1]) {
    court(side * 14, 0, 0.12, 15)
    court(0, side * 7.5, 28, 0.12)
    court(9 * side, 0, 0.12, 5)
    for (const v of [-2.5, 2.5]) court(11.5 * side, v, 5, 0.12)
  }
  for (let i = 0; i < 24; i++)
    court(1.84 * Math.cos((i * tau) / 24), 1.84 * Math.sin((i * tau) / 24), 0.27, 0.27)
  for (let i = 0; i < outline.length; i++) {
    const p = outline[i],
      q = outline[(i + 1) % outline.length]
    if (i !== 3) strip(p, q, '#dfd0ad', 1.02, 0.48, 2.04)
  }
  for (let i = 0; i < 16; i++) plant(-87 + i * 5.35, 31 + i * 4.69, 5.6 + rng() * 4)
  for (let i = 0; i < 11; i++) plant(26 + rng() * 3, 5 + i * 4.32, 4.8 + rng() * 3)
  for (let k = 0; k < 31; k++) person(-48 + rng() * 56, 6 + rng() * 30)
  for (let i = 0; i < 6; i++) person(6 + i * 3, 80 - i)
  strip([37, -8], [82, -1], '#d1cabb', 0.18, 5, 0.1)
}

function lawn(b: Batch, inner: boolean) {
  const { box, plant, person, disk, strip, put, rng, lamp } = site(
    b,
    inner ? 377 : 715,
    inner ? -0.72 : -0.715,
  )
  const w = inner ? 52 : 39,
    d = inner ? 49 : 32
  box(inner ? '#93ae68' : '#a1ae62', 0, 0.072, 0, 2 * w, 0.076, 2 * d)
  const sandPath = '#ddcca6'
  const ring = (r: number, width: number) => {
    for (let i = 0; i < 48; i++) {
      const t = (tau * (i + 0.5)) / 48
      box(sandPath, r * Math.cos(t), 0.152, r * Math.sin(t), width, 0.056, r * 0.136, -t)
    }
  }
  const r = inner ? 17 : 6
  ring(r, inner ? 3.1 : 2)
  if (inner) {
    disk('#c8ab73', 0, 0.161, 0, 9, 0.24)
    disk('#609153', 0, 0.3, 0, 7.5, 0.18)
    for (let i = 0; i < 10; i++)
      put(
        'bush',
        i % 3 ? '#cc7249' : '#7b994e',
        2.8 * Math.cos((tau * i) / 10),
        0.65,
        2.8 * Math.sin((tau * i) / 10),
        1.84,
        0.97,
        1.84,
      )
    plant(0, 0, 6.2)
  } else {
    disk('#d7c29a', 0, 0.2, 0, 6.1, 0.22)
    disk('#ac8453', 0, 0.57, 0, 3.7, 0.74)
    disk('#82a09e', 0, 0.97, 0, 3.3, 0.12)
  }
  for (const side of [-1, 1]) {
    const at = inner ? 0 : side * 21
    strip([at, side * d], [at * (r / d), side * r], sandPath, 0.152, 2.74, 0.061)
    strip([side * w, 0], [side * r, 0], sandPath, 0.152, 2.75, 0.061)
    for (const axis of [-1, 1]) {
      for (let u = 5; u < w; u += 6.87) plant(side * u, axis * (d - 3 + rng()), 4.2 + rng() * 5.2)
      for (let v = 6; v < d - 5; v += 8.17) plant(axis * (w - 2.5), side * v, 4.9 + rng() * 4.6)
      const u = side * (r + 4),
        v = axis * 2.64
      box(iron, u, 0.32, v, 1.72, 0.51, 0.69)
      box('#9f5e37', u, 0.68, v, 2, 0.13, 0.78)
      box('#9f5e37', u, 0.98, v + axis * 0.36, 2, 0.66, 0.11)
      lamp(side * (w - 7), axis * 3)
    }
  }
  for (let k = 0; k < 12; k++) {
    const a = rng() * tau
    person(r * Math.sin(a), r * Math.cos(a))
  }
}
export function innerRing(b: Batch) {
  lawn(b, true)
}
export function dogar(b: Batch) {
  lawn(b, false)
}

export function iqbalTank(b: Batch) {
  const { box, plant, strip, person } = site(b, 114, -0.736)
  // The square tank sits at the southeast end of a diagonal green.
  box('#8da35d', -17, 0.077, 10, 53, 0.102, 35)
  for (const i of [-1, 1]) {
    box(sand, -17, 0.16, 10 + i * 16, 53, 0.067, 2.2)
    for (let k = 0; k < 5; k++) plant(-39 + k * 6, 10 + i * 13, 6.2 + (k % 3))
    for (const j of [-1, 1]) {
      box('#ad9c89', i * 5, 9.5, j * 5, 0.81, 19, 0.81)
      for (const y of [4, 9, 14]) {
        strip([i * 5, j * 5], [-i * 5, j * 5], '#bfab97', y, 0.69, 0.59)
        strip([i * 5, j * 5], [i * 5, -j * 5], '#b6a289', y, 0.69, 0.59)
      }
    }
  }
  for (let j = 0; j < 33; j++) box('#8b7960', -3.84, 1 + j * 0.53, -5.01, 0.71, 0.073, 0.083)
  box('#a99781', 0, 20.32, 0, 14.35, 5.74, 14.35)
  for (const y of [17.7, 22.99]) box('#e2cc9f', 0, y, 0, 15.1, 0.61, 15.1)
  box('#c6b79c', 0, 23.37, 0, 13.9, 0.2, 13.9)
  box('#545c59', 1.1, 23.6, 1.1, 4.37, 0.41, 4.4)
  for (let i = 0; i < 6; i++) person(-30 + i * 3.1, 26)
}

export function ghosia(b: Batch) {
  const { box, disk, put, person } = site(b, 46, -0.747)
  const white = '#f3eee0'
  box('#d8d2c4', 0, 0.12, 0, 60, 0.24, 32)
  box(white, -18, 4.31, 0, 24, 8.62, 32)
  box('#ebe1d5', -18, 8.78, 0, 24, 0.36, 32)
  box(white, 26, 2.52, 0, 8, 5.04, 32)
  for (const i of [-1, 1]) {
    box(white, 8, 2.54, 15 * i, 32, 5.07, 1.21)
    box(white, -18, 9.19, 15.89 * i, 24, 1.06, 0.22)
    for (let j = 0; j < 6; j++) {
      box(teal, -27 + j * 3.65, 3.24, 16 * i, 1.67, 4.21, 0.16)
      box('#e5d9bc', -27 + j * 3.65, 5.44, 16 * i, 2, 0.23, 0.61)
    }
  }
  for (let j = -3; j <= 3; j++) {
    box(iron, -5.93, 2.1, j * 4, 0.21, 4.11, 2.86)
    box(teal, 21.91, 2.14, j * 4, 0.23, 3.8, 2.61)
    for (let k = -5; k <= 5; k++) {
      put(
        'box',
        white,
        -5.72,
        4.97 - 0.036 * k * k,
        j * 4 + k * 0.278,
        0.31,
        0.24,
        0.36,
        0,
        0.35 * Math.atan(k),
      )
    }
  }
  // A light green sunshade spans part of the open court on slender posts.
  for (let i = 0; i < 5; i++) {
    box('#448e72', 1 + i * 3.31, 5.3 + Math.sin(i * 0.79) * 0.37, 0, 3.34, 0.08, 22.5)
    for (const s of [-1, 1]) box('#427751', 1 + i * 3.31, 2.71, s * 11, 0.116, 5.42, 0.116)
  }
  for (const s of [-1, 1]) {
    const x = -9,
      z = s * 13.6
    disk(white, x, 11, z, 2.25, 8)
    disk(teal, x, 14.5, z, 3.13, 0.53)
    disk(white, x, 16, z, 1.46, 3)
    put('bush', '#559879', x, 17.9, z, 2, 2.2, 2)
    put('cone', '#bc9257', x, 19.69, z, 0.36, 2, 0.36)
  }
  for (let i = 0; i < 8; i++) person(17 + (i % 3), 10 - i * 3)
}

// The lake is already split across three terrain tiles. Follow its actual
// shoreline through the tile boundaries, keeping the jogging path on the bank.
export function canalLake(b: Batch) {
  const { fill, box, plant, person, strip, lamp, disk, put, rng } = site(b, 1887, 0)
  const points: Point[] = [
    [815.6, 1214],
    [878.6, 1272.4],
    [722.5, 1406.5],
    [492.5, 1611.2],
    [424.2, 1668.1],
    [336.4, 1751.4],
    [226.1, 1862.4],
    [189.9, 1903.6],
    [158.7, 1866.5],
    [409.3, 1641.8],
    [482.6, 1579.6],
    [510.2, 1552.7],
    [581.3, 1480.8],
    [626, 1431.4],
  ]
  const ring = points.map(([x, z]): Point => [x - 620, z - 1489])
  fill(ring, '#559d9b', 0.057)
  for (let i = 0; i < ring.length; i++) {
    const p = ring[i],
      q = ring[(i + 1) % ring.length],
      dx = q[0] - p[0],
      dz = q[1] - p[1],
      l = Math.hypot(dx, dz)
    const at = (t: number, s: number): Point => [
      p[0] + dx * t + (dz / l) * s,
      p[1] + dz * t - (dx / l) * s,
    ]
    strip(p, q, '#a78e73', 0.44, 1.22, 0.83)
    strip(p, q, ivory, 0.91, 1.35, 0.12)
    for (let k = 1; k < l; k += 5 + rng() * 3) {
      const [x, z] = at(k / l, -1.5 - rng() * 2)
      box('#83bdac', x, 0.093, z, 2.8 + rng() * 3, 0.015, 0.18, Math.atan2(-dz, dx))
    }
    if (i === 0 || i >= 7) continue
    strip(at(0, 3.25), at(1, 3.25), '#cb9374', 0.177, 3.4, 0.19)
    for (let k = 1; k < l; k += 4.38) {
      const [x, z] = at(k / l, 0.28)
      box(iron, x, 1.31, z, 0.092, 0.89, 0.092)
      if (k % 13 < 4) plant(...at(k / l, 7.7 + rng() * 3), 5 + rng() * 5)
      if (k % 23 < 4) lamp(...at(k / l, 5.3))
      if (k % 11 < 5) person(...at(k / l, 2 + rng() * 2))
    }
    strip(at(0, 0.28), at(1, 0.28), iron, 1.78, 0.093, 0.085)
  }
  // Earthen shelters on the park side. Positions along the path are illustrative.
  for (const [x, z] of [
    [-13, 48],
    [6, 32],
    [25, 16],
  ]) {
    disk('#bf8058', x, 1.67, z, 6.85, 3.34)
    disk('#ae764b', x, 3.26, z, 7.52, 0.31)
    put('cone', '#936244', x, 4.13, z, 7.91, 1.73, 7.91)
    box('#573a2b', x - 2.18, 1.07, z - 2.5, 1.55, 2.14, 0.49, 0.71)
    put('bush', '#573a2b', x - 2.23, 2.07, z - 2.55, 1.62, 1.26, 0.55, 0.71)
    for (let k = 0; k < 24; k++) {
      const a = (k * tau) / 24
      put(
        'box',
        '#bd9466',
        x + Math.sin(a) * 2.07,
        4.1,
        z + Math.cos(a) * 2.07,
        0.079,
        0.096,
        4.13,
        a,
        0.407,
      )
    }
  }
}
