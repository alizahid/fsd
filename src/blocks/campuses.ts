// Separate campus surveys in metres. The local +z axis is the public face.
// Building keys, confidence and photographic comparisons in docs/campuses.md.
import { type Batch, random, tree } from '../geometry'
import { sign } from '../signs'

const pi = Math.PI,
  ivory = '#fff2d9',
  cool = '#e1e8e5',
  shadow = '#392f2e',
  glass = '#385260',
  steel = '#535a5d',
  brick = '#ab543b',
  darkBrick = '#80362e',
  buff = '#dcc5a2',
  path = '#cbb99f',
  turf = '#94ac57',
  hedge = '#638737',
  yellow = '#e4ab35'
type Vec = [number, number, number]
function site(b: Batch, angle: number, originX: number, originZ: number) {
  const c = Math.cos(angle),
    s = Math.sin(angle),
    r = random(73589)
  const pt = (x: number, y: number, z: number): Vec => [
    (x - originX) * c + (z - originZ) * s,
    y,
    (z - originZ) * c - (x - originX) * s,
  ]
  const shape = (
    kind: Parameters<Batch['add']>[0],
    color: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    a = 0,
    pitch = 0,
    roll = 0,
  ) => b.add(kind, color, ...pt(x, y, z), w, h, d, angle + a, pitch, roll)
  const box = (color: string, x: number, y: number, z: number, w: number, h: number, d: number, a = 0) =>
    shape('box', color, x, y, z, w, h, d, a)
  const drum = (color: string, x: number, y: number, z: number, w: number, h: number, d = w) =>
    shape('drum', color, x, y, z, w, h, d)
  const label = (
    text: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    bg: string,
    fg = ivory,
    a = 0,
  ) => sign(b, text, ...pt(x, y, z), w, h, angle + a, bg, fg)
  function beam(col: string, [x, y, z]: Vec, [u, v, w]: Vec, t: number, d = t) {
    shape(
      'box',
      col,
      (x + u) / 2,
      (y + v) / 2,
      (z + w) / 2,
      t,
      d,
      Math.hypot(u - x, v - y, w - z) + 0.04,
      Math.atan2(u - x, w - z),
      -Math.atan2(v - y, Math.hypot(u - x, w - z)),
    )
  }
  function plant(x: number, z: number, h = 5.3 + r() * 3.1) {
    const [a, , v] = pt(x, 0, z)
    tree(b, a, v, h, r, true)
  }
  function palm(x: number, z: number, h: number) {
    drum('#865636', x, h * 0.49, z, 0.36, h)
    for (let k = 0; k < 7; k++) {
      const a = (k * pi * 2) / 7,
        dx = Math.cos(a),
        dz = Math.sin(a)
      beam(
        k % 2 ? '#48804a' : '#6b9849',
        [x, h - 0.28, z],
        [x + 1.6 * dx, h + 0.54, z + 1.6 * dz],
        0.66,
        0.28,
      )
      beam(
        k % 2 ? '#41703b' : '#5d8742',
        [x + 1.6 * dx, h + 0.54, z + 1.6 * dz],
        [x + 3.18 * dx, h - 0.53, z + 3.18 * dz],
        0.61,
        0.2,
      )
    }
    shape('bush', hedge, x, h, z, 1.29, 1.43, 1.31)
  }
  function pot(x: number, z: number, high = 1) {
    drum('#b05f42', x, 0.42, z, 0.66, 0.55)
    drum('#d3915f', x, 0.69, z, 0.78, 0.14)
    shape('bush', r() > 0.45 ? '#6e913c' : '#597739', x, 0.67 + high * 0.45, z, 0.96, high, 0.96)
  }
  function flag(x: number, y: number, z: number, color = '#196144') {
    drum(steel, x, y + 3.17, z, 0.095, 6.36)
    box(ivory, x + 0.24, y + 5.25, z, 0.49, 1.72, 0.08)
    box(color, x + 1.55, y + 5.25, z - 0.15, 2.19, 1.72, 0.09, 0.14)
    if (color === '#196144') {
      shape('disk', ivory, x + 1.52, y + 5.23, z - 0.07, 0.94, 0.05, 0.94, 0.14, pi / 2)
      shape('disk', color, x + 1.65, y + 5.33, z - 0.052, 0.85, 0.05, 0.85, 0.14, pi / 2)
      shape('box', ivory, x + 1.83, y + 5.45, z - 0.04, 0.16, 0.16, 0.07, 0.14, 0, 0.74)
    }
  }
  function shelter(
    x: number,
    z: number,
    w: number,
    d: number,
    h: number,
    wallColor: string,
    trim: string = ivory,
    roof = '#b2927e',
  ) {
    box(wallColor, x, h / 2, z, w, h, d)
    box(trim, x, h - 0.06, z, w + 0.51, 0.38, d + 0.51)
    box(roof, x, h + 0.14, z, w, 0.1, d)
    for (const a of [-1, 1]) {
      box(wallColor, x + (a * (w - 0.26)) / 2, h + 0.39, z, 0.28, 0.57, d)
      box(wallColor, x, h + 0.39, z + (a * (d - 0.26)) / 2, w, 0.57, 0.28)
    }
  }
  function windows(
    x: number,
    z: number,
    w: number,
    count: number,
    y: number,
    h: number,
    rot = 0,
    trim = ivory,
  ) {
    const unit = w / count,
      ww = Math.min(2.19, unit * 0.51),
      cs = Math.cos(rot),
      sn = Math.sin(rot)
    for (let i = 0; i < count; i++) {
      const u = (i + 0.5) * unit - w / 2
      const pane = (color: string, v: number, k: number, a: number, d: number, l: number) =>
        box(color, x + u * cs + sn * v, k, z - u * sn + cs * v, a, d, l, rot)
      pane(trim, 0.026, y, ww + 0.32, h + 0.3, 0.14)
      pane(glass, 0.11, y, ww, h, 0.07)
      pane('#91a5a2', 0.15, y + h * 0.25, ww - 0.13, h * 0.36, 0.06)
      pane(trim, 0.18, y, 0.082, h, 0.05)
    }
  }
  function block(
    x: number,
    z: number,
    w: number,
    d: number,
    levels: number,
    color: string,
    trim = ivory,
    story = 3.86,
  ) {
    const h = story * levels + 0.36
    shelter(x, z, w, d, h, color, trim)
    for (let i = 0; i < levels; i++) {
      const y = 2.33 + i * story
      windows(x, z + d / 2, w - 0.8, Math.floor(w / 4.25), y, story * 0.58, 0, trim)
      windows(x, z - d / 2, w - 0.8, Math.floor(w / 4.25), y, story * 0.58, pi, trim)
      for (const k of [-1, 1])
        windows(x + (k * w) / 2, z, d - 0.99, Math.floor(d / 4.24), y, story * 0.55, (k * pi) / 2, trim)
    }
    box(trim, x, h + 0.81, z - d * 0.26, 4.2, 1.35, 4.45)
    box('#b9b2a2', x, h + 1.5, z - d * 0.26, 4.6, 0.2, 4.9)
  }
  return { shape, box, drum, beam, plant, palm, pot, flag, shelter, windows, block, label }
}

