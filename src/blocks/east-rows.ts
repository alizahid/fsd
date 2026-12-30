import { Batch } from '../geometry'
import { site } from './kohinoor'

// OSM's avenue grid runs SE. The hall and its dome follow a different axis,
// with the main windows looking east. Distances are local metres.
const grid = -0.73,
  axis = 1.404,
  pi = Math.PI,
  tau = 2 * pi,
  both = [-1, 1]
const brick = '#b76242',
  dark = '#6d3528',
  stone = '#efdac0',
  cream = '#fff3da',
  glass = '#385a64',
  slate = '#404e50',
  ochre = '#cf8645',
  leaf = '#729643'
type Frame = ReturnType<typeof site>
type XY = [number, number]

function hedge(f: Frame, a: XY, z: XY) {
  const dx = z[0] - a[0],
    dz = z[1] - a[1],
    n = Math.ceil(Math.hypot(dx, dz) / 1.35)
  const theta = Math.atan2(-dz, dx)
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n
    f.put('bush', i % 2 ? leaf : '#80a44d', a[0] + t * dx, 0.67, a[1] + t * dz, 1.61, 1.12, 1.13, theta)
  }
}
function median(f: Frame, start: XY, end: XY) {
  const dx = end[0] - start[0],
    dz = end[1] - start[1],
    len = Math.hypot(dx, dz)
  f.strip(start, end, '#ecdab9', 0.142, 3.47, 0.18)
  f.strip(start, end, '#89a558', 0.207, 3.17, 0.15)
  hedge(f, start, end)
  for (let j = 8; j < len - 3; j += 22) {
    const x = start[0] + (dx * j) / len,
      z = start[1] + (dz * j) / len
    f.lamp(x, z)
    f.plant(x + (dx * 6) / len, z + (dz * 6) / len, 3.39 + f.rng() * 1.64)
  }
}
function hall(b: Batch, ox: number, oz: number, large: boolean) {
  const f = site(b, 501, axis),
    { box, put, disk, panel } = f
  const ux = ox * Math.cos(axis) - oz * Math.sin(axis),
    vz = ox * Math.sin(axis) + oz * Math.cos(axis)
  const x = (i: number) => ux + i,
    z = (i: number) => vz + i
  const w = large ? 21 : 16,
    d = large ? 19 : 14,
    h = large ? 10.63 : 7.3
  const reach = d / 2
  box(stone, ux, h / 2, vz, w, h, d)
  box('#d3baa4', ux, 0.53, vz, w + 0.63, 1.06, d + 0.7)
  box(cream, ux, h, vz, w + 0.16, 0.21, d + 0.13)
  for (let j = -1; j <= 1; j++) {
    const u = x(j * w * 0.185)
    box(glass, u, 2.68, z(reach + 0.03), w * 0.131, 3.32, 0.12)
    for (const s of both) {
      put('box', glass, u + 0.65 * s, 4.25, z(reach + 0.04), 1.42, 0.97, 0.11, 0, 0, -0.63 * s)
      box(stone, u + s * w * 0.048, 2.67, z(reach + 0.14), 0.084, 3.35, 0.11)
    }
    box(stone, u, 2.68, z(reach + 0.14), 0.111, 3.48, 0.13)
    box(stone, u, 3.59, z(reach + 0.14), w * 0.13, 0.11, 0.13)
    if (large) {
      box(dark, u, 7.95, z(reach + 0.09), 3.29, 3.76, 0.16)
      box(glass, u, 7.89, z(reach + 0.2), 3.01, 3.31, 0.091)
      for (let k = 0; k < 4; k++) box('#889998', u, 8.51 + 0.21 * k, z(reach + 0.28), 2.98, 0.084, 0.088)
      box(slate, u, 7.41, z(reach + 0.31), 0.12, 2.58, 0.08)
    }
  }
  for (let i = -1.5; i <= 1.5; i++)
    box(cream, x(i * w * 0.185), h / 2, z(reach + 0.36), 0.58, h + 0.12, 0.65)
  for (const s of both) {
    const u = x(s * (w * 0.404))
    box(brick, u, h * 0.429, z(reach - 0.96), w * 0.19, h * 0.855, 3.83)
    for (let j = 0; j < h * 4.2; j++)
      box('#8b4938', u, 0.32 + j * 0.19, z(reach + 0.965), w * 0.19, 0.023, 0.025)
    box(cream, u, h * 0.855, z(reach - 0.96), w * 0.195, 0.22, 3.87)
    // Visible side and rear walls have tall recessed pairs and stone reveals.
    for (let j = 0; j < 4; j++) {
      const v = z(-reach + 2.03 + (j * (d - 4.5)) / 4)
      box(brick, x((s * w) / 2), h * 0.427, v, 0.34, h * 0.86, 2.82)
      box(glass, x(s * (w / 2 + 0.21)), h * 0.46, v, 0.13, h * 0.56, 1.99)
      box(stone, x(s * (w / 2 + 0.28)), h * 0.46, v, 0.15, h * 0.56, 0.09)
      box(cream, x(s * (w / 2 + 0.39)), h * 0.75, v, 0.72, 0.26, 2.36)
    }
    for (let j = -1; j <= 1; j++)
      box(glass, x(s * w * 0.29 + 2.28 * j), h * 0.48, z(-reach - 0.05), 1.65, h * 0.44, 0.141)
    box(cream, x(s * (w / 2 - 0.11)), h + 0.35, vz, 0.28, 0.66, d)
    box(cream, ux, h + 0.35, z(s * (d / 2 - 0.11)), w, 0.66, 0.28)
  }
  box(cream, ux, h * 0.523, z(reach + 0.24), w * 0.565, 0.44, 0.41)
  const diameter = large ? 12.84 : 7.74
  disk(stone, ux, h + 0.48, vz, diameter + 0.57, 1.29)
  disk(cream, ux, h + 1.1, vz, diameter + 0.88, 0.28)
  put('bush', cream, ux, h + 0.99, vz, diameter, diameter * 0.88, diameter)
  put('drum', ochre, ux, h + diameter * 0.44 + 1.36, vz, 0.15, 1.71, 0.15)
  for (let i = 0; i < 3; i++)
    put(
      'ball',
      ochre,
      ux,
      h + diameter * 0.44 + 1.57 + i * 0.31,
      vz,
      0.48 - 0.09 * i,
      0.57 - 0.1 * i,
      0.48 - 0.09 * i,
    )
  for (let j = 0; j < 4; j++)
    box('#d9c6aa', ux, 0.69 - j * 0.17, z(reach + 0.69 + j * 0.37), w * 0.43, 0.98 - j * 0.24, 0.42)
  // Brick plinth, pale shaft and projecting muezzin's balcony.
  const m = x(large ? -13.5 : -9.32),
    v = z(large ? 6.7 : 1.57),
    height = large ? 22.9 : 14.36
  box(brick, m, 1.75, v, 2.68, 3.5, 2.68)
  box(stone, m, height * 0.46, v, 2.1, height * 0.78, 2.13)
  for (const side of both) {
    box(cream, m + side * 0.83, height * 0.48, v + 1.07, 0.18, height * 0.68, 0.15)
    box(cream, m + 1.07, height * 0.48, v + side * 0.83, 0.15, height * 0.68, 0.18)
  }
  box(brick, m, height * 0.82, v, 3.02, 2.49, 3.02)
  box(cream, m, height * 0.886, v, 3.28, 0.25, 3.28)
  put('drum', stone, m, height * 0.94, v, 2.06, height * 0.106, 2.06)
  put('bush', cream, m, height * 0.994, v, 2.08, 2.4, 2.08)
  put('drum', ochre, m, height + 1.22, v, 0.12, 1.64, 0.12)
  if (large) panel('جامع مسجد الحق', ux, 5.55, z(reach + 0.88), 7.11, 1.09, '#325e50', cream)
}

