import { Batch } from '../geometry'
import { site } from './kohinoor'
import civic from '../../blocks/civic.json'

const pi = Math.PI,
  glass = '#304555',
  ivory = '#f6ecd6',
  iron = '#36454a',
  cedar = '#803d2c',
  sand = '#d0ba9e',
  hedge = '#528444',
  green = '#13674e'
const sides = [-1, 1]

// Red brick screens at Bilal Chowk. Deep window reveals and separate corner
// masses keep the street elevations legible from both approach directions.
export function sitara(b: Batch) {
  const { box, put, panel, plant, car, person, rng } = site(b, 76, 0.72)
  const brick = '#ad553f',
    rust = '#bd6149'
  box('#b9af9b', 0, 0.079, 1.5, 43, 0.134, 34)
  box(cedar, 0, 10.97, -2, 39.2, 21.85, 21.5)
  box('#bfa794', 0, 22, -2, 39.4, 0.22, 21.63)
  box(brick, 5, 23, -7, 7, 2, 4)
  box(sand, 5, 24.06, -7, 7.4, 0.25, 4.4)
  for (const [x, n, face] of [
    [-13.2, 6, 12.5],
    [0, 5, 10.25],
    [13.2, 6, 12.5],
  ]) {
    const w = n * 1.91 + 1.05
    box(brick, x, 13.41, face - 2.27, w, 17.82, 4.54)
    box(cedar, x, 4.34, face - 2.12, w, 0.29, 4.6)
    box(rust, x, 22.42, face - 2.17, w + 0.08, 0.25, 4.5)
    for (let i = 0; i < n; i++) {
      const u = x + (i - (n - 1) / 2) * 1.91
      for (let k = 0; k < 4; k++) {
        const y = 6.68 + 3.9 * k
        box(cedar, u, y, face + 0.03, 1.1, 2.51, 0.09)
        box(glass, u, y, face + 0.087, 0.89, 2.36, 0.07)
        box(rng() < 0.35 ? '#8eaaa9' : '#496474', u, y + 0.43, face + 0.138, 0.8, 1.29, 0.034)
        box(rust, u, y - 1.26, face + 0.114, 1.13, 0.085, 0.23)
        box('#723424', u - 0.52, y, face + 0.07, 0.09, 2.5, 0.14)
      }
    }
    for (let j = 0; j < 34; j++) box('#a9523c', x, 4.75 + j * 0.51, face + 0.008, w, 0.027, 0.016)
    for (const s of sides) {
      box(brick, x + s * (w / 2 - 0.55), 2.15, face - 0.8, 1.1, 4.3, 1.6)
      box(cedar, x + s * (w / 2 - 0.25), 2.15, face - 0.08, 0.11, 4.21, 0.2)
    }
    box(glass, x, 2.08, 8.84, w - 1.7, 3.68, 0.21)
    for (let k = -3; k <= 3; k++) box('#857760', x + k * 1.39, 2.14, 8.99, 0.085, 3.83, 0.11)
    for (let k = 0; k < 4; k++)
      box('#d4bd9f', x, 0.4 - 0.077 * k, face + 0.25 + k * 0.37, w - 0.7, 0.68 - 0.15 * k, 0.44)
  }
  for (const s of sides) {
    box(brick, s * 19.56, 11, -2, 0.49, 21.92, 21.28)
    for (let j = 0; j < 5; j++)
      for (let k = 0; k < 4; k++) {
        box(cedar, s * 19.84, 6.67 + 3.9 * k, 4 - j * 3, 0.14, 2.4, 1.64)
        box(glass, s * 19.92, 6.66 + 3.9 * k, 4 - j * 3, 0.06, 2.21, 1.43)
      }
    for (let j = 0; j < 7; j++) box('#49525a', s * (j * 2.37 + 2), 11, -12.81, 1.36, 15, 0.14)
  }
  panel('SITARA TOWER', 0, 5.03, 10.38, 9.94, 1.26, brick)
  panel('First Women Bank', -13.2, 4.42, 12.61, 11.9, 0.83, '#288998')
  for (let j = 0; j < 7; j++) {
    box('#ae9a87', -13 + j * 3.51, 22.54, -8.41, 1.71, 0.99, 1.48)
    put('drum', '#63635f', -13 + j * 3.51, 23.06, -8.41, 1, 0.08, 1)
  }
  for (const s of sides) {
    for (let j = 0; j < 12; j++) put('bush', hedge, s * (5.58 + j * 1.34), 0.98, 17.44, 1.93, 1.63, 1.28)
    plant(s * 6.42, 16.25, 5.84)
    car(12.64 * s, 15.5, pi / 2)
    person(2.4 * s, 13.84)
  }
}