export function gcuf(b: Batch) {
  const { shape, box, drum, beam, shelter, block, plant, windows, pot, flag } = site(b, 0.836, 1, 8)
  const red = '#a44732',
    clay = '#c86546',
    trim = '#f7e0b1'
  // The old college's centre range is inset behind two deep wings.
  box(path, 1, 0.092, 0, 86, 0.14, 57)
  shelter(1, -2.5, 37, 9, 7.33, red, darkBrick)
  for (const k of [-1, 1]) {
    const x = 1 + k * 31
    shelter(x, -1, 20, 48, 6.85, brick, darkBrick)
    shelter(x, -1, 13, 31, 7.42, clay, darkBrick)
    windows(x, -25, 17, 4, 3, 3.44, pi, trim)
    windows(x + k * 10, -1, 45, 9, 3, 3.6, (k * pi) / 2, trim)
    box(darkBrick, x, 0.52, -1, 20.5, 0.97, 48.4)
    for (let j = 0; j < 6; j++) box('#c3b6a2', x - 4.2 + 1.7 * j, 7.85, -4, 1.12, 0.14, 14)
  }
  windows(1, -7, 34, 9, 3.1, 3.47, pi, trim)
  function arcade(x: number, z: number, width: number, n: number, a: number) {
    const c = Math.cos(a),
      s = Math.sin(a),
      bay = width / n
    const pos = (u: number, y: number, v: number): Vec => [x + u * c + v * s, y, z - u * s + v * c]
    const bar = (col: string, u: number, y: number, v: number, w: number, h: number, d: number) =>
      box(col, ...pos(u, y, v), w, h, d, a)
    bar(red, 0, 5.42, 0, width, 1.76, 1)
    bar('#bf8460', 0, 0.24, -1.38, width, 0.3, 3.4)
    bar(clay, 0, 6.35, 0, width + 0.35, 0.25, 1.39)
    bar(darkBrick, 0, 6.08, 0, width, 0.18, 1.31)
    bar(red, 0, 6.93, 0, width, 1, 0.51)
    bar(clay, 0, 7.48, 0, width + 0.28, 0.2, 0.93)
    for (let i = 0; i <= n; i++) {
      const u = i * bay - width / 2
      bar(ivory, u, 1.73, 0, 0.81, 3.28, 0.93)
      bar(trim, u, 0.63, 0, 1, 0.87, 1.1)
      bar(red, u, 4.18, 0, 0.86, 1.75, 1.01)
      bar(clay, u, 3.4, 0, 1.15, 0.22, 1.19)
      bar(darkBrick, u, 6.9, 0.22, 0.2, 1, 0.43)
      if (i === n) continue
      const m = u + bay / 2
      bar(shadow, m, 2.26, -2.16, bay * 0.66, 3.9, 0.22)
      bar('#66412f', m, 1.78, -2.01, bay * 0.45, 3, 0.13)
      bar(darkBrick, m, 6.91, 0.28, bay * 0.74, 0.48, 0.18)
      for (const k of [-1, 1]) {
        const l = m + k * (bay / 2 - 0.35)
        beam(red, pos(l, 3.49, 0), pos(m + k * bay * 0.26, 4.43, 0), 0.83, 0.84)
        beam(red, pos(m + k * bay * 0.26, 4.43, 0), pos(m, 5.23, 0), 0.87, 0.88)
        beam(clay, pos(l, 3.57, 0.51), pos(m + k * bay * 0.26, 4.57, 0.51), 0.18, 0.18)
        beam(clay, pos(m + k * bay * 0.26, 4.57, 0.51), pos(m, 5.37, 0.51), 0.18, 0.18)
        bar(clay, m + k * 0.47, 5.99, 0.61, 0.23, 0.24, 0.31)
      }
    }
  }
  arcade(1, 4.38, 37.5, 11, 0)
  for (const k of [-1, 1]) {
    arcade(1 + k * 18.83, 14.96, 21.3, 6, (-k * pi) / 2)
    arcade(1 + k * 30.9, 25.59, 23.84, 7, 0)
  }
  // Raised clerestory, recessed vents and a small clock above the name niche.
  box(red, 1, 8.03, 1, 23.88, 3.4, 7.5)
  for (let i = -3; i <= 3; i++) {
    const x = 1 + i * 3.26
    if (i) {
      box(darkBrick, x, 7.79, 4.85, 2.57, 1.53, 0.18)
      box(buff, x, 7.73, 4.97, 2.05, 1.1, 0.11)
      for (let j = 0; j < 4; j++) box('#a77c5d', x, 7.36 + j * 0.2, 5.04, 1.91, 0.051, 0.075)
    }
    box(clay, x + 1.58, 8.15, 4.94, 0.37, 3.15, 0.62)
    for (let j = 0; j < 5; j++) box(clay, x - 1 + j * 0.49, 9.12, 4.84, 0.28, 0.33, 0.34)
  }
  box(darkBrick, 1, 9.79, 1, 24.9, 0.23, 8)
  box(clay, 1, 10.04, 1, 25.1, 0.27, 8.17)
  box(red, 1, 10.45, 3.81, 3.24, 3.49, 2.52)
  for (const y of [11.97, 12.47]) box(clay, 1, y, 3.81, 3.88, 0.23, 2.91)
  shape('disk', darkBrick, 1, 10.73, 5.12, 1.52, 0.23, 1.52, 0, pi / 2)
  shape('disk', ivory, 1, 10.73, 5.27, 1.18, 0.12, 1.18, 0, pi / 2)
  beam(shadow, [1, 10.73, 5.36], [0.68, 10.96, 5.36], 0.07)
  beam(shadow, [1, 10.73, 5.36], [1.23, 11.12, 5.36], 0.064)
  for (const k of [-1, 1]) {
    drum(red, 1 + k * 2.42, 10.58, 3.82, 0.72, 1.3)
    shape('bush', clay, 1 + k * 2.42, 11.21, 3.82, 1.11, 0.83, 1.11)
    shape('cone', darkBrick, 1 + k * 2.42, 11.81, 3.82, 0.46, 0.71, 0.46)
  }
  flag(1, 12.59, 3.8)
  // Central court and garden facing Kotwali Road.
  for (const k of [-1, 1]) {
    box(turf, 2 + k * 31, 0.061, 61, 52, 0.082, 60)
    box(hedge, 2 + k * 5.97, 0.52, 62, 1.1, 0.99, 58)
    box(path, 2 + k * 30, 0.13, 60, 45, 0.08, 2.09)
    for (let j = 0; j < 6; j++) {
      plant(2 + k * (48 + (j % 2) * 3), 35 + 10 * j)
      plant(2 + k * (9.5 + j * 7), 88)
      pot(1 + k * (3.78 + j * 2.19), 23, 1.56)
    }
    for (let j = 0; j < 14; j++) {
      box(j % 2 ? yellow : steel, 2 + k * 3.54, 0.2, 31 + j * 4.58, 0.31, 0.26, 4.58)
      pot(2 + k * 4.48, 31 + j * 4.58)
    }
    for (let j = 0; j < 4; j++) plant(1 + k * 11, 9 + j * 3.65, 3.7)
    box(red, 2 + k * 29, 1.15, 92, 50, 2.29, 0.61)
    box(trim, 2 + k * 29, 2.34, 92, 50, 0.22, 0.69)
    for (let j = 0; j < 7; j++) box(clay, 2 + k * (4 + j * 8), 1.4, 92, 0.97, 2.8, 0.92)
  }
  drum(ivory, 1, 0.46, 15.8, 7.33, 0.64)
  drum('#7fb9ad', 1, 0.84, 15.8, 6.53, 0.19)
  drum(trim, 1, 1.54, 15.8, 0.62, 1.45)
  drum(ivory, 1, 2.04, 15.8, 3.1, 0.45)
  drum('#80b8ba', 1, 2.32, 15.8, 2.51, 0.18)
  block(5, -87, 67, 20, 3, brick, buff)
  block(88, -42, 20, 40, 3, clay, buff)
  block(87, 32, 17, 92, 2, brick, buff)
  for (let i = 0; i < 10; i++) plant(69, -53 + 14 * i)
}

