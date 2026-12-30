import { Batch, tree, random } from '../geometry'
import { sign } from '../signs'

const pi = Math.PI,
  tau = 2 * pi,
  alignment = 0.061
const { cos, sin } = Math
const brick = '#aa5038',
  red = '#bc6849',
  shade = '#733c32',
  trim = '#edc192',
  stone = '#f6e3bd',
  grey = '#6d665c',
  iron = '#302e32',
  brass = '#dda146',
  pane = '#454242',
  deep = '#2e493c'
type Point = [number, number, number]
type Kind = Parameters<Batch['add']>[0]
const pair = [-1, 1]

// Horizontal frame. Positive local z faces out into the street.
function face(b: Batch, a: number, ox = 0, oz = 0) {
  const c = cos(a),
    s = sin(a)
  const p = (x: number, y: number, z: number): Point => [ox + x * c + z * s, y, oz + z * c - x * s]
  const add = (
    kind: Kind,
    col: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    pitch = 0,
    roll = 0,
  ) => b.add(kind, col, ...p(x, y, z), w, h, d, a, pitch, roll)
  const box = (
    col: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    roll = 0,
  ) => add('box', col, x, y, z, w, h, d, 0, roll)
  const badge = (col: string, x: number, y: number, z: number, w: number, d: number) =>
    add('disk', col, x, y, z, w, d, w, pi / 2)
  const label = (
    text: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    bg: string,
    fg = stone,
  ) => sign(b, text, ...p(x, y, z), w, h, a, bg, fg)
  function bar(
    col: string,
    x: number,
    y: number,
    x1: number,
    y1: number,
    z: number,
    h: number,
    d: number,
  ) {
    box(
      col,
      (x + x1) / 2,
      (y + y1) / 2,
      z,
      Math.hypot(x - x1, y - y1) + 0.019,
      h,
      d,
      Math.atan2(y1 - y, x1 - x),
    )
  }
  // Each curved soffit, outer band and spandrel is an actual surface.
  // Passing a null fill keeps the arch open all the way through the wall.
  function arch(
    col: string,
    fill: string | null,
    x: number,
    y: number,
    z: number,
    w: number,
    side: number,
    rise: number,
    t: number,
    depth = 0.1,
    top?: number,
    scallop = 0,
  ) {
    const sy = y + side
    if (fill) box(fill, x, y + side / 2, z - 0.012, w, side, 0.035)
    for (const i of pair) box(col, x + (i * (w + t)) / 2, y + side / 2, z - depth / 2, t, side, depth)
    const count = scallop ? 48 : 20
    const point = (i: number, r: number, back = 0) => {
      const theta = (pi * i) / count
      const indent = r === 0 ? scallop * Math.abs(sin(theta * 10)) : 0
      return p(x + (w * 0.5 + r + indent) * cos(theta), sy + (rise + r + indent) * sin(theta), z - back)
    }
    for (let i = 0; i < count; i++) {
      const l = point(i, 0),
        r = point(i + 1, 0),
        u = point(i, t),
        v = point(i + 1, t)
      b.quad(l, u, v, r, col)
      b.quad(r, point(i + 1, 0, depth), point(i, 0, depth), l, shade)
      if (fill) b.tri(l, r, p(x, sy, z - 0.012), fill)
      if (top !== undefined) b.quad(u, [u[0], top, u[2]], [v[0], top, v[2]], v, red)
    }
  }
  return { p, add, box, badge, bar, label, arch }
}
function dome(b: Batch, x: number, z: number, y: number, r: number, h: number, col: string) {
  const n = 40,
    rows = 8
  const v = (i: number, j: number): Point => {
    const t = (j * pi) / (2 * rows),
      ang = (tau * i) / n
    return [x + r * cos(t) * sin(ang), y + h * sin(t), z + r * cos(t) * cos(ang)]
  }
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < n; i++) {
      if (j === rows - 1) b.tri(v(i, j), v(i + 1, j), v(i, j + 1), col)
      else b.quad(v(i, j), v(i + 1, j), v(i + 1, j + 1), v(i, j + 1), col, 0.965)
    }
}
function finial(b: Batch, x: number, y: number, z: number, h: number) {
  b.add('cone', brass, x, y + h * 0.49, z, h * 0.12, h, h * 0.12)
  for (let j = 0; j < 3; j++) {
    const r = h * (0.23 - 0.047 * j)
    b.add('bush', j === 1 ? trim : brass, x, y + h * (0.15 + 0.22 * j), z, r, r * 0.83, r)
  }
}

function dial(b: Batch, a: number) {
  const f = face(b, a)
  const y = 20.42
  for (const [col, d, z] of [
    [shade, 3.81, 3.29],
    [trim, 3.67, 3.37],
    [red, 3.48, 3.44],
    [stone, 3.31, 3.51],
    [iron, 3.14, 3.55],
  ] as const)
    f.badge(col, 0, y, z, d, 0.102)
  // Dark glass, brass boss and the four individual Roman dials.
  const marks = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']
  for (let j = 0; j < 60; j++) {
    const t = (tau * j) / 60,
      s = sin(t),
      c = cos(t)
    f.box(j % 5 ? trim : stone, 1.465 * s, y + 1.465 * c, 3.611, 0.027, j % 5 ? 0.065 : 0.12, 0.016, -t)
    if (j % 5) continue
    const glyph = marks[j / 5]
    let u = -Array.from(glyph).reduce((w, ch) => w + (ch === 'I' ? 0.108 : 0.232), 0) / 2
    for (const ch of glyph) {
      const width = ch === 'I' ? 0.108 : 0.232
      const stroke = (start: number, end: number) => {
        const tx = u + width * 0.5
        f.bar(
          '#fff8da',
          s * 1.075 + c * (tx + start),
          y + c * 1.075 - s * (tx + start),
          s * 1.345 + c * (tx + end),
          y + c * 1.345 - s * (tx + end),
          3.629,
          0.044,
          0.025,
        )
      }
      if (ch === 'I') stroke(0, 0)
      else {
        stroke(ch === 'X' ? -0.085 : 0, 0.085)
        stroke(ch === 'X' ? 0.085 : 0, -0.085)
      }
      u += width
    }
  }
  for (const [t, l, w] of [
    [pi / 3, 1.23, 0.065],
    [-pi * 0.305, 0.84, 0.095],
  ]) {
    f.box(stone, 0.43 * l * sin(t), y + 0.43 * l * cos(t), 3.66, w, 1.14 * l, 0.055, -t)
    f.badge(brass, 0.71 * l * sin(t), y + 0.71 * l * cos(t), 3.69, w * 1.65, 0.048)
  }
  f.badge(brass, 0, y, 3.708, 0.21, 0.087)
}