export function edenmosque(b: Batch) {
  const f = site(b, 232, grid)
  const { box, plant, person, car } = f
  box('#d4bf9f', 1, 0.124, -0.5, 43, 0.21, 40.51)
  for (const i of both) {
    box(brick, -1, 0.51, i * 19.36, 39, 0.94, 0.32)
    box(stone, -1, 1, i * 19.36, 39, 0.16, 0.41)
    box(brick, 20, 0.54, i * 12.29, 0.39, 1.04, 13.82)
    box(cream, 20, 1.15, i * 12.29, 0.44, 0.16, 13.82)
    hedge(f, [18.82, i * 8], [18.82, i * 18.37])
    plant(-17.48, i * 16.22, 5.52)
    plant(16.86, i * 16.22, 4.87)
    for (let j = 0; j < 3; j++) car(23.32, (7.18 + j * 3.8) * i, pi / 2)
  }
  hall(b, 0, 0, true)
  for (let i = 0; i < 5; i++) person(18.8 + i, 1.75 - i * 0.68)
  // Narrow planted median on the street-facing side, interrupted at the junction.
  median(f, [33, -117], [33, 27])
  median(f, [33, 46], [32.26, 103])
  // Park near the southern crossing, with the bent internal walk.
  box('#9cb365', 60, 0.116, 55, 35, 0.15, 29)
  f.strip([43, 49], [58, 49], '#d3bd95', 0.195, 1.74, 0.11)
  f.strip([58, 49], [67, 54], '#d3bd95', 0.195, 1.74, 0.11)
  f.strip([67, 54], [67, 66], '#d3bd95', 0.195, 1.74, 0.11)
  for (let i = 0; i < 5; i++) plant(48 + 4.36 * i, 43.44, 4.44 + (i % 3))
  for (let i = 0; i < 4; i++) plant(46.43 + 5 * i, 64.41, 6.44)
}