export function ntu(b: Batch) {
  const { box, shape, beam, drum, label, plant, windows, shelter, pot, flag } = site(b, 0.22, 4, 8)
  const clay = '#b6543d',
    wine = '#762f2c',
    blue = '#244581',
    cream = '#f6edda'
  // The long public elevation has a folded portico on one side and a lattice wall on the other.
  box(path, 6, 0.078, -31, 223, 0.098, 69)
  shelter(-42, -42, 117, 41, 7.52, brick, cool, '#a2a9a5')
  for (const k of [-1, 1]) {
    windows(-42 + 58.5 * k, -42, 37, 9, 5.19, 2.34, (k * pi) / 2, cool)
    for (let i = 0; i < 7; i++) box(clay, -42 + 58.65 * k, 3.66, -61 + i * 6.3, 0.47, 7.3, 0.67)
  }
  windows(-42, -62.5, 113, 26, 5.23, 2.31, pi, cool)
  for (let j = 0; j < 5; j++) {
    const x = -85 + j * 22
    box(wine, x, 1.83, -62.66, 4.09, 3.67, 0.29)
    box(cool, x, 3.76, -63.28, 4.43, 0.16, 1.75)
    for (let i = 0; i < 5; i++) box('#8a6151', x, 0.51 + i * 0.67, -62.85, 3.86, 0.14, 0.18)
  }
  for (let j = 0; j < 6; j++) {
    const z = -59.42 + 6.54 * j
    for (const k of [-1, 1])
      shape('box', k === 1 ? '#cbd3d4' : '#a4afb1', -42, 8.42, z + 1.6 * k, 117, 0.23, 3.57, 0, k * 0.41)
    box(cool, -42, 9.18, z, 117, 0.17, 0.61)
    box('#829a9d', -42, 8.18, z + 2.97, 117, 0.66, 0.19)
  }
  shelter(100, -12.4, 39, 20.37, 8.16, clay, cool)
  shelter(76, -57.9, 84, 10.2, 7.41, brick, cool)
  for (const y of [2.18, 5.8]) {
    windows(108, -2.21, 20, 5, y, 2.4)
    windows(100, -22.59, 37, 9, y, 2.4, pi)
    windows(119.5, -12.4, 18, 4, y, 2.4, pi / 2)
    windows(76, -63, 81, 17, y, 2.4, pi)
  }
  windows(76, -52.8, 80, 17, 2.16, 2.5)
  windows(76, -52.8, 80, 17, 5.81, 2.51)
  shelter(51, -33, 31, 13, 6.02, '#a27964', cool)
  windows(51, -26.5, 28, 6, 3.24, 3.51)
  shelter(-81.5, -7.08, 39, 10.88, 7.54, clay, cream)
  windows(-81.5, -1.64, 36, 9, 2.44, 2.77)
  windows(-81.5, -1.64, 36, 9, 5.93, 2.39)
  shelter(-17, -11, 64, 20.8, 9.64, clay, cream)
  shelter(48, -7.6, 66, 11.76, 9.64, clay, cream)
  shelter(89, -7.6, 16.4, 11.76, 9.64, clay, cream)
  for (const y of [2.21, 6.89]) windows(48, -13.48, 63, 15, y, 2.48, pi)
  windows(-49, -11, 18, 4, 2.44, 2.62, -pi / 2)
  windows(-49, -11, 18, 4, 6.59, 2.28, -pi / 2)
  for (let j = 0; j < 76; j++) box(cream, -48 + j * 1.92, 9.34, j < 33 ? -0.34 : -1.48, 0.17, 0.54, 0.72)
  for (let j = 0; j < 7; j++) {
    const x = -44 + j * 5.37
    box(cream, x, 4.83, -0.46, 3.44, 7.79, 0.39)
    for (const h of [2.25, 7.31]) {
      box(glass, x, h, -0.24, 1.69, 2.19, 0.16)
      box(cream, x, h, -0.14, 0.17, 2.24, 0.1)
      box(cream, x, h + 0.38, -0.13, 1.74, 0.11, 0.1)
    }
    for (let i = 0; i < 7; i++) box('#906e60', x - 1.26 + 0.42 * i, 4.77, -0.23, 0.18, 2.29, 0.14)
    for (let i = 0; i < 4; i++) box(cream, x, 3.81 + i * 0.62, -0.096, 3.21, 0.14, 0.13)
  }
  for (let j = 0; j < 15; j++) {
    const x = 17.85 + j * 5.24
    box(cream, x, 6.75, -1.59, 2.82, 2.88, 0.27)
    box(glass, x, 6.73, -1.4, 1.66, 2.21, 0.14)
    for (let i = 0; i < 4; i++) box(cream, x - 0.54 + 0.36 * i, 6.75, -1.31, 0.1, 2.15, 0.06)
    box(cream, x, 6.75, -1.25, 1.58, 0.14, 0.08)
    for (let i = 0; i < 4; i++)
      for (const k of [-1, 1]) box(clay, x + k * 1.14, 5.95 + i * 0.53, -1.39, 0.22, 0.23, 0.15)
    box(shadow, x, 1.94, -1.55, 4.9, 3.55, 0.22)
    box(cream, x - 2.62, 1.87, 0.42, 0.46, 3.85, 0.62)
    for (const k of [-1, 1]) {
      shape('box', cream, x + k * 1.31, 4.27, -0.48, 2.91, 0.24, 2.49, 0, 0, -k * 0.46)
      beam(ivory, [x + k * 2.62, 3.61, 0.81], [x, 4.95, 0.81], 0.29, 0.25)
    }
  }
  box(cream, 93.85, 1.87, 0.42, 0.46, 3.85, 0.62)
  // Recessed entrance with the shallow V-shaped canopy and three post clusters.
  box(glass, 3.6, 6.66, -0.41, 17.5, 2.76, 0.36)
  for (let j = 0; j < 6; j++) box(cream, -5.1 + 3.5 * j, 6.66, -0.18, 0.29, 2.76, 0.28)
  box(shadow, 3.6, 2.01, -0.3, 17.3, 4.01, 0.64)
  for (let k = -1; k < 2; k++) {
    box(glass, 3.6 + k * 3.4, 1.84, 0.05, 3.31, 3.63, 0.24)
    box(cream, 3.6 + k * 3.4, 1.84, 0.24, 0.12, 3.51, 0.14)
  }
  for (const k of [-1, 1]) {
    const x = 3.6 + k * 5.19
    box(cream, x, 4.11, 1.9, 11.32, 0.34, 5.7, k * 0.237)
    box(cream, x, 4.12, 4.64, 11.07, 0.54, 0.37, k * 0.237)
    for (let i = 0; i < 3; i++) drum(k > 0 ? wine : cream, x + (i - 1) * 0.46, 2.1, 3.52, 0.41, 4)
  }
  box(cream, 3.6, 4.09, 4.39, 4, 0.38, 2.57)
  for (let i = 0; i < 3; i++) box(cream, 3.6, 0.19 + i * 0.11, 5.46 - i * 0.33, 9, 0.24 + i * 0.11, 0.7)
  box(cream, 3.6, 11.7, -0.78, 22.8, 3.66, 0.46)
  label('NATIONAL TEXTILE UNIVERSITY', 5, 12.14, -0.49, 19.48, 1.94, cream, wine)
  label('Faisalabad', 11, 10.65, -0.48, 6.84, 0.77, cream, blue)
  label('NTU', -6.21, 11.72, -0.48, 3.22, 3.54, blue)
  for (let j = 0; j < 7; j++) pot(13.1 + j * 1.05, 3.56, 1.54)
  for (let j = 0; j < 8; j++) pot(-11.2 + j * 0.95, 3.56, 1.14)
  // Arrival loop, its split curbs and the flags on the planted end.
  box(turf, 2, 0.113, 45, 17, 0.124, 49)
  for (const end of [-1, 1]) {
    const z = 45 + 24 * end
    shape('disk', turf, 2, 0.111, z, 17, 0.118, 17)
    for (let j = 0; j < 26; j++) {
      const a = (pi * j) / 26
      box(
        j % 2 ? steel : yellow,
        2 + Math.cos(a) * 8.51,
        0.25,
        z + end * Math.sin(a) * 8.51,
        1.14,
        0.32,
        0.26,
        -end * (a + pi / 2),
      )
    }
    for (let j = 0; j < 19; j++)
      box(j % 2 ? steel : yellow, 2 + end * 8.52, 0.25, 21 + j * 2.53, 0.25, 0.32, 2.54)
    for (let j = 0; j < 7; j++)
      shape('bush', j % 2 ? hedge : '#96ad3a', 2 + end * 5.64, 0.83, 22 + 7 * j, 2.8, 1.61, 2.72)
  }
  for (let k = -1; k < 2; k++) flag(2 + k * 3.02, 0, 18, k < 0 ? blue : k === 0 ? '#196144' : '#9f2f36')
  for (let j = 0; j < 6; j++) plant(2, 30 + 7.3 * j, 4.6)
  box(turf, 70, 0.068, 53, 94, 0.093, 70)
  box(turf, -43, 0.068, 67, 52, 0.093, 43)
  for (let j = 0; j < 11; j++) plant(25 + j * 8.68, 86, 6.7)
  for (let j = 0; j < 8; j++) plant(-69 + j * 7.12, 86, 6.71)
  for (let j = 0; j < 14; j++) pot(30 + j * 6.51, 18, 1.34)
}