function clock(b: Batch) {
  const band = (y: number, w: number, h: number, col: string) => b.box(col, 0, y, 0, w, h, w, alignment)
  for (const [h, w, y, col] of [
    [0.24, 10.55, 0.64, shade],
    [0.23, 10.26, 0.875, trim],
    [0.17, 9.88, 1.075, red],
    [5.5, 8.45, 3.92, brick],
    [0.2, 9.13, 6.74, shade],
    [0.19, 9.44, 6.93, trim],
    [0.21, 9.7, 7.13, red],
    [0.86, 7.04, 7.67, shade],
    [10.17, 6.56, 13.09, brick],
    [4.48, 6.43, 20.35, red],
  ] as const)
    band(y, w, h, col)
  for (const y of [8.18, 13.02, 18.12, 22.81]) {
    band(y - 0.23, 6.85, 0.16, shade)
    band(y - 0.085, 7.18, 0.14, red)
    band(y + 0.04, 7.36, 0.13, stone)
    band(y + 0.155, 7.18, 0.11, brick)
  }
  for (let k = 0; k < 4; k++) {
    const a = alignment + pi * 0.5 * k
    const f = face(b, a),
      { box, add, badge, bar, arch } = f
    // Fine bands between the larger mouldings.
    for (const i of pair) {
      for (let j = 0; j < 5; j++) {
        box(trim, i * 3.89, 1.688 + j * 0.986, 4.423, 0.71, 0.04, 0.036)
        box(shade, i * 3.89, 1.759 + j * 0.986, 4.423, 0.71, 0.049, 0.036)
      }
      for (const h of [9.17, 10.23, 11.32, 14.12, 15.23, 16.29, 19.46, 20.48]) {
        box(stone, i * 2.992, h, 3.378, 0.587, 0.104, 0.129)
      }
    }
    // Recessed green door with moulded arch, carved fanlight and a deep pediment.
    arch(trim, deep, 0, 1.1, 4.31, 3.06, 3.03, 1.36, 0.19, 0.18)
    arch(red, null, 0, 1.1, 4.43, 3.49, 3.03, 1.59, 0.16, 0.14)
    arch(stone, null, 0, 1.1, 4.5, 3.87, 3.03, 1.74, 0.105, 0.12)
    box(stone, 0, 4.1, 4.47, 3.91, 0.17, 0.24)
    for (let j = -6; j <= 6; j++) box('#427265', j * 0.22, 2.55, 4.34, 0.037, 2.82, 0.056)
    for (let j = 0; j < 11; j++)
      bar(trim, 0, 4.13, 1.46 * cos((pi * j) / 10), 4.13 + 1.31 * sin((pi * j) / 10), 4.38, 0.052, 0.055)
    badge(brass, 0, 4.24, 4.51, 0.35, 0.1)
    for (const i of pair) {
      for (let j = 0; j < 9; j++) {
        box(j % 2 ? red : brick, i * 3.88, 1.47 + j * 0.567, 4.285, 0.76, 0.53, 0.25)
        box(j % 2 ? red : brick, i * 2.29, 1.47 + j * 0.567, 4.285, 0.33, 0.53, 0.24)
      }
      add('drum', stone, i * 3, 3.93, 4.48, 0.67, 4.27, 0.67)
      for (const y of [1.33, 6.31]) {
        box(red, i * 3, y, 4.49, 1.1, 0.46, 1.09)
        add('drum', trim, i * 3, y + (y < 2 ? 0.31 : -0.31), 4.49, 1.04, 0.17, 1.04)
        add('drum', stone, i * 3, y + (y < 2 ? 0.44 : -0.44), 4.49, 0.82, 0.14, 0.82)
      }
      badge(trim, i * 1.61, 5.69, 4.56, 0.54, 0.11)
      badge(shade, i * 1.61, 5.69, 4.63, 0.29, 0.062)
      for (let j = 0; j < 2; j++)
        bar(j ? stone : shade, 0, 8.31 - j * 0.23, i * 4.15, 7.18 - j * 0.2, 4.86, 0.167, 0.34)
      b.tri(f.p(0, 8.26, 4.76), f.p(4.09 * i, 7.18, 4.76), f.p(0, 7.18, 4.76), brick)
    }
    for (let j = -6; j <= 6; j++) box(red, j * 0.655, 6.48, 4.53, 0.22, 0.28, 0.31)
    badge(trim, 0, 7.62, 4.89, 0.49, 0.085)
    // The two window stages have different joinery and recessed balconies.
    for (let j = 0; j < 2; j++) {
      const y = 8.35 + j * 4.95
      box(shade, 0, y + 2.19, 3.31, 3.45, 4.4, 0.16)
      box(trim, 0, y + 0.44, 3.49, 3.67, 0.18, 0.55)
      box(brick, 0, y + 0.66, 3.46, 3.48, 0.28, 0.43)
      box('#523d34', 0, y + 2.28, 3.48, 2.43, 2.97, 0.12)
      for (const i of pair) {
        const x = i * 0.62
        arch(stone, j ? '#332929' : '#739397', x, y + 0.81, 3.59, 1.03, 2.17, 0.45, 0.105, 0.105)
        if (!j) {
          box(stone, x, y + 2.25, 3.64, 1.03, 0.093, 0.08)
          box('#4b5758', x, y + 1.39, 3.635, 0.984, 1, 0.04)
        }
        box(red, i * 1.49, y + 1.97, 3.49, 0.32, 2.51, 0.31)
        for (const h of [1.08, 2.57, 3.12]) box(trim, i * 1.49, y + h, 3.54, 0.44, 0.22, 0.39)
        bar(trim, 0, y + 4.49, i * 1.76, y + 3.46, 3.56, 0.167, 0.32)
        for (let m = 0; m < 4; m++) {
          box(red, i * 2.506, y + 0.51 + 1.1 * m, 3.34, 1.62, 1.016, 0.26)
          box(m === 0 ? shade : trim, i * 2.506, y + 1 + 1.1 * m, 3.36, 1.646, 0.077, 0.33)
        }
        badge(stone, i * 1.13, y + 3.63, 3.68, 0.227, 0.1)
      }
      for (let u = -6; u <= 6; u++) box(iron, u * 0.24, y + 1.12, 3.8, 0.039, 0.68, 0.045)
      for (const h of [0.81, 1.44]) box(iron, 0, y + h, 3.81, 3.04, 0.065, 0.087)
      badge(trim, 0, y + 3.94, 3.64, 0.534, 0.11)
      badge(brick, 0, y + 3.94, 3.715, 0.339, 0.082)
    }
    for (const i of pair) {
      box(shade, i * 2.677, 22.182, 3.422, 1.221, 0.109, 0.211)
      for (let j = -2; j <= 2; j++) box(trim, i * 2.677 + j * 0.213, 22.339, 3.412, 0.149, 0.223, 0.341)
      box(trim, i * 1.541, 18.508, 3.433, 1.371, 0.142, 0.348)
    }
    dial(b, a)
    for (const i of pair) {
      const x = i * 2.73
      for (let j = 0; j < 4; j++) box(j % 2 ? brick : red, x, 18.84 + j * 0.99, 3.23, 1.14, 0.944, 0.28)
      box(trim, x, 21.27, 3.4, 1.31, 0.118, 0.34)
      box(shade, x, 21.64, 3.46, 1.13, 0.531, 0.34)
      badge(trim, x, 21.7, 3.686, 0.443, 0.16)
      for (const k of pair) bar(stone, x, 23.55, x + k * 0.71, 22.89, 3.54, 0.13, 0.32)
      box(brick, x, 23.03, 3.42, 0.91, 0.47, 0.34)
      finial(b, ...f.p(x, 23.48, 3.54), 0.69)
    }
    // Lantern stage with decorative roundel and four flanking pinnacles.
    for (const i of pair) {
      box(brick, i * 1.216, 24.81, 1.979, 0.869, 3.948, 1.323)
      box(shade, i * 1.911, 24.747, 2.271, 0.72, 3.689, 1.071)
      box(red, i * 2.476, 26.838, 2.456, 0.962, 0.232, 0.975)
    }
    box(shade, 0, 26.956, 2.461, 4.05, 0.331, 1.142)
    box(iron, 0, 24.306, 2.146, 1.912, 2.608, 0.124)
    for (let m = -3; m <= 3; m++) box(brick, m * 0.23, 24.2, 2.26, 0.081, 2.432, 0.129)
    for (const h of [23.47, 24.94, 25.39]) box(red, 0, h, 2.28, 1.97, 0.107, 0.12)
    for (let i = -5; i <= 5; i++) box(trim, i * 0.293, 23.31, 3.123, 0.071, 0.615, 0.091)
    box(iron, 0, 23.63, 3.124, 3.075, 0.058, 0.116)
    arch(red, null, 0, 22.97, 3.07, 3.46, 1.61, 2.27, 0.46, 0.4)
    arch(trim, null, 0, 22.97, 3.11, 3.46, 1.61, 2.27, 0.126, 0.17)
    // Each elevation owns just its right corner.
    box(brick, 2.6, 24.51, 2.6, 1.03, 3.4, 1.03)
    box(trim, 2.6, 25.52, 2.6, 1.18, 0.13, 1.16)
    finial(b, ...f.p(2.6, 26.06, 2.6), 1.46)
    badge(red, 0, 26.26, 3.097, 1.05, 0.138)
    badge(shade, 0, 26.26, 3.19, 0.693, 0.068)
    for (let j = 0; j < 8; j++)
      badge(trim, 0.221 * sin((j * pi) / 4), 26.26 + 0.221 * cos((j * pi) / 4), 3.24, 0.126, 0.071)
    for (let j = -6; j <= 6; j++) box(red, j * 0.49, 27.07, 3.02, 0.23, 0.28, 0.49)
  }
  b.add('drum', shade, 0, 24.84, 0, 4.01, 3.83, 4.01)
  for (let j = 0; j < 4; j++)
    band(27.19 + j * 0.161, 6.27 + j * 0.223, 0.182, [shade, red, trim, brick][j])
  b.add('disk', trim, 0, 27.79, 0, 5.94, 0.29, 5.94)
  dome(b, 0, 0, 27.89, 2.87, 2.97, '#fbecd4')
  finial(b, 0, 30.79, 0, 2.19)
}