function games(f: Frame) {
  const { box, put, person, plant } = f
  // The enclosure is east of the F-block mosque, against the outside road.
  box('#c3a477', 139.5, 0.107, -96, 49, 0.16, 78)
  box('#b6a866', 139.5, 0.221, -116, 47, 0.093, 37.22)
  box('#d5be90', 139.5, 0.294, -116, 22.17, 0.08, 3.47)
  box('#387b71', 134.9, 0.193, -76.21, 23.8, 0.142, 31.55)
  box('#467392', 155.07, 0.193, -76.21, 14.36, 0.142, 31.55)
  for (const [cx, w, d] of [
    [134.9, 20.72, 27],
    [155.07, 10.72, 22],
  ]) {
    for (const s of both) {
      box(cream, cx + (s * w) / 2, 0.283, -76.21, 0.113, 0.04, d)
      box(cream, cx, 0.283, -76.21 + (s * d) / 2, w, 0.04, 0.113)
      box(cream, cx, 0.283, -76.21 + s * d * 0.286, w, 0.04, 0.12)
      put('drum', slate, cx + s * (w / 2 + 0.57), 0.98, -76.21, 0.116, 1.67, 0.116)
      person(cx + s * 1.94, -76.21 + s * d * 0.37)
    }
    for (let i = 0; i < 7; i++)
      box(i === 6 ? cream : slate, cx, 0.36 + i * 0.179, -76.21, w + 1.14, 0.046, 0.047)
  }
  for (const i of both) {
    for (let j = 0; j < 16; j++)
      put('drum', slate, 139.5 + i * 24.07, 1.89, -133.73 + j * 5, 0.104, 3.84, 0.104)
    for (let j = 0; j < 10; j++)
      box('#627067', 139.5 + i * 24.07, 0.34 + j * 0.372, -96, 0.03, 0.022, 77)
    box(cream, 139.5 + i * 9.62, 0.74, -116, 0.097, 1.11, 0.64)
    for (const z of [-131, -95, -60]) f.lamp(139.5 + i * 23.61, z)
  }
  for (let j = 0; j < 9; j++) plant(118.49, -91.13 + j * 3.58, 3.43 + f.rng() * 2.1)
}

