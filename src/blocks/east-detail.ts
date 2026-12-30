import { Batch } from '../geometry'
import { site } from './kohinoor'

const pi = Math.PI,
  sides = [-1, 1],
  clay = '#b66c57',
  coral = '#d48869',
  lintel = '#924d3c',
  cream = '#f6e3c9',
  brass = '#cc9857',
  metal = '#394549',
  glass = '#375963',
  green = '#54834c'
type Frame = ReturnType<typeof site>

function cartouche(f: Frame, x: number, y: number, z: number, w: number, h: number) {
  f.box(lintel, x, y, z, w + 0.32, h + 0.34, 0.39)
  f.box(glass, x, y, z + 0.22, w, h, 0.14)
  for (const s of sides) {
    f.box(coral, x + s * w * 0.37, y, z + 0.31, 0.12, h, 0.08)
    f.box(coral, x, y + s * h * 0.31, z + 0.31, w, 0.08, 0.08)
  }
  f.box(lintel, x, y - h / 2 - 0.14, z + 0.1, w + 0.74, 0.31, 0.73)
  f.box(clay, x, y + h / 2 + 0.22, z + 0.1, w + 0.59, 0.15, 0.71)
  for (const s of sides)
    f.put(
      'box',
      lintel,
      x + s * w * 0.27,
      y + h / 2 + 0.51,
      z + 0.13,
      w * 0.7,
      0.21,
      0.58,
      0,
      0,
      -s * 0.32,
    )
}
function hedge(f: Frame, x: number, z: number, n: number) {
  f.box('#a77a5c', x, 0.34, z, n * 1.2, 0.62, 0.84)
  for (let i = 0; i < n; i++)
    f.put('bush', i % 2 ? '#48763a' : '#5c8f49', x + (i - (n - 1) / 2) * 1.18, 1.05, z, 1.77, 1.44, 1.37)
}
function barrier(f: Frame, a: number, b: number, y: number, z: number) {
  f.box(coral, (a + b) / 2, y + 0.08, z, b - a, 0.18, 0.43)
  f.box(cream, (a + b) / 2, y + 0.93, z, b - a, 0.14, 0.32)
  const n = Math.floor((b - a) / 0.41)
  for (let i = 0; i < n; i++) {
    const u = a + ((i + 0.5) * (b - a)) / n
    f.put('drum', cream, u, y + 0.47, z, 0.13, 0.93, 0.13)
    f.put('ball', cream, u, y + 0.39, z, 0.29, 0.43, 0.29)
  }
}