export function bc(b: Batch) {
  const { box, panel, put, person, car } = site(b, 116, 0.728)
  const red = '#ab624b',
    sill = '#c28a6b'
  // South corner cut on the diagonal, with a shared gallery at ground level.
  box('#b6aaa1', 0, 0.075, 0, 31, 0.129, 16.73)
  box(red, 0.9, 9.91, -1, 27, 19.28, 11.73)
  box(red, 3.4, 9.9, 4.94, 22, 19.25, 4.32)
  box(sand, 12.2, 20, -4.21, 4.39, 4, 3.81)
  box(iron, 12.2, 20.72, -2.23, 1.17, 2.23, 0.09)
  box('#cfa087', 12.2, 22, -4.21, 4.57, 0.23, 3.97)
  function facade(x: number, z: number, width: number, a: number, n: number) {
    function pos(u: number, v: number) {
      return [x + Math.cos(a) * u + Math.sin(a) * v, z + Math.cos(a) * v - Math.sin(a) * u]
    }
    function part(c: string, u: number, y: number, v: number, w: number, h: number, d: number) {
      const [i, j] = pos(u, v)
      box(c, i, y, j, w, h, d, a)
    }
    part(red, 0, 12.91, -1.91, width, 13.66, 3.83)
    part(iron, 0, 3.18, -1.27, width, 6.27, 0.29)
    for (let f = 0; f < 3; f++) {
      const y = 7.92 + f * 4.24
      part('#587179', 0, y, 0.047, width, 2.52, 0.137)
      for (let j = 0; j < n; j++) {
        part(
          j % 3 === 2 ? '#698386' : '#456071',
          -width / 2 + ((j + 0.5) * width) / n,
          y + 0.27,
          0.122,
          width / n - 0.046,
          1.84,
          0.061,
        )
        part('#313d48', -width / 2 + (j * width) / n, y, 0.133, 0.053, 2.52, 0.08)
      }
      for (const i of sides) part(sill, 0, y + 1.36 * i, 0.13, width, 0.095, 0.18)
    }
    part(sill, 0, 19.85, 0, width, 0.25, 0.41)
    part(sand, 0, 6.03, 0, width, 0.31, 0.37)
    const bays = Math.ceil(width / 4.51)
    for (let j = 0; j <= bays; j++) {
      const [u, v] = pos((j / bays - 0.5) * width, -0.21)
      put('drum', '#ada499', u, 3.03, v, 0.46, 6, 0.46)
      box(red, u, 1.24, v, 0.61, 2.32, 0.68, a)
      if (j < bays)
        part(
          '#7e9590',
          (j / bays - 0.5) * width + width / bays / 2,
          1.7,
          -1.1,
          width / bays - 0.31,
          2.76,
          0.1,
        )
    }
  }
  facade(3.59, 7.31, 22.7, 0, 16)
  facade(-14.89, -2.95, 8.99, -pi / 2, 7)
  facade(-11.33, 4.43, 9.18, -0.892, 7)
  facade(0.1, -7.43, 29.96, pi, 16)
  facade(14.93, 0, 14.99, pi / 2, 10)
  const signs = [
    ['Career Institute', '#674755'],
    ['The Coffee Company', '#4e3831'],
    ['Fashion Zone', '#85472f'],
  ]
  signs.forEach(([title, bg], j) => panel(title, -3.6 + j * 7.34, 4.4, 7.46, 7.18, 1.66, bg))
  for (const [title, y, bg, ink] of [
    ['SECOND SUB', 3.54, '#243738', '#f5cd51'],
    ['BC TOWER', 10, '#ddd1b0', '#43322e'],
  ] as const) {
    panel(title, -11.58, y, 4.64, 8.8, 1.61, bg, ink, -0.892)
  }
  for (let i = -1; i <= 1; i++) {
    box(iron, 2.2 + i * 5, 20.23, -4.21, 2.12, 1.06, 1.81)
    person(-6 + i * 2.2, 8.46)
  }
  car(6, 9.36, pi / 2)
}