export function edencircle(b: Batch) {
  const f = site(b, 478, grid)
  const { disk, put, box, plant, person } = f
  disk('#e7d4b0', 0, 0.228, 0, 61.76, 0.39)
  disk('#6e9752', 0, 0.429, 0, 60.29, 0.29)
  disk('#d3ba8d', 0, 0.524, 0, 24.16, 0.27)
  disk('#749449', 0, 0.74, 0, 19.33, 0.31)
  disk('#d6b988', 0, 1.08, 0, 12.24, 0.62)
  disk('#948367', 0, 1.42, 0, 10.78, 0.48)
  disk('#719888', 0, 1.68, 0, 9.89, 0.11)
  for (let k = 0; k < 4; k++) disk('#c1a778', 0, 1.99 + k * 0.54, 0, 5.91 - k * 1.17, 0.66)
  for (let i = 0; i < 82; i++) {
    const a = (i * tau) / 82
    put(
      'bush',
      i % 3 === 1 ? '#588342' : '#87ac4e',
      Math.sin(a) * 27.78,
      1.02,
      Math.cos(a) * 27.78,
      2.84,
      1.47,
      2.14,
      a,
    )
    if (i % 4 === 1)
      put('bush', '#c08455', Math.sin(a) * 25.58, 1.03, Math.cos(a) * 25.58, 2.28, 1.09, 1.77, a)
  }
  for (let i = 0; i < 12; i++) {
    const a = (i * pi) / 6 + 0.24
    if (i % 3 !== 1) plant(Math.sin(a) * 22.47, Math.cos(a) * 22.47, 4.12 + f.rng() * 2.88)
    if (i % 3 === 1) person(Math.sin(a) * 11, Math.cos(a) * 11)
    put('bush', leaf, Math.sin(a) * 8.49, 1, Math.cos(a) * 8.49, 4.46, 0.92, 1.94, a)
  }
  // Jinnah Avenue and its smaller offset circular junction.
  median(f, [-165, 2.66], [-41, -1.49])
  median(f, [40, 0.53], [157, 1.5])
  median(f, [-179.5, -9], [-179.5, -166])
  median(f, [-181.4, 12], [-180.43, 94])
  disk(stone, -179.7, 0.21, 0.72, 11.14, 0.36)
  disk(leaf, -179.7, 0.36, 0.72, 10, 0.34)
  plant(-179.7, 0.72, 5.33)
  const ox = -61.05,
    oz = 23.01
  box('#dbceb3', ox - 3.55, 0.14, oz, 28, 0.16, 28.25)
  const [x, z] = f.at(ox, oz)
  hall(b, x, z, false)
  for (let j = 0; j < 4; j++) plant(-77.33, 12 + j * 5.44, 4.64)
  // Four connected rows line the square. The fifth turns the corner
  // towards the small mosque. Keep the alley openings on all four sides.
  function shops(x: number, z: number, yaw: number, count: number, width: number, depth: number) {
    const c = Math.cos(yaw),
      s = Math.sin(yaw)
    const awnings = ['#386763', '#9d422e', '#c89145', '#354f62', '#536345']
    for (let j = 0; j < count; j++) {
      const u = (j - (count - 1) / 2) * width
      const h = j % 3 === 1 ? 7.82 : 7.36
      const ledge = depth / 2
      const unit = (color: string, i: number, y: number, v: number, w: number, l: number, d: number) =>
        f.box(color, x + (u + i) * c + v * s, y, z - (u + i) * s + v * c, w, l, d, yaw)
      unit(j % 2 ? '#d0b695' : '#bb916c', 0, h / 2, 0, width - 0.02, h, depth)
      unit(glass, 0, 2, ledge, width - 0.81, 3.6, 0.13)
      unit(glass, 0, 5.81, ledge, width - 1.43, 1.86, 0.13)
      for (const side of both) {
        unit(stone, side * (width / 2 - 0.22), 3.68, ledge + 0.14, 0.29, 7.34, 0.42)
        unit(cream, side * width * 0.14, 5.81, ledge + 0.105, 0.07, 1.87, 0.084)
      }
      unit(awnings[j % 5], 0, 4.11, ledge + 0.23, width - 0.19, 0.98, 0.63)
      unit(cream, 0, 3.52, ledge + 0.34, width - 0.12, 0.11, 0.88)
      unit(cream, 0, h, 0, width, 0.31, depth + 0.14)
    }
  }
  shops(-21, 48.69, pi, 5, 6.21, 9)
  shops(-21, -43.32, 0, 4, 7.95, 9.91)
  shops(26.55, 48.33, pi, 4, 5.89, 9.92)
  shops(47.61, 32.15, -pi / 2, 6, 6.87, 9.3)
  shops(-46.08, 26.84, pi / 2, 5, 6.65, 8.15)
  games(f)
}