function walker(b: Batch, x: number, z: number, a: number, r: () => number, y = 0.17) {
  const f = face(b, a, x, z)
  const top = ['#894c3b', '#355468', '#e8e5d8', '#f9f0dc', '#366e6e', '#4e493f', '#c48c49', '#7b4756'][
    Math.floor(r() * 8)
  ]
  for (const side of pair) {
    f.box(r() > 0.4 ? top : '#c6b99e', 0.111 * side, y + 0.353, 0.071 * side, 0.166, 0.65, 0.2)
    f.box(iron, 0.111 * side, y + 0.057, 0.071 * side, 0.177, 0.118, 0.307)
    f.box(top, 0.239 * side, y + 1.08, -side * 0.07, 0.108, 0.521, 0.166, 0.094 * side)
  }
  f.box(top, 0, y + 0.965, 0, 0.429, 0.892, 0.277)
  f.add('ball', '#b07b54', 0, y + 1.54, 0.033, 0.328, 0.401, 0.344)
  f.add('ball', r() < 0.32 ? stone : iron, 0, y + 1.658, 0, 0.364, 0.255, 0.362)
}

function plaza(b: Batch) {
  const r = random(7910)
  const disk = (y: number, w: number, h: number, c: string) => b.add('disk', c, 0, y, 0, w, h, w)
  disk(0.084, 64.2, 0.116, '#807c75')
  disk(0.144, 34.1, 0.12, trim)
  disk(0.232, 33.15, 0.118, '#d4b493')
  disk(0.311, 31.55, 0.097, '#9ea65a')
  for (let i = 0; i < 2; i++)
    b.box('#e3cab1', 0, 0.427 + i * 0.002, 0, 16.95, 0.147, 16.95, alignment + (i * pi) / 4)
  for (let j = 0; j < 8; j++) {
    const a = alignment + (j * pi) / 4
    const f = face(b, a)
    f.box('#dfc6ad', 0, 0.363, 13.04, 2.64, 0.25, 6.68)
    for (const i of pair) f.box(stone, i * 1.29, 0.47, 13.24, 0.137, 0.12, 6.43)
    if (j % 2 === 0) {
      const x = 12.26 * sin(a),
        z = 12.26 * cos(a)
      b.add('drum', stone, x, 0.64, z, 2.63, 0.351, 2.63)
      b.add('drum', '#619b9c', x, 0.825, z, 2.29, 0.05, 2.29)
      for (let k = 0; k < 3; k++) {
        b.add('drum', trim, x, 1 + k * 0.34, z, 0.21, 0.35, 0.21)
        b.add('drum', stone, x, 1.155 + k * 0.34, z, 1.06 - 0.31 * k, 0.093, 1.06 - 0.31 * k)
      }
    }
    for (const i of pair) {
      const x = 9.23 * sin(a) + i * 3.77 * cos(a),
        z = 9.23 * cos(a) - i * 3.77 * sin(a)
      b.add('bush', i === 1 ? '#497147' : '#6e954b', x, 0.729, z, 1.39, 1.06, 1.34)
    }
    const mid = a + pi / 8
    const g = face(b, mid)
    if (j % 2 === 1) tree(b, 13.81 * sin(mid), 13.81 * cos(mid), 3.5 + r() * 1.44, r)
    else {
      g.add('drum', iron, 0, 2.77, 14, 0.13, 4.96, 0.13)
      g.add('drum', iron, 0, 0.91, 14, 0.33, 1.22, 0.33)
      g.box(iron, 0, 5.17, 14, 1.47, 0.089, 0.23)
      for (const i of pair) g.add('bush', '#fff9d8', i * 0.62, 5.45, 14, 0.49, 0.58, 0.5)
    }
    for (let i = 0; i < 5; i++) {
      const t = a + 0.23 + r() * 0.34
      const radius = 16.86 + r() * 1.44
      walker(b, radius * sin(t), radius * cos(t), t + pi / 2, r, 0.19)
    }
  }
  for (let j = 0; j < 96; j++) {
    const a = alignment + (j * tau) / 96
    const f = face(b, a)
    f.box(j % 2 ? '#414645' : '#efc351', 0, 0.205, 17.045, 1.13, 0.21, 0.24)
    if (j % 12 === 0) continue
    f.box(iron, 0, 1, 15.83, 0.057, 1.32, 0.057)
    for (let l = 0; l < 2; l++) f.box('#445147', 0, 0.68 + l * 0.88, 15.83, 1.09, 0.063, 0.064)
    if (j % 3 === 1) {
      f.box(red, 0, 0.82, 15.82, 0.36, 1.14, 0.39)
      f.box(stone, 0, 1.46, 15.82, 0.48, 0.15, 0.48)
      f.add('bush', brass, 0, 1.71, 15.82, 0.28, 0.34, 0.28)
    }
    if (j % 12 > 2 && j % 12 < 10)
      f.add('bush', j % 2 ? '#68874b' : '#7e9546', 0, 0.57, 14.94, 1.35, 0.794, 1.02)
  }
}