export function garvaish(b: Batch) {
  // Keep local +z pointing to the driveway. The compound, adjoining hall
  // and main portico share an axis oblique to the canal service lane.
  const f = site(b, 613, -2.4),
    { box, put, at, person, plant, car, panel } = f
  box('#ceb09a', -4, 0.1, 2, 88, 0.14, 52)
  box('#c3a28a', -3, 0.115, 35, 29, 0.161, 16)
  box('#dac3a5', 10, 0.13, 42, 14, 0.16, 17)
  box(clay, 0, 6.14, -0.5, 32, 12.28, 22)
  for (const y of [3.83, 12.16, 12.63]) box(y < 5 ? coral : lintel, 0, y, -0.5, 32.71, 0.24, 22.53)
  // Octagonal roof lantern set above the four hipped roof sections.
  for (const a of [0, pi / 4]) {
    box(coral, 0, 13.52, 0, 14, 3.38, 14 / 2.415, a)
    box(coral, 0, 13.52, 0, 14 / 2.415, 3.38, 14, a)
    box(lintel, 0, 15.22, 0, 14.34, 0.36, 5.94, a)
    box(lintel, 0, 15.22, 0, 5.94, 0.36, 14.34, a)
  }
  f.disk('#f2d8b8', 0, 15.26, 0, 12.89, 0.27)
  for (let j = 0; j < 8; j++) {
    const a = (j * pi) / 4
    put('drum', metal, Math.sin(a) * 7.02, 14.01, Math.cos(a) * 7.02, 1.14, 0.12, 1.14, a, pi / 2)
  }
  for (const s of sides) {
    // Two raised rooms and a balustraded landing flank the stairs.
    const x = s * 11.4
    box(coral, x, 6.04, 12.86, 9.15, 12.08, 6.54)
    box(lintel, x, 12.16, 12.86, 9.59, 0.28, 6.97)
    box(coral, x, 12.47, 12.86, 9.9, 0.26, 7.16)
    box(clay, x, 1.93, 17.19, 9.15, 3.86, 3.83)
    barrier(f, x - 4.52, x + 4.52, 3.83, 18.99)
    for (const y of [5.91, 9.94]) {
      for (const t of sides) cartouche(f, x + t * 2.12, y, 16.12, 1.88, 2.07)
      for (let i = 0; i < 5; i++) {
        const z = -8 + i * 5.08
        box(lintel, s * 16.08, y, z, 0.33, 2.49, 2.54)
        box(glass, s * 16.3, y, z, 0.14, 2.08, 2.13)
        box(coral, s * 16.38, y, z, 0.11, 2.11, 0.15)
        box(lintel, s * 16.35, y + 1.29, z, 0.74, 0.26, 2.77)
        box(glass, s * (1.57 + i * 3.03), y, -11.56, 1.57, 2.11, 0.14)
      }
    }
    for (let j = -1; j <= 1; j++) {
      const u = x + j * 2.82
      box('#eed5bb', u, 1.37, 19.13, 1.68, 2.22, 0.115)
      put('drum', '#eed5bb', u, 2.43, 19.15, 1.68, 0.12, 1.68, 0, pi / 2)
      box(brass, u, 2.17, 19.25, 0.12, 0.93, 0.13)
    }
  }
  // Six well-separated columns and the open gallery let the shadow of
  // the triangular pediment fall on the recessed upper entrance.
  box(clay, 0, 1.95, 17, 13.81, 3.9, 13.43)
  box(lintel, 0, 3.95, 17, 14, 0.38, 13.7)
  box('#573329', 0, 5.88, 10.66, 4.95, 4.12, 0.41)
  box(glass, 0, 5.83, 10.88, 4.14, 3.49, 0.15)
  for (const i of sides) {
    box(brass, 0.83 * i, 5.88, 11.04, 0.13, 3.51, 0.11)
    cartouche(f, 4.55 * i, 6.47, 10.56, 1.43, 2.33)
  }
  for (let i = 0; i < 6; i++) {
    const x = (i - 2.5) * 2.44
    box(lintel, x, 4.89, 23, 1.23, 1.81, 1.23)
    for (const y of [4.23, 5.82, 12.16]) box(coral, x, y, 23, 1.34, 0.27, 1.34)
    put('drum', coral, x, 9, 23, 0.79, 6.11, 0.79)
    for (let j = 0; j < 3; j++)
      put('drum', brass, x, 11.74 + j * 0.16, 23, 0.88 + j * 0.13, 0.19, 0.88 + j * 0.13)
  }
  barrier(f, -3.66, 6.11, 4.21, 23)
  box(lintel, 0, 12.61, 17.57, 15.53, 0.73, 14.53)
  box(coral, 0, 13.04, 17.57, 15.92, 0.19, 14.78)
  const corner = (x: number, y: number, z: number): [number, number, number] => {
    const [u, v] = at(x, z)
    return [u, y, v]
  }
  b.tri(corner(-7.71, 13, 24.81), corner(7.71, 13, 24.81), corner(0, 16.39, 24.81), clay)
  for (const s of sides) put('box', lintel, s * 3.98, 14.72, 17.61, 8.84, 0.34, 14.89, 0, 0, -s * 0.409)
  panel('GARVAISH', 0, 13.96, 24.97, 6.73, 1.22, clay, cream)
  for (let j = 0; j < 19; j++) {
    const h = 4.1 - j * 0.204
    box('#d2a386', -4.88, h / 2, 23.98 + j * 0.408, 2.12, h, 0.46)
  }
  hedge(f, 2.22, 24.36, 7)
  hedge(f, -11.65, 20.12, 6)
  for (let j = 0; j < 5; j++) person(-3.11 + j * 0.77, 28 + f.rng() * 3)
  // Long white marquee west of the main block and the roadside wing.
  box('#e6dcca', -33, 3.9, -2.5, 28, 7.8, 46)
  for (const s of sides)
    put('box', '#f0eadc', -33 + s * 7.18, 9.08, -2.5, 14.88, 0.27, 46.27, 0, 0, -s * 0.179)
  for (let j = 0; j < 9; j++) {
    box('#c2b5a0', -33, 3.8, -24.33 + j * 5.41, 28.21, 7.6, 0.126)
    box('#e9e0cf', -33, 9.99, -24.33 + j * 5.41, 4, 0.26, 0.18)
  }
  box(clay, 26, 4.43, 35, 11.72, 8.86, 39.6)
  for (const y of [4.19, 8.91]) box(lintel, 26, y, 35, 12, 0.29, 40.14)
  for (let j = 0; j < 8; j++) {
    const z = 17.63 + j * 4.67
    for (const y of [1.76, 5.99]) {
      box(glass, 20.11, y, z, 0.16, 2.34, 2.16)
      put('drum', glass, 20.1, y + 1.13, z, 2.16, 0.16, 2.16, pi / 2, pi / 2)
      box(cream, 19.97, y + 0.53, z, 0.11, 3.32, 0.099)
    }
    if (j < 6) car(16.7, z + 6, pi / 2)
  }
  panel('MCB', 26, 5.37, 54.92, 6.09, 1.45, '#14696a')
  for (let j = 0; j < 4; j++) plant(-21 + j * 2.6, 26.8, 5.78)
  for (let j = 0; j < 4; j++) car(-15 + j * 3, 36.1, 0)
  for (const s of sides) {
    box(coral, s * 7, 1.93, 39.8, 1.2, 3.86, 1.4)
    box(cream, s * 7, 3.89, 39.8, 1.55, 0.29, 1.71)
  }
  box('#376673', 0, 4.51, 39.8, 15.88, 0.77, 2.3)
  panel('GARVAISH LUXURY HOTEL', 0, 4.54, 41.06, 13.33, 0.89, '#295763')
}