// Raised swept-wing display at the southern tip of Kashmir Park.
export function jet(b: Batch) {
  const { box, put, disk, strip, plant, rng, person } = site(b, 303, 0)
  const stone = '#dfd6bf'
  for (const path of civic.parkPaths) {
    for (let j = 2; j < path.length; j += 2) {
      const a: [number, number] = [path[j - 2] - 1759, path[j - 1] - 2627],
        d: [number, number] = [path[j] - 1759, path[j + 1] - 2627]
      const length = Math.hypot(a[0] - d[0], a[1] - d[1])
      strip(a, d, '#d1b989', 0.117, 2.21, 0.097)
      if (length < 15) continue
      const angle = Math.atan2(a[1] - d[1], d[0] - a[0])
      for (let k = 7; k < length - 3; k += 11.43) {
        const u = a[0] + Math.cos(angle) * k,
          v = a[1] - Math.sin(angle) * k
        const px = u + Math.sin(angle) * 2.53,
          pz = v + Math.cos(angle) * 2.53
        if (rng() > 0.28) plant(px, pz, 3.86 + 3.8 * rng())
        if (rng() < 0.24) person(u, v)
        if (rng() < 0.18) {
          const x = u - 1.6 * Math.sin(angle),
            z = v - 1.6 * Math.cos(angle)
          box(iron, x, 0.42, z, 1.94, 0.33, 0.49, angle)
          box('#97633e', x, 0.89, z, 1.94, 0.49, 0.081, angle)
        }
      }
    }
  }
  for (let i = 0; i < 6; i++)
    put('bush', '#91ac59', -48.5, 1.64 + i * 0.71, -162, 41 - i * 5, 4.8, 41 - i * 5)
  for (let i = 0; i < 42; i++) {
    const t = (i * 2 * pi) / 42
    if (i % 10 !== 0) plant(-48.5 + Math.sin(t) * 20.2, -162 + Math.cos(t) * 20.2, 3.45 + 3.91 * rng())
  }
  const basin = site(b, 1, -0.55)
  for (let i = 0; i < 3; i++)
    basin.put(
      'disk',
      i === 2 ? '#91bec4' : stone,
      0,
      0.32 + 0.25 * i,
      0,
      31 - i * 1.05,
      0.28,
      15 - i * 0.94,
    )
  for (let j = 0; j < 28; j++) {
    const a = (j * pi) / 14
    basin.put('bush', '#53843d', 16.5 * Math.sin(a), 0.75, 8.82 * Math.cos(a), 2.67, 1.53, 1.64, a)
    basin.put(
      'ball',
      j % 3 ? '#e79781' : '#d66483',
      16.5 * Math.sin(a),
      1.3,
      8.82 * Math.cos(a),
      0.93,
      0.58,
      0.77,
    )
  }
  disk('#877561', 0, 1.26, 0, 5.6, 1)
  put('cone', '#b3ada3', 0, 4.29, 0, 3.1, 6.48, 3.1)
  put('drum', '#68594f', 0, 6.98, 0, 1.37, 1.66, 1.37)
  const angle = -0.75,
    pitch = -0.51
  type V = [number, number, number]
  const v = (x: number, y: number, z: number): V => {
    const u = Math.sin(pitch) * y + Math.cos(pitch) * z
    return [
      Math.cos(angle) * x + Math.sin(angle) * u,
      7.7 + Math.cos(pitch) * y - Math.sin(pitch) * z,
      Math.cos(angle) * u - Math.sin(angle) * x,
    ]
  }
  const blue = '#677882',
    alloy = '#bdc6c7'
  const stations = [
    [-6.7, 0.49],
    [-5.38, 0.7],
    [-2, 0.93],
    [0.72, 0.94],
    [2.46, 0.81],
    [4.62, 0.58],
    [6.04, 0.06],
  ]
  for (let i = 1; i < stations.length; i++) {
    const ring = (j: number, t: number) =>
      v(stations[j][1] * Math.cos(t), stations[j][1] * Math.sin(t), stations[j][0])
    for (let j = 0; j < 18; j++) {
      const a = (pi * j) / 9,
        d = (pi * (j + 1)) / 9
      b.quad(
        ring(i - 1, a),
        ring(i - 1, d),
        ring(i, d),
        ring(i, a),
        i === 1 || i === 6 ? iron : j < 9 ? blue : alloy,
      )
    }
  }
  put('drum', '#383f43', ...v(0, 0, 6.52), 0.047, 1.69, 0.047, angle, pi / 2 + pitch)
  put('drum', iron, ...v(0, 0, -6.71), 0.97, 0.1, 0.97, angle, pi / 2 + pitch)
  put('bush', glass, ...v(0, 0.86, 1.88), 1.02, 1.09, 3.38, angle, pitch)
  for (const s of sides) {
    for (const [width, z, l] of [
      [5.43, 1.43, 4.75],
      [2.5, -4.06, 2.22],
    ]) {
      const a = v(s * 0.35, 0.02, z),
        d = v(s * width, 0.065, z - width * 0.72),
        e = v(s * width, 0.01, z - width * 0.72 - l * 0.24),
        f = v(s * 0.35, -0.13, z - l)
      b.quad(a, d, e, f, blue)
      b.quad(a, d, v(s * width, -0.12, z - width * 0.72), v(s * 0.35, -0.13, z), alloy)
    }
    for (const [j, col] of [ivory, green, ivory].entries())
      put(
        'disk',
        col,
        ...v(3.47 * s, 0.12 + j * 0.021, -1.96),
        0.94 - j * 0.32,
        0.02,
        0.94 - j * 0.32,
        angle,
        pitch,
      )
  }
  b.quad(v(0, 0.42, -2.54), v(0, 3.11, -5.57), v(0, 3.12, -6.57), v(0, 0.4, -6.06), blue)
  b.quad(v(0, 2.7, -5.17), v(0, 3.11, -5.57), v(0, 3.12, -6.57), v(0, 2.7, -6.5), green)
  // Small island at the junction.
  disk(stone, 16.5, 0.26, 50.81, 14, 0.46)
  disk('#60a4ac', 16.5, 0.501, 50.81, 12.95, 0.08)
  for (let j = 0; j < 4; j++) disk('#bd9165', 16.5, 1 + j * 0.77, 50.81, 3.5 - j * 0.48, 0.86)
}

