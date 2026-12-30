// Zila Council Road. The two sites face each other on the Katchery Bazar axis.
// Footprint choices and the historic elevations are documented in docs/central.md.
import type { Batch } from '../geometry'
import { site } from './kohinoor'

type Vertex = [number, number, number]
const pi = Math.PI
const cream = '#fff1d9',
  marble = '#f9f6ed',
  brick = '#af553d',
  rose = '#ca775c'
const grey = '#bcb5a8',
  iron = '#344345',
  glass = '#314559',
  wood = '#673c2e'
const gold = '#eac570',
  green = '#09563d'
const sides = [-1, 1]

function heritage(b: Batch, bearing: number) {
  const grid = site(b, 1911, bearing)
  const { box, put, at, disk, pick } = grid

  // A pierced masonry arcade. Each bay has a soffit, recessed rear face and
  // raised two-colour moulding. The Tudor profile comes to a shallow point.
  function arcade(
    x: number,
    z: number,
    y: number,
    n: number,
    pitch: number,
    h: number,
    wall: string,
    trim: string,
    yaw = 0,
    round = false,
  ) {
    const c = Math.cos(yaw),
      s = Math.sin(yaw)
    const span = pitch * n,
      r = pitch * 0.397,
      rise = round ? r : r * 0.77
    const spring = y + h - rise - 0.55
    const vertex = (a: number, j: number, d: number): Vertex => {
      const [u, v] = at(x + c * a + s * d, z - s * a + c * d)
      return [u, j, v]
    }
    const bar = (
      color: string,
      a: number,
      j: number,
      d: number,
      w: number,
      height: number,
      depth: number,
    ) => {
      box(color, x + c * a + s * d, j, z - s * a + c * d, w, height, depth, yaw)
    }
    for (let i = 0; i <= n; i++) {
      const a = i * pitch - span / 2
      bar(wall, a, y + h / 2, 0, pitch - 2 * r, h, 0.62)
      bar(trim, a, y + 0.21, 0, pitch - 2 * r + 0.16, 0.42, 0.79)
      bar(trim, a, spring, 0, pitch - 2 * r + 0.26, 0.21, 0.81)
      if (i === n) continue
      const point = (step: number, offset: number, d: number): Vertex => {
        const t = (step * pi) / 14 - pi / 2
        const k = Math.sin(t)
        const j = round ? Math.cos(t) : Math.cos(t) * (0.75 + 0.25 * (1 - Math.abs(k)))
        return vertex(a + pitch / 2 + k * (r + offset), spring + j * (rise + offset), d)
      }
      for (let j = 0; j < 14; j++) {
        const A = point(j, 0, 0.31),
          B = point(j + 1, 0, 0.31)
        const C = point(j + 1, 0, -0.31),
          D = point(j, 0, -0.31)
        const top = ([u, , v]: Vertex): Vertex => [u, y + h, v]
        b.quad(A, B, top(B), top(A), wall)
        b.quad(C, D, top(D), top(C), wall)
        b.quad(D, C, B, A, wall, 0.7)
        const d = 0.505
        const outer = point(j, 0.139, d),
          next = point(j + 1, 0.139, d)
        b.quad(point(j, 0, d), point(j + 1, 0, d), next, outer, trim)
        b.quad(outer, next, point(j + 1, 0.139, 0.31), point(j, 0.139, 0.31), trim)
        b.quad(A, B, point(j + 1, 0, d), point(j, 0, d), trim)
      }
      bar(trim, a + pitch / 2, spring + rise + 0.04, 0.41, 0.23, 0.37, 0.3)
    }
    bar(trim, 0, y + h - 0.04, 0, span + pitch * 0.27, 0.22, 1)
  }

  function cupola(x: number, y: number, z: number, w: number, color: string) {
    const ring = (mat: string, k: number, r: number, h: number) =>
      put('drum', mat, x, y + w * k, z, w * r, w * h, w * r)
    ring(cream, 0.04, 1, 0.09)
    ring(color, 0.22, 0.73, 0.31)
    for (let i = 0; i < 8; i++) {
      const a = (i * pi) / 4
      box(
        wood,
        x + w * 0.364 * Math.sin(a),
        y + w * 0.211,
        z + w * 0.364 * Math.cos(a),
        w * 0.146,
        w * 0.198,
        w * 0.036,
        a,
      )
    }
    ring(cream, 0.4, 1.07, 0.08)
    put('bush', marble, x, y + w * 0.53, z, 0.9 * w, 0.63 * w, 0.9 * w)
    put('cone', marble, x, y + w * 0.792, z, 0.57 * w, w * 0.34, 0.57 * w)
    ring(gold, 0.99, 0.054, 0.31)
    put('ball', gold, x, y + w * 1.08, z, 0.13 * w, 0.13 * w, 0.13 * w)
  }
  function parapet(x: number, y: number, z: number, w: number, d: number, wall: string) {
    box(grey, x, y, z, w, 0.18, d)
    for (const s of sides) {
      const v = z + s * (d / 2 - 0.16),
        u = x + s * (w / 2 - 0.16)
      box(wall, x, y + 0.43, v, w, 0.84, 0.32)
      box(wall, u, y + 0.43, z, 0.32, 0.84, d)
      box(cream, x, y + 0.86, v, w + 0.22, 0.12, 0.46)
      box(cream, u, y + 0.86, z, 0.46, 0.12, d + 0.2)
    }
  }
  function rail(x: number, y: number, z: number, w: number, color: string) {
    box(color, x, y + 0.93, z, w, 0.15, 0.22)
    const n = Math.ceil(w / 0.43)
    for (let i = 0; i <= n; i++) box(color, x + w * (i / n - 0.5), y + 0.46, z, 0.1, 0.93, 0.13)
  }
  function flag(x: number, y: number, z: number) {
    put('drum', iron, x, y + 2.85, z, 0.093, 5.7, 0.093)
    put('ball', gold, x, y + 5.72, z, 0.23, 0.23, 0.23)
    box(green, x + 1.97, y + 4.42, z, 3.94, 2.29, 0.062)
    box(marble, x + 0.46, y + 4.42, z, 0.92, 2.29, 0.09)
    for (const s of sides) {
      put('disk', marble, x + 2.38, y + 4.42, z + s * 0.035, 1.46, 0.045, 1.46, 0, pi / 2)
      put('disk', green, x + 2.58, y + 4.57, z + s * 0.063, 1.32, 0.035, 1.32, 0, pi / 2)
      const star = (i: number): Vertex => {
        const r = i % 2 ? 0.11 : 0.266
        const [u, v] = at(x + 2.87 + r * Math.sin((i * pi) / 5), z + s * 0.093)
        return [u, y + 4.82 + r * Math.cos((i * pi) / 5), v]
      }
      const [u, v] = at(x + 2.87, z + s * 0.093)
      for (let i = 0; i < 10; i++) b.tri([u, y + 4.82, v], star(i), star(i + 1), marble)
    }
  }
  function palm(x: number, z: number, h: number) {
    put('drum', '#826045', x, h * 0.45, z, h * 0.055, h * 0.9, h * 0.055)
    for (let i = 0; i < 11; i++) {
      const a = (i * pi * 2) / 11
      const v = i % 2
      put(
        'ball',
        pick(['#456f35', '#547b38', '#688845']),
        x + h * 0.153 * Math.sin(a),
        h * (0.915 - v * 0.097),
        z + h * 0.153 * Math.cos(a),
        h * 0.098,
        h * 0.067,
        h * 0.41,
        a,
        v ? 0.44 : -0.26,
      )
    }
  }
  function fence(x: number, z: number, w: number) {
    const n = Math.round(w / 3.65)
    box(rose, x, 0.52, z, w, 0.8, 0.39)
    box(cream, x, 0.94, z, w, 0.14, 0.51)
    rail(x, 0.97, z, w, iron)
    for (let j = 0; j <= n; j++) {
      const u = x - w / 2 + (w * j) / n
      box(brick, u, 1.14, z, 0.71, 2.12, 0.71)
      box(cream, u, 2.26, z, 0.89, 0.17, 0.89)
      put('ball', cream, u, 2.47, z, 0.44, 0.43, 0.44)
    }
  }
  return { ...grid, arcade, cupola, parapet, rail, palm, fence, flag }
}