export function edenpark(b: Batch) {
  const f = site(b, 139, grid)
  const { box, put, plant, person, strip } = f
  box('#95ae61', 1, 0.103, 2, 66, 0.13, 47.42)
  // Irregular, kidney-shaped walking loop. Use smooth cubic interpolation so
  // the bends read as continuous curves at pedestrian scale.
  const loop: XY[] = [
    [-29, 19],
    [-31, 14],
    [-29, 8],
    [-23, 5],
    [-15, 7],
    [-9, 5],
    [3, -14],
    [12, -19],
    [23, -18],
    [28, -12],
    [31, 8],
    [29, 18],
    [22, 21],
    [9, 17],
    [-1, 11],
    [-17, 20],
  ]
  const point = (n: number) => loop[(n + loop.length) % loop.length]
  for (let i = 0; i < loop.length; i++) {
    const at = (t: number): XY => {
      const coord = (k: number) => {
        const [a, b, c, d] = [point(i - 1)[k], point(i)[k], point(i + 1)[k], point(i + 2)[k]]
        return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (-a + 3 * b - 3 * c + d)))
      }
      return [coord(0), coord(1)]
    }
    for (let j = 0; j < 6; j++) strip(at(j / 6), at((j + 1) / 6), '#dfc9a3', 0.204, 2.17, 0.149)
    if (i % 2 === 1) person(...at(0.5))
    if (i % 4 === 2) f.lamp(point(i)[0] + 1.91, point(i)[1] + 1.87)
  }
  for (const [x, z] of [
    [-28, -16],
    [-18, -13],
    [-6, -14],
    [31, -15],
    [22, 15],
    [12, 9],
    [-22, 11],
    [1, 21],
  ]) {
    plant(x, z, 4.65 + f.rng() * 2.99)
    box('#895f43', x + 1.6, 0.69, z, 2.03, 0.22, 0.53)
    box('#976c4a', x + 1.6, 1.01, z - 0.24, 2.03, 0.53, 0.08)
    for (const s of both) box(slate, x + 1.6 + s * 0.83, 0.48, z, 0.14, 0.57, 0.49)
  }
  // Children's play corner set apart from the walking circuit.
  box('#dfb573', -21, 0.19, -5, 16, 0.14, 11.35)
  for (const s of both) {
    box('#367f76', -21 + s * 3.45, 2, -5, 0.22, 3.78, 0.22)
    for (const k of both) box(slate, -21 + s * 1.61 + k * 0.56, 2.41, -5, 0.043, 2.64, 0.043)
    box('#db6e31', -21 + s * 1.61, 1.04, -5, 1.24, 0.15, 0.45)
  }
  box('#496972', -21, 3.85, -5, 7.11, 0.25, 0.25)
  for (let j = 0; j < 11; j++) {
    const a = (j * tau) / 11
    put('bush', leaf, 13 + 4.68 * Math.cos(a), 0.72, -3.14 + 4 * Math.sin(a), 2.95, 1.21, 2.11, -a)
  }
  for (let j = 0; j < 21; j++) {
    const a = (j * tau) / 21
    put(
      'ball',
      j % 2 ? '#d87572' : '#f1ba65',
      13 + 3.64 * Math.cos(a),
      0.86,
      -3.14 + 3.21 * Math.sin(a),
      0.97,
      0.96,
      0.95,
      -a,
    )
  }
  median(f, [-78, -30], [55, -30])
  median(f, [76, -30], [251, -30])
  median(f, [-93.61, 2], [-92.46, 78])
  median(f, [-92.46, 96], [-92.21, 189])
}