export function baber(b: Batch) {
  const { box, put, disk, plant } = site(b, 882, -0.84)
  const beige = '#d5bf9c',
    slate = '#85827b'
  disk('#cdbb9f', 0, 0.23, 0, 13.7, 0.34)
  for (let i = 0; i < 8; i++) {
    const a = (i * pi) / 4,
      x = 4.18 * Math.sin(a),
      z = 4.18 * Math.cos(a)
    box(beige, x, 6.59, z, 0.71, 13.21, 0.82, a)
    for (let j = 0; j < 4; j++)
      box(
        slate,
        3.86 * Math.sin(a + pi / 8),
        1.4 + 3.55 * j,
        3.86 * Math.cos(a + pi / 8),
        3.53,
        0.49,
        0.53,
        a + pi / 8,
      )
  }
  put('drum', '#817b70', 0, 7, 0, 1.04, 13, 1.04)
  for (let i = 0; i < 3; i++) disk(slate, 0, 11.92 + i * 0.51, 0, 10 + i * 1.33, 0.61)
  disk(beige, 0, 15.04, 0, 12.45, 4.13)
  for (const y of [13.46, 16.78, 17.24]) disk(y === 17.24 ? slate : '#477a77', 0, y, 0, 12.77, 0.32)
  put('bush', '#d4caaf', 0, 17.16, 0, 12.51, 2.76, 12.51)
  for (let i = 0; i < 22; i++) box(iron, 0, 0.72 + i * 0.55, 4.85, 0.64, 0.11, 0.086)
  for (const i of sides) box(iron, 0.31 * i, 6.41, 4.85, 0.087, 12.53, 0.097)
  for (let j = 0; j < 6; j++) plant(-6.74, -6.9 + j * 2.61, 4.1)
}