// Opposite the market is a housing lane. A dedicated house here has an
// enclosed garage, screened terrace, back stairwell and a tiled roof deck.
// u measures frontage from the middle of each lot, v measures depth from
// the inside face of the gate.
function gardenHome(f: Frame, x: number, n: number) {
  const width = 9.69,
    z = 57.44
  const mirror = [1, -1, 1, 1, -1, 1][n]
  const { put } = f
  const [wall, frame, finish] = [
    ['#d3afa0', '#f2ddbf', '#935746'],
    ['#d6d7d4', '#363c42', '#865b3f'],
    ['#d7c7ab', '#fcf2dd', '#947554'],
    ['#e1e2d8', '#f0eddb', '#627469'],
    ['#bc9980', '#f5e9d8', '#705145'],
    ['#ddc6ad', '#69655f', '#9b673e'],
  ][n]
  const floor = n === 2 ? 1 : 2
  const upper = 3.52 * floor,
    terrace = [2.81, 3.15, 0, 2.16, 2.51, 3.22][n]
  function unit(
    kind: Parameters<Frame['put']>[0],
    color: string,
    u: number,
    y: number,
    v: number,
    w: number,
    h: number,
    d: number,
    pitch = 0,
  ) {
    put(kind, color, x + mirror * u, y, z + v, w, h, d, pi, pitch)
  }
  const box = (color: string, u: number, y: number, v: number, w: number, h: number, d: number) =>
    unit('box', color, u, y, v, w, h, d)
  function window(cx: number, y: number, v: number, w: number, h: number, divisions: number) {
    box(metal, cx, y, v, w + 0.19, h + 0.18, 0.14)
    box(n === 2 ? '#346654' : '#355462', cx, y, v - 0.09, w, h, 0.088)
    for (let j = 1; j < divisions; j++)
      box(frame, cx + w * (j / divisions - 0.5), y, v - 0.154, 0.061, h, 0.06)
    box(frame, cx, y + h * 0.285, v - 0.168, w, 0.065, 0.08)
    box(frame, cx, y + h / 2 + 0.14, v - 0.17, w + 0.44, 0.16, 0.49)
    box(frame, cx, y - h / 2 - 0.12, v - 0.09, w + 0.22, 0.12, 0.29)
  }
  const screen = (u: number, v: number, l: number) => {
    for (let i = 0; i < 4; i++) box(metal, u, 3.86 + 0.22 * i, v, l, 0.044, 0.055)
    const rods = Math.ceil(l / 0.29)
    for (let j = 0; j < rods; j++) box(metal, u + (j / rods - 0.5) * l, 4.11, v, 0.043, 1.11, 0.05)
    box(frame, u, 4.68, v, l, 0.12, 0.14)
  }
  const pots = (u: number, y: number, v: number) => {
    for (const s of sides) {
      unit('drum', s === 1 ? clay : finish, u + 0.27 * s, y + 0.2, v, 0.36, 0.4, 0.36)
      unit('bush', s === 1 ? '#71934f' : green, u + 0.27 * s, y + 0.64, v, 0.52, 0.65, 0.58)
    }
  }
  box('#c8b59f', 0, 0.108, -0.85, width, 0.16, 2.19)
  box('#b8a48f', -2.42, 0.19, -0.69, 4.27, 0.11, 2.23)
  box(wall, 0, 1.76, 11.61, width, 3.52, 14.05)
  box(wall, 2.32, 1.76, 2.95, 4.82, 3.52, 3.43)
  window(2.49, 2.03, 1.22, 2.71, 1.69, 9)
  box(wall, 2.27, 0.81, 0.1, 4.81, 1.62, 0.22)
  box(finish, 2.27, 1.62, 0.1, 4.81, 0.14, 0.32)
  for (let j = 0; j < 4; j++) box(metal, 2.33, 1.84 + j * 0.14, 0.08, 4.82, 0.041, 0.059)
  for (const u of [-4.66, -0.19, 4.66]) {
    box(wall, u, 1.75, 2.32, 0.34, 3.51, 4.65)
    box(finish, u, 1.59, 0.1, 0.39, 3.19, 0.37)
    box(frame, u, 2.97, -0.09, 0.48, 0.2, 0.14)
  }
  box(metal, -2.39, 1.32, 0.13, 4.21, 2.64, 0.13)
  if (n % 2 === 0)
    for (let j = 0; j < 13; j++) box(finish, -4.2 + j * 0.3, 1.38, 0.022, 0.226, 2.27, 0.072)
  else for (let j = 0; j < 11; j++) box(finish, -2.41, 0.35 + j * 0.193, -0.03, 3.97, 0.133, 0.069)
  for (const s of sides) {
    box(metal, -2.39 + s * 0.051, 1.34, -0.03, 0.091, 2.65, 0.08)
    box(brass, -2.39 + s * 0.14, 1.29, -0.099, 0.052, 0.56, 0.07)
  }
  for (let j = 0; j < 21; j++) box(metal, -4.43 + j * 0.203, 2.94, 0.1, 0.049, 0.67, 0.08)
  box(frame, 0, 3.36, 2.21, width, 0.33, 4.79)
  box('#d8cfb9', 0.16, 1.25, -0.101, 0.43, 0.58, 0.152)
  box(metal, 0.16, 1.34, -0.199, 0.32, 0.22, 0.08)
  if (n % 2 === 0) pots(3.71, 0.19, -0.79)
  if (floor === 2) {
    box(wall, 0, 5.28, (18.62 + terrace) / 2, width, 3.52, 18.62 - terrace)
    for (const s of sides) box(wall, s * 4.7, 5.22, terrace / 2, 0.26, 3.47, terrace)
    const large = n === 1 || n === 5
    const outer = large ? terrace : 0.4
    if (!large) {
      box(finish, 2.23, 5.29, (terrace + outer) / 2, 4.85, 3.5, terrace - outer + 0.01)
      box(frame, 4.55, 5.31, 0.12, 0.5, 3.55, 0.31)
      box(frame, -0.15, 5.31, 0.12, 0.31, 3.55, 0.31)
    }
    const count = n === 4 ? 2 : 1
    for (let j = 0; j < count; j++)
      window(
        2.18 + (j - (count - 1) / 2) * 1.88,
        5.33,
        outer - 0.014,
        count === 2 ? 1.18 : 3.09,
        2.12,
        n === 3 ? 5 : 3,
      )
    window(-2.27, 4.86, terrace, 2.52, 2.47, 3)
    if (n === 0) {
      box(wall, -2.31, 4.03, 0.11, 4.8, 1, 0.23)
      box(frame, -2.31, 4.55, 0.11, 4.8, 0.11, 0.41)
      for (let j = 0; j < 8; j++) box(finish, -4.11 + j * 0.53, 4, 0.008, 0.26, 0.61, 0.09)
    } else screen(large ? 0 : -2.4, 0.08, large ? 9.42 : 4.49)
    if (n === 1 || n === 4) {
      for (let j = 0; j < 7; j++) box(finish, -4.42 + j * 0.141, 5.26, 0.38, 0.074, 3.41, 0.21)
      box(frame, 0, 7.07, 0.09, width, 0.43, 0.32)
    }
    if (n === 5 || n === 3) {
      for (let j = 0; j < 4; j++) box(finish, -2.32, 6.16 + j * 0.17, 0.14, 4.71, 0.102, 0.29)
    }
    box(frame, 0, 6.92, terrace / 2, width, 0.33, terrace + 0.26)
    box(finish, 0, 3.68, 0.07, width, 0.22, 0.33)
    pots(-3.78, 3.53, 0.95)
    // Outdoor AC condenser and a short service pipe behind the grille.
    box('#dedccd', -0.95, 6.33, terrace - 0.22, 0.99, 0.68, 0.42)
    unit('drum', metal, -1.02, 6.33, terrace - 0.46, 0.54, 0.048, 0.54, pi / 2)
    for (let j = 0; j < 5; j++) box(cream, -1.02, 6.11 + j * 0.11, terrace - 0.494, 0.51, 0.028, 0.034)
    box('#bab2a3', -0.49, 6.47, terrace - 0.35, 0.068, 0.88, 0.076)
  }
  for (const s of sides) {
    box(wall, 4.74 * s, upper + 0.37, 9.29, 0.19, 0.75, 18.58)
    box(wall, 0, upper + 0.37, 9.29 + 9.18 * s, width, 0.75, 0.2)
    box(metal, s * 0.98, 2.47, 18.69, 0.85, 0.48, 0.13)
    box(frame, s * 0.98, 2.85, 18.8, 1.07, 0.13, 0.39)
    box('#ac9e8b', s * 4.02, upper / 2, 18.72, 0.101, upper, 0.11)
  }
  const stair = n === 3 ? -2.16 : 2.47
  if (floor === 2) {
    box(glass, -1.07, 5.32, 18.69, 1.42, 1.53, 0.11)
    box(cream, -1.07, 6.19, 18.89, 1.81, 0.18, 0.43)
  }
  box(wall, stair, upper + 1.33, 15.77, 3.42, 2.66, 4)
  box(frame, stair, upper + 2.68, 15.77, 3.67, 0.19, 4.34)
  box(metal, stair, upper + 1.07, 13.71, 1, 2.14, 0.16)
  box(glass, stair + 0.96, upper + 1.75, 13.71, 0.54, 0.51, 0.16)
  unit('drum', n % 2 === 0 ? '#436775' : '#d4cbb3', stair, upper + 3.39, 15.03, 1.23, 1.39, 1.23)
  unit('drum', metal, stair, upper + 4.12, 15.03, 0.57, 0.09, 0.57)
  if (n === 1 || n === 4 || n === 2)
    for (let j = -1; j <= 1; j++) {
      unit('box', '#3d6072', -1.72 + j * 1.11, upper + 0.77, 12.63, 1.06, 0.13, 2.32, 0.3)
      for (const s of sides)
        box(metal, -1.72 + j * 1.11, upper + 0.26, 12.63 + s * 0.89, 0.094, s === 1 ? 1.53 : 0.63, 0.083)
    }
}

