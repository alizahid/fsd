import { Batch } from '../geometry'
import { site } from './kohinoor'
import survey from '../../blocks/civil-lines.json'
import { inside } from '../roads'

type Pair = [number, number]
const brick = '#ad5235',
  cream = '#f8e2bd',
  glass = '#3c5360',
  roof = '#b4a291',
  hedge = '#618444'

// DPS Main Campus. Anchors are in city metres, not relative to the camera.
export function dps(b: Batch) {
  const { box, put, strip, plant, fill, rng, disk, panel, person } = site(b, 421, 0)
  const point = (x: number, z: number): Pair => [x - 404, z + 2001]
  const lawn = survey.masks[0].map((x, i) => x - (i % 2 ? -2001 : 404))
  b.polygon(lawn, 0.041, '#a2b36c')
  function wing(
    x: number,
    z: number,
    a: number,
    w: number,
    d: number,
    floors: number,
    entrance = false,
  ) {
    const h = floors * 3.98,
      cf = Math.cos(a),
      sf = Math.sin(a)
    const p = (u: number, v: number): Pair => point(x + u * cf + v * sf, z + v * cf - u * sf)
    const block = (
      colour: string,
      u: number,
      y: number,
      v: number,
      l: number,
      t: number,
      depth: number,
    ) => {
      const [cx, cz] = p(u, v)
      box(colour, cx, y, cz, l, t, depth, a)
    }
    block(brick, 0, h / 2, 0, w, h, d)
    block(roof, 0, h + 0.14, 0, w + 0.42, 0.29, d + 0.42)
    const n = Math.floor(w / 3.55)
    for (const side of [-1, 1]) {
      block(cream, 0, h + 0.19, (side * d) / 2, w + 0.42, 0.61, 0.33)
      block(cream, (side * w) / 2, h + 0.19, 0, 0.32, 0.61, d)
      for (let i = 0; i < n; i++) {
        const u = w * ((i + 0.5) / n - 0.5)
        for (let j = 0; j < floors; j++) {
          block(cream, u, 2.12 + j * 3.98, side * (d / 2 + 0.04), 2.41, 2.16, 0.17)
          block(glass, u, 2.1 + j * 3.98, side * (d / 2 + 0.15), 2.09, 1.93, 0.094)
          block(cream, u, 2.1 + j * 3.98, side * (d / 2 + 0.23), 0.09, 1.93, 0.05)
          block(cream, u, 3.29 + j * 3.98, side * (d / 2 + 0.23), 2.71, 0.17, 0.76)
        }
      }
      for (let j = 1; j < floors; j++) block('#cb8967', 0, j * 3.98, side * (d / 2 + 0.1), w, 0.16, 0.43)
      for (let j = 0; j < 3; j++)
        block(glass, side * (w / 2 + 0.03), h * 0.5, (j - 1) * 3.16, 0.16, h * 0.62, 1.42)
    }
    if (!entrance) return
    block(cream, 0, 4.1, d / 2 + 1, 9, 0.54, 3.75)
    block(glass, 0, 1.9, d / 2 + 0.51, 6, 3.81, 0.29)
    for (const side of [-1, 1]) block(brick, side * 3.56, 2.1, d / 2 + 2, 0.61, 4.2, 0.61)
    const [u, v] = p(0, d / 2 + 2.95)
    panel('D P S', u, 4.49, v, 7.82, 1.42, '#1c614e', cream, a)
    for (let j = 0; j < 5; j++) {
      const [u, v] = p(j * 4.12 - 9, d / 2 + 4 + rng())
      person(u, v)
    }
  }
  // West and northeast academic courts. Preserve the narrow approach between them.
  wing(288, -2107, 0.793, 61, 17, 3, true)
  wing(263, -2084, 0.793, 19, 19, 3)
  wing(217, -2088, 1.09, 43, 21, 2)
  wing(247, -2034, -0.2, 29, 12, 2)
  wing(345, -2196, 0.31, 35, 16, 2)
  wing(380, -2182, 0.22, 29, 32, 2)
  wing(439, -2185, -0.77, 39, 14, 3)
  wing(452, -2167, -0.77, 16, 28, 3)
  wing(504, -2174, -0.24, 32, 17, 2)
  wing(545, -2136, -0.72, 67, 16, 3, true)
  wing(510, -2144, 0.78, 33, 14, 2)
  wing(545, -2079, 0.81, 36, 16, 2)
  wing(558, -2106, 0.81, 24, 18, 1)
  wing(373, -2149, 0.21, 28, 19, 1)
  disk('#fdf5e5', -38, 4.34, -145, 14, 1.03)
  put('bush', '#d8eeea', -38, 5.43, -145, 13.3, 8.7, 13.3)
  put('cone', '#d3a147', -38, 10.86, -145, 1.21, 4, 1.21)
  // Partial oval bordered by a straight avenue along its southern chord.
  const rim: Pair[] = []
  for (let j = 0; j <= 44; j++) {
    const t = 1.75 + (j * 4.37) / 44
    const x = Math.cos(t) * 93,
      z = Math.sin(t) * 92
    rim.push([x, z])
    if (j % 2 === 0) plant(x * 1.04, z * 1.04, 5.8 + rng() * 4.51)
  }
  rim.unshift([-15, 106])
  rim.push([101, -13])
  // The diagonal screen of trees separates the school from the fairways.
  for (let j = 0; j < 26; j++) {
    const x = -14 + 4.5 * j,
      z = 105 - 4.56 * j
    plant(x + rng() * 3, z + 4 + rng() * 3, 6 + rng() * 5)
  }
  for (const [x, z, extent] of [
    [300, -2069, 15],
    [331, -2109, 12],
    [408, -2111, 22],
    [465, -2099, 17],
    [492, -2078, 11],
    [514, -2054, 10],
    [236, -2065, 9],
    [314, -2136, 8],
    [401, -2160, 8],
    [549, -2100, 9],
  ]) {
    for (let k = 0; k < 10; k++) {
      const u = x + extent * (rng() * 2 - 1),
        v = z + extent * (rng() * 2 - 1)
      if (Math.hypot(u - 404, v + 2001) > 95) plant(...point(u, v), 4.2 + rng() * 7.6)
    }
  }
  fill(rim, '#9dac57', 0.099)
  for (let i = 1; i < rim.length; i++) {
    strip(rim[i - 1], rim[i], '#c8af89', 0.146, 3.6, 0.08)
    if (i % 3 === 1) person(...rim[i])
  }
  strip(rim[0], rim.at(-1)!, '#e3ca9d', 0.14, 3.55, 0.071)
  box('#d4b88b', -1, 0.18, -3, 24, 0.12, 4.82, -0.832)
  for (const s of [-1, 1]) {
    box(cream, -1 + s * 5.96, 0.26, -3 + s * 6.6, 0.13, 0.03, 3.8, -0.832)
    for (let i = -1; i <= 1; i++)
      box(cream, -1 + s * 6.79 + i * 0.1, 0.61, -3 + s * 7.57 - i * 0.1, 0.06, 0.79, 0.06)
  }
  for (let i = 0; i < 13; i++) person(-48 + rng() * 73, -55 + rng() * 67)
  for (const points of [
    [
      [305, -2166],
      [353, -2111],
      [375, -2084],
    ],
    [
      [372, -2191],
      [397, -2129],
      [464, -2112],
      [532, -2057],
    ],
    [
      [245, -2060],
      [268, -2030],
      [308, -2010],
    ],
    [
      [559, -2084],
      [394, -1906],
    ],
  ]) {
    for (let i = 1; i < points.length; i++) {
      const [x, z] = points[i - 1],
        [u, v] = points[i]
      strip(point(x, z), point(u, v), '#bcb19c', 0.136, 4, 0.075)
      for (let j = 0.03; j < 1; j += 0.13)
        plant(...point(x + (u - x) * j - 2.86, z + (v - z) * j + 2.02), 3.71 + rng() * 4.31)
    }
  }
  for (const [x, z] of [
    [258, -2134],
    [497, -2072],
    [352, -2132],
    [431, -2135],
    [330, -2098],
  ]) {
    for (let j = 0; j < 6; j++) put('bush', hedge, x - 404 + j * 0.9, 1, z + 2001, 1.75, 1.8, 1.74)
  }
}
export function golf(b: Batch) {
  const { plant, box, put, rng } = site(b, 5522, 0)
  const ring = survey.treeMasks[0]
  const local = ring.map((v, i) => v - (i % 2 ? -1837 : 515))
  b.polygon(local, 0.042, '#94af60')
  // Long fairways run northeast–southwest with windbreaks between them.
  const a = 0.802,
    c = Math.cos(a),
    s = Math.sin(a)
  const pos = (u: number, v: number): Pair => [u * c + v * s, v * c - u * s]
  const fits = (u: number, v: number) => {
    const [x, z] = pos(u, v)
    return inside(local, x, z) && Math.hypot(x - 122, z - 158) > 120
  }
  for (let j = -2; j <= 2; j++) {
    const z = j * 44
    let lo = 999,
      hi = -999
    for (let u = -285; u <= 279; u += 4) {
      if (!fits(u, z - 17) || !fits(u, z + 17)) continue
      lo = Math.min(lo, u)
      hi = Math.max(hi, u)
      if (rng() < 0.88) plant(...pos(u, z - 18 - rng() * 4), 5 + rng() * 5.6)
      if (rng() < 0.63) plant(...pos(u + 2, z - 24 - rng() * 2), 4 + rng() * 6.3)
    }
    if (hi - lo < 37) continue
    const [px, pz] = pos((lo + hi) / 2, z)
    box(j % 2 ? '#91b15a' : '#9abd69', px, 0.077, pz, hi - lo, 0.049, 31, a)
    const [x, k] = pos(j % 2 ? lo + 12 : hi - 12, z)
    put('disk', '#85a954', x, 0.124, k, 21, 0.045, 16, a)
    put('disk', '#e6d39d', x + 6, 0.135, k + 7, 7, 0.066, 3, a)
    box('#e0e0d2', x, 1.68, k, 0.076, 3.22, 0.07)
    box('#b03532', x + 0.64, 2.88, k, 1.23, 0.68, 0.04)
  }
  for (let i = 0; i < local.length; i += 2) {
    const j = (i + 2) % local.length
    const n = Math.round(Math.hypot(local[i] - local[j], local[i + 1] - local[j + 1]) / 8)
    for (let k = 0; k < n; k++) {
      const x = local[i] + ((local[j] - local[i]) * k) / n,
        z = local[i + 1] + ((local[j + 1] - local[i + 1]) * k) / n
      if (Math.hypot(x - 122, z - 158) > 116) plant(x, z, 5.86 + rng() * 5.43)
    }
  }
}