export function fmu(b: Batch) {
  const { box, shape, drum, plant, block, palm, windows, shelter, pot, flag, label } = site(
    b,
    -0.713,
    76,
    14,
  )
  const salmon = '#bf7358',
    marble = '#e3d5b8',
    purple = '#522650'
  box(turf, 0, 0.059, 31, 164, 0.076, 70)
  box(turf, -7, 0.06, -49, 153, 0.073, 43)
  for (const [x, z, w, d] of [
    [-67, 30, 20, 51],
    [-23, 23, 20, 50],
    [28, 18, 24, 40],
    [-65, -46, 19, 32],
    [-21, -42, 20, 26],
    [31, -60, 19, 61],
    [72, -43, 23, 18],
    [77, -59, 12, 16],
  ]) {
    block(x, z, w, d, 2, salmon, marble, 4.04)
  }
  // Covered spine between the parallel teaching ranges.
  for (let i = 0; i < 36; i++) {
    const x = -62 + 3.63 * i
    box(i % 2 ? '#e8e1d0' : '#ada499', x, 4, -14, 3.63, 0.25, 10.68)
    for (const k of [-1, 1]) box(ivory, x, 2, -14 + k * 4.71, 0.27, 4, 0.28)
  }
  box(path, 4, 0.114, -14, 133, 0.071, 10)
  shelter(-71, -15, 19, 20, 6.1, salmon)
  for (const x of [-46, 2, 52]) {
    box(path, x, 0.121, 26, 2.23, 0.08, 76)
    for (let j = 0; j < 7; j++) {
      plant(x + 6.8, 6 + j * 8)
      if (j % 2 === 0) plant(x - 5.8, 9 + j * 8)
    }
  }
  box(path, 21, 0.127, 53, 31, 0.071, 26)
  // South classroom at the end of the middle range.
  shelter(22, 53, 21, 19, 8.27, salmon, marble)
  windows(22, 62.5, 19, 5, 2.48, 2.73, 0, marble)
  windows(22, 62.5, 19, 5, 6.48, 2.74, 0, marble)
  for (let j = 0; j < 7; j++) plant(-81 + j * 11, 63)
  // Limestone entrance facing the small circular garden. Open drive on both sides.
  block(76, -2, 18, 39, 2, salmon, marble, 4.25)
  shelter(76, 23.12, 18.8, 12.25, 9.36, salmon, marble)
  box(marble, 76, 5.11, 29.79, 7.94, 10.22, 2.26)
  box(shadow, 76, 1.97, 30.96, 4.38, 3.84, 0.15)
  box(glass, 76, 6.1, 30.97, 4.21, 3.77, 0.17)
  for (const k of [-1, 1]) {
    const x = 76 + k * 6.42
    for (const y of [2.19, 6.76]) {
      box(marble, x, y, 29.33, 1.99, 3.71, 0.21)
      box(glass, x, y, 29.49, 1.62, 3.31, 0.16)
      box(ivory, x, y, 29.6, 0.089, 3.31, 0.08)
      box(cool, x, y + 0.68, 29.61, 1.66, 0.1, 0.1)
    }
    box(marble, x, 4.52, 29.51, 4.93, 0.33, 0.64)
    box(marble, 76 + k * 9.24, 4.79, 29.39, 0.39, 9.55, 0.54)
    box('#bec3b6', 76 + k * 2.67, 5.17, 31.02, 0.43, 10.34, 0.27)
    for (let j = 0; j < 5; j++) pot(x + (j - 2) * 0.99, 30.66, 1.43)
  }
  for (let j = -1; j <= 1; j++) {
    box(marble, 76 + 1.04 * j, 6.1, 31.1, 0.113, 3.81, 0.12)
    box(marble, 76 + 1.07 * j, 1.82, 31.1, 0.116, 3.49, 0.12)
  }
  box(marble, 76, 6.63, 31.2, 4.3, 0.16, 0.17)
  box(marble, 76, 8.12, 31.48, 4.77, 0.31, 1.38)
  label('F M U', 76, 9.26, 31.03, 4.85, 1.39, marble, shadow)
  label('ADMIN', 76, 4.03, 31.04, 2.15, 0.42, marble, shadow)
  for (let j = 0; j < 3; j++)
    box(marble, 76, 0.18 + j * 0.17, 32 - j * 0.32, 5.83, 0.33 + j * 0.15, 0.52)
  box('#a7a098', 75, 0.11, 48, 28, 0.09, 33)
  shape('disk', marble, 75, 0.19, 48, 12.04, 0.23, 12.04)
  shape('disk', turf, 75, 0.288, 48, 11.44, 0.18, 11.44)
  for (let j = 0; j < 32; j++) {
    const a = (2 * pi * j) / 32,
      x = 75 + 4.87 * Math.cos(a),
      z = 48 + 4.87 * Math.sin(a)
    shape('bush', hedge, x, 0.64, z, 1.21, 0.78, 1.17)
    shape('ball', j % 2 ? '#ffa048' : '#ef655e', x, 1.02, z, 0.56, 0.34, 0.61)
  }
  flag(75, 0.43, 48)
  for (const k of [-1, 1])
    for (let j = 0; j < 4; j++) palm(75 + k * 16.3, 33 + 9.75 * j, 6.59 + j * 0.37)
  // The auditorium is a separate hall near the main road.
  shelter(109, -28.7, 20.1, 40.52, 9.92, '#bc856e', buff)
  for (let j = 0; j < 7; j++) box(cool, 109, 10.54, -46.6 + 6.02 * j, 20, 0.23, 0.43)
  box('#d8a290', 109, 5.02, -7.89, 20.8, 10.02, 1.15)
  box('#734a3c', 109, 2.34, -7.19, 8.31, 4.47, 0.63)
  box(marble, 109, 6.01, -6.32, 10, 3.11, 2.62)
  box('#745347', 109, 5.96, -4.93, 6.89, 2.67, 0.16)
  for (let j = 0; j < 14; j++) box('#bb9873', 105.9 + j * 0.48, 5.9, -4.81, 0.09, 2.58, 0.145)
  label('AUDITORIUM', 109, 7.74, -4.85, 9.7, 0.98, '#9e7360')
  label('FAISALABAD MEDICAL UNIVERSITY', 109, 9.7, -7.16, 18.8, 0.96, '#976655')
  for (const x of [99, 102, 116, 119]) box('#ae7357', x, 5, -7.27, 0.42, 10, 0.69)
  box(path, 109, 0.116, 16, 5.57, 0.084, 45)
  for (const k of [-1, 1]) {
    for (let j = 0; j < 3; j++) palm(109 + k * 7.83, 1 + j * 12, 7.71)
    for (let j = 0; j < 6; j++) {
      drum(steel, 109 + k * 3.34, 1.25, 2 + j * 5.5, 0.11, 2.22)
      shape('bush', ivory, 109 + k * 3.34, 2.44, 2 + j * 5.5, 0.74, 0.74, 0.74)
    }
  }
  // Signature purple signage on the street entrance.
  for (const x of [61, 87]) {
    box(cool, x, 3.42, 67, 0.85, 6.83, 1.01)
    for (let j = 0; j < 11; j++) box(shadow, x + (x < 74 ? 1 : -1) * j * 0.32, 1.7, 67, 0.1, 3.41, 0.15)
  }
  box(cool, 74, 6.76, 67, 27.6, 2.68, 0.82)
  label('Faisalabad Medical University', 74, 7.09, 67.47, 27.54, 1.92, purple)
  label('PUNJAB MEDICAL COLLEGE   1973–2017', 74, 5.78, 67.48, 25.29, 0.69, cool, purple)
  for (const [x, w] of [
    [-15, 151],
    [106, 37],
  ]) {
    box(salmon, x, 0.98, 67, w, 1.91, 0.41)
    box(marble, x, 2, 67, w, 0.14, 0.57)
    for (let i = -w / 2; i < w / 2; i += 5.4) box(marble, x + i, 1.17, 67, 0.49, 2.32, 0.67)
  }
}