function shops(
  f: Frame,
  first: number,
  last: number,
  z: number,
  n: number,
  depth: number,
  labels: Record<number, string>,
) {
  const width = (last - first) / n
  const { box, put, panel } = f
  for (let i = 0; i < n; i++) {
    const x = first + (i + 0.5) * width,
      high = i % 5 === 2 ? 10.91 : 7.69
    const color = ['#397370', '#a65041', '#38577b', '#d59b49', '#784539'][i % 5]
    const facade = [cream, '#c2a78b', '#e7dfd4', '#d9ad87'][i % 4]
    box(facade, x, high / 2, z + depth / 2, width - 0.055, high, depth)
    box(glass, x, 1.81, z, width - 0.78, 3.19, 0.16)
    for (const s of sides) {
      box(cream, x + s * width * 0.45, 1.99, z - 0.16, 0.35, 3.97, 0.5)
      box(metal, x + s * width * 0.14, 1.81, z - 0.11, 0.084, 3.22, 0.08)
    }
    box(color, x, 3.99, z - 0.33, width - 0.1, 1.24, 0.53)
    put('box', color, x, 3.17, z - 0.65, width - 0.17, 0.15, 1.34, 0, -0.23)
    box(cream, x, 2.98, z - 1.31, width - 0.1, 0.21, 0.131)
    for (let y = 5.88; y < high; y += 3.37) {
      box(glass, x, y, z, width * 0.73, 1.81, 0.16)
      for (let j = -1; j <= 1; j++) box(metal, x + width * 0.181 * j, y, z - 0.13, 0.087, 1.84, 0.078)
      box(facade, x, y + 1.02, z - 0.27, width * 0.84, 0.18, 0.73)
    }
    box(facade, x, high, z + depth / 2, width, 0.29, depth + 0.24)
    for (const s of sides)
      box(facade, x, high + 0.33, z + depth / 2 + (depth / 2 - 0.12) * s, width, 0.61, 0.17)
    if (i % 2 === 1) box('#b7afa1', x, high + 1.22, z + depth - 2, 2.35, 2.44, 3.19)
    // Service elevations back onto the next housing strip. Keep return
    // walls solid except at the two ends of each market run.
    box(metal, x - 0.42, 2.04, z + depth + 0.06, 1.23, 0.83, 0.12)
    box(glass, x + 0.62, 5.91, z + depth + 0.07, 1.62, 1.37, 0.14)
    box(facade, x + 0.62, 6.72, z + depth + 0.28, 2.04, 0.18, 0.62)
    box('#a0917c', x - width * 0.38, high / 2, z + depth + 0.14, 0.12, high, 0.13)
    if (i === 0 || i === n - 1) {
      const side = i === 0 ? -1 : 1
      for (const y of [2.16, 5.87])
        for (let j = 0; j < 3; j++) {
          const tz = z + 3.11 + j * 4
          box(metal, x + (side * width) / 2, y, tz, 0.14, 1.94, 2.39)
          box(cream, x + side * (width / 2 + 0.13), y, tz, 0.14, 1.95, 0.09)
          box(facade, x + side * (width / 2 + 0.29), y + 1.13, tz, 0.76, 0.18, 2.67)
        }
    }
    if (labels[i]) panel(labels[i], x, 4, z - 0.64, width - 0.29, 1.09, color, cream, pi)
    if (i % 3 === 1) f.person(x - 0.41, z - 1.59)
  }
}