// The old shop blocks have a clipped corner facing the clock, with smaller
// bays turning into the two streets. Fit each corner to its own approach angle.
function bazaars(b: Batch) {
  const r = random(33813)
  const directions = [0.097, 0.907, 1.594, 2.382, 3.191, 3.94, 4.614, 5.578, 2 * pi + 0.097]
  const roads = ['Montgomery', 'Karkhana', 'Rail', 'Katchery', 'Chiniot', 'Aminpur', 'Bhawana', 'Jhang']
  const shades = ['#ca8668', '#c26453', '#cb9b75', '#daaa83', '#a14739', '#bd835d', '#cf825c', '#db9d84']
  const inks = ['#1b5265', '#a23935', '#2a7169', '#ecbd49', '#774642', '#264d6e', '#5a6041', '#8c5040']
  const names = ['کپڑا', 'گھڑی ساز', 'جیولرز', 'کپڑا', 'ادویات', 'کتب خانہ', 'بوتیک', 'کپڑا']
  function facade(
    x: number,
    z: number,
    a: number,
    w: number,
    n: number,
    corner: number,
    side: number,
    levels: number,
  ) {
    const { box, label, add, arch } = face(b, a, x, z)
    const col = shades[corner],
      pale = corner === 4 ? '#efe7cd' : '#edcfaa'
    const h = levels * 3.48 + 3.9
    const pitch = w / n
    box(pale, 0, 0.195, 0.713, w, 0.283, 1.58)
    for (let i = 0; i < n; i++) {
      const X = -w / 2 + pitch * (i + 0.5),
        ink = inks[(i + corner * 3 + side + 8) % 8]
      box('#384445', X, 1.37, 0.055, pitch - 0.122, 2.36, 0.166)
      if (i % 3 === 1) {
        box('#888276', X, 1.31, 0.171, pitch - 0.23, 2.21, 0.11)
        for (let j = 0; j < 7; j++)
          box('#555855', X, 0.589 + j * 0.257, 0.236, pitch - 0.23, 0.04, 0.041)
      } else {
        for (let j = 0; j < 3; j++) {
          box('#996443', X, 0.72 + j * 0.54, 0.167, pitch - 0.37, 0.112, 0.299)
          for (const k of pair)
            box(
              inks[(i + j * 2 + corner + k + 8) % 8],
              X + k * pitch * 0.212,
              0.921 + j * 0.54,
              0.169,
              pitch * 0.352,
              0.264,
              0.23,
            )
        }
      }
      box(pale, X - pitch * 0.5, 1.54, 0.13, 0.194, 2.92, 0.373)
      add('box', ink, X, 2.52, 0.692, pitch - 0.049, 0.106, 1.48, 0.21)
      box(ink, X, 2.347, 1.39, pitch - 0.049, 0.316, 0.11)
      box(ink, X, 3.065, 0.276, pitch - 0.043, 0.847, 0.27)
      if (i % 2 === 0)
        label(
          names[(i + corner + side + 8) % 8],
          X,
          3.083,
          0.414,
          pitch - 0.26,
          0.766,
          ink,
          ink === '#ecbd49' ? iron : stone,
        )
      else
        for (let j = -2; j <= 2; j++)
          box(trim, X + j * pitch * 0.132, 3.042, 0.422, pitch * 0.072, 0.267, 0.042)
      for (let level = 0; level < levels; level++) {
        const y = 4.48 + level * 3.48
        const width = pitch * 0.592
        if ((corner === 0 || corner === 3 || corner === 6) && level === levels - 1) {
          arch(pale, pane, X, y, 0.159, width, 1.35, 0.731, 0.127)
        } else {
          box(pale, X, y + 0.986, 0.034, width + 0.25, 2.13, 0.21)
          box(i % 2 ? '#574e49' : '#4d5859', X, y + 0.986, 0.158, width, 1.91, 0.118)
        }
        box(col, X, y + 0.938, 0.241, 0.13, 1.932, 0.104)
        box(pale, X, y + 1.36, 0.247, width, 0.067, 0.088)
        box(pale, X, y - 0.071, 0.27, width + 0.42, 0.144, 0.658)
        if (level === 0 && corner % 2 === 1) {
          box(trim, X, y - 0.141, 0.397, pitch, 0.191, 1.18)
          for (let j = -2; j <= 2; j++)
            box(iron, X + j * pitch * 0.186, y + 0.32, 0.926, 0.041, 0.914, 0.049)
          for (let j = 0; j < 2; j++) box(iron, X, y + 0.092 + j * 0.637, 0.926, pitch, 0.067, 0.072)
        }
      }
    }
    for (let j = 0; j <= levels; j++) box(pale, 0, 3.73 + j * 3.48, 0.14, w + 0.15, 0.211, 0.61)
    for (const i of pair) {
      box(pale, i * (w / 2 - 0.162), h / 2, 0.078, 0.278, h, 0.267)
      if (corner === 4 || corner === 7)
        box(pale, i * w * 0.307, h / 2 + 1.76, 0.17, 0.234, h - 3.72, 0.25)
    }
    if (side === 0) {
      box(inks[(corner + 3) % 8], 0, h + 0.23, 0.24, w * 0.89, 1.35, 0.36)
      label(
        roads[corner].toUpperCase() + '  BAZAAR',
        0,
        h + 0.23,
        0.44,
        w * 0.86,
        1.26,
        inks[(corner + 3) % 8],
        corner === 0 ? iron : stone,
      )
    }
  }
  for (let j = 0; j < 8; j++) {
    const a = (directions[j] + directions[j + 1]) * 0.5
    const mid = face(b, a),
      r0 = 32.3,
      r1 = 44.4
    const half = (d: number) => Math.min(d === r0 ? 6.27 : 11.94, d * Math.tan(a - directions[j]) - 8.38)
    const front = half(r0),
      back = half(r1)
    const levels = [3, 2, 3, 2, 4, 2, 3, 2][j]
    const h = levels * 3.48 + 3.9
    const v = [
      [-front, r0],
      [front, r0],
      [back, r1],
      [-back, r1],
    ]
    const poly: number[] = []
    for (let i = 0; i < 4; i++) {
      const [x, z] = v[i],
        [u, w] = v[(i + 1) % 4]
      const p = mid.p(x, 0, z),
        q = mid.p(u, 0, w)
      poly.push(p[0], p[2])
      b.quad(p, q, mid.p(u, h, w), mid.p(x, h, z), shades[j], 0.7)
      const X = (p[0] + q[0]) / 2,
        Z = (p[2] + q[2]) / 2,
        W = Math.hypot(p[0] - q[0], p[2] - q[2])
      const angle = Math.atan2(q[2] - p[2], p[0] - q[0])
      if (i === 2) {
        // The short rear service wall remains visible above neighbouring roofs.
        const rear = face(b, angle, X, Z)
        const n = Math.max(2, Math.floor(W / 4))
        rear.box(shade, 0, 1.52, 0.031, 1.268, 3.04, 0.159)
        for (let bay = 0; bay < n; bay++) {
          const dx = W * ((bay + 0.5) / n - 0.5)
          rear.box(grey, dx + 1, h * 0.5, 0.1, 0.103, h, 0.129)
          for (let level = 0; level < levels; level++) {
            const y = 5.67 + level * 3.48
            rear.box(pane, dx, y, 0.038, 1.279, 0.863, 0.126)
            rear.box(stone, dx, y + 0.48, 0.18, 1.53, 0.096, 0.46)
            if ((bay + level + j) % 3 === 1) {
              rear.box('#d7c8ac', dx - 1.17, y - 0.37, 0.297, 0.875, 0.68, 0.448)
              rear.badge(grey, dx - 1.17, y - 0.37, 0.538, 0.485, 0.082)
            }
          }
        }
      }
      if (i !== 2) facade(X, Z, angle, W, Math.max(2, Math.round(W / 3.21)), j, i === 3 ? -1 : i, levels)
      b.box(trim, X, h + 0.245, Z, W, 0.52, 0.23, angle)
    }
    b.polygon(poly, h, '#bba292')
    const offset = j % 2 ? 2 : -2.4
    const tank = j % 3 === 2 ? '#2e6e77' : j % 3 === 1 ? '#dfd4bd' : '#706652'
    const y0 = h + (j % 2 === 1 ? 1.89 : 2.64)
    mid.box(shades[j], offset, h + (y0 - h) / 2, 42, 4.31, y0 - h, 4.02)
    mid.box(shade, offset - 0.28, h + 0.773, 39.953, 0.924, 1.62, 0.145)
    mid.box('#495456', offset + 1, y0 - 0.628, 39.941, 0.736, 0.421, 0.115)
    mid.box(stone, offset, y0 + 0.075, 42, 4.61, 0.17, 4.34)
    mid.add('drum', tank, offset + 0.8, y0 + 0.88, 42, 1.41, 1.54, 1.4)
    mid.add('drum', iron, offset + 0.8, y0 + 1.68, 42, 0.603, 0.113, 0.603)
    if (j === 4 || j === 7) {
      for (const d of pair) mid.box(iron, 1.826 * d, h + 1.34, 34, 0.13, 2.68, 0.13)
      mid.box(shade, 0, h + 2.148, 34, 4.35, 1.66, 0.253)
      mid.box(inks[j - 2], 0, h + 2.148, 33.819, 4.15, 1.47, 0.119)
      const [x, , z] = mid.p(0, 0, 33.714)
      sign(
        b,
        j === 4 ? 'کپڑا مارکیٹ' : 'کلاتھ ہاؤس',
        x,
        h + 2.148,
        z,
        4.15,
        1.47,
        a + pi,
        inks[j - 2],
        stone,
      )
    }
    for (let q = 0; q <= j % 3; q++) {
      mid.box('#f3e6d7', -0.61 + q * 1.217, h + 0.357, 37, 1.091, 0.614, 0.888)
      mid.add('drum', grey, -0.61 + q * 1.217, h + 0.684, 37, 0.572, 0.056, 0.572)
    }
    if (j % 2)
      for (let k = 0; k < 4; k++)
        mid.add('box', '#3e5364', -5 + 1.18 * k, h + 0.67, 41, 1.148, 0.13, 3.56, 0.216)
    for (let i = 0; i < 9; i++) {
      const [x, , z] = mid.p((r() - 0.5) * front * 2, 0, 29.47 + r() * 1.1)
      walker(b, x, z, a + r() * 2, r)
    }
  }
  // The upgraded pedestrian sections are still incomplete further out.
  for (const i of [3, 5, 7]) {
    const a = directions[i]
    const f = face(b, a)
    const bias = i === 3 ? -1.17 : i === 5 ? -0.42 : 1.34
    f.box('#cfb493', bias, 0.126, 70.5, 10.8, 0.095, 79)
    for (let j = 0; j < 38; j++) f.box('#c8a98a', bias, 0.179, 32 + j * 2.062, 10.66, 0.018, 0.84)
    for (const k of pair) f.box(stone, bias + k * 4.68, 0.181, 70.5, 0.194, 0.026, 79)
    for (let j = 0; j < 6; j++) {
      const z = 36.53 + j * 13.1
      f.box('#ae6a43', bias, 0.478, z, 2.05, 0.62, 8.58)
      f.box(stone, bias, 0.83, z, 2.24, 0.166, 8.84)
      f.box('#829754', bias, 0.918, z, 1.95, 0.083, 8.5)
      for (let l = 0; l < 6; l++)
        f.add('bush', l % 2 ? '#749c45' : '#57753a', bias, 0.992, z - 3.61 + l * 1.445, 1.49, 0.74, 1.65)
      for (const k of pair) {
        f.box('#744334', bias + k * 1.39, 0.72, z, 0.58, 0.103, 2.18)
        for (const sign of pair) f.box(iron, bias + k * 1.39, 0.43, z + sign * 0.89, 0.37, 0.61, 0.107)
        f.add('bush', stone, bias + k * 0.48, 5.13, z, 0.476, 0.51, 0.51)
      }
      f.add('drum', iron, bias, 2.87, z, 0.119, 4.15, 0.119)
      f.box(iron, bias, 4.938, z, 1.18, 0.121, 0.181)
      for (let k = 0; k < 6; k++) {
        const [x, , t] = f.p(bias + (k % 2 ? 1 : -1) * (2.4 + 1.54 * r()), 0, z + r() * 9 - 3.43)
        walker(b, x, t, r() * pi, r)
      }
    }
  }
}