export function gcwuf(b: Batch) {
  const { box, shape, plant, block, windows, shelter, pot, label } = site(b, -0.736, -18, 123)
  const red = '#9e4936',
    tile = '#345783',
    rose = '#a46461',
    cream = '#ede1c8'
  // Madina Town courtyard and its two service streets.
  box(turf, -16, 0.06, 2, 69, 0.076, 73)
  shelter(-15, -24, 64, 20, 7.9, cream, buff)
  for (const y of [2.12, 6.08]) windows(-15, -34, 61, 14, y, 2.35, pi, buff)
  for (const k of [-1, 1]) {
    block(-15 + k * 26, 13, 11, 52, 2, '#c9af8d', cream)
    box(hedge, -15 + k * 17.26, 0.54, 8, 1.76, 1, 41.5)
    for (let j = 0; j < 5; j++) plant(-15 + k * 13, -9 + j * 8.77)
  }
  for (let i = 0; i < 11; i++) {
    const x = -38 + 4.57 * i
    for (const y of [2, 5.98]) {
      box('#635044', x, y, -13.88, 3.71, 2.67, 0.34)
      box(cream, x, y - 1.18, -13.48, 4.53, 0.71, 0.68)
      box(cream, x - 2.14, y, -13.54, 0.55, 3.92, 0.68)
    }
  }
  block(40, 127, 32, 50, 2, '#ba8264', cream)
  shelter(-19.5, 60, 62, 28.1, 8.2, red, cream)
  windows(-19.5, 45.95, 61, 14, 2.3, 2.75, pi, cream)
  windows(-19.5, 45.95, 61, 14, 6.35, 2.91, pi, cream)
  for (const k of [-1, 1])
    for (const y of [2.31, 6.55]) windows(-19.5 + k * 31, 60, 27, 6, y, 2.58, (k * pi) / 2, cream)
  // Red pilasters with white recessed bays and a deep arrival canopy.
  for (let i = 0; i < 13; i++) {
    const x = -47.4 + i * 4.64
    box(cream, x, 3.91, 74.16, 3.74, 7.21, 0.31)
    box(glass, x, 2.19, 74.37, 2.12, 2.46, 0.16)
    shape('disk', cream, x, 6.19, 74.49, 3.84, 0.19, 2.99, 0, pi / 2)
    shape('disk', glass, x, 6.19, 74.62, 2.76, 0.15, 2.21, 0, pi / 2)
    box(glass, x, 5.64, 74.65, 2.76, 1.15, 0.16)
    for (const y of [2.19, 6.03]) box(cream, x, y, 74.79, 0.08, 2.46, 0.09)
    box(cream, x, 6.24, 74.8, 2.81, 0.09, 0.09)
    box(cream, x, 4.76, 74.73, 3.76, 0.68, 0.46)
    box(red, x - 2.32, 4.1, 74.37, 0.89, 8.18, 0.68)
  }
  box(cream, -18, 5.26, 77, 16, 0.85, 5.89)
  for (const k of [-1, 1]) box(cream, -18 + 7.3 * k, 2.66, 79, 0.96, 5.32, 0.99)
  box(turf, 1, 0.058, 122, 31, 0.089, 57)
  box(turf, -37, 0.058, 136, 27, 0.089, 27)
  for (let j = 0; j < 9; j++) {
    const z = 96 + j * 6.35
    for (const k of [-1, 1]) {
      pot(-18 + 4.36 * k, z, 1.34)
      if (j > 4 || k > 0) plant(-18 + k * 12.81, z)
    }
  }
  // Entry gateway with tiled plaques, inset twin leaves, green mesh and relief brickwork.
  const x = -18,
    z = 155
  for (const k of [-1, 1]) {
    const u = x + k * 9
    box(red, u, 4.82, z, 1.35, 9.64, 2.04)
    box(red, x + k * 11.68, 1.71, z, 4.5, 3.32, 1.46)
    box(red, x + k * 5.36, 6.12, z, 7.52, 0.67, 1.6)
    box(red, x + k * 5.36, 8.52, z, 7.87, 0.67, 1.6)
    box(red, x + k * 8.87, 9.08, z, 3.31, 2.73, 1.76)
    box(tile, x + k * 8.87, 9.08, z + 1.06, 2.45, 2.12, 0.11)
    shape('disk', cream, x + k * 8.87, 9.08, z + 1.19, 1.61, 0.13, 1.61, 0, pi / 2)
    shape('disk', tile, x + k * 8.87, 9.08, z + 1.29, 1.14, 0.11, 1.14, 0, pi / 2)
    box(rose, x + k * 7.46, 2.47, z, 1.79, 4.85, 0.23)
    for (let j = 0; j < 8; j++)
      box('#76353b', x + k * (6.67 + j * 0.235), 2.55, z + 0.17, 0.067, 4.95, 0.07)
    box('#306c55', x + k * 5.54, 5.57, z, 6.6, 0.43, 0.44)
    for (let j = 0; j < 20; j++) box('#c07854', u, 1.15 + j * 0.34, z + 1.035, 1.29, 0.044, 0.081)
  }
  box(red, x, 4.38, z, 3.71, 8.76, 2.03)
  box(steel, x, 2.59, z + 1.09, 1.43, 1.75, 0.21)
  box(red, x, 7.42, z, 8.2, 3.19, 2.35)
  box(tile, x, 7.42, z + 1.22, 7.85, 2.95, 0.15)
  label('G.C. WOMEN UNIVERSITY', x, 7.73, z + 1.36, 7.31, 1.45, darkBrick)
  label('FAISALABAD', x, 6.62, z + 1.36, 7.31, 0.81, darkBrick)
  for (let i = 0; i < 7; i++) {
    const v = -116 + i * 14
    if (i === 1) continue // Preserve the service entrance on the west side.
    box(red, v, 1.61, 157, 14, 3.2, 0.57)
    box(cream, v, 3.27, 157, 14, 0.13, 0.7)
  }
}