export function museum(b: Batch) {
  const { put, box, panel, arcade, palm, plant, disk, parapet, cupola, person, car, flag, rail, fence } =
    heritage(b, pi - 0.735)
  // The long narrow gallery is visible in two footprint releases. The
  // adjoining library has its own reading rooms and a shared garden frontage.
  box('#c8b5a1', 23, 0.13, -2, 66, 0.21, 64)
  box(brick, 0, 5.54, -18, 13.4, 11.08, 28)
  parapet(0, 11.12, -18, 13.4, 28, rose)
  box(rose, 0, 5.94, -4.6, 15.9, 11.88, 3.5)
  box(brick, 0, 6.27, -3.14, 9.6, 12.54, 2.4)
  parapet(0, 12.56, -3.14, 9.6, 2.4, brick)
  for (const s of sides) {
    // Shadowed side vents and corbelled cornices.
    for (let i = 0; i < 6; i++) {
      const z = -9 - i * 4
      box(rose, s * 6.77, 5.6, z - 1.65, 0.36, 11, 0.51)
      for (const y of [3.75, 8.72]) {
        box(wood, s * 6.72, y, z, 0.14, 1.91, 1.52)
        for (const d of [-0.41, 0, 0.41]) box('#bd7454', s * 6.82, y, z + d, 0.12, 1.93, 0.089)
        box(cream, s * 6.92, y - 1, z, 0.6, 0.18, 1.88)
      }
    }
    box(rose, s * 6.71, 5.71, -18, 0.32, 0.36, 28)
    box(cream, s * 6.72, 10.97, -18, 0.6, 0.26, 28)
    // Double-height screened openings at either side of the fanlight.
    const x = s * 6.32
    box(brick, x, 6.4, -2.75, 3.19, 11.25, 0.72)
    for (const y of [3.66, 8.89]) {
      box(wood, x, y, -2.36, 2.3, 4.01, 0.12)
      for (let i = -3; i <= 3; i++) box(rose, x + i * 0.3, y, -2.25, 0.124, 4.1, 0.16)
      for (let i = -5; i <= 5; i++) box(rose, x, y + i * 0.35, -2.25, 2.32, 0.114, 0.16)
      for (const a of sides) box(cream, x, y + a * 2, -2.2, 2.64, 0.18, 0.55)
    }
    for (let i = 0; i < 5; i++) box(rose, x - 0.97 + i * 0.5, 12.36, -2.65, 0.33, 0.81, 0.4)
    box(rose, 4.52 * s, 6.58, -1.99, 1.12, 13.16, 1.19)
    for (const y of [0.93, 1.29, 7.94, 11.98, 13.11])
      box('#d79269', 4.52 * s, y, -1.92, 1.37, 0.23, 1.34)
    cupola(4.52 * s, 13.21, -1.99, 1.66, rose)
    box(wood, s * 1.51, 2.98, -1.9, 2.91, 4.06, 0.18)
    for (let j = 0; j < 3; j++) {
      box('#895332', s * 1.49, 1.76 + j * 1.22, -1.78, 2.55, 1.01, 0.14)
      box('#694126', s * 1.49, 1.76 + j * 1.22, -1.69, 2.22, 0.76, 0.12)
    }
    box(gold, s * 0.18, 2.69, -1.55, 0.11, 1.05, 0.15)
  }
  // Recessed fanlight, radiating grille and double brick archivolt.
  put('disk', glass, 0, 4.49, -1.91, 6.18, 0.1, 6.18, 0, pi / 2)
  for (let i = 1; i < 12; i++) {
    const t = (pi * i) / 12
    put(
      'box',
      '#c78e5e',
      1.53 * Math.cos(t),
      4.5 + 1.53 * Math.sin(t),
      -1.76,
      3.05,
      0.077,
      0.12,
      0,
      0,
      t,
    )
  }
  arcade(0, -1.45, 0.94, 1, 7.86, 7.29, '#95412f', '#d8885c', 0, true)
  box('#a74832', 0, 10.19, -1.76, 7.85, 3.84, 0.86)
  panel('لائل پور میوزیم', 0, 10.94, -1.31, 7.38, 1.8, '#a74832', marble)
  panel('LYALLPUR MUSEUM', 0, 9.14, -1.31, 7.6, 1.16, '#a74832', marble)
  for (let i = 0; i < 5; i++)
    box('#dec6a5', 0, 0.33 + 0.15 * i, 0.11 - 0.28 * i, 8.73 - i * 0.28, 0.23, 2.46)
  for (const s of sides) {
    for (let j = 0; j < 3; j++) {
      const x = s * (4.82 + j * 1.31)
      put('drum', brick, x, 0.66, -0.35, 1.09, 0.92, 1.09)
      put('drum', '#d4926e', x, 1.07, -0.35, 1.21, 0.21, 1.21)
      palm(x, -0.35, 2.93 + j * 0.28)
    }
  }
  // The stone map of Ghanta Ghar and the eight radiating bazaars.
  disk('#937759', -5.6, 0.58, 7, 5.46, 0.79)
  disk('#dcc198', -5.6, 1, 7, 5.6, 0.15)
  for (let i = 0; i < 4; i++) box(wood, -5.6, 1.09, 7, 4.97, 0.025, 0.133, (i * pi) / 4)
  for (let i = 0; i < 8; i++) {
    const a = (i * pi) / 4 + pi / 8
    box(wood, -5.6 + 1.93 * Math.sin(a), 1.09, 7 + 1.93 * Math.cos(a), 1.68, 0.027, 0.102, a)
  }
  box(brick, -5.6, 1.46, 7, 0.68, 0.8, 0.68)
  box(cream, -5.6, 1.89, 7, 0.79, 0.17, 0.79)
  put('cone', brick, -5.6, 2.24, 7, 0.81, 0.6, 0.81)
  // The Gangapur horse tram exhibit with two-foot gauge rails, plank
  // passenger cart, shafts and harness.
  const u = 6.34,
    v = 6.56
  box('#998b79', u, 0.5, v, 8, 0.71, 3.09)
  box(cream, u, 0.93, v, 8.27, 0.22, 3.27)
  for (let i = -5; i <= 5; i++) box(wood, u + i * 0.71, 1.08, v, 0.22, 0.1, 1.21)
  for (const t of sides) {
    const track = v + t * 0.305
    box(iron, u, 1.18, track, 7.79, 0.14, 0.12)
    for (const k of sides) {
      put('drum', iron, u + 1.6 + k * 1.11, 1.54, track, 0.64, 0.17, 0.64, 0, pi / 2)
      put('drum', grey, u + 1.6 + k * 1.11, 1.54, track, 0.32, 0.21, 0.32, 0, pi / 2)
    }
    box(wood, u - 0.61, 1.99, v + t * 0.4, 2.71, 0.11, 0.11)
    for (const k of sides) box(wood, u + 1.61 + k * 1.43, 2.33, v + t * 0.62, 0.12, 1.05, 0.12)
    for (const k of sides)
      put('box', marble, u - 1.96 + k * 0.63, 1.66, v + t * 0.19, 0.17, 1.25, 0.18, 0, 0, 0.15 * k * t)
  }
  box(wood, u + 1.61, 1.96, v, 3.1, 0.24, 1.41)
  for (const y of [2.41, 2.75]) box('#ac6231', u + 1.61, y, v + 0.61, 3.05, 0.19, 0.12)
  put('bush', marble, u - 1.95, 2.42, v, 2.13, 0.93, 0.81)
  put('bush', marble, u - 2.63, 2.92, v, 0.62, 1.41, 0.57, 0, 0, 0.44)
  put('bush', marble, u - 3.03, 3.39, v, 1.01, 0.52, 0.52, 0, 0, 0.46)
  put('cone', marble, u - 2.86, 3.78, v, 0.19, 0.46, 0.17)
  put('bush', wood, u - 0.98, 2.08, v, 0.27, 1.34, 0.23, 0, 0, 0.28)
  put('drum', wood, u - 2.2, 2.4, v, 1, 0.09, 0.85, 0, 0, pi / 2)
  // Allama Iqbal Library. The wings retain the historic arcaded verandah.
  const x = 35.5
  box(marble, x, 5.32, -16.37, 31, 10.64, 16.2)
  box('#a39888', x, 0.47, -15.36, 32, 0.5, 19.6)
  parapet(x, 10.62, -15.42, 31, 18.16, cream)
  box(cream, x, 5.56, -7.39, 31.37, 0.29, 2.96)
  arcade(x, -6.37, 0.69, 9, 3.36, 4.71, marble, '#dfc9ad')
  arcade(x, -6.37, 5.69, 9, 3.36, 4.89, marble, '#dfc9ad')
  for (let j = -4; j <= 4; j++) {
    const a = x + j * 3.36
    rail(a, 5.75, -6.33, 2.97, cream)
    for (const y of [2.55, 7.67]) {
      box(wood, a, y, -8.21, 2.08, 3.46, 0.29)
      for (const s of sides) box(glass, a + s * 0.46, y, -8.02, 0.78, 3, 0.13)
      box(cream, a, y + 0.61, -7.93, 1.88, 0.11, 0.08)
    }
    box(marble, a, 11.64, -6.49, 0.48, 0.51, 0.53)
  }
  box(cream, x, 9.66, -5.91, 8.21, 4.67, 4.57)
  arcade(x, -3.61, 0.72, 1, 7.14, 6.68, marble, '#d3b898')
  for (const s of sides) {
    arcade(x + 3.51 * s, -5.96, 0.72, 1, 4.48, 6.68, marble, '#d3b898', (s * pi) / 2)
    cupola(x + 3.5 * s, 12.47, -3.88, 1.61, marble)
    const t = x + 14.89 * s
    box(cream, t, 5.82, -6.71, 1.76, 11.23, 2.47)
    cupola(t, 11.44, -6.71, 2.11, cream)
    for (let j = 0; j < 4; j++)
      for (const y of [3.23, 8.53]) {
        box(wood, x + 15.56 * s, y, -10.6 - 3.8 * j, 0.18, 2.64, 1.93)
        box(cream, x + 15.56 * s, y + 1.43, -10.6 - 3.8 * j, 0.61, 0.19, 2.36)
      }
  }
  for (let i = 0; i < 3; i++)
    box('#ceb99f', x, 0.3 + 0.18 * i, -3.21 - 0.44 * i, 8.8 - i * 0.27, 0.22, 1.59)
  box(marble, x, 12.17, -5.59, 8.64, 0.46, 4.6)
  panel('ALLAMA IQBAL LIBRARY', x, 10.13, -3.61, 7.9, 0.94, cream, '#394746')
  panel('علامہ اقبال لائبریری', x, 8.79, -3.61, 6.8, 1.3, cream, '#394746')
  flag(x, 12.37, -4.56)
  // The annex occupies the detached 8 m service footprint behind the two sites.
  box('#d9b289', 13.19, 2.5, -28.61, 8.3, 5, 8.3)
  parapet(13.19, 5, -28.61, 8.3, 8.3, cream)
  box(wood, 13, 1.72, -24.37, 2.21, 3, 0.2)
  for (const s of sides) {
    const a = x + s * 10.12
    box('#87a65d', a, 0.267, 14, 14, 0.13, 27)
    for (const t of sides) {
      box('#527642', a + t * 6.57, 0.57, 14, 0.73, 0.69, 26)
      box('#527642', a, 0.57, 14 + t * 12.69, 13.7, 0.69, 0.63)
      palm(a + t * 4.77, 4.2, 6.17)
      plant(a + t * 4.77, 22.87, 6.9)
    }
    disk('#d9c19a', a, 0.38, 13.49, 8.2, 0.15)
    disk('#5d883e', a, 0.49, 13.49, 7.56, 0.21)
    for (let j = 0; j < 15; j++) {
      const t = (j * 2 * pi) / 15
      put(
        'ball',
        j % 2 ? '#f4b147' : '#da4e55',
        a + 2.96 * Math.cos(t),
        0.71,
        13.49 + 2.96 * Math.sin(t),
        1.26,
        0.62,
        1.36,
      )
    }
    palm(a, 13.49, 4.46)
    fence(x + s * 11.8, 29.8, 17.2)
    fence(s * 7.28, 29.8, 7.21)
    for (const d of [7, 19]) {
      box(wood, a, 0.82, d, 3, 0.13, 0.68)
      for (const j of sides) box(iron, a + 1.16 * j, 0.56, d, 0.13, 0.54, 0.58)
      box(wood, a, 1.14, d - 0.32, 3, 0.54, 0.12)
    }
  }
  for (const z of [2, 16, 23]) plant(-8, z, 5.19)
  for (const z of [3, 11, 22]) plant(14.5, z, 5.8)
  for (let j = 0; j < 3; j++) car(7.35, 14.7 + j * 4.11, 1.24)
  for (const [a, d] of [
    [-2, 4],
    [0, 8],
    [1, 7],
    [5, 9],
    [32, 3],
    [34, 12],
    [36, 11],
    [38, 24],
  ])
    person(a, d)
}