// Tangent parking leaves the centre of each radial approach unobstructed.
function kerbside(b: Batch) {
  const colours = ['#338275', '#c96b34', '#37765a', '#387b8b', '#ba4a33']
  function tuk(a: number, r: number, colour: string) {
    const { add, box } = face(b, a, r * sin(a), r * cos(a))
    box(iron, 0, 0.48, 0, 2.36, 0.19, 1.26)
    box(colour, -0.25, 0.87, 0, 1.93, 0.71, 1.29)
    box('#ffe8ab', -0.25, 0.89, 0, 1.96, 0.091, 1.307)
    box('#414740', -0.394, 1.226, 0, 0.956, 0.221, 1.13)
    for (const x of [-1.07, -0.18, 0.73])
      for (const s of pair) box(colour, x, 1.56, s * 0.601, 0.067, 0.86, 0.063)
    box('#474842', -1.063, 1.56, 0, 0.091, 0.84, 1.22)
    box('#93adae', 0.754, 1.553, 0, 0.113, 0.834, 1.154, -0.164)
    box('#e2ab43', -0.166, 2.009, 0, 2.092, 0.184, 1.438)
    box('#f5d174', 0.961, 0.846, 0, 0.439, 0.453, 0.518)
    box(stone, 1.178, 0.886, 0, 0.099, 0.244, 0.258)
    for (const [x, z] of [
      [-0.79, 0.602],
      [-0.79, -0.602],
      [1.08, 0],
    ]) {
      add('drum', iron, x, 0.446, z, 0.611, 0.192, 0.611, pi / 2)
      add('drum', '#c5bdb0', x, 0.446, z, 0.296, 0.219, 0.296, pi / 2)
    }
  }
  function bike(a: number, r: number, i: number) {
    const f = face(b, a - 0.88, r * sin(a), r * cos(a))
    for (const j of pair) {
      f.add('drum', iron, 0.65 * j, 0.477, 0, 0.62, 0.151, 0.62, pi / 2)
      f.add('drum', '#a5a39a', 0.65 * j, 0.477, 0, 0.418, 0.16, 0.418, pi / 2)
      f.bar(iron, 0.65 * j, 0.49, 0.32 * j, 0.921, 0, 0.112, 0.198)
    }
    f.box('#545657', 0, 0.673, 0, 0.49, 0.319, 0.324)
    f.box(colours[i], 0.15, 0.983, 0, 0.593, 0.302, 0.354)
    f.box(iron, -0.433, 1.032, 0, 0.741, 0.157, 0.365)
    f.bar(iron, 0.652, 0.483, 0.495, 1.357, 0, 0.065, 0.178)
    f.box(iron, 0.503, 1.323, 0, 0.078, 0.043, 0.682)
    f.box(stone, 0.606, 1.154, 0, 0.16, 0.224, 0.19)
  }
  for (let j = 0; j < 8; j++) {
    const a = alignment + (pi * (j + 0.5)) / 4
    if (j !== 2 && j !== 6) tuk(a + 0.041, 19.52, colours[j % 5])
    for (let i = 0; i < (j % 3) + 2; i++) bike(a - 0.135 + i * 0.031, 28.62, (i + j) % 5)
    if (j % 2 === 1) {
      const t = a + 0.109
      const f = face(b, t, 28.92 * sin(t), 28.92 * cos(t))
      f.box('#925538', 0, 0.976, 0, 2.082, 0.251, 1.192)
      for (const i of pair) {
        f.add('drum', iron, 0, 0.613, 0.596 * i, 0.884, 0.078, 0.884, pi / 2)
        f.add('drum', '#b8b09b', 0, 0.613, 0.596 * i, 0.704, 0.093, 0.704, pi / 2)
        f.box(shade, 0.879 * i, 1.774, 0, 0.07, 1.44, 0.07)
      }
      for (let i = 0; i < 3; i++) {
        f.box(trim, 0.633 * (i - 1), 1.11, 0, 0.616, 0.213, 1.04)
        for (let k = 0; k < 4; k++)
          f.add(
            'ball',
            ['#d35830', '#8db33d', '#e9b349'][i],
            0.633 * (i - 1),
            1.242,
            -0.36 + k * 0.241,
            0.45,
            0.3,
            0.312,
          )
      }
      for (let i = -3; i <= 3; i++)
        f.add('box', i % 2 === 0 ? colours[j % 5] : stone, i * 0.341, 2.42, 0, 0.347, 0.11, 1.858, 0.117)
    }
  }
}