export function edenbilal(b: Batch) {
  const grid = -0.731
  const f = site(b, 491, grid)
  const { box, plant, lamp, person } = f
  box('#d4c7ac', -5.1, 0.127, -17.39, 33, 0.18, 26.34)
  const [x, z] = f.at(-6, -17.46)
  const a = 1.41
  const h = site(b, 784, a)
  const u = x * Math.cos(a) - z * Math.sin(a),
    v = x * Math.sin(a) + z * Math.cos(a)
  const emerald = '#387471'
  h.box(cream, u, 4.38, v, 17.7, 8.76, 14.12)
  h.box('#e1c492', u, 8.77, v, 18.16, 0.39, 14.57)
  for (let i = -2; i <= 2; i++) {
    const p = u + i * 3.2
    h.box(glass, p, 2.61, v + 7.1, 2.31, 3.93, 0.23)
    h.put('drum', glass, p, 4.6, v + 7.1, 2.31, 0.23, 2.31, 0, pi / 2)
    h.box(cream, p, 3.12, v + 7.25, 0.093, 4.99, 0.09)
    h.box(emerald, p, 6.67, v + 7.09, 2.11, 0.93, 0.25)
    for (const s of sides) h.box('#b7a889', p + s * 1.39, 4.22, v + 7.27, 0.29, 8.44, 0.51)
    h.box(emerald, p, 4.4, v - 7.12, 1.55, 3.66, 0.15)
  }
  for (const s of sides) {
    h.box(cream, u, 9.26, v + s * 6.97, 17.81, 0.74, 0.24)
    h.box(cream, u + s * 8.76, 9.26, v, 0.22, 0.74, 14)
    for (let i = -1; i <= 1; i++) {
      h.box(glass, u + s * 8.91, 3.92, v + i * 4.11, 0.15, 4.55, 2.06)
      h.box(cream, u + s * 9.12, 6.39, v + i * 4.11, 0.74, 0.29, 2.6)
    }
  }
  h.panel('جامع مسجد بلال', u, 7.97, v + 7.62, 8.16, 1.16, emerald)
  h.disk('#dbcdaf', u, 9.77, v, 6.95, 1.77)
  h.put('bush', '#698d9d', u, 10.53, v, 6.86, 6.41, 6.86)
  h.put('drum', brass, u, 13.84, v, 0.12, 2.01, 0.12)
  h.put('ball', brass, u, 14.19, v, 0.53, 0.59, 0.53)
  for (let i = 0; i < 5; i++)
    h.box('#beb9ad', u, 0.47 - i * 0.071, v + 7.38 + 0.34 * i, 6.17, 0.86 - 0.146 * i, 0.36)
  f.put('drum', cream, 8.77, 8.91, -7.45, 1.94, 17.82, 1.94)
  for (const y of [3.69, 10.45, 15.65, 17.77]) f.disk(emerald, 8.77, y, -7.45, 2.61, 0.48)
  f.put('bush', emerald, 8.77, 17.69, -7.45, 2.24, 2.9, 2.24)
  f.put('drum', brass, 8.77, 19.22, -7.45, 0.096, 1.42, 0.096)
  for (let i = 0; i < 7; i++) person(5 + f.rng() * 3.5, -17 + f.rng() * 11)
  hedge(f, -14.5, -5.69, 8)
  plant(-18, -27.67, 6.4)
  // Two elongated greens along the road meet across the divided avenue.
  for (const [a, b] of [
    [-138, -4],
    [16, 156],
  ]) {
    const mid = (a + b) / 2
    box('#b8aa84', 29.29, 0.103, mid, 22.29, 0.16, b - a)
    box('#a3a065', 29.29, 0.189, mid, 20.05, 0.12, b - a - 2.8)
    for (const s of sides) {
      box('#dcc295', 29.29 + s * 9.77, 0.27, mid, 1.28, 0.057, b - a - 3)
      for (let j = 0; j < 6; j++) plant(29.3 + s * 8.17, a + 13 + j * 21.41, 3.71 + f.rng() * 2.3)
    }
    for (let j = 0; j < 5; j++) {
      const v = a + 17 + j * 24
      if (j % 2 === 1) plant(27.3, v, 3.71)
      box('#80583d', 37, 0.62, v, 0.71, 0.26, 2.16)
      for (const s of sides) box(metal, 37, 0.4, v + s * 0.82, 0.46, 0.43, 0.15)
      person(19.54, v)
    }
  }
  for (const [a, b] of [
    [-154, 8],
    [21, 82],
    [91, 134],
  ]) {
    box('#c5b291', (a + b) / 2, 0.112, 6.35, b - a, 0.18, 4.19)
    box('#8c9b57', (a + b) / 2, 0.23, 6.35, b - a - 0.66, 0.11, 3.61)
    for (let x = a + 4; x < b - 3; x += 19) {
      lamp(x, 6.29)
      plant(x + 3.41, 6.29, 3.66 + f.rng() * 1.23)
    }
  }
  shops(f, -90, 10.71, 16.84, 15, 14.91, { 14: 'HOME MART' })
  for (let i = 0; i < 6; i++) gardenHome(f, -85.83 + 9.81 * i, i)
}