export function council(b: Batch) {
  const {
    box,
    put,
    disk,
    fill,
    plant,
    panel,
    car,
    person,
    palm,
    arcade,
    parapet,
    flag,
    fence,
    cupola,
    rail,
  } = heritage(b, -0.735)
  const pink = '#d28a71',
    red = '#ad553e'
  // Perimeter offices, central assembly hall and two enclosed courts within
  // the 77 x 32 metre roof outline. The front step stops at the mapped drive.
  box('#cbb9a5', 0, 0.3, -10.43, 77.6, 0.59, 32.6)
  box(rose, 0, 3.85, -21.93, 76.51, 7.21, 9.7)
  parapet(0, 7.47, -21.93, 76.51, 9.7, pink)
  box(pink, 0, 5.78, -11.21, 17.84, 11.36, 28.1)
  parapet(0, 11.46, -11.21, 17.84, 28.1, rose)
  box(rose, 0, 12.22, -12.67, 11.03, 1.42, 20.36)
  box(cream, 0, 13.12, -12.67, 11.72, 0.38, 20.89)
  for (const s of sides) {
    const a = s * 22.7
    box(pink, a, 3.86, -1.8, 27.83, 7.14, 8.49)
    box(rose, s * 32.36, 3.88, -11.62, 8.7, 7.18, 10.98)
    parapet(s * 32.36, 7.46, -11.62, 11.93, 10.98, pink)
    box('#c3b395', s * 17.9, 0.63, -11.37, 17.92, 0.1, 9.9)
    box('#83a666', s * 17.9, 0.76, -11.37, 12.22, 0.17, 6.26)
    for (const t of sides) plant(17.9 * s + t * 3.41, -11, 4.74)
    // Repeated Tudor bays on the outer verandas and a row of small round
    // clerestory openings over the central hall.
    arcade(s * 24, 5.08, 0.56, 7, 4.01, 6.87, pink, cream)
    arcade(s * 38.03, -10.61, 0.56, 8, 3.92, 6.87, pink, cream, (s * pi) / 2)
    parapet(a, 7.47, -0.32, 31.19, 11.22, pink)
    for (let i = 0; i < 7; i++) {
      const x = s * (11.97 + 4.01 * i),
        z = 3.12 - 3.92 * i
      box(wood, x, 2.56, 2.48, 2.11, 3.95, 0.19)
      box(glass, x, 3.05, 2.57, 1.79, 2.52, 0.16)
      box(cream, x, 3.05, 2.67, 0.11, 2.52, 0.09)
      box(red, x, 7.97, 5.2, 2.12, 0.46, 0.23)
      for (let j = -1; j <= 1; j++) box(cream, x + j * 0.54, 7.98, 5.34, 0.12, 0.51, 0.1)
      box(glass, 36.73 * s, 3.13, z, 0.18, 3, 1.74)
      box(cream, 36.81 * s, 3.13, z, 0.11, 3, 0.12)
      box(cream, 36.9 * s, 4.74, z, 0.56, 0.24, 2.06)
      box(glass, 8.96 * s, 9.53, z - 3, 0.12, 1.89, 1.33)
      put('drum', glass, 8.96 * s, 10.45, z - 3, 1.33, 0.13, 1.33, pi / 2, pi / 2)
      box(cream, 9.12 * s, 8.5, z - 3, 0.48, 0.18, 1.79)
    }
    for (const x of [12, 24, 37.43]) {
      box(rose, s * x, 8.51, 5.02, 1.09, 0.62, 1.17)
      cupola(s * x, 8.82, 5.02, 1.27, pink)
    }
    // Paired minarets flanking the balcony.
    const u = 7.99 * s
    box(red, u, 6.38, 3.64, 4.03, 12.23, 4.5)
    for (const j of sides) {
      box(pink, u + 1.81 * j, 6.51, 5.95, 0.51, 12.01, 0.42)
      box(cream, u + 1.81 * j, 6.51, 6.12, 0.17, 12.02, 0.17)
    }
    for (const y of [1.12, 6.14, 11.76, 12.43]) box(cream, u, y, 3.64, 4.43, 0.28, 4.8)
    for (const y of [3.47, 8.99]) {
      box('#734435', u, y, 5.94, 2.29, 3.31, 0.19)
      for (let j = -2; j <= 2; j++) box(pink, u + j * 0.42, y, 6.08, 0.166, 3.39, 0.1)
      for (let j = -3; j <= 3; j++) box(pink, u, y + j * 0.47, 6.08, 2.21, 0.17, 0.1)
    }
    put('drum', rose, u, 14.47, 3.64, 4.03, 4.08, 4.03)
    for (let j = 0; j < 8; j++) {
      const t = (j * pi) / 4
      const x = u + Math.sin(t) * 1.98,
        z = 3.64 + Math.cos(t) * 1.98
      box(iron, x, 14.33, z, 1, 2.89, 0.19, t)
      put(
        'drum',
        cream,
        u + Math.sin(t + 0.39) * 2.08,
        14.33,
        3.64 + Math.cos(t + 0.39) * 2.08,
        0.35,
        3.71,
        0.35,
      )
    }
    put('drum', cream, u, 16.19, 3.64, 4.85, 0.51, 4.85)
    cupola(u, 16.44, 3.64, 4.36, red)
  }
  // Entrance porch and open upper balcony.
  box(wood, 0, 3.25, 2.81, 5.11, 5.39, 0.18)
  box(glass, 0, 8.09, 2.81, 9.75, 3.42, 0.15)
  arcade(0, 5.64, 0.57, 3, 3.98, 5.49, rose, cream)
  box(cream, 0, 6.08, 4.41, 12.55, 0.28, 4.35)
  arcade(0, 5.86, 6.18, 3, 3.98, 5.24, pink, cream, 0, true)
  rail(0, 6.18, 6.29, 11.75, cream)
  box(rose, 0, 12.49, 4.7, 12.26, 2.16, 3.94)
  box(cream, 0, 13.71, 4.7, 12.76, 0.32, 4.38)
  panel('ضلع کونسل فیصل آباد', 0, 12.56, 6.68, 11.26, 1.92, red, cream)
  flag(0, 13.85, 4.82)
  for (let j = 0; j < 3; j++)
    box('#d5bea3', 0, 0.22 + j * 0.14, 7.63 - 0.49 * j, 13.91 - 0.74 * j, 0.25, 1.39)
  for (let j = -8; j <= 8; j++) {
    box(wood, j * 4.4, 3.44, -26.84, 2.47, 3.89, 0.23)
    box(glass, j * 4.4, 3.58, -26.98, 2.22, 2.81, 0.16)
    box(cream, j * 4.4, 3.58, -27.13, 0.15, 2.81, 0.16)
    box(cream, j * 4.4, 5.51, -27.15, 2.92, 0.26, 1.21)
  }
  // The garden sits within the mapped turning loop. Its curved end and
  // off-centre alignment leave the original carriageway unobstructed.
  fill(
    [
      [-15, 18],
      [9.91, 18],
      [10.14, 36],
      [6.36, 39.67],
      [-0.16, 42.2],
      [-11.4, 38.86],
      [-14, 36],
    ],
    '#87aa5c',
    0.18,
  )
  for (const s of sides) {
    const x = s * 34 - 2
    box('#8eae65', x, 0.13, 37, 25, 0.13, 37)
    box('#cfb89b', x, 0.23, 37, 2.44, 0.12, 36.9)
    box('#cfb89b', x, 0.23, 37, 25.04, 0.11, 2.54)
    for (const v of sides) {
      for (const j of [21, 31, 43, 52]) {
        const a = x + v * 8.96
        if (v === -s) palm(a, j, 7.81)
        else plant(a, j, 6.56 + (j % 3))
      }
      box('#507038', x + v * 11.91, 0.56, 37, 0.91, 0.86, 36.22)
    }
    fence(x, 55.21, 41.9)
    palm(-2 + 9.51 * s, 21, 6.89)
    palm(-2 + 8.94 * s, 35, 6.16)
    for (let i = 0; i < 3; i++) car(s * (22.69 + i * 5.58), 7.66, 1.51)
    for (const z of [22, 37, 47]) person(x, z)
  }
  disk(cream, -2, 0.27, 29.13, 13.68, 0.25)
  disk('#3a827e', -2, 0.47, 29.13, 10.41, 0.44)
  disk('#81c7ce', -2, 0.71, 29.13, 9.64, 0.14)
  put('drum', cream, -2, 1.46, 29.13, 0.71, 1.62, 0.71)
  disk(cream, -2, 2.28, 29.13, 3.33, 0.22)
  disk('#86d4d7', -2, 2.43, 29.13, 3.01, 0.09)
  put('cone', '#b7e5e8', -2, 3.08, 29.13, 0.48, 1.42, 0.48)
  for (let j = 0; j < 12; j++) {
    const a = (j * pi) / 6
    put('drum', '#b7e5e8', -2 + 1.39 * Math.sin(a), 1.55, 29.13 + 1.39 * Math.cos(a), 0.077, 1.76, 0.077)
  }
  for (const [x, z] of [
    [-3, 9],
    [3, 9],
    [5, 10],
    [-15, 8],
    [12, 15],
  ])
    person(x, z)
}