export function tower(b: Batch) {
  kerbside(b)
  plaza(b)
  clock(b)
  bazaars(b)
}

export function gate(b: Batch) {
  const yaw = pi / 2 + 0.085
  const f = face(b, yaw)
  // The thick wall is left open through all three bays. Rail Bazaar
  // passes beneath the scalloped central arch from the tower to Gumti.
  for (const i of pair) {
    f.box(red, i * 4.839, 4.22, 0, 1.679, 8.44, 2.75)
    f.box(brick, i * 8.83, 2.57, 0, 1.01, 5.14, 2.46)
    f.box(shade, i * 4.839, 0.394, 0, 1.97, 0.76, 3.11)
    f.box(shade, i * 8.83, 0.394, 0, 1.19, 0.76, 2.79)
  }
  f.box(red, 0, 8.993, 0, 11.352, 1.139, 2.75)
  f.box(trim, 0, 9.573, 0, 11.93, 0.205, 3.221)
  f.box(brick, 0, 9.808, 0, 12.11, 0.207, 3.34)
  f.box(red, 0, 10.198, 0, 11.492, 0.604, 2.97)
  for (const i of pair) {
    f.box(red, i * 7.516, 5.276, 0, 3.6, 0.458, 2.46)
    f.box(trim, i * 7.516, 5.582, 0, 3.69, 0.151, 2.799)
    f.box(brick, i * 7.516, 5.879, 0, 3.62, 0.41, 2.59)
  }
  for (let k = 0; k < 2; k++) {
    const { arch, box, badge, bar, label } = face(b, yaw + pi * k)
    arch(stone, null, 0, 0.14, 1.415, 7.191, 4.472, 3.03, 0.414, 2.826, 8.47, 0.091)
    for (const i of pair) {
      const x = 7.014 * i
      arch(trim, null, x, 0.129, 1.275, 2.237, 3.289, 1.265, 0.211, 2.547, 5.111, 0.052)
      for (const h of [1, 4.51, 8.75]) {
        box(shade, i * 4.85, h, 1.47, 1.76, 0.19, 0.237)
        box(trim, i * 4.85, h + 0.172, 1.48, 1.816, 0.153, 0.34)
      }
      for (const j of pair) {
        const u = i * (4.844 + j * 0.61)
        box(brick, u, 4.58, 1.437, 0.194, 8.22, 0.239)
        box(trim, u, 4.58, 1.591, 0.062, 8.22, 0.1)
      }
      for (let j = 0; j < 4; j++) box(iron, x + 0.61 * j - 0.913, 4.136, 1.316, 0.051, 1.059, 0.077)
      for (let j = 0; j < 7; j++) box(shade, i * (5.995 + 0.474 * j), 5.967, 1.321, 0.187, 0.207, 0.1)
      badge(trim, i * 3.013, 7.667, 1.541, 0.611, 0.117)
      badge(stone, i * 3.013, 7.667, 1.61, 0.361, 0.061)
      badge(brick, i * 3.013, 7.667, 1.663, 0.184, 0.043)
      for (const sign of pair)
        bar(shade, 4.836 * i, 8.712, 4.836 * i + 0.591 * sign, 8.183, 1.574, 0.126, 0.171)
      box(shade, 4.841 * i, 6.37, 1.418, 0.871, 2.45, 0.15)
      box(red, 4.841 * i, 6.37, 1.507, 0.697, 2.3, 0.062)
    }
    label('قیصری دروازہ', 0, 8.533, 1.484, 3.817, 0.825, '#356c56')
    for (let j = -15; j <= 15; j++) box(trim, j * 0.37, 9.287, 1.46, 0.191, 0.292, 0.273)
    for (let j = -11; j <= 11; j++) box(shade, j * 0.48, 10.251, 1.494, 0.25, 0.42, 0.088)
    label('RAIL BAZAAR', 0, 11.02, 1, 2.015, 0.614, '#9c5037')
  }
  f.box(red, 0, 10.97, 0, 2.611, 1.33, 1.99)
  f.box(trim, 0, 11.58, 0, 2.72, 0.129, 2.189)
  f.box(brick, 0, 11.72, 0, 2.88, 0.161, 2.36)
  for (const i of [-2, -1, 0, 1, 2]) {
    const isSmall = Math.abs(i) === 2
    const x = Math.sign(i) * (isSmall ? 8.799 : 4.85),
      y = isSmall ? 6.02 : i === 0 ? 11.86 : 10.58
    const width = isSmall ? 0.92 : 1.381
    const [u, , v] = f.p(x, 0, 0)
    f.box(red, x, y, 0, width, 0.724, width)
    f.box(trim, x, y + 0.348, 0, width + 0.237, 0.124, width + 0.237)
    dome(b, u, v, y + 0.398, width * 0.55, width * 0.569, stone)
    finial(b, u, y + 0.366 + width * 0.569, v, 0.667)
  }
}