function fuel(f: Frame, x: number, z: number, shell: boolean) {
  const { box, panel, put, car } = f
  const fuel = shell ? '#c74630' : '#256491',
    line = shell ? '#ffd44f' : '#7bad47',
    light = '#f3f0e3'
  // Long island set within the return loop on each side of the college.
  const length = shell ? 30 : 26
  box('#b3b1ac', x, 0.09, z, 22, 0.11, length + 2)
  box(light, x, 5.13, z, 13.09, 0.87, length)
  box(fuel, x, 5.21, z, 13.25, 0.59, length + 0.11)
  box(line, x, 5.49, z, 13.32, 0.23, length + 0.19)
  for (let i = -1; i <= 1; i++) {
    const v = z + i * length * 0.31
    box('#737576', x, 0.31, v, 2.33, 0.43, 5.67)
    box(fuel, x, 2.54, v, 0.66, 4.72, 0.76)
    for (const t of sides) {
      box(light, x, 1.24, v + t * 1.66, 1.31, 1.59, 0.95)
      box(line, x, 0.88, v + t * 1.66, 1.34, 0.42, 0.99)
      for (const s of sides) {
        box(metal, x + s * 0.666, 1.61, v + t * 1.66, 0.08, 0.51, 0.74)
        put('drum', brass, x + s * 0.87, 0.97, v + t * 2.42, 0.11, 1.31, 0.11)
      }
    }
    if (i !== 1) car(x + (i === 0 ? 3.2 : -3.2), v + 0.83, i === 0 ? 0 : pi)
  }
  box(fuel, x + 6.46, 3.37, z + length / 2, 0.5, 6.74, 0.41)
  box(light, x + 6.46, 6.51, z + length / 2, 3.51, 2.38, 0.58)
  panel(
    shell ? 'SHELL' : 'PSO',
    x + 6.46,
    6.49,
    z + length / 2 + 0.33,
    3.28,
    1.66,
    shell ? '#ffdf4a' : fuel,
    shell ? fuel : cream,
  )
  panel(shell ? 'Shell' : 'Pakistan State Oil', x, 5.16, z + length / 2 + 0.16, 6.1, 0.77, fuel, light)
}

export function najaf(b: Batch) {
  const f = site(b, 867, -0.72),
    { box, panel, plant, person, car } = f
  fuel(f, -66.22, -6.52, false)
  fuel(f, 91.04, -8.31, true)
  box('#cdc0a6', -7.59, 0.109, -12.45, 47.91, 0.152, 38.66)
  // OSM identifies the institution on Jaranwala Road. Keep separate
  // rear and narrow side wings around an open entry court.
  function wing(x: number, z: number, w: number, d: number, h: number) {
    const red = '#9f4534'
    box(red, x, h / 2, z, w, h, d)
    for (let j = 0; j < 3; j++) {
      const y = ((j + 0.54) * h) / 3
      for (const s of sides) {
        const count = Math.floor(w / 3.12)
        for (let k = 0; k < count; k++) {
          const u = x + ((k + 0.5) / count - 0.5) * w
          box(glass, u, y, z + (s * d) / 2, 1.84, 1.9, 0.14)
          box(cream, u, y, z + s * (d / 2 + 0.09), 0.081, 1.91, 0.11)
          box(cream, u, y + 1.09, z + s * (d / 2 + 0.23), 2.42, 0.15, 0.62)
        }
        const depth = Math.floor(d / 3.41)
        for (let k = 0; k < depth; k++) {
          const v = z + ((k + 0.5) / depth - 0.5) * d
          box(glass, x + (s * w) / 2, y, v, 0.13, 1.87, 2.18)
          box(cream, x + s * (w / 2 + 0.18), y + 1.11, v, 0.65, 0.16, 2.51)
        }
      }
      box(cream, x, ((j + 1) * h) / 3, z, w + 0.36, 0.24, d + 0.32)
    }
    for (const s of sides) {
      box(red, x, h + 0.38, z + s * (d / 2 - 0.15), w, 0.69, 0.29)
      box(red, x + s * (w / 2 - 0.15), h + 0.38, z, 0.29, 0.69, d)
    }
    box(cream, x, h + 0.96, z, 3.81, 1.89, 4.11)
  }
  wing(-17, -25, 13, 12, 10.74)
  wing(-19.58, -6.53, 10.43, 22.72, 11.31)
  wing(5.03, -18, 17.48, 18.71, 10.83)
  box('#b36d4a', -6, 1.06, 5.41, 16.51, 2.12, 0.43)
  box('#b36d4a', 12.33, 1.06, 5.41, 7.41, 2.12, 0.43)
  for (const s of sides) {
    box(cream, 5.29 + s * 3.34, 2.64, 5.11, 0.68, 5.28, 0.78)
    box(metal, 5.29 + s * 2.82, 1.67, 3.82, 0.19, 3.11, 2.54)
  }
  box('#214771', 5.29, 5.21, 5.11, 13.17, 1.34, 1.16)
  panel('PUNJAB COLLEGE', 5.29, 5.24, 5.79, 12.89, 1.28, '#214771', cream)
  for (let j = 0; j < 6; j++) person(4 + f.rng() * 3.63, 7 + f.rng() * 2.46)
  for (let j = 0; j < 4; j++) plant(-10.5 + 3.01 * j, 3.42, 3.71 + j * 0.57)
  for (let j = 0; j < 4; j++) car(-24 + j * 3.58, 9.26, 0)
  // Street-facing banks and corner shops on the residential side.
  shops(f, 71.28, 122.78, 38.86, 7, 16.79, { 3: 'HBL' })
  shops(f, 124.35, 162.54, 38.86, 5, 16.93, { 3: 'CARE PHARMACY' })
  for (let j = 0; j < 5; j++) f.lamp(-41.24 + j * 26.7, 23.94 + j * 0.19)
}