export function fountain(b: Batch) {
  // Octagonal pavilion. Paired brick shafts straddle each corner and the
  // recessed arch faces alternate cream rustication and dark metal grilles.
  const levels = (n: number, y: number, w: number, h: number, col: string) => {
    for (let i = 0; i < n; i++) {
      const a = (i * pi) / n + 0.114
      b.box(col, 0, y, 0, w, h, w * Math.tan(pi / (n * 2)), a)
    }
  }
  b.add('disk', trim, 0, 0.143, 0, 17.1, 0.276, 17.1)
  b.add('disk', '#c7bba3', 0, 0.29, 0, 16.662, 0.139, 16.662)
  for (let i = 0; i < 64; i++) {
    const f = face(b, (tau * i) / 64)
    f.box(i % 2 ? '#e5b85b' : '#544e47', 0, 0.215, 8.506, 0.848, 0.37, 0.17)
  }
  const octagon = (y: number, d: number, h: number, col: string) => levels(4, y, d, h, col)
  octagon(0.381, 9.42, 0.236, shade)
  octagon(0.534, 9.1, 0.198, trim)
  octagon(0.673, 8.82, 0.166, stone)
  octagon(6.004, 7.724, 0.367, red)
  octagon(6.473, 8.33, 0.864, stone)
  octagon(6.923, 8.776, 0.168, red)
  octagon(7.223, 9.115, 0.195, trim)
  octagon(7.41, 9.412, 0.207, brick)
  for (let k = 0; k < 8; k++) {
    const a = (k * pi) / 4 + 0.114
    const { arch, box, add, badge, bar } = face(b, a)
    arch('#eddbc1', null, 0, 0.748, 3.834, 1.677, 2.945, 1.234, 0.256, 0.474)
    // Masonry strips fill the spandrels on the octagon's eight sides.
    for (let j = -12; j <= 12; j++) {
      const x = j * 0.121
      const low = Math.abs(x) < 1.088 ? 3.693 + 1.44 * Math.sqrt(1 - (x / 1.098) ** 2) : 0.737
      const h = 5.905 - low
      box(stone, x, low + h / 2, 3.632, 0.126, h, 0.386)
    }
    for (let j = -4; j <= 4; j++) {
      const h = 2.93 + 1.184 * Math.sqrt(1 - ((j * 0.201) / 0.84) ** 2)
      box(iron, j * 0.201, 0.737 + h / 2, 3.618, 0.038, h, 0.059)
    }
    for (let j = 0; j < 9; j++) box(iron, 0, 1.066 + j * 0.398, 3.61, 1.764, 0.035, 0.066)
    for (let j = 0; j <= 10; j++) {
      const t = (j * pi) / 10
      bar(
        shade,
        0.831 * cos(t),
        3.693 + 1.224 * sin(t),
        1.595 * cos(t),
        3.693 + 2.197 * sin(t),
        3.855,
        0.047,
        0.057,
      )
    }
    for (let j = 0; j < 7; j++)
      for (const i of pair) box(shade, 1.146 * i, 1.001 + j * 0.435, 3.856, 0.601, 0.046, 0.048)
    for (const i of pair) {
      const x = i * 1.344
      add('drum', red, x, 3.317, 4.075, 0.596, 4.91, 0.596)
      for (const y of [1.048, 5.691]) {
        add('drum', brick, x, y, 4.075, 0.809, 0.247, 0.809)
        add('drum', trim, x, y + (y < 2 ? -0.211 : 0.211), 4.075, 0.864, 0.178, 0.864)
      }
      box(stone, x, 0.679, 4.083, 0.955, 0.617, 0.993)
      for (let j = -1; j <= 1; j++) box(brick, i * 1.184 + j * 0.157, 6.511, 4.229, 0.087, 0.691, 0.137)
      badge(brick, 0.615 * i, 6.497, 4.215, 0.363, 0.091)
      badge(stone, 0.615 * i, 6.497, 4.276, 0.221, 0.071)
    }
    for (let j = -3; j <= 3; j++) box(shade, j * 0.478, 7.036, 4.336, 0.218, 0.178, 0.483)
    badge(brick, 0, 6.493, 4.211, 0.399, 0.121)
    badge(stone, 0, 6.493, 4.297, 0.28, 0.068)
  }
  b.add('disk', brick, 0, 7.62, 0, 8.414, 0.31, 8.414)
  b.add('disk', trim, 0, 7.809, 0, 8.031, 0.095, 8.031)
  dome(b, 0, 0, 7.82, 3.88, 2.775, '#f5e2bd')
  finial(b, 0, 10.56, 0, 0.934)
}
